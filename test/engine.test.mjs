// Engine tests: validation, rules, pagination, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, REQUIRED, TEXT_LIMITS, LIST_LIMITS, FIELDS, LABEL_KEYS } from '../skills/charsheet-md/scripts/lib/validate.mjs';
import { renderSheet, renderBlank, renderPreview, LABELS } from '../skills/charsheet-md/scripts/lib/render.mjs';
import { modifier, signed, ruleOf, skillTotal, weightTotal, hpBoxes, paginate, pageCount, BUDGET } from '../skills/charsheet-md/scripts/lib/rules.mjs';
import { textDir, langDir, esc } from '../skills/charsheet-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/charsheet-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/charsheet-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { name: 'Wren Ashdown' };

test('there are at least five examples, and every example is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('there are five themes', () => assert.equal(THEME_IDS.length, 5));

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({}).errors.join(), /"name" is required/);
  assert.match(validate({ name: '  ' }).errors.join(), /"name" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ name: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a6' }).errors.join(), /"paper" is "a6"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, level: 0 }).errors.join(), /"level"/);
  assert.match(validate({ ...base, level: 2.5 }).errors.join(), /"level"/);
  assert.match(validate({ ...base, portrait: 'yes' }).errors.join(), /"portrait"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: lists and their items', () => {
  const e = (extra) => validate({ ...base, ...extra }).errors.join('\n');
  assert.match(e({ abilities: [{ name: 'Might' }] }), /abilities\[0\]\.score is required/);
  assert.match(e({ abilities: [{ name: 'Might', score: 'high' }] }), /abilities\[0\]\.score/);
  assert.match(e({ abilities: Array.from({ length: 9 }, (_, i) => ({ name: `A${i}`, score: 10 })) }), /9 items; the limit is 8/);
  assert.match(e({ abilities: [{ name: 'x'.repeat(17), score: 10 }] }), /abilities\[0\]\.name has 17 characters/);
  assert.match(e({ hp: { current: 4 } }), /"hp\.max" is required/);
  assert.match(e({ trackers: [{ name: 'T', max: 21 }] }), /trackers\[0\]\.max/);
  assert.match(e({ trackers: [{ name: 'T', max: 3, used: 4 }] }), /trackers\[0\]\.used/);
  assert.match(e({ gear: [{ name: 'Rope', weight: -1 }] }), /gear\[0\]\.weight/);
  assert.match(e({ gear: [{ name: 'Rope', qty: 1.5 }] }), /gear\[0\]\.qty/);
  assert.match(e({ gear: [{ name: 'Rope', colour: 'red' }] }), /gear\[0\] has an unknown field "colour"/);
  assert.match(e({ powers: [{ name: 'Leap' }] }), /powers\[0\]\.text is required/);
  assert.match(e({ powers: [{ name: 'Leap', text: 'x'.repeat(401) }] }), /powers\[0\]\.text has 401 characters/);
  assert.match(e({ modifier: { divisor: 0 } }), /modifier\.divisor/);
  assert.match(e({ modifier: { round: 'sideways' } }), /modifier\.round/);
  assert.match(e({ modifier: 'fancy' }), /"modifier" must be/);
  assert.match(e({ labels: { colour: 'x' } }), /unknown key "colour"/);
  assert.deepEqual(validate({ ...base, modifier: 'none' }).errors, []);
  const w = validate({ ...base, abilities: [{ name: 'Might', score: 10 }], skills: [{ name: 'Climb', ability: 'Grace' }] }).warnings;
  assert.match(w.join(), /"Grace", which is not in "abilities"/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ name: '🌱'.repeat(80) }).errors, []);
  assert.equal(validate({ name: '🌱'.repeat(81) }).errors.length, 1);
});

test('modifier: the default formula is floor((score - 10) / 2)', () => {
  const cases = [[1, -5], [8, -1], [9, -1], [10, 0], [11, 0], [12, 1], [15, 2], [16, 3], [18, 4], [20, 5], [30, 10]];
  for (const [score, mod] of cases) assert.equal(modifier(score), mod, `score ${score}`);
  assert.equal(Object.is(modifier(10), 0), true, 'no negative zero');
});

test('modifier: user-chosen base, divisor and rounding', () => {
  assert.equal(modifier(9, { round: 'up' }), 0);
  assert.equal(modifier(11, { round: 'up' }), 1);
  assert.equal(modifier(11, { round: 'nearest' }), 1, 'half rounds away from zero');
  assert.equal(modifier(9, { round: 'nearest' }), -1);
  assert.equal(modifier(7, { base: 10, divisor: 3, round: 'down' }), -1);
  assert.equal(modifier(7, { base: 0, divisor: 1 }), 7, 'score is the modifier');
  assert.equal(modifier(14, { base: 12, divisor: 4, round: 'nearest' }), 1);
  assert.deepEqual(ruleOf({ modifier: 'none' }), null);
  assert.deepEqual(ruleOf({}), { base: 10, divisor: 2, round: 'down' });
  assert.deepEqual(ruleOf({ modifier: { divisor: 3 } }), { base: 10, divisor: 3, round: 'down' });
  assert.equal(signed(3), '+3');
  assert.equal(signed(0), '+0');
  assert.equal(signed(-2), '−2');
});

test('skill totals add the rank to the ability modifier', () => {
  const doc = { abilities: [{ name: 'Grace', score: 18 }, { name: 'Wits', score: 9 }] };
  assert.equal(skillTotal(doc, { name: 'Archery', ability: 'grace', rank: 3 }), 7);
  assert.equal(skillTotal(doc, { name: 'Lore', ability: 'Wits', rank: 1 }), 0);
  assert.equal(skillTotal(doc, { name: 'Luck' }), 0);
  assert.equal(skillTotal(doc, { name: 'Other', ability: 'Nothing', rank: 2 }), 2);
  assert.equal(skillTotal({ ...doc, modifier: 'none' }, { name: 'Archery', ability: 'Grace', rank: 3 }), 3);
});

test('inventory weight: the sum of quantity times weight', () => {
  assert.equal(weightTotal([]), 0);
  assert.equal(weightTotal([{ qty: 4, weight: 1.5 }, { qty: 2, weight: 0.5 }, { name: 'no weight' }]), 7);
  assert.equal(weightTotal([{ qty: 3, weight: 0.1 }]), 0.3);
  assert.equal(weightTotal([{ weight: 2 }]), 2, 'quantity defaults to 1');
});

test('hit point boxes: at most 20, each worth a step', () => {
  assert.deepEqual(hpBoxes(12, 7), { step: 1, boxes: 12, filled: 7 });
  assert.deepEqual(hpBoxes(20), { step: 1, boxes: 20, filled: 20 });
  assert.deepEqual(hpBoxes(42, 31), { step: 3, boxes: 14, filled: 11 });
  assert.deepEqual(hpBoxes(200, 0), { step: 10, boxes: 20, filled: 0 });
});

test('pagination: small sheets take two pages, long lists continue', () => {
  assert.equal(pageCount(base), 2);
  assert.equal(pageCount(load('wren-ashdown.json')), 2);
  const gear = Array.from({ length: BUDGET.gear2 }, (_, i) => ({ name: `Item ${i}` }));
  assert.equal(pageCount({ ...base, gear }), 2);
  assert.equal(pageCount({ ...base, gear: [...gear, { name: 'one more' }] }), 3);
  const many = Array.from({ length: 200 }, (_, i) => ({ name: `Item ${i}` }));
  const plan = paginate({ ...base, gear: many.slice(0, 120) });
  assert.equal(plan.gear2.length + plan.cont.reduce((n, c) => n + c.gear.length, 0), 120, 'no item is lost');
  const skills = Array.from({ length: 60 }, (_, i) => ({ name: `Skill ${i}` }));
  const sp = paginate({ ...base, skills });
  assert.equal(sp.skills1.length + sp.cont.reduce((n, c) => n + c.skills.length, 0), 60);
  const powers = Array.from({ length: 40 }, (_, i) => ({ name: `P${i}`, text: 'x'.repeat(300) }));
  const pp = paginate({ ...base, powers });
  assert.equal(pp.powers2.length + pp.cont.reduce((n, c) => n + c.powers.length, 0), 40);
  assert.equal(pageCount(load('hobb-larkspur.json')), 5);
});

test('render: pages, page size, theme CSS, fit script, user numbers', () => {
  const doc = load('wren-ashdown.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderSheet(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal((html.match(/<section class="page /g) || []).length, 2);
      assert.match(html, new RegExp(`class="sheet theme-${theme}"`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Wren Ashdown<\/title>/);
    }
  }
  const html = renderSheet(doc);
  assert.match(html, /<span class="ab-s">16<\/span><span class="ab-m">\+3<\/span>/);
  assert.match(html, /<span class="ab-s">18<\/span><span class="ab-m">\+4<\/span>/);
  assert.match(html, /<span class="ab-s">10<\/span><span class="ab-m">\+0<\/span>/);
  assert.match(html, /29 \/ 120 lb/, 'weight total against capacity');
  assert.match(html, /1 box = 3/);
  assert.equal((html.match(/class="tk on"/g) || []).length, 11 + 1 + 2, 'hp boxes plus used resource ticks');
});

test('render: a user-chosen modifier formula shows on the sheet; "none" hides the column', () => {
  const doc = { name: 'N', abilities: [{ name: 'Zip', score: 5 }], modifier: { base: 0, divisor: 1 } };
  assert.match(renderSheet(doc), /<span class="ab-s">5<\/span><span class="ab-m">\+5<\/span>/);
  assert.match(renderSheet({ ...doc, modifier: 'none' }), /<span class="ab-s">5<\/span><span class="ab-m"><\/span>/);
});

test('render: the weight turns red when over capacity', () => {
  const doc = { name: 'N', gear: [{ name: 'Anvil', weight: 50 }], capacity: 10 };
  assert.match(renderSheet(doc), /class="over">50 \/ 10 lb/);
});

test('render: long lists flow to continuation pages that carry the character name', () => {
  const doc = load('hobb-larkspur.json');
  const html = renderSheet(doc);
  assert.equal((html.match(/<section class="page /g) || []).length, 5);
  assert.equal((html.match(/class="page pc"/g) || []).length, 3);
  assert.match(html, /Page 5 \/ 5/);
  for (const g of doc.gear) assert.ok(html.includes(esc(g.name)), g.name);
  for (const p of doc.powers) assert.ok(html.includes(esc(p.name)), p.name);
  assert.equal((html.match(/class="gr gr-t"/g) || []).length, 1, 'one inventory total, on the last inventory page');
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderSheet({ ...base, theme: 'pulp' }), /theme-pulp/);
  assert.match(renderSheet({ ...base, theme: 'pulp' }, { theme: 'casefile' }), /class="sheet theme-casefile"/);
  assert.throws(() => renderSheet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderSheet(base, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderSheet(base, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderSheet(base), /fonts\.googleapis/);
});

test('blank mode: the same two pages with no values', () => {
  const html = renderBlank();
  assert.equal((html.match(/<section class="page /g) || []).length, 2);
  for (const n of ['Might', 'Agility', 'Grit']) assert.match(html, new RegExp(`>${n}<`));
  assert.match(html, /<span class="ab-s"><\/span><span class="ab-m"><\/span>/);
  assert.equal((html.match(/class="tk on"/g) || []).length, 0);
  const named = renderBlank({ abilities: [{ name: 'Zip', score: 5 }] });
  assert.match(named, />Zip</);
  assert.doesNotMatch(named, /<span class="ab-s">5</, 'a blank sheet keeps no scores');
  assert.doesNotMatch(named, /Might/);
});

test('preview: page 1 per theme, with labels', () => {
  const html = renderPreview(load('wren-ashdown.json'));
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  assert.equal((html.match(/<section class="page /g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = load('salma-rayhani.json');
  assert.deepEqual(validate(ar).errors, []);
  const html = renderSheet(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<span class="ab-n" dir="auto">القوة<\/span>/);
  assert.match(html, /ورقة الشخصية/, 'labels replace the printed words');
  assert.doesNotMatch(html, /Character Sheet/);
  const jp = renderSheet({ name: '桜庭 ミナト', concept: '旅の薬売り', abilities: [{ name: '力', score: 14 }] });
  assert.match(jp, /桜庭 ミナト/);
  const ru = renderSheet({ name: 'Ёжик Лесной', notes: 'Идёт по тропе.' });
  assert.match(ru, /Ёжик Лесной/);
  assert.match(ru, /<html lang="en" dir="ltr"/);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/charsheet-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/charsheet-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/charsheet-md.schema.json to skills/charsheet-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(Object.keys(schema.properties), FIELDS);
  assert.deepEqual(Object.keys(schema.properties.labels.properties), LABEL_KEYS);
  for (const [k, max] of Object.entries(TEXT_LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  for (const [k, max] of Object.entries(LIST_LIMITS)) assert.equal(schema.properties[k].maxItems, max, k);
  assert.deepEqual(Object.keys(LABELS), LABEL_KEYS);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  const identities = new Set();
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} has its own type pairing`);
    identities.add(t.fonts.join('|'));
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(identities.size, THEME_IDS.length, 'no two themes share a type pairing');
});
