// @ts-check
// The "Show comments" button (comments.js) on a fake watch page, next to another extension that keeps its own box right
// above the comments. Written from Jesse's report of 2027-01-01, where the button and sift's box kept trading places.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', 'src/content/comments.js'), 'utf8');

/** One row of elements, which is all comments.js touches. */
function makePage() {
  /** @type {any[]} */
  const row = [];
  const below = {};
  let inserts = 0;
  /** @param {string} id @param {any} [props] */
  const el = (id, props = {}) => {
    const self = {
      id,
      ...props,
      get parentElement() { return self.movedTo || (row.includes(self) ? below : null); },
      get nextElementSibling() { return row[row.indexOf(self) + 1] || null; },
      remove() { if (row.includes(self)) row.splice(row.indexOf(self), 1); },
      /** @param {any} node */
      before(node) { node.remove(); row.splice(row.indexOf(self), 0, node); inserts++; },
      /** @param {any} other */
      compareDocumentPosition(other) { return row.indexOf(other) > row.indexOf(self) ? 4 : 2; },
    };
    return self;
  };
  const comments = el('comments');
  row.push(el('description'), comments);
  const attrs = new Set();
  /** @type {() => void} */
  let tick = () => {};
  const context = vm.createContext({
    URLSearchParams,
    Node: { DOCUMENT_POSITION_FOLLOWING: 4 },
    location: new URL('https://www.youtube.com/watch?v=jNQXAC9IVRw'),
    DripUI: { h: (/** @type {string} */ _tag, /** @type {any} */ props, /** @type {any} */ child) => el(props.id, { ...props, child }) },
    setInterval: (/** @type {() => void} */ fn) => { tick = fn; },
    document: {
      documentElement: {
        hasAttribute: (/** @type {string} */ a) => attrs.has(a),
        toggleAttribute: (/** @type {string} */ a, /** @type {boolean} */ on) => { on ? attrs.add(a) : attrs.delete(a); },
      },
      querySelector: () => comments,
      getElementById: (/** @type {string} */ id) => row.find((e) => e.id === id) || null,
      addEventListener() {},
    },
  });
  vm.runInContext(SRC, context);
  return { row, comments, el, tick: () => tick(), ids: () => row.map((e) => e.id), inserts: () => inserts };
}

test('the button and a box that stays right above the comments both settle', () => {
  const page = makePage();
  const box = page.el('sift');
  for (let i = 0; i < 5; i++) {
    if (box.nextElementSibling !== page.comments) page.comments.before(box);
    page.tick();
  }
  assert.deepEqual(page.ids(), ['description', 'drip-show-comments', 'sift', 'comments']);
  assert.equal(page.inserts(), 2);
});

test('the button goes back above the comments when YouTube moves them ahead of it', () => {
  const page = makePage();
  page.comments.remove();
  page.row.splice(0, 0, page.comments);
  page.tick();
  assert.deepEqual(page.ids(), ['drip-show-comments', 'comments', 'description']);
});

test('the button follows the comments into a new container', () => {
  const page = makePage();
  const button = page.row.find((e) => e.id === 'drip-show-comments');
  // Left behind in the old container, which still comes first in the document.
  button.movedTo = {};
  page.tick();
  assert.ok(!page.row.includes(button));
  assert.deepEqual(page.ids(), ['description', 'drip-show-comments', 'comments']);
});

test('Show comments takes the button away and leaves the other box', () => {
  const page = makePage();
  page.comments.before(page.el('sift'));
  page.row.find((e) => e.id === 'drip-show-comments').child.onclick();
  page.tick();
  assert.deepEqual(page.ids(), ['description', 'sift', 'comments']);
});
