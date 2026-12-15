import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { Blob } from 'node:buffer';
import { parseHTML } from './linkedom.mjs';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const source = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
const { document, window: dom } = parseHTML(html);
const byId = id => document.getElementById(id);
const timers = [], downloads = [], copied = [], prompts = [], calls = [];
let activeElement, reduced = false;
Object.defineProperty(document, 'activeElement', { get: () => activeElement });
dom.HTMLElement.prototype.focus = function() { activeElement = this; };
dom.HTMLElement.prototype.scrollIntoView = function() {};
dom.HTMLElement.prototype.select = function() {};
byId('name').reportValidity = () => calls.push('validation');
byId('attendance').selectedIndex = 0;
Object.defineProperty(byId('attendance'), 'value', { value: 'Có, mình sẽ tham dự', writable: true });
Object.defineProperty(byId('guests'), 'value', { value: '2', writable: true });
Object.defineProperty(byId('session'), 'value', { value: 'Tiệc rượu 27/12 lúc 11:00', writable: true });
const audio = byId('music');
audio.paused = true;
audio.play = async () => { audio.paused = false; audio.dispatchEvent(new dom.Event('play')); };
audio.pause = () => { audio.paused = true; audio.dispatchEvent(new dom.Event('pause')); };
const realAnchorClick = dom.HTMLAnchorElement.prototype.click;
dom.HTMLAnchorElement.prototype.click = function() { if (this.download) calls.push(this.download); else realAnchorClick.call(this); };
const fakeURL = class extends URL {};
fakeURL.createObjectURL = blob => { downloads.push(blob); return 'blob:test'; };
fakeURL.revokeObjectURL = () => {};
const env = {
  document, Element: dom.Element, HTMLElement: dom.HTMLElement, URL: fakeURL, URLSearchParams, Blob,
  matchMedia: () => ({ get matches() { return reduced; }, addEventListener() {} }),
  location: { search: '?guest=Khach%20Moi', href: 'https://wedding.example/?guest=Khach%20Moi#album', protocol: 'https:' },
  navigator: { clipboard: { writeText: async text => copied.push(text) } },
  setTimeout: (fn, ms) => { const timer = { fn, ms }; timers.push(timer); return timer; },
  clearTimeout: timer => { if (timer) timer.cancelled = true; }, setInterval() {},
  requestAnimationFrame: fn => fn(), innerHeight: 800, scrollY: 0,
  addEventListener() {}, scrollTo: options => calls.push(['scroll', options]),
  prompt: text => prompts.push(text), isSecureContext: true,
  AOS: { init: config => calls.push(['aos', config]), refresh: () => calls.push('aos-refresh') },
};
const galleryEvents = {};
env.GLightbox = config => { calls.push(['gallery', config]); return { on: (type, fn) => galleryEvents[type] = fn }; };
env.window = env;
vm.runInNewContext(source, env);
const tick = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };
await tick();
export const results = [];
assert.equal(byId('gateGuest').textContent, 'Trân trọng kính mời Khach Moi');
assert.equal(byId('name').value, 'Khach Moi');
assert.equal(byId('site').inert, true);
assert.equal(byId('musicToggle').getAttribute('aria-pressed'), 'true');
results.push('Guest personalization and autoplay state');

byId('musicToggle').click();
assert.equal(audio.paused, true);
document.dispatchEvent(new dom.Event('pointerdown', { bubbles: true }));
await tick();
assert.equal(audio.paused, true);
byId('musicToggle').click(); await tick();
assert.equal(audio.paused, false);
results.push('Music toggles correctly and respects an explicit pause');

byId('openGate').click();
assert.equal(byId('openGate').disabled, true);
const transition = timers.find(timer => timer.ms === 1450); assert.ok(transition); transition.fn();
assert.equal(byId('site').inert, false);
assert.equal(byId('gate').inert, true);
assert.ok(!document.body.classList.contains('sealed'));
byId('replay').click();
assert.equal(byId('site').inert, true);
assert.equal(byId('seal').disabled, false);
results.push('Envelope opening, focus target, double-click guard and replay');

byId('copyAddress').click(); await tick();
assert.match(copied.at(-1), /Khu phố 3/);
assert.ok(byId('copyAddress').classList.contains('is-success'));
results.push('Copy address and success feedback');

for (const button of document.querySelectorAll('[data-calendar]')) button.click();
const calendarTexts = await Promise.all(downloads.map(blob => blob.text()));
assert.equal(calendarTexts.length, 3);
['20261226T103000Z', '20261227T013000Z', '20261227T040000Z'].forEach((stamp, i) => {
  assert.ok(calendarTexts[i].includes('DTSTART:' + stamp));
  assert.ok(calendarTexts[i].includes('URL:https://maps.app.goo.gl/tN1MFNwWgHtg9vhK6'));
});
results.push('All three downloadable calendars have the correct date, time and map');

byId('wish').value = '<script>alert(1)</script> Chúc hạnh phúc!';
byId('rsvpForm').dispatchEvent(new dom.Event('submit', { cancelable: true }));
assert.equal(byId('resultBox').hidden, false);
assert.match(byId('rsvpResult').textContent, /Số người: 2/);
assert.ok(!byId('rsvpResult').querySelector('script'));
byId('copyReply').click(); await tick();
assert.match(copied.at(-1), /Chúc hạnh phúc/);
results.push('Attending RSVP includes session and guests; wishes remain plain text');

byId('attendance').selectedIndex = 1;
byId('attendance').value = 'Rất tiếc, mình không thể tham dự';
byId('attendance').dispatchEvent(new dom.Event('change'));
assert.equal(byId('guests').disabled, true);
assert.equal(byId('session').disabled, true);
byId('rsvpForm').dispatchEvent(new dom.Event('submit', { cancelable: true }));
assert.ok(!byId('rsvpResult').textContent.includes('Số người:'));
results.push('Declining RSVP disables and omits guest/session fields');

const oldCopies = copied.length;
env.navigator.share = async () => { const error = new Error('cancel'); error.name = 'AbortError'; throw error; };
byId('shareReply').click(); await tick(); assert.equal(copied.length, oldCopies);
delete env.navigator.share;
byId('shareReply').click(); await tick(); assert.equal(copied.length, oldCopies + 1);
results.push('Share cancellation is respected; clipboard fallback works');

const sampleImage = document.querySelector('.gallery-item img');
sampleImage.dispatchEvent(new dom.Event('error'));
assert.equal(sampleImage.hidden, true);
assert.match(sampleImage.nextElementSibling.textContent, /chưa tải được/);
results.push('Missing-image fallback avoids broken-image icons');

assert.equal(document.querySelectorAll('.glightbox').length, 12);
assert.ok([...document.querySelectorAll('.glightbox')].every(a => /^assets\/photos\/originals\/DSC_\d+\.JPG$/.test(a.getAttribute('href'))));
assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'aos'));
assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'gallery' && call[1].zoomable));
results.push('Local gallery/animation integration and direct-image fallbacks');
