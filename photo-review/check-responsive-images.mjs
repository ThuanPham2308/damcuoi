import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { parseHTML } from './linkedom.mjs';

const root = new URL('../', import.meta.url);
const { document } = parseHTML(await readFile(new URL('index.html', root), 'utf8'));
// Intrinsic 1920x2880 attributes must never be the geometry of a narrow card.
for (const selector of ['.couple-person img', '.rsvp-photo', '.portrait-wrap img']) {
  for (const img of document.querySelectorAll(selector)) {
    assert.ok(img.parentElement.matches('.portrait-frame,.rsvp-photo-frame,.invitation-photo-frame'),
      selector + ': missing a bounded frame; intrinsic height can stretch the section');
  }
}
const css = await readFile(new URL('assets/responsive.css', root), 'utf8');
assert.match(css, /\.portrait-frame\s*\{[^}]*aspect-ratio:\s*3\s*\/\s*4/s);
assert.match(css, /\.rsvp-photo-frame\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*5/s);
assert.match(css, /\.invitation-photo-frame\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*5/s);
assert.match(css, /position:\s*absolute/);
for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
  if (!link.getAttribute('href').startsWith('assets/')) continue;
  assert.ok(link.getAttribute('href').includes('?v='), 'Unversioned stylesheet can retain the broken layout in cache');
}
export const results = ['All portrait/RSVP/announcement images use bounded frames',
  'Frame proportions stay independent of original JPG dimensions',
  'Stylesheet versions invalidate cached layout rules'];
