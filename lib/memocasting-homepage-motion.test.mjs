import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mountMemoHomepage} from './memocasting-homepage-motion.mjs';

test('the homepage dock tracks sections and leaves page links to normal navigation', () => {
 const beforeMount = new Error('navigation initialization finished');
 const links = ['#pradzia', '/prezenty', '#', '#story:chapter'];
 const sectionSelectors = [];
 const root = {
  querySelector(selector) {
   assert.ok(!selector.startsWith('/'), 'a page URL reached querySelector');
   if (selector.startsWith('#') && !['#story-video', '#film-poster', '#motion-toggle'].includes(selector)) {
    sectionSelectors.push(selector);
   }
   return null;
  },
  querySelectorAll(selector) {
   if (selector.startsWith('.dock-links a')) {
    const matching = links.filter(href =>
     (!selector.includes('[href^="#"]') || href.startsWith('#')) &&
     (!selector.includes(':not([href="#"])') || href !== '#'));
    return matching.map(href => ({getAttribute: () => href}));
   }
   if (selector.startsWith('.hero-line')) throw beforeMount;
   return [];
  },
 };
 const globals = {
  CSS: {escape: value => value.replaceAll(':', '\\:')},
  location: {search: ''},
  matchMedia: () => ({matches: false}),
 };
 try {
  Object.assign(globalThis, globals);
  assert.throws(() => mountMemoHomepage(root), error => error === beforeMount);
  assert.deepEqual(sectionSelectors, ['#pradzia', '#story\\:chapter']);
 } finally {
  for (const key of Object.keys(globals)) delete globalThis[key];
 }
});
