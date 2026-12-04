// @ts-check
// Developer mode's part of Settings: the switch for the dev panel, the first-day switch, and the sample data picker.
// options.html loads this before options.js, which calls DripDevSettings.start on its first load and .loaded once it
// has a state. The store build has none of it: bin/release-tree leaves this file out with the rest of src/devpanel and
// cuts the markup between the dev-only comments out of options.html.

(() => {
  /** @type {any} */
  const { h, icon } = /** @type {any} */ (globalThis).DripPage;

  /** @param {string} id */
  const $ = (id) => /** @type {any} */ (document.getElementById(id));

  /**
   * What options.js hands over: its state, and what it does with a worker's answer that changed the state.
   * @type {{ state: () => any, took: (res: any) => void } | null}
   */
  let page = null;
  /** The worker's last answer about developer mode. @type {any} */
  let dev = null;
  /** The sample profile on show in place of the real state (profiles.js), or null. @type {any} */
  let sample = null;

  // Developer mode: the dev panel's toggle. The worker says whether this build has the panel at all.
  function renderDev() {
    if (!dev || !dev.ok || !dev.toggle) return;
    const box = $('devMode');
    box.checked = dev.enabled;
    box.disabled = dev.file;
    if (dev.file) $('devHint').textContent = 'On because this checkout has dev/ENABLED. Delete that file to turn it off.';
    $('dev').hidden = false;
    renderFirstDayOff();
  }

  /**
   * Developer mode's switch for Q6's first day: on, raising a limit waits for the reset even in the 24 hours after
   * install, so that path can be tried on a new install (Jesse, 2026-11-03). It's in drip's state, so every rule sees it.
   */
  function renderFirstDayOff() {
    const on = !!(dev && dev.ok && dev.enabled) && !sample;
    $('firstDayOffRow').hidden = !on;
    const state = page && page.state();
    if (on && state) $('firstDayOff').checked = state.firstDayOff === true;
  }

  $('firstDayOff').addEventListener('change', async () => {
    const box = $('firstDayOff');
    const res = await chrome.runtime.sendMessage({ type: 'devAction', action: box.checked ? 'first-day-off' : 'first-day-on' }).catch(() => null);
    if (!res || !res.ok) {
      box.checked = !box.checked;
      return;
    }
    if (page) page.took(res);
  });

  /**
   * The sample profiles, loaded only when asked for.
   * @returns {Promise<any>}
   */
  function loadProfiles() {
    const loaded = /** @type {any} */ (globalThis).DripProfiles;
    if (loaded) return Promise.resolve(loaded);
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = '../devpanel/profiles.js';
      script.onload = () => resolve(/** @type {any} */ (globalThis).DripProfiles || null);
      script.onerror = () => resolve(null);
      document.head.append(script);
    });
  }

  /** Goes to a sample profile, or back to the real data with ''. The choice lives in the URL, so a reload keeps it. */
  function showSample(/** @type {string} */ id) {
    location.search = id ? `?sample=${encodeURIComponent(id)}` : '';
  }

  /** The sample data picker under Developer mode, while developer mode is on. */
  async function renderSamples() {
    const on = !!(dev && dev.ok && dev.enabled);
    const profiles = on ? await loadProfiles() : null;
    $('sampleRow').hidden = !profiles;
    if (!profiles) return;
    const select = $('sample');
    if (!select.nextElementSibling) select.after(icon('chevron-down'));
    select.replaceChildren(h('option', { value: '' }, 'Your data'),
      ...profiles.list.map((/** @type {any} */ p) => h('option', { value: p.id, selected: !!sample && sample.id === p.id }, p.name)));
  }

  $('sample').addEventListener('change', () => showSample($('sample').value));
  $('sampleBack').addEventListener('click', () => showSample(''));

  $('devMode').addEventListener('change', async () => {
    const box = $('devMode');
    const answer = await chrome.runtime.sendMessage({ type: 'setDevMode', on: box.checked }).catch(() => null);
    // No answer: the switch goes back to what it showed.
    if (!answer) {
      box.checked = !box.checked;
      return;
    }
    dev = answer;
    renderDev();
    if (!dev.enabled) $('firstDayOffRow').hidden = true;
    if (sample && !dev.enabled) showSample('');
    else renderSamples();
  });

  /**
   * Asks the worker about developer mode, draws its section, and picks the sample the URL names. Settles on that
   * sample, or on null for the real data.
   * @param {{ state: () => any, took: (res: any) => void }} to
   */
  async function start(to) {
    page = to;
    dev = await chrome.runtime.sendMessage({ type: 'devStatus' }).catch(() => null);
    renderDev();
    const want = new URLSearchParams(location.search).get('sample');
    // A sample only shows while developer mode is on, so a stale link can't hide the real settings.
    const profiles = want && dev && dev.ok && dev.enabled ? await loadProfiles() : null;
    sample = profiles ? profiles.find(want) : null;
    if (sample) {
      $('sampleName').textContent = sample.name;
      $('sampleNote').hidden = false;
    }
    renderSamples();
    return sample;
  }

  /** options.js has its first state, so the first-day switch can show it. */
  function loaded() {
    renderFirstDayOff();
  }

  /** @type {any} */ (globalThis).DripDevSettings = { start, loaded };
})();
