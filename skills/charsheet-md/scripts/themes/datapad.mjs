// Datapad: a field terminal. Cut-corner panels, teal and amber on cool paper, mono figures.

export default {
  id: 'datapad',
  label: 'Datapad',
  mood: 'Cut-corner panels, teal and amber, monospaced figures. Science fiction and near-future play.',
  fonts: ['Chakra+Petch:wght@500;700', 'IBM+Plex+Mono:wght@400;500;600'],
  css: `
.theme-datapad{--paper:#eef3f2;--boxbg:#f8fbfa;--ink:#0c2b30;--muted:#4c6d71;--line:#0f6f6e;--accent:#0f7c7a;--amber:#d98200;--bw:.09em;--tk-r:.12em;
  --disp:"Chakra Petch","Eurostile","Arial Narrow",sans-serif;--label:"Chakra Petch","Eurostile","Arial Narrow",sans-serif;--body:"IBM Plex Mono","SF Mono",Menlo,monospace;--hand:"IBM Plex Mono","SF Mono",Menlo,monospace;--hand-size:1.05em}
.theme-datapad .page{background:linear-gradient(rgba(15,111,110,.07) .08em,transparent .08em) 0 0/100% 4mm,linear-gradient(90deg,rgba(15,111,110,.07) .08em,transparent .08em) 0 0/4mm 100%,var(--paper)}
.theme-datapad .doc-title{font-size:1.9em;font-weight:700;letter-spacing:.34em;text-transform:uppercase;text-align:start;padding:.2em .6em;background:var(--ink);color:#e9fffb;clip-path:polygon(0 0,calc(100% - 1.1em) 0,100% 100%,0 100%);border-inline-start:.5em solid var(--amber)}
.theme-datapad .rib{top:-.7em;left:0;font-weight:700;letter-spacing:.2em;text-transform:uppercase;font-size:.82em;color:#fff}
.theme-datapad .rib span{background:var(--accent);padding:.2em 1.4em .2em .8em;clip-path:polygon(0 0,100% 0,calc(100% - .7em) 100%,0 100%)}
.theme-datapad .box{border-radius:0 1.2em 0 1.2em;border-width:.09em;padding-top:1.5em}
.theme-datapad .ab{border-radius:0 .7em 0 .7em;background:#fff;height:2.4em}
.theme-datapad .ab-n{font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:.85em;color:var(--accent)}
.theme-datapad .ab-s{font-weight:600;font-size:1.2em}
.theme-datapad .ab-m{background:var(--ink);color:#e9fffb;font-weight:600;border-color:var(--ink)}
.theme-datapad .stat{border-radius:0 .8em 0 .8em;background:#fff}
.theme-datapad .stat i{font-weight:600;color:var(--amber);font-size:1.3em}
.theme-datapad .frame{border:.09em solid var(--accent);border-radius:0 1.2em 0 1.2em;background:repeating-linear-gradient(45deg,transparent 0 .4em,rgba(15,111,110,.07) .4em .8em)}
.theme-datapad .frame::before,.theme-datapad .frame::after{border-color:var(--amber)}
.theme-datapad .orn{display:none}
.theme-datapad .gr-h,.theme-datapad .sk-h{letter-spacing:.14em}
.theme-datapad .pw-h b{text-transform:uppercase;letter-spacing:.1em;color:var(--accent);font-weight:700}
.theme-datapad .pw-c{color:var(--amber);font-weight:600}
.theme-datapad .tk.on{background:var(--amber);border-color:var(--amber)}
.theme-datapad .cont-h{letter-spacing:.2em;text-transform:uppercase}
`,
};
