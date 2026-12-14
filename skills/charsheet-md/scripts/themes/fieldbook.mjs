// Field book: a naturalist's notebook. Garden-green ink, cream stock, small-caps headings
// between hairline rules, an italic fountain hand.

export default {
  id: 'fieldbook',
  label: 'Field book',
  mood: 'A naturalist notebook in green ink: small caps, hairline rules, italic hand. Quiet, literary, pastoral.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,700', 'Spectral:ital,wght@0,400;0,600;1,400'],
  css: `
.theme-fieldbook{--paper:#f7f3e6;--boxbg:transparent;--ink:#1d2a21;--muted:#5d7262;--line:#4b7253;--accent:#2d5d3b;--bw:.06em;
  --disp:"Cormorant Garamond","Garamond",Georgia,serif;--label:"Cormorant Garamond","Garamond",Georgia,serif;--body:"Spectral","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;--hand:"Cormorant Garamond","Garamond",Georgia,serif;--hand-size:1.3em}
.theme-fieldbook .page{background:linear-gradient(90deg,rgba(45,93,59,.1) 0,transparent 5mm),var(--paper)}
.theme-fieldbook .doc-title{font-size:2.4em;font-weight:700;font-variant:small-caps;letter-spacing:.12em;color:var(--accent);display:flex;align-items:center;gap:.5em;line-height:1}
.theme-fieldbook .doc-title::before,.theme-fieldbook .doc-title::after{content:"";flex:1;border-top:.06em solid var(--line);border-bottom:.06em solid var(--line);height:.22em}
.theme-fieldbook .f i{font-style:italic;font-weight:600}
.theme-fieldbook .f b{font-variant:small-caps;letter-spacing:.08em;font-size:1.05em}
.theme-fieldbook .rib{position:static;display:flex;align-items:center;gap:.6em;font-weight:700;font-variant:small-caps;letter-spacing:.14em;font-size:1.2em;color:var(--accent);margin:0 0 .5em}
.theme-fieldbook .rib::after{content:"";flex:1;border-top:.06em solid var(--line)}
.theme-fieldbook .rib span{padding:0}
.theme-fieldbook .box{padding:.6em .9em .6em;border-width:.06em;border-radius:0;outline:.06em solid var(--line);outline-offset:.22em}
.theme-fieldbook .ab{border-width:0 0 .06em 0;background:transparent;height:2.2em;grid-template-columns:1fr 2.3em 2.5em}
.theme-fieldbook .ab-n{font-variant:small-caps;letter-spacing:.08em;font-size:1.1em;font-weight:700}
.theme-fieldbook .ab-s{border:0;font-style:italic;font-weight:700;font-size:1.5em}
.theme-fieldbook .ab-m{border:0;border-radius:50%;border:.07em solid var(--accent);height:78%;aspect-ratio:1;margin:auto;color:var(--accent);font-weight:700;font-style:italic}
.theme-fieldbook .stat{border-width:.06em;border-radius:50%/36%;background:transparent}
.theme-fieldbook .stat b{font-variant:small-caps;letter-spacing:.1em;font-size:1em}
.theme-fieldbook .frame{border:.06em solid var(--line);outline:.06em solid var(--line);outline-offset:.25em;background:transparent}
.theme-fieldbook .orn{color:var(--line)}
.theme-fieldbook .tk{border-radius:50%;border-color:var(--accent)}
.theme-fieldbook .pw-h b{font-size:1.15em;font-weight:700;color:var(--accent)}
.theme-fieldbook .pw-k{font-style:italic;text-transform:none;letter-spacing:0;font-size:.9em}
.theme-fieldbook .cont-h{font-variant:small-caps;letter-spacing:.1em}
`,
};
