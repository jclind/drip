// @ts-check

// The welcome questions (Q29 since 2026-12-05, WELCOME-QUESTIONS-PLAN.md): three answers in, settings out, and back.

const test = require('node:test');
const assert = require('node:assert/strict');
require('../src/lib/state.js');
const D = globalThis.Drip;

/** @param {number} day @param {number} [hour] */
const time = (day, hour = 12) => new Date(2026, 9, day, hour).getTime();

/** @typedef {{home: any, day: any, night: any, from: number, to: number}} Answers */
/** @param {Partial<Answers>} a @returns {Answers} */
const answers = (a) => ({ home: null, day: null, night: null, from: 23, to: 6, ...a });

const HOMES = ['search', 'recs'];
const DAYS = ['none', '30', '60', '120'];
const NIGHTS = ['no', 'yes'];

test('each of the 16 answer sets saves its row of the plan\'s table, and three of the four results are a mode', () => {
  for (const home of HOMES) {
    for (const day of DAYS) {
      for (const night of NIGHTS) {
        const got = D.welcomeChanges(answers({ home, day, night }));
        const limited = day !== 'none';
        const parts = home === 'search'
          ? { cards: 'off', searchCap: false, stash: false }
          : { cards: limited ? 'limited' : 'unlimited', searchCap: true, stash: true };
        const want = {
          ...parts,
          clock: limited,
          ...(limited ? { watchTokensPerDay: Number(day) / 15, minutesPerToken: 15 } : {}),
          dryHours: limited && night === 'yes',
          ...(limited && night === 'yes' ? { dryFrom: 23, dryTo: 6 } : {}),
        };
        assert.deepEqual(got, want, `${home} ${day} ${night}`);
        const mode = home === 'search' ? (limited ? null : 'quiet') : limited ? 'full' : 'curated';
        assert.equal(D.modeOf({ ...D.DEFAULT_SETTINGS, ...got }), mode, `${home} ${day} ${night}`);
      }
    }
  }
});

test('"No limit" never sends drops and always turns Dry hours off, since they do nothing with the clock off (Q32)', () => {
  for (const home of HOMES) {
    for (const night of [...NIGHTS, null]) {
      const got = D.welcomeChanges(answers({ home, day: 'none', night }));
      assert.ok(got);
      assert.equal('watchTokensPerDay' in got, false);
      assert.equal('minutesPerToken' in got, false);
      assert.equal(got.dryHours, false);
      assert.equal('dryFrom' in got, false);
    }
  }
});

test('nothing saves while a question that applies is unanswered', () => {
  assert.equal(D.welcomeChanges(answers({})), null);
  assert.equal(D.welcomeChanges(answers({ home: 'recs' })), null);
  assert.equal(D.welcomeChanges(answers({ day: '60', night: 'no' })), null);
  assert.equal(D.welcomeChanges(answers({ home: 'recs', day: '60' })), null);
  assert.ok(D.welcomeChanges(answers({ home: 'recs', day: 'none' })));
});

test('picked hours are saved, and the same hour twice saves no Dry hours, since state reads it as none', () => {
  const moved = D.welcomeChanges(answers({ home: 'recs', day: '60', night: 'yes', from: 9, to: 17 }));
  assert.equal(moved?.dryFrom, 9);
  assert.equal(moved?.dryTo, 17);
  const same = D.welcomeChanges(answers({ home: 'recs', day: '60', night: 'yes', from: 9, to: 9 }));
  assert.equal(same?.dryHours, false);
  assert.equal(same && 'dryFrom' in same, false);
});

test('reading the saved settings back gives the answers that saved them', () => {
  for (const home of HOMES) {
    for (const day of DAYS) {
      for (const night of NIGHTS) {
        const a = answers({ home, day, night: day === 'none' ? 'no' : night });
        const saved = { ...D.DEFAULT_SETTINGS, ...D.welcomeChanges(a) };
        assert.deepEqual(D.welcomeAnswers(saved), a, `${home} ${day} ${night}`);
      }
    }
  }
  const hours = answers({ home: 'search', day: '30', night: 'yes', from: 1, to: 9 });
  assert.deepEqual(D.welcomeAnswers({ ...D.DEFAULT_SETTINGS, ...D.welcomeChanges(hours) }), hours);
});

test('a daily amount the question doesn\'t offer reads back as "other", and other drop sizes count by their minutes', () => {
  assert.equal(D.welcomeAnswers({ ...D.DEFAULT_SETTINGS, watchTokensPerDay: 6, minutesPerToken: 15 }).day, 'other');
  assert.equal(D.welcomeAnswers({ ...D.DEFAULT_SETTINGS, watchTokensPerDay: 3, minutesPerToken: 20 }).day, '60');
  assert.equal(D.welcomeAnswers({ ...D.DEFAULT_SETTINGS, watchTokensPerDay: 6, clock: false }).day, 'none');
  assert.equal(D.welcomeAnswers({ ...D.DEFAULT_SETTINGS, cards: 'unlimited' }).home, 'recs');
  // "other" keeps the saved amount: it turns the clock on and sends no drops.
  const kept = D.welcomeChanges(answers({ home: 'recs', day: 'other', night: 'no' }));
  assert.equal(kept?.clock, true);
  assert.equal(kept?.cards, 'limited');
  assert.equal(kept && 'watchTokensPerDay' in kept, false);
});

test('a change on the result sends only the keys its answer moved', () => {
  const full = answers({ home: 'recs', day: '60', night: 'no' });
  assert.deepEqual(D.welcomeChangesSince(null, full), D.welcomeChanges(full));
  assert.deepEqual(D.welcomeChangesSince(full, { ...full, night: 'yes' }), { dryHours: true, dryFrom: 23, dryTo: 6 });
  assert.deepEqual(D.welcomeChangesSince({ ...full, night: 'yes' }, { ...full, night: 'yes', to: 7 }), { dryTo: 7 });
  assert.deepEqual(D.welcomeChangesSince(full, { ...full, day: '120' }), { watchTokensPerDay: 8 });
  assert.deepEqual(D.welcomeChangesSince(full, { ...full, home: 'search' }), { cards: 'off', searchCap: false, stash: false });
  assert.deepEqual(D.welcomeChangesSince({ ...full, night: 'yes' }, { ...full, day: 'none', night: 'yes' }),
    { cards: 'unlimited', clock: false, dryHours: false });
  assert.deepEqual(D.welcomeChangesSince(full, { ...full, day: null }), null);
});

test('on the first day every answer applies at once, and a week later a lighter answer waits (Q6)', () => {
  const fresh = D.initialState(time(1));
  const quiet = D.welcomeChanges(answers({ home: 'search', day: 'none' }));
  const res = D.updateSettings(fresh, quiet, time(1, 13));
  assert.deepEqual(res.pending, {});
  assert.equal(fresh.pending, null);
  assert.equal(D.modeOf(fresh.settings), 'quiet');

  const night = D.initialState(time(1));
  D.updateSettings(night, D.welcomeChanges(answers({ home: 'recs', day: '120', night: 'yes', from: 22, to: 7 })), time(1, 13));
  assert.equal(night.settings.watchTokensPerDay, 8);
  assert.equal(night.tokens.watch, 8);
  assert.deepEqual([night.settings.dryHours, night.settings.dryFrom, night.settings.dryTo], [true, 22, 7]);

  const week = D.initialState(time(1));
  D.updateSettings(week, quiet, time(8));
  assert.equal(D.modeOf(week.settings), 'full');
  assert.deepEqual(Object.keys(week.pending?.changes ?? {}).sort(), ['cards', 'clock', 'searchCap', 'stash']);
  assert.equal(D.modeOf(D.planned(week)), 'quiet');
});
