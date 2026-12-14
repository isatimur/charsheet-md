// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSheet, renderBlank, renderPreview } from '../skills/charsheet-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/charsheet-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/charsheet-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];
const RAW = [/<script>alert/i, /<img\s+src=x/i, /<svg\s+onload/i, /<iframe/i, /<b\s+onmouseover/i, /<\/title><script/i, /<\/style><script/i];

/** A document with the attack in one place. Each setter takes a hostile string. */
const PLACES = {
  name: (a) => ({ name: a }),
  concept: (a) => ({ concept: a }),
  ancestry: (a) => ({ ancestry: a }),
  calling: (a) => ({ calling: a }),
  notes: (a) => ({ notes: a }),
  weightUnit: (a) => ({ weightUnit: a, gear: [{ name: 'Rope', weight: 1 }] }),
  'ability name': (a) => ({ abilities: [{ name: a, score: 12 }] }),
  'stat name': (a) => ({ stats: [{ name: a, value: a }] }),
  'tracker name': (a) => ({ trackers: [{ name: a, max: 3 }] }),
  'skill name': (a) => ({ skills: [{ name: a, ability: a, rank: 1 }], abilities: [{ name: a, score: 12 }] }),
  gear: (a) => ({ gear: [{ name: a, note: a, qty: 1, weight: 1 }] }),
  power: (a) => ({ powers: [{ name: a, kind: a, cost: a, text: a }] }),
  labels: (a) => ({ labels: { title: a, name: a, abilities: a, hp: a, inventory: a, powers: a, notes: a, carried: a }, hp: { max: 5 }, abilities: [{ name: 'A', score: 10 }] }),
  numbers: (a) => ({ level: a, abilities: [{ name: 'A', score: a }], gear: [{ name: 'X', qty: a, weight: a }], hp: { max: a, current: a }, trackers: [{ name: 'T', max: a, used: a }] }),
  lang: (a) => ({ lang: a }),
};

/** The only <script> in a page is the fit script; no tag carries an on* handler; no raw attack survives. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [, name, value] of tag.matchAll(/\s([a-z-]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi)) {
      if (/^(href|src|action|formaction)$/i.test(name)) assert.doesNotMatch(value, /^["']?\s*javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
    }
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  for (const re of RAW) assert.doesNotMatch(html, re, `${label}: raw attack ${re}`);
}

test('attack strings in every field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const [place, make] of Object.entries(PLACES)) {
      const doc = { name: 'N', ...make(attack) };
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderSheet(doc, { theme, paper }), `${place}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderSheet({ name: 'N', lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('blank mode and preview escape too', () => {
  const doc = { name: ATTACKS[0], abilities: [{ name: ATTACKS[1], score: 10 }], labels: { title: ATTACKS[2] }, lang: ATTACKS[3] };
  assertSafe(renderBlank(doc), 'blank');
  assertSafe(renderPreview(doc), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = {
      name: text(8), concept: text(8), ancestry: text(4), calling: text(4), notes: text(30), weightUnit: text(2),
      abilities: [{ name: text(4), score: 12 }], stats: [{ name: text(3), value: text(3) }], trackers: [{ name: text(3), max: 4 }],
      skills: [{ name: text(3), ability: text(3), rank: 1 }], gear: [{ name: text(4), note: text(3), weight: 1 }],
      powers: [{ name: text(4), kind: text(2), cost: text(2), text: text(12) }],
    };
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderSheet(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
