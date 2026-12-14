// Pulp: a four-colour comic page. Halftone yellow, thick black outlines, offset shadows,
// a burst-shaped title and loud lettering.

export default {
  id: 'pulp',
  label: 'Pulp comic',
  mood: 'Halftone yellow, thick outlines, offset shadows and loud lettering. Superheroes, pulp and fun tables.',
  fonts: ['Bangers', 'Comic+Neue:wght@400;700', 'Permanent+Marker'],
  css: `
.theme-pulp{--paper:#fff3b8;--boxbg:#fffdf0;--ink:#121212;--muted:#4a4a4a;--line:#121212;--accent:#d7261e;--bw:.17em;--tk-r:.2em;
  --disp:"Bangers","Impact","Arial Black",sans-serif;--label:"Comic Neue","Comic Sans MS",sans-serif;--body:"Comic Neue","Comic Sans MS","Noto Sans Arabic","Noto Sans JP",sans-serif;--hand:"Permanent Marker","Marker Felt",cursive;--hand-size:1.05em}
.theme-pulp .page{background:radial-gradient(circle,rgba(215,38,30,.22) .1em,transparent .13em) 0 0/1.6mm 1.6mm,var(--paper)}
.theme-pulp .page-in{gap:1.2em}
.theme-pulp .doc-title{font-size:2.6em;letter-spacing:.06em;color:#fff;-webkit-text-stroke:.05em var(--ink);paint-order:stroke fill;text-shadow:.07em .07em 0 var(--ink);transform:rotate(-2deg);background:var(--accent);padding:.05em .6em .1em;border:.12em solid var(--ink);width:max-content;max-width:100%;margin:0 auto;box-shadow:.14em .14em 0 var(--ink)}
.theme-pulp .rib{top:-.9em;left:.6em;font-size:1.15em;font-weight:400;letter-spacing:.05em;transform:rotate(-2deg)}
.theme-pulp .rib span{background:#ffd23f;border:.12em solid var(--ink);box-shadow:.12em .12em 0 var(--ink);padding:.05em .7em .1em}
.theme-pulp .box{border-radius:.5em;box-shadow:.25em .25em 0 var(--ink);padding-top:1.55em}
.theme-pulp .ab{border-radius:.4em;height:2.4em;background:#fff}
.theme-pulp .ab-n{font-family:var(--disp);font-size:1.1em;letter-spacing:.06em}
.theme-pulp .ab-s{font-size:1.15em}
.theme-pulp .ab-m{background:var(--accent);color:#fff;border-radius:0 .3em .3em 0;font-size:1.05em}
.theme-pulp .stat{border-radius:.5em;box-shadow:.15em .15em 0 var(--ink)}
.theme-pulp .stat b{font-family:var(--disp);font-weight:400;font-size:1.05em;letter-spacing:.05em}
.theme-pulp .f{border-bottom-width:.14em}
.theme-pulp .f b{font-family:var(--disp);font-size:1.05em;letter-spacing:.05em;font-weight:400}
.theme-pulp .frame{border:.17em solid var(--ink);border-radius:.4em;background:repeating-linear-gradient(-45deg,#fff 0 .5em,#ffe9a0 .5em 1em)}
.theme-pulp .frame::before,.theme-pulp .frame::after{border-color:var(--accent)}
.theme-pulp .orn{display:none}
.theme-pulp .pw-h b{font-family:var(--disp);font-weight:400;font-size:1.2em;letter-spacing:.05em}
.theme-pulp .pw{border-bottom-width:.1em;border-bottom-style:dashed}
.theme-pulp .gr,.theme-pulp .sk{border-bottom-width:.1em}
.theme-pulp .cont-h{font-size:1.8em;letter-spacing:.05em}
`,
};
