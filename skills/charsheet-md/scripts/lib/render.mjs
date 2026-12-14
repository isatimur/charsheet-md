// Render a character document to one self-contained HTML file.
// Page 1 holds the identity, abilities, hit points, resources and skills.
// Page 2 holds the inventory, the powers and the notes. Longer lists flow onto
// continuation pages. A small inline script shrinks the text of any page that
// still overflows (data-fit="ok" on <html> when every page fits).

import { esc, langDir, textDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { ruleOf, modifier, signed, skillTotal, weightTotal, hpBoxes, paginate, noteParas, BUDGET } from './rules.mjs';

export const LABELS = {
  title: 'Character Sheet', name: 'Name', level: 'Level', concept: 'Concept', ancestry: 'Ancestry', calling: 'Calling',
  abilities: 'Abilities', hp: 'Hit Points', currentHp: 'Current', resources: 'Resources', skills: 'Skills',
  inventory: 'Inventory', item: 'Item', qty: 'Qty', weight: 'Wt.', carried: 'Carried', powers: 'Powers', notes: 'Notes',
  portrait: 'Portrait', continued: 'continued', page: 'Page',
};
export const BLANK_ABILITIES = ['Might', 'Agility', 'Grit', 'Wits', 'Insight', 'Charm'];

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#cfc8bb;min-height:100vh;display:flex;flex-direction:column;align-items:center;gap:32px;padding:32px 16px}
.page{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;background:var(--paper);color:var(--ink);
  font-family:var(--body);font-size:calc(var(--scale,1) * 9.4pt);line-height:1.28;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(0,0,0,.1),0 16px 40px rgba(0,0,0,.2)}
.page-in{position:absolute;inset:calc(var(--pad) + .9em) var(--pad) var(--pad);display:flex;flex-direction:column;gap:1.05em;overflow:hidden}
.page-in>*{flex:none}
.top{display:flex;flex-direction:column;gap:.8em}
.doc-title{font-family:var(--disp);text-align:center;line-height:1}
.ids{display:grid;grid-template-columns:repeat(6,1fr);gap:.4em 1.6em}
.ids .f-name{grid-column:span 4}
.ids .f-lvl{grid-column:span 2}
.ids .f-wide{grid-column:1/-1}
.ids .f-half{grid-column:span 3}
.f{display:flex;align-items:baseline;gap:.5em;border-bottom:.08em solid var(--line);min-height:1.9em;min-width:0}
.f b{font-family:var(--label);font-weight:inherit;flex:none}
.f i{font-style:normal;font-family:var(--hand);font-size:var(--hand-size,1.2em);line-height:1.1;min-width:0}
.cols{display:grid;grid-template-columns:30% 1fr;gap:1.4em;flex:1 1 auto;min-height:0}
.side,.main{display:flex;flex-direction:column;gap:1.25em;min-height:0}
.box{position:relative;border:var(--bw) solid var(--line);background:var(--boxbg);padding:1.35em .8em .7em}
.rib{position:absolute;top:-.8em;left:.7em;font-family:var(--disp);font-weight:700;font-size:1em;line-height:1.1;margin:0}
.rib span{display:block;padding:.18em .85em .22em}
.ab{display:grid;grid-template-columns:1fr 2.3em 2.5em;align-items:center;height:2.3em;border:var(--bw) solid var(--line);background:var(--paper);margin-top:.35em}
.ab:first-of-type{margin-top:0}
.ab>*{display:flex;align-items:center;justify-content:center;height:100%;min-width:0}
.ab-n{justify-content:flex-start;padding-inline:.5em;font-family:var(--label);overflow:hidden}
.ab-s{font-family:var(--hand);font-size:1.3em;border-inline-start:.08em solid var(--line)}
.ab-m{font-family:var(--hand);font-size:1.15em;border-inline-start:.08em solid var(--line)}
.ab-m,.sk-t,.gr>span:nth-child(n+3){direction:ltr;unicode-bidi:isolate}
.ab-note{font-size:.78em;color:var(--muted);margin-top:.5em;text-align:center}
.portrait{display:flex;flex-direction:column;gap:.35em;flex:1 1 auto;min-height:9em}
.frame{flex:1;border:var(--bw) double var(--line);background:var(--boxbg);position:relative;min-height:8em}
.frame::before,.frame::after{content:"";position:absolute;width:1.2em;height:1.2em;border:.14em solid var(--accent)}
.frame::before{top:.4em;left:.4em;border-right:0;border-bottom:0}
.frame::after{bottom:.4em;right:.4em;border-left:0;border-top:0}
.portrait figcaption{text-align:center;font-size:.78em;color:var(--muted);font-family:var(--label);letter-spacing:.1em;text-transform:uppercase}
.hpline{display:flex;justify-content:space-between;gap:1em;align-items:baseline;margin-bottom:.6em}
.hpline .f{flex:1;min-height:1.7em}
.boxes{display:flex;flex-wrap:wrap;gap:.28em}
.tk{display:inline-block;flex:none;width:1.05em;height:1.05em;border:.13em solid var(--ink);background:var(--paper);border-radius:var(--tk-r,0)}
.tk.on{background:var(--accent);border-color:var(--accent)}
.hp-note{font-size:.76em;color:var(--muted);margin-top:.4em}
.stats{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:.7em}
.stat{border:var(--bw) solid var(--line);background:var(--boxbg);text-align:center;padding:.4em .3em .45em;min-width:0}
.stat b{display:block;font-family:var(--label);font-weight:inherit;font-size:.82em;letter-spacing:.04em}
.stat i{display:block;font-style:normal;font-family:var(--hand);font-size:1.45em;line-height:1.15;min-height:1.15em}
.trk{display:flex;align-items:center;justify-content:space-between;gap:.8em;min-height:1.75em;border-bottom:.06em dotted var(--line)}
.trk:last-child{border-bottom:0}
.trk b{font-family:var(--label);font-weight:inherit}
.trk .boxes{justify-content:flex-end}
.sk{display:grid;grid-template-columns:1fr 5em 2.6em;align-items:center;gap:.5em;min-height:1.95em;border-bottom:.06em solid var(--line)}
.sk:last-child{border-bottom:0}
.main .sks{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}
.main .sks .sk{flex:1 1 0;min-height:1.95em}
.sk-a{font-size:.8em;color:var(--muted);text-align:center;font-family:var(--label);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sk-t{font-family:var(--hand);text-align:center;font-size:1.1em}
.sk-h{font-size:.72em;color:var(--muted);letter-spacing:.08em;text-transform:uppercase;font-family:var(--label)}
.orn{height:3.4em;opacity:.8;margin-top:auto}
.orn svg{display:block;width:100%;height:100%}
.gear{display:flex;flex-direction:column}
.gr{display:grid;grid-template-columns:1.5em 1fr 3em 5.5em;align-items:center;gap:.5em;min-height:1.95em;border-bottom:.06em solid var(--line)}
.gr-h{white-space:nowrap;min-height:1.6em;font-size:.74em;color:var(--muted);letter-spacing:.08em;text-transform:uppercase;font-family:var(--label)}
.gr>span:nth-child(3),.gr>span:nth-child(4){text-align:center;font-family:var(--hand)}
.gr-h>span:nth-child(3),.gr-h>span:nth-child(4){font-family:var(--label)}
.gr small{color:var(--muted);font-size:.8em;margin-inline-start:.4em}
.gr-t{border-bottom:0;border-top:var(--bw) solid var(--line);margin-top:.2em;font-family:var(--label)}
.gr-t span:nth-child(2){text-align:end;padding-inline-end:.3em}
.over{color:var(--accent);font-weight:700}
.pw{padding:.45em 0 .5em;border-bottom:.06em solid var(--line)}
.pw:last-child{border-bottom:0}
.pw-h{display:flex;align-items:baseline;gap:.7em}
.pw-h b{font-family:var(--label);font-weight:700}
.pw-k{font-size:.76em;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-family:var(--label)}
.pw-c{margin-inline-start:auto;font-family:var(--hand)}
.pw p{margin-top:.1em}
.pw-blank{height:3.6em}
.notes{flex:1 1 auto;min-height:6em;display:flex;flex-direction:column}
.nl{flex:1 1 auto;line-height:1.75;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(1.75em - .06em),var(--line) calc(1.75em - .06em),var(--line) 1.75em)}
.notes p+p{margin-top:0}
.pf{position:absolute;left:var(--pad);right:var(--pad);bottom:calc(var(--pad) * .38);display:flex;justify-content:space-between;font-size:.72em;color:var(--muted);font-family:var(--label);letter-spacing:.06em}
.cont-h{font-family:var(--disp);font-size:1.4em;text-align:center;line-height:1.1}
.cont-h small{display:block;font-size:.55em;margin-top:.3em;color:var(--muted);font-family:var(--label);letter-spacing:.1em;text-transform:uppercase}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .page{zoom:.46}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
.previews{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start}
@media print{
  html,body{width:var(--page-w)}
  body{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto}
}`;

// Shrink the text of a page in small steps until it fits. A page fits when
// neither the page body nor any of its boxes overflows. Runs again after web
// fonts load and before printing.
const FIT_SCRIPT = `(function(){function over(p){var b=p.querySelector('.page-in');if(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)return true;var x=p.querySelectorAll('.box,.notes');for(var i=0;i<x.length;i++)if(x[i].scrollHeight>x[i].clientHeight+1)return true;return false}
function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(p){var s=1;p.style.setProperty('--scale','1');while(over(p)&&s>0.56){s=Math.round((s-0.03)*100)/100;p.style.setProperty('--scale',String(s));}p.setAttribute('data-scale',String(s));if(over(p))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}
function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const ORNAMENT = `<svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><path d="M0 52 L40 30 L62 40 L110 8 L150 36 L178 24 L230 50 L262 34 L300 52"/><path d="M110 8 L96 26 M110 8 L124 30 M62 40 L70 52 M150 36 L140 50"/><path d="M300 52 L338 40 L356 46 L392 38 L430 50 L470 46 L520 52 L600 50"/><path d="M392 38 V24 H398 V28 H404 V24 H410 V28 H416 V24 H422 V38 M398 34 H404 M410 34 H416"/><path d="M20 58 H580" stroke-dasharray="1 5"/></g></svg>`;

const ticks = (n, on) => Array.from({ length: n }, (_, i) => `<i class="tk${i < on ? ' on' : ''}"></i>`).join('');
const dirAttr = (t) => ` dir="${textDir(t) === 'auto' ? 'auto' : textDir(t)}"`;
const num = (n) => String(n);
const fmtWt = (n) => String(Math.round(n * 100) / 100);

function ribbon(text, cls = '') {
  return `<h2 class="rib ${cls}"><span>${esc(text)}</span></h2>`;
}
function field(label, value, cls = '') {
  return `<div class="f ${cls}"><b>${esc(label)}</b><i${value ? dirAttr(value) : ''}>${value ? esc(value) : '&nbsp;'}</i></div>`;
}

/** Everything the renderer reads, with blank mode and defaults applied. */
function model(doc, blank) {
  const L = { ...LABELS, ...(doc.labels || {}) };
  return { doc, blank, L, rule: ruleOf(doc), unit: doc.weightUnit || 'lb' };
}

function abilitiesBox(m) {
  const { doc, blank, L, rule } = m;
  const list = blank ? (doc.abilities?.length ? doc.abilities.map((a) => ({ name: a.name })) : BLANK_ABILITIES.map((name) => ({ name }))) : doc.abilities || [];
  if (!list.length) return '';
  const rows = list.map((a) => {
    const score = blank ? '' : esc(num(a.score));
    const mod = blank || !rule ? '' : signed(modifier(a.score, rule));
    return `<div class="ab"><span class="ab-n" dir="auto">${esc(a.name)}</span><span class="ab-s">${score}</span><span class="ab-m">${mod}</span></div>`;
  }).join('');
  return `<div class="box abil">${ribbon(L.abilities)}${rows}</div>`;
}

function hpBox(m) {
  const { doc, blank, L } = m;
  if (!blank && !doc.hp) return '';
  const max = blank ? 12 : doc.hp.max;
  const cur = blank ? undefined : doc.hp.current;
  const { step, boxes, filled } = hpBoxes(max, cur);
  const on = blank ? 0 : filled;
  const maxLabel = L.hp === 'Hit Points' ? 'Max HP' : L.hp;
  return `<div class="box hp">${ribbon(L.hp)}<div class="hpline">${field(maxLabel, blank ? '' : num(doc.hp.max))}${field(L.currentHp, blank || cur === undefined ? '' : num(cur))}</div><div class="boxes">${ticks(boxes, on)}</div>${step > 1 ? `<p class="hp-note">1 box = ${step}</p>` : ''}</div>`;
}

function statsRow(m) {
  const { doc, blank } = m;
  const list = blank ? [{ name: '', value: '' }, { name: '', value: '' }, { name: '', value: '' }] : doc.stats || [];
  if (!list.length) return '';
  return `<div class="stats" style="--n:${list.length}">${list.map((s) => `<div class="stat"><b dir="auto">${s.name ? esc(s.name) : '&nbsp;'}</b><i dir="auto">${s.value === '' ? '&nbsp;' : esc(s.value)}</i></div>`).join('')}</div>`;
}

function trackersBox(m) {
  const { doc, blank, L } = m;
  const list = blank ? [0, 1, 2].map(() => ({ name: '', max: 6, used: 0 })) : doc.trackers || [];
  if (!list.length) return '';
  const rows = list.map((t) => `<div class="trk"><b dir="auto">${t.name ? esc(t.name) : '&nbsp;'}</b><span class="boxes">${ticks(t.max, t.used || 0)}</span></div>`).join('');
  return `<div class="box trks">${ribbon(L.resources)}${rows}</div>`;
}

function skillsBox(m, skills, title, pad = false) {
  const { doc, blank, L, rule } = m;
  const list = blank ? Array.from({ length: BUDGET.skills1 }, () => null) : pad ? [...skills, ...Array.from({ length: Math.max(0, BUDGET.skills1 - skills.length) }, () => null)] : skills;
  if (!list.length) return '';
  const rows = list.map((s) => {
    if (!s) return `<div class="sk"><span>&nbsp;</span><span class="sk-a"></span><span class="sk-t"></span></div>`;
    const tot = skillTotal(doc, s);
    return `<div class="sk"><span dir="auto">${esc(s.name)}</span><span class="sk-a" dir="auto">${s.ability ? esc(s.ability) : ''}</span><span class="sk-t">${rule || s.rank ? signed(tot) : ''}</span></div>`;
  }).join('');
  return `<div class="box sks">${ribbon(title)}${rows}</div>`;
}

function gearBox(m, gear, title, { totals = true, blankRows = 0 } = {}) {
  const { doc, blank, L, unit } = m;
  const rows = blank ? Array.from({ length: blankRows || 10 }, () => null) : blankRows ? [...gear, ...Array.from({ length: Math.max(0, blankRows - gear.length) }, () => null)] : gear;
  if (!rows.length && !totals) return '';
  const body = rows.map((g) => {
    if (!g) return `<div class="gr"><i class="tk"></i><span>&nbsp;</span><span></span><span></span></div>`;
    const q = g.qty ?? 1;
    const w = g.weight === undefined ? '' : `${fmtWt(q * g.weight)}`;
    return `<div class="gr"><i class="tk"></i><span dir="auto">${esc(g.name)}${g.note ? `<small>${esc(g.note)}</small>` : ''}</span><span>${esc(q)}</span><span>${w}</span></div>`;
  }).join('');
  let foot = '';
  if (totals) {
    const total = blank ? '' : fmtWt(weightTotal(doc.gear));
    const cap = !blank && doc.capacity ? ` / ${fmtWt(doc.capacity)}` : blank ? ' / ' : '';
    const over = !blank && doc.capacity && weightTotal(doc.gear) > doc.capacity;
    foot = `<div class="gr gr-t"><span></span><span>${esc(L.carried)}</span><span></span><span class="${over ? 'over' : ''}">${total}${cap} ${esc(unit)}</span></div>`;
  }
  return `<div class="box gear">${ribbon(title)}<div class="gr gr-h"><span></span><span>${esc(L.item)}</span><span>${esc(L.qty)}</span><span>${esc(L.weight)}</span></div>${body}${foot}</div>`;
}

function powersBox(m, powers, title, blankCount = 0) {
  const { blank } = m;
  if (!powers.length && !blankCount) return '';
  const items = blank
    ? Array.from({ length: blankCount }, () => `<div class="pw pw-blank"></div>`).join('')
    : powers.map((p) => `<div class="pw"><div class="pw-h"><b dir="auto">${esc(p.name)}</b>${p.kind ? `<span class="pw-k" dir="auto">${esc(p.kind)}</span>` : ''}${p.cost ? `<span class="pw-c" dir="auto">${esc(p.cost)}</span>` : ''}</div>${p.text ? `<p dir="auto">${esc(p.text)}</p>` : ''}</div>`).join('');
  return `<div class="box pws">${ribbon(title)}${items}</div>`;
}

function notesBox(m, paras, title, { lined = false, grow = true } = {}) {
  const body = paras.map((p) => `<p dir="auto">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  return `<div class="box notes${lined ? ' lined' : ''}"${grow ? '' : ' style="flex:none"'}>${ribbon(title)}<div class="nl">${body}</div></div>`;
}

function footer(m, n, total) {
  const { doc, blank, L } = m;
  return `<footer class="pf"><span dir="auto">${blank ? '' : esc(doc.name)}</span><span>${esc(L.page)} ${n} / ${total}</span></footer>`;
}

function pages(doc, blank) {
  const m = model(doc, blank);
  const { L } = m;
  const plan = blank ? { skills1: [], gear2: [], powers2: [], notes2: [], cont: [] } : paginate(doc);
  const total = 2 + plan.cont.length;
  const out = [];

  // Page 1
  const showPortrait = doc.portrait !== false;
  const ids = `<div class="ids">${field(L.name, blank ? '' : doc.name, 'f-name')}${field(L.level, blank || !doc.level ? '' : num(doc.level), 'f-lvl')}${field(L.concept, blank ? '' : doc.concept || '', 'f-wide')}${field(L.ancestry, blank ? '' : doc.ancestry || '', 'f-half')}${field(L.calling, blank ? '' : doc.calling || '', 'f-half')}</div>`;
  const side = `${abilitiesBox(m)}${showPortrait ? `<figure class="portrait"><div class="frame"></div><figcaption>${esc(L.portrait)}</figcaption></figure>` : ''}`;
  const main = `${hpBox(m)}${statsRow(m)}${trackersBox(m)}${skillsBox(m, plan.skills1, L.skills, true)}`;
  out.push(`<section class="page p1"><div class="page-in"><header class="top"><h1 class="doc-title"><span>${esc(L.title)}</span></h1>${ids}</header><div class="cols"><aside class="side">${side}</aside><div class="main">${main}</div></div><div class="orn">${ORNAMENT}</div></div>${footer(m, 1, total)}</section>`);

  // Page 2
  const pw = powersBox(m, plan.powers2, L.powers, blank ? 4 : 0);
  const gear = gearBox(m, plan.gear2, L.inventory, { blankRows: 10, totals: !plan.cont.some((c) => c.gear.length) });
  const notes = notesBox(m, plan.notes2, L.notes, { lined: blank || plan.notes2.length === 0 });
  out.push(`<section class="page p2"><div class="page-in">${gear}${pw}${notes}</div>${footer(m, 2, total)}</section>`);

  // Continuation pages
  plan.cont.forEach((c, i) => {
    const sk = c.skills.length ? skillsBox(m, c.skills, `${L.skills} (${L.continued})`) : '';
    const gr = c.gear.length ? gearBox(m, c.gear, `${L.inventory} (${L.continued})`, { totals: false }) : '';
    const pwx = c.powers.length ? powersBox(m, c.powers, `${L.powers} (${L.continued})`) : '';
    const nt = c.notes.length ? notesBox(m, c.notes, `${L.notes} (${L.continued})`, { grow: false }) : '';
    const isLastGear = c.gear.length && !plan.cont.slice(i + 1).some((x) => x.gear.length);
    const grTotal = isLastGear ? gearBox(m, c.gear, `${L.inventory} (${L.continued})`, { totals: true }) : gr;
    out.push(`<section class="page pc"><div class="page-in"><h1 class="cont-h"><span dir="auto">${esc(doc.name)}</span><small>${esc(L.title)} · ${esc(L.continued)}</small></h1>${sk}${grTotal}${pwx}${nt}</div>${footer(m, 3 + i, total)}</section>`);
  });
  return out.join('\n');
}

function sheet(doc, theme, paper, blank) {
  const pad = (paper.w * 0.052).toFixed(2);
  return `<div class="sheet theme-${theme.id}" style="--w:${paper.w}mm;--h:${paper.h}mm;--pad:${pad}mm;display:contents">${pages(doc, blank)}</div>`;
}

function wrapPage({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.name || 'Character sheet')}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{--page-w:${paper.w}mm;--page-h:${paper.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render one print-ready sheet. Options override the document's theme and paper. */
export function renderSheet(doc, { theme, paper, webfonts = true, blank = false } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  return wrapPage({ doc, themes: [t], paper: p, body: sheet(doc, t, p, blank), webfonts });
}

/** A blank sheet: the same boxes with nothing written in them. A document only lends its ability names. */
export function renderBlank(doc = {}, opts = {}) {
  return renderSheet({ ...doc, name: doc.name || 'Blank' }, { ...opts, blank: true });
}

/** Page 1 of the same character in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const body = `<div class="previews">${list
    .map((t) => `<figure class="preview">${sheet(doc, t, p, false).replace(/<section class="page p2"[\s\S]*$/, '</div>')}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n')}</div>`;
  return wrapPage({ doc, themes: list, paper: p, body, webfonts });
}

export { noteParas };
