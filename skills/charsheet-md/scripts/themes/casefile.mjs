// Case file: a typed dossier. Manila tab, rubber-stamp title, typewriter values.

export default {
  id: 'casefile',
  label: 'Case file',
  mood: 'A typed dossier with a manila tab and a red stamp. Noir, detective, spy and modern settings.',
  fonts: ['Special+Elite', 'Libre+Baskerville:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-casefile{--paper:#f8f4ea;--boxbg:transparent;--ink:#17171a;--muted:#5b5b60;--line:#2a2a2e;--accent:#b3261e;--bw:.07em;
  --disp:"Special Elite","American Typewriter","Courier New",monospace;--label:"Special Elite","American Typewriter","Courier New",monospace;--body:"Libre Baskerville","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--hand:"Special Elite","Courier New",monospace;--hand-size:1.02em}
.theme-casefile .page{background:linear-gradient(to bottom,#e6d3a0 0,#e6d3a0 9mm,transparent 9mm),var(--paper)}
.theme-casefile .page::after{content:"";position:absolute;top:0;right:12mm;width:42mm;height:13mm;background:#e6d3a0;border-radius:0 0 3mm 3mm;box-shadow:0 .3mm 0 rgba(0,0,0,.12)}
.theme-casefile .doc-title{font-size:2.25em;letter-spacing:.14em;text-transform:uppercase;text-align:start;color:var(--accent);transform:rotate(-1.4deg);width:max-content;max-width:100%;border:.12em solid var(--accent);padding:.08em .45em;margin-top:.2em;opacity:.92}
.theme-casefile .top{margin-top:4mm}
.theme-casefile .rib{position:static;display:block;margin:0 0 .55em;font-weight:400;font-size:.9em;letter-spacing:.2em;text-transform:uppercase}
.theme-casefile .rib span{display:inline-block;background:var(--ink);color:var(--paper);padding:.18em .8em .2em}
.theme-casefile .box{padding:.8em .8em .6em;border-width:.07em;border-style:solid;border-radius:0;border-top-width:.2em}
.theme-casefile .ab{height:2.2em;border-width:0 0 .07em 0;background:transparent}
.theme-casefile .ab-s{border:0;font-size:1.25em}
.theme-casefile .ab-m{border:.08em solid var(--ink);height:80%;margin-block:auto;font-size:1.05em}
.theme-casefile .ab-n{text-transform:uppercase;letter-spacing:.08em;font-size:.82em}
.theme-casefile .stat{border-radius:0;border-width:.07em;border-style:dashed}
.theme-casefile .f i{border-radius:0}
.theme-casefile .frame{border:.07em solid var(--ink);background:repeating-linear-gradient(135deg,transparent 0 .5em,rgba(0,0,0,.04) .5em 1em)}
.theme-casefile .frame::before,.theme-casefile .frame::after{border-color:var(--accent)}
.theme-casefile .orn{display:none}
.theme-casefile .tk{border-radius:0}
.theme-casefile .pw-h b{text-transform:uppercase;letter-spacing:.06em;font-weight:400}
`,
};
