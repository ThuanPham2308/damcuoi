import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { parseHTML } from './linkedom.mjs';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const code = await readFile(new URL('../assets/effects.js', import.meta.url), 'utf8');
export const results = [];
function setup(initiallyReduced = false) {
  const { document, window: dom } = parseHTML(html);
  let prefersReduced = initiallyReduced;
  let focused, url;
  const observers = [], animations = [], motionListeners = [], scrolls = [];
  let geometryReads = 0;
  dom.HTMLElement.prototype.getBoundingClientRect = () => { geometryReads++; return { left: 0, top: 0, width: 180, height: 48 }; };
  dom.HTMLElement.prototype.focus = function() { focused = this; };
  dom.HTMLElement.prototype.scrollIntoView = function(options) { scrolls.push({ id: this.id, options }); };
  dom.HTMLElement.prototype.animate = function() {
    let resolve;
    const animation = { finished: new Promise(done => { resolve = done; }), cancel() { this.cancelled = true; resolve(); }, finish() { resolve(); } };
    animations.push(animation);
    return animation;
  };
  const env = {
    document,
    matchMedia: query => query.includes('prefers-reduced-motion')
      ? { get matches() { return prefersReduced; }, addEventListener: (type, callback) => motionListeners.push(callback) }
      : { matches: false },
    IntersectionObserver: class {
      constructor(callback) { this.callback = callback; this.targets = []; observers.push(this); }
      observe(target) { this.targets.push(target); }
    },
    requestAnimationFrame: fn => { fn(); return 1; }, cancelAnimationFrame() {},
    history: { replaceState: (a, b, value) => { url = value; } },
  };
  env.window = env;
  vm.runInNewContext(code, env);
  function send(target, type, extra = {}) {
    const event = Object.assign(new dom.Event(type, { bubbles: true, cancelable: true }), extra);
    target.dispatchEvent(event);
    return event;
  }
  return { document, animations, observers, scrolls, send, get geometryReads() { return geometryReads; },
    get focused() { return focused; }, get url() { return url; },
    reduce() { prefersReduced = true; motionListeners.forEach(listener => listener()); } };
}
const tick = async () => { await Promise.resolve(); await Promise.resolve(); };
const ui = setup();
const button = ui.document.getElementById('copyAddress');
let actions = 0;
button.addEventListener('click', () => actions++);
ui.send(button, 'pointerdown', { button: 0, clientX: 20, clientY: 15 });
assert.equal(ui.geometryReads, 1);
assert.equal(button.querySelectorAll('.tap-wave').length, 1);
assert.equal(button.querySelector('.tap-wave').getAttribute('aria-hidden'), 'true');
ui.send(button, 'click', { detail: 1 });
assert.equal(actions, 1);
ui.animations.at(-1).finish(); await tick();
assert.equal(button.querySelector('.tap-wave'), null);
results.push('Pointer ripple preserves the action and cleans up its DOM');

ui.send(button, 'click', { detail: 0 });
assert.ok(button.querySelector('.tap-wave'));
ui.animations.at(-1).finish(); await tick();
button.disabled = true;
ui.send(button, 'pointerdown', { button: 0, clientX: 20, clientY: 15 });
assert.equal(button.querySelector('.tap-wave'), null);
button.disabled = false;
button.setAttribute('aria-busy', 'true');
ui.send(button, 'pointerdown', { button: 0, clientX: 20, clientY: 15 });
assert.equal(button.querySelector('.tap-wave'), null);
button.removeAttribute('aria-busy');
results.push('Keyboard feedback works; disabled and busy buttons skip effects');

assert.equal(ui.document.querySelectorAll('.ambient-dust').length, 3);
assert.equal(ui.document.querySelectorAll('.ambient-dust i').length, 6);
const visibility = ui.observers[0], hero = visibility.targets.find(target => target.classList.contains('hero-text'));
visibility.callback([{ target: hero, isIntersecting: true }]);
assert.ok(hero.classList.contains('is-in-view'));
visibility.callback([{ target: hero, isIntersecting: false }]);
assert.ok(!hero.classList.contains('is-in-view'));
ui.observers[1].callback([{ isIntersecting: true }]);
assert.ok(ui.document.body.classList.contains('at-rsvp'));
results.push('Decorations follow section visibility; the RSVP shortcut yields to the form');

const link = ui.document.querySelector('.nav-links a[href="#events"]');
ui.send(link, 'click', { detail: 1, button: 0 });
assert.equal(ui.scrolls.at(-1).id, 'events');
assert.equal(ui.scrolls.at(-1).options.behavior, 'smooth');
assert.equal(ui.focused, ui.document.querySelector('#events h2'));
assert.equal(ui.url, '#events');
const scrollCount = ui.scrolls.length;
ui.send(link, 'click', { detail: 1, button: 0, ctrlKey: true });
assert.equal(ui.scrolls.length, scrollCount);
results.push('Section navigation preserves focus and modified-click browser behavior');

ui.send(button, 'pointerdown', { button: 0, clientX: 20, clientY: 15 });
ui.reduce(); await tick();
assert.equal(ui.document.querySelectorAll('.ambient-dust').length, 0);
assert.equal(button.querySelector('.tap-wave'), null);
ui.send(button, 'pointerdown', { button: 0, clientX: 20, clientY: 15 });
assert.equal(button.querySelector('.tap-wave'), null);
results.push('Changing reduced-motion preference removes particles and cancels feedback animation');

const quiet = setup(true);
assert.equal(quiet.document.querySelectorAll('.ambient-dust').length, 0);
quiet.send(quiet.document.querySelector('.nav-links a[href="#events"]'), 'click', { detail: 1, button: 0 });
assert.equal(quiet.scrolls.at(-1).options.behavior, 'instant');
results.push('Reduced motion starts without particles or animated scrolling');
