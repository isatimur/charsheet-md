// The numbers on the sheet: modifiers, skill totals, weight, hit point boxes,
// and the page budget that decides where long lists continue.
// The engine owns the maths so the agent never has to do it.

export const ROUNDINGS = ['down', 'up', 'nearest'];
export const DEFAULT_RULE = { base: 10, divisor: 2, round: 'down' };

/** The rule behind the modifier column, or null when the user chose "none". */
export function ruleOf(doc) {
  if (doc.modifier === 'none') return null;
  return { ...DEFAULT_RULE, ...(doc.modifier || {}) };
}

/** Modifier for a score: round((score - base) / divisor). Default: (score - 10) / 2, rounded down. */
export function modifier(score, rule = DEFAULT_RULE) {
  const { base, divisor, round } = { ...DEFAULT_RULE, ...rule };
  const x = (score - base) / divisor;
  const r = round === 'up' ? Math.ceil(x) : round === 'nearest' ? Math.sign(x) * Math.round(Math.abs(x)) : Math.floor(x);
  return r + 0; // turns -0 into 0
}

/** "+3", "−1", "+0". Uses a true minus sign. */
export function signed(n) {
  return n < 0 ? `−${Math.abs(n)}` : `+${n}`;
}

const findAbility = (doc, name) =>
  (doc.abilities || []).find((a) => String(a.name).toLowerCase() === String(name ?? '').toLowerCase());

/** A skill's total: its rank plus the modifier of the ability it names. */
export function skillTotal(doc, skill) {
  const rule = ruleOf(doc);
  const ab = rule && skill.ability ? findAbility(doc, skill.ability) : null;
  return (skill.rank || 0) + (ab ? modifier(ab.score, rule) : 0);
}

/** Total carried weight: the sum of qty * weight, to two decimals. */
export function weightTotal(gear = []) {
  const sum = gear.reduce((t, g) => t + (g.qty ?? 1) * (g.weight ?? 0), 0);
  return Math.round(sum * 100) / 100;
}

/** Hit point boxes: at most 20, each box worth `step` points; `filled` boxes hold the current points. */
export function hpBoxes(max, current) {
  const step = Math.max(1, Math.ceil(max / 20));
  const boxes = Math.max(1, Math.ceil(max / step));
  const filled = current === undefined ? boxes : Math.min(boxes, Math.max(0, Math.ceil(current / step)));
  return { step, boxes, filled };
}

// ---- Page budget -------------------------------------------------------
// One unit is about one line of text. The renderer sets sizes in em, so a
// budget holds at any paper size and any text scale.

export const BUDGET = { skills1: 14, gear2: 10, powers2: 11, notes2Chars: 420, cont: 36 };
const LINE_CHARS = 80;

/** Lines one power takes: a heading line plus its wrapped text. */
export const powerCost = (p) => 1 + Math.ceil(String(p.text || '').length / LINE_CHARS) + 0.4;
const noteCost = (para) => Math.max(1, Math.ceil(para.length / 92)) + 0.4;

/** Split the notes into paragraphs. */
export const noteParas = (notes) =>
  String(notes ?? '').replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/).map((s) => s.trim()).filter(Boolean);

/**
 * Decide what sits on page 1, page 2 and the continuation pages.
 * Returns { skills1, gear2, powers2, notes2, cont }, where cont is a list of
 * { skills, gear, powers, notes } pages. The page count is 2 + cont.length.
 */
export function paginate(doc) {
  const skills = doc.skills || [];
  const gear = doc.gear || [];
  const powers = doc.powers || [];
  const paras = noteParas(doc.notes);
  const notesLen = paras.join('').length;

  const out = { skills1: skills.slice(0, BUDGET.skills1), gear2: gear.slice(0, BUDGET.gear2), powers2: [], notes2: [], cont: [] };

  let used = 0;
  let i = 0;
  for (; i < powers.length; i++) {
    const c = powerCost(powers[i]);
    if (used + c > BUDGET.powers2) break;
    used += c;
    out.powers2.push(powers[i]);
  }
  if (notesLen <= BUDGET.notes2Chars) out.notes2 = paras;

  // What is left flows onto continuation pages, in the order skills, gear, powers, notes.
  const queue = [
    ['skills', skills.slice(BUDGET.skills1).map((x) => [x, 1])],
    ['gear', gear.slice(BUDGET.gear2).map((x) => [x, 1])],
    ['powers', powers.slice(i).map((x) => [x, powerCost(x)])],
    ['notes', notesLen <= BUDGET.notes2Chars ? [] : paras.map((x) => [x, noteCost(x)])],
  ].filter(([, items]) => items.length);

  let page = null;
  let room = 0;
  const fresh = () => {
    page = { skills: [], gear: [], powers: [], notes: [] };
    out.cont.push(page);
    room = BUDGET.cont;
  };
  for (const [kind, items] of queue) {
    let opened = false;
    for (const [item, cost] of items) {
      const head = opened ? 0 : 2;
      if (!page || room < head + cost) {
        fresh();
        opened = false;
      }
      if (!opened) {
        room -= 2;
        opened = true;
      }
      page[kind].push(item);
      room -= cost;
    }
  }
  return out;
}

export const pageCount = (doc) => 2 + paginate(doc).cont.length;
