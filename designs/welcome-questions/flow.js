// @ts-check
// Shared by the three mockups: the answers, what they build, and the small pictures. Mockup code, not drip's.
(() => {
  const q = new URLSearchParams(location.search);
  const t = q.get('t');
  if (t === 'dark' || t === 'light') document.documentElement.dataset.t = t;

  /** @param {string | null} v @param {string[]} ok */
  const pick = (v, ok) => (v && ok.includes(v) ? v : null);

  /** The three answers. Nothing is picked until the visitor picks it. The hours are details, so they arrive filled in. */
  const answers = {
    home: pick(q.get('home'), ['search', 'recs']),
    day: pick(q.get('day'), ['none', '30', '60', '120']),
    night: pick(q.get('night'), ['no', 'yes']),
    from: 23,
    to: 6,
  };

  const ASK = {
    home: 'What do you want where the home feed was?',
    day: 'How much YouTube a day feels right?',
    night: 'Should YouTube stop at night?',
  };
  const HOME = {
    search: { label: 'Just a search box', what: 'No recommendations. You search for what you came for.' },
    recs: { label: 'One recommendation at a time', what: 'Reveal a video, then watch it, save it, or pass.' },
  };
  const DAY = { none: 'No limit', 30: '30 minutes', 60: '1 hour', 120: '2 hours' };
  const NOTE = 'You can change any of this in Settings. For your first 24 hours, changes apply right away. After that, a looser limit waits for the next day.';

  /** @param {number} h */
  const hour = (h) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;

  /**
   * @param {string} tag @param {Record<string, any> | null} [attrs] @param {...(Node | string | false | null | undefined)} kids
   */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const kid of kids) if (kid) el.append(kid);
    return el;
  }

  /** What the answers build: the mode's name, one sentence on it, and whether every question that applies is answered. */
  function built(a = answers) {
    const limited = !!a.day && a.day !== 'none';
    const drops = limited ? Number(a.day) / 15 : 0;
    const night = limited && a.night === 'yes';
    let name = '';
    let short = '';
    let what = '';
    if (a.home && a.day) {
      const time = DAY[a.day];
      if (a.home === 'search' && !limited) {
        name = short = 'Quiet';
        what = "Hides YouTube's feeds. Search is all that's left.";
      } else if (a.home === 'search') {
        name = 'Quiet with a daily limit';
        what = `A search box, and ${time} of watching a day. The video stops when the time runs out.`;
      } else if (!limited) {
        name = short = 'Curated';
        what = 'New videos come one at a time, as many as you want.';
      } else {
        name = short = 'Full drip';
        what = `${time[0].toUpperCase()}${time.slice(1)} of watching and 10 new videos a day. The video stops when the time runs out.`;
      }
      if (night) what += ` YouTube stops from ${hour(a.from)} to ${hour(a.to)}.`;
    }
    const left = [a.home, a.day, limited || !a.day ? a.night : 'skip'].filter((v) => !v).length;
    return { limited, drops, night, name, what, left, done: left === 0, go: short ? `See how ${short} works` : 'See how it works' };
  }

  /** @param {number} n */
  const drops = (n) => h('span', { class: 'drops', 'aria-hidden': 'true' }, ...Array.from({ length: n }, () => h('i', { class: 'drop' })));

  /** A day, midnight to midnight, with the dry hours filled. @param {boolean} on */
  function strip(on, a = answers) {
    const el = h('span', { class: 'strip', 'aria-hidden': 'true' });
    if (on && a.from !== a.to) {
      const dry = new Set();
      for (let x = a.from; x !== a.to; x = (x + 1) % 24) dry.add(x);
      const stops = [];
      for (let x = 0; x < 24; x++) {
        const c = dry.has(x) ? 'var(--night)' : 'var(--gray-raised)';
        stops.push(`${c} ${(x / 24) * 100}% ${((x + 1) / 24) * 100}%`);
      }
      el.style.background = `linear-gradient(to right, ${stops.join(', ')})`;
    }
    return el;
  }

  /** The hour picker, already holding its default. @param {'from' | 'to'} key @param {() => void} changed */
  function time(key, changed) {
    const el = /** @type {HTMLSelectElement} */ (h('select', {
      class: 'time', 'aria-label': key === 'from' ? 'Stops at' : 'Starts again at',
      onchange: () => { answers[key] = Number(el.value); changed(); },
      onclick: (/** @type {Event} */ e) => e.stopPropagation(),
    }, ...Array.from({ length: 24 }, (_, x) => h('option', { value: String(x), selected: x === answers[key] }, hour(x)))));
    return el;
  }

  /** A small drawing of the home page the answers build. Pass part answers to draw one part alone. */
  function mini(a = answers) {
    const b = built(a);
    return h('span', { class: 'mini', 'aria-hidden': 'true' },
      b.limited && h('span', { class: 'm-stats' }, h('i', { class: 'm-glass' }), ...Array.from({ length: b.drops }, () => h('i', { class: 'drop' }))),
      a.home === 'recs' && h('span', { class: 'm-btns' }, h('i', { class: 'm-btn gold' }), b.limited && h('i', { class: 'm-btn' })),
      a.home === 'search' && h('i', { class: 'm-search' }),
      b.night && strip(true, a));
  }

  /** Today's default, in one click: recommendations, 1 hour, no stop at night. */
  function recommended() {
    Object.assign(answers, { home: 'recs', day: '60', night: 'no' });
  }

  Object.assign(window, { Flow: { answers, ASK, HOME, DAY, NOTE, hour, h, built, drops, strip, time, mini, recommended } });
})();
