// Parchment: aged vellum, oxblood ribbons, a fountain-pen hand. Swallow-tail banners,
// a framed title and a mountain line at the foot.

export default {
  id: 'parchment',
  label: 'Parchment',
  mood: 'Aged vellum, oxblood ribbons and a fountain-pen hand. Fantasy, warm, a little grand.',
  fonts: ['Cinzel:wght@600;800', 'IM+Fell+English:ital@0;1', 'Caveat:wght@500;700'],
  css: `
.theme-parchment{--paper:#f0e1bf;--boxbg:rgba(255,247,226,.5);--ink:#2a1c12;--muted:#6b5238;--line:#5a4130;--accent:#7a1517;--bw:.1em;
  --disp:"Cinzel","Trajan Pro",Georgia,serif;--label:"IM Fell English","Iowan Old Style",Georgia,serif;--body:"IM Fell English","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--hand:"Caveat","Segoe Script","Bradley Hand",cursive;--hand-size:1.45em}
.theme-parchment .page{background:radial-gradient(ellipse at 50% 45%,rgba(255,250,235,.55),rgba(255,250,235,0) 62%),radial-gradient(ellipse at 50% 50%,transparent 58%,rgba(120,80,30,.28) 100%),var(--paper)}
.theme-parchment .page::before{content:"";position:absolute;inset:calc(var(--pad)*.42);border:.12em double var(--line);pointer-events:none}
.theme-parchment .doc-title{font-size:2em;font-weight:800;letter-spacing:.06em;margin:0 auto;padding:.28em 2em;border:.1em solid var(--line);border-radius:.3em;background:var(--boxbg);box-shadow:inset 0 0 0 .22em var(--paper),inset 0 0 0 .3em var(--line)}
.theme-parchment .rib{font-weight:800;font-size:.95em;letter-spacing:.06em;color:#fbf0d8;filter:drop-shadow(0 .08em 0 rgba(0,0,0,.25))}
.theme-parchment .rib span{background:var(--accent);padding:.2em 1.3em .25em;clip-path:polygon(0 0,100% 0,calc(100% - .6em) 50%,100% 100%,0 100%,.6em 50%)}
.theme-parchment .box{border-color:var(--line);border-radius:.25em}
.theme-parchment .ab{background:rgba(255,248,230,.6)}
.theme-parchment .ab-n{font-family:var(--disp);font-weight:800;letter-spacing:.05em;font-size:.9em}
.theme-parchment .ab-m{background:rgba(122,21,23,.07)}
.theme-parchment .stat b{font-family:var(--disp);font-weight:600;letter-spacing:.04em;font-size:.78em}
.theme-parchment .tk{border-radius:.1em}
.theme-parchment .orn{color:var(--line)}
.theme-parchment .pw-h b{font-size:1.06em;color:var(--accent)}
.theme-parchment .gr-h,.theme-parchment .sk-h{font-family:var(--disp)}
`,
};
