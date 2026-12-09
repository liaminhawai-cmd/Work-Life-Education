// Builds the paper booklet for each Work & Life Education module, and the
// answers-and-criteria sheet that goes with it:
//   booklets/<module>.html            print master (open it and print, or use the PDF)
//   booklets/<module>-booklet.pdf     A4, what students write in
//   booklets/<module>-answers.html    print master for the teacher's sheet
//   booklets/<module>-answers.pdf     answers, explanations and criteria, handed out
//                                     or projected only after students have committed
// Every word of content is read from the module itself (tools/wle-data.js), so the
// booklet and the screen cannot drift. Run from the repository root:
//   node tools/build-booklets.js            (all five)
//   node tools/build-booklets.js sleep-lab  (one)
// Needs Playwright with Chromium for the PDFs.
//
// The booklet follows the module step for step. Where the screen runs a mastery
// loop, the paper keeps the same loop by hand:
//   checkpoints  1st try box, then (if wrong) "re-read slide N" and a 2nd try box,
//                and the tally counts first tries and send-backs, as the report does
//   audit        Set A, score out of 5; under 4 (the module's 80%) means the reteach
//                box and Set B, exactly as the screen does
//   builders     tile bank with the module's own decoys, in a fixed shuffled order
//   writing      criteria are not in the booklet; they are on the answers sheet,
//                which the teacher gives out after the writing, as the screen opens
//                them only after something is written
// The booklet carries labels, never instructions. The teacher says how to use it;
// that is in the lesson plans.
const fs = require("fs"), path = require("path");
const { MODULES, load, strip, seededShuffle, answerOf, ROOT } = require("./wle-data");
const OUT = path.join(ROOT, "booklets");

const esc = t => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const L = i => "ABCDEFG"[i];
const lines = (n, cls = "") => `<div class="lines ${cls}" style="height:${n * 8.5}mm"></div>`;
const box = (lbl, w = "") => `<span class="abox" ${w ? `style="min-width:${w}"` : ""}><i>${lbl}</i></span>`;
const tick = t => `<span class="tick">☐ ${t}</span>`;

const CSS = accent => `
@page{size:A4;margin:13mm 14mm 14mm}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Segoe UI",Calibri,Arial,"Liberation Sans",sans-serif;font-size:10.2pt;line-height:1.4;color:#1f1f1f}
h1,h2,h3,.ser{font-family:Georgia,"Times New Roman","Liberation Serif",serif}
h1{font-size:26pt;color:#${accent};margin:0 0 2mm}
h2 .tl{float:right;font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:9.5pt;color:#1f1f1f;font-weight:700;padding-top:2mm}
h2 .tl .abox{height:7mm;min-width:13mm}
h2{font-size:15pt;color:#${accent};border-bottom:2px solid #${accent};padding-bottom:1mm;margin:0 0 3mm;break-after:avoid}
h3{font-size:11.5pt;margin:3mm 0 1.5mm;break-after:avoid}
.sec{break-before:page}
.sub{color:#6b6256;font-size:10pt}
.step{font-size:8.5pt;letter-spacing:.6px;text-transform:uppercase;color:#6b6256;font-weight:700;margin-bottom:1mm}
.namebar{display:flex;gap:6mm;margin:6mm 0 5mm}.namebar div{flex:1;border-bottom:1px solid #444;padding-bottom:1mm;font-size:9pt;color:#555}
.namebar div.n{flex:2.4}
.card{border:1px solid #b9b2a3;border-radius:2.5mm;padding:3mm 3.5mm;margin-bottom:3mm;break-inside:avoid}
.teach{border-left:3px solid #${accent};background:#f5f2ec;padding:2.5mm 3.5mm;margin:0 0 3mm;break-inside:avoid}
.teach ul{margin:1mm 0 0 5mm}
.lines{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(8.5mm - 1px),#9a958c calc(8.5mm - 1px),#9a958c 8.5mm);margin:1mm 0 2mm}
.jot{border:1.2px dashed #8a8478;border-radius:2mm;padding:1.5mm 3mm 0;margin:2mm 0 3mm;break-inside:avoid}
.jot .lab{font-size:8.5pt;font-weight:700;color:#6b6256;text-transform:uppercase;letter-spacing:.4px}
.abox{display:inline-block;border:1.3px solid #333;min-width:16mm;height:8mm;border-radius:1.2mm;vertical-align:middle;margin-right:2mm;position:relative}
.abox i{position:absolute;top:-3.2mm;left:0;font-size:7pt;font-style:normal;color:#6b6256;white-space:nowrap}
.ansrow{display:flex;align-items:flex-end;gap:2mm;margin-top:4.5mm;flex-wrap:wrap;font-size:8.5pt;color:#555}
.ansrow .arrow{padding-bottom:2mm}
.tick{display:inline-block;margin-right:5mm;font-size:9.5pt}
table{border-collapse:collapse;width:100%}
td,th{border:1px solid #8f897d;padding:1.6mm 2mm;vertical-align:top;text-align:left}
th{background:#efebe3;font-size:8.5pt;text-transform:uppercase;letter-spacing:.3px}
.wl td{font-size:9pt;padding:1.3mm 2mm}.wl .w{font-family:Georgia,serif;font-weight:700;font-size:11pt}
.wl .pos{color:#6b6256;font-size:8pt;font-style:italic}.wl .note{font-size:8pt;color:#4a463f;margin-top:1mm}
.parts code{font-family:Consolas,"Liberation Mono",monospace;font-weight:700;background:#efebe3;padding:0 1mm;border-radius:1mm}
.slide{border:1px solid #b9b2a3;border-radius:2.5mm;padding:2.2mm 3mm;margin-bottom:2mm;break-inside:avoid;font-size:9.5pt;line-height:1.33}
.slide .num{display:inline-block;background:#${accent};color:#fff;border-radius:1mm;padding:0 1.6mm;font-size:8.5pt;font-weight:700;margin-right:2mm}
.slide h3{display:inline;margin:0}
.slide .lead{margin:1.5mm 0}
.pts div{display:flex;gap:2mm;margin:1mm 0}.pts .b{flex:none;min-width:5mm;height:5mm;padding:0 1mm;border-radius:2.5mm;white-space:nowrap;border:1.2px solid #${accent};color:#${accent};font-weight:700;font-size:8pt;display:flex;align-items:center;justify-content:center}
.pull{border-left:3px solid #8b681e;background:#f6efdd;padding:1.5mm 3mm;margin-top:2mm;font-size:9.4pt}.pull b.l{display:block;font-size:8pt;text-transform:uppercase;letter-spacing:.4px;color:#8b681e}
.src{font-size:7.8pt;color:#6b6256;margin-top:1.2mm}
.q{border:1px solid #b9b2a3;border-radius:2.5mm;padding:2.5mm 3.5mm;margin-bottom:2.5mm;break-inside:avoid}
.q .qn{font-weight:700;color:#${accent};margin-right:1.5mm}
.q .tag{float:right;font-size:7.5pt;color:#6b6256;text-transform:uppercase;letter-spacing:.4px}
.opts{margin:1.5mm 0 0 0;list-style:none}.opts li{display:flex;gap:2mm;margin:.8mm 0}.opts .k{flex:none;width:5mm;height:5mm;border:1.1px solid #555;border-radius:50%;font-size:7.8pt;font-weight:700;display:flex;align-items:center;justify-content:center}
.tally{display:flex;gap:4mm;align-items:center;border:1.5px solid #${accent};border-radius:2.5mm;padding:4mm 3.5mm 2.5mm;margin:3mm 0;break-inside:avoid;font-weight:700}
.build{display:grid;grid-template-columns:1fr 1fr;gap:2.5mm}
.bcard{border:1px solid #b9b2a3;border-radius:2.5mm;padding:2mm 3mm;break-inside:avoid}
.bcard .m{font-weight:600}.bcard .meta{font-size:8pt;color:#6b6256}
.bank{display:flex;flex-wrap:wrap;gap:1.5mm;margin:2mm 0}.bank span{border:1.2px solid #555;border-radius:1.5mm;padding:.6mm 2mm;font-family:Consolas,"Liberation Mono",monospace;font-weight:700;font-size:9.5pt}
.slots{display:flex;gap:1.5mm;align-items:flex-end;margin-top:4mm}.slots span{flex:1;border-bottom:1.3px solid #333;height:7mm;font-size:7pt;color:#999}
.wordline{display:flex;gap:3mm;align-items:flex-end;margin-top:3mm;font-size:8.5pt;color:#555}.wordline .fill{flex:1;border-bottom:1.3px solid #333;height:6mm}
.route{font-size:8.5pt;font-weight:700;color:#${accent};margin:1mm 0 2mm}
.reteach{border:1.5px solid #8b681e;background:#fbf6ea;border-radius:2.5mm;padding:2.5mm 3.5mm;margin:2mm 0 3mm;break-inside:avoid}
.reteach .lab{font-weight:700;color:#8b681e;text-transform:uppercase;font-size:8.5pt;letter-spacing:.4px}
.reteach ul{margin:1mm 0 0 5mm}
.calc td{height:11mm}.test td{height:8.2mm;padding:1mm 2mm}.calc td.k{width:42%;font-weight:600;background:#f5f2ec}
.diary td{height:10.5mm}.diary th{font-size:7.5pt}
.sm{font-size:8.5pt;color:#6b6256}
.foot{font-size:7.8pt;color:#6b6256;margin-top:3mm}
.cols2{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.vote td{height:9mm}.vote td.s{font-size:8.6pt}.vote .who{font-weight:700}
.keytbl td{font-size:8.8pt}.keytbl td.k{white-space:nowrap;font-weight:700;width:14mm}
.crit{border:1px solid #b9b2a3;border-radius:2.5mm;padding:2.5mm 3.5mm;margin-bottom:2.5mm;break-inside:avoid}
.crit b{display:inline}
.help td{font-size:11pt;padding:2.5mm}.help td.n{font-weight:700;font-family:Georgia,serif}
`;

/* ------------------------------------------------------------------ shared parts */
function cover(d, extra = "") {
  return `<div class="step">Work &amp; Life Education · ${esc(d.session)} · Year 10</div>
<h1>${esc(d.name)}</h1>
<div class="namebar"><div class="n">Name</div><div>Class</div><div>Date</div></div>${extra}`;
}

function wordList(d, stepNo) {
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>Word list</h2>
<table class="wl"><tr><th style="width:23%">Word</th><th style="width:30%">Meaning</th><th>Parts</th></tr>
${d.WORDS.map(w => `<tr><td><div class="w">${esc(w.w)}</div><div class="pos">${esc(w.pos)}</div></td><td>${esc(w.meaning)}</td>
<td><div class="parts">${w.tiles.map(t => `<code>${esc(t[0])}</code> <i>${esc(t[1])}</i>`).join(" + ")}</div><div class="note">${w.note}</div></td></tr>`).join("")}
</table></section>`;
}

function slides(d, stepNo) {
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>The briefing</h2>
${d.SLIDES.map((s, i) => `<div class="slide"><span class="num">${i + 1}</span><h3>${s.title}</h3>
<p class="lead">${s.lead}</p>
<div class="pts">${s.pts.map(p => `<div><span class="b">${esc(p[0])}</span><span>${p[1]}</span></div>`).join("")}</div>
${s.pull ? `<div class="pull"><b class="l">${esc(s.pull.lbl)}</b>${s.pull.t}</div>` : ""}
${s.src ? `<div class="src">${s.src}</div>` : ""}</div>`).join("")}
</section>`;
}

function question(q, n, route) {
  const body = q.kind === "mcq"
    ? `<ul class="opts">${q.opts.map((o, i) => `<li><span class="k">${L(i)}</span><span>${o}</span></li>`).join("")}</ul>`
    : "";
  const unit = q.kind === "num" ? (q.unit ? " " + esc(q.unit) : "") : "";
  return `<div class="q">${route ? `<span class="tag">Slide ${route}</span>` : ""}<span class="qn">${n}</span>${q.q}${body}
<div class="ansrow">${box("1st try")}${unit ? `<span class="arrow">${unit}</span>` : ""}${box("✓ / ✗", "11mm")}
${route ? `<span class="arrow">✗ → slide ${route} →</span>${box("2nd try")}${box("✓ / ✗", "11mm")}` : `<span class="arrow">✗ →</span>${box("2nd try")}`}</div></div>`;
}

function checkpoints(d, stepNo) {
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>Checkpoints<span class="tl">First try ${box("", "13mm")} / ${d.SLIDES.length} &nbsp; Send-backs ${box("", "13mm")}</span></h2>
<div class="jot"><div class="lab">Stop and jot</div>${lines(2)}</div>
${d.SLIDES.map((s, i) => question(s.q, i + 1, i + 1)).join("")}</section>`;
}

function builders(d, stepNo) {
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>Word builders<span class="tl">Built clean ${box("", "13mm")} / ${d.WORDS.length}</span></h2>
<div class="build">${d.WORDS.map((w, i) => {
    const bank = seededShuffle(w.tiles.concat(w.decoys), w.w);
    return `<div class="bcard"><div class="m">${i + 1}. ${esc(w.meaning)}</div><div class="meta">${esc(w.pos)} · ${w.tiles.length} parts</div>
<div class="bank">${bank.map(t => `<span>${esc(t[0])}</span>`).join("")}</div>
<div class="slots">${w.tiles.map((_, k) => `<span>${k + 1}</span>`).join("")}</div>
<div class="wordline">Word<span class="fill"></span>${tick("clean")}</div></div>`;
  }).join("")}</div></section>`;
}

function audit(d, stepNo, title) {
  let n = 0;
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>${esc(title)}</h2>
${d.AUDIT.map((sec, si) => `<h3>Section ${si + 1}: ${esc(sec.title)}</h3>
<div class="teach">${sec.teach}</div>
<div class="step">Set A</div>
${sec.itemsA.map((q, k) => question(q, `${si + 1}.${k + 1}`)).join("")}
<div class="tally">Set A ${box("", "16mm")} / ${sec.itemsA.length} &nbsp; <span class="sm">4 or 5 → Section ${si + 2 <= d.AUDIT.length ? si + 2 : "done"} &nbsp;·&nbsp; 0 to 3 → reteach + Set B</span></div>
<div class="reteach"><div class="lab">Reteach</div>${sec.reteach}</div>
<div class="step">Set B</div>
${sec.itemsB.map((q, k) => question(q, `${si + 1}.${k + 1}B`)).join("")}
<div class="tally">Set B ${box("", "16mm")} / ${sec.itemsB.length}</div>`).join("")}
</section>`;
}

function writing(d, stepNo, title, marks) {
  return `<section class="sec"><div class="step">Step ${stepNo}</div><h2>${esc(title)}</h2>
${d.SCENARIO ? `<div class="teach">${esc(d.SCENARIO)}</div>` : ""}
${d.DECODE.map((x, i) => `<div class="card"><h3 style="margin-top:0">${i + 1}. ${esc(x.w)}</h3>${x.prompt ? `<p>${esc(x.prompt)}</p>` : ""}
${lines(x.prompt ? 5 : 5)}<div>${marks.map(tick).join("")}</div></div>`).join("")}
</section>`;
}

function report(d, rows, extra = "") {
  return `<section class="sec"><div class="step">Report</div><h2>My report</h2>
<table class="calc">${rows.map(r => `<tr><td class="k">${r}</td><td></td></tr>`).join("")}</table>${extra}</section>`;
}

/* ------------------------------------------------------------------ the five booklets */
function labBooklet(d) {
  const S = d.SLIDES.length, W = d.WORDS.length;
  const auditRows = d.AUDIT.flatMap((a, i) => [`Audit section ${i + 1}, Set A (${a.title}) &nbsp; / ${a.itemsA.length}`, `Section ${i + 1}: reteach used? Set B &nbsp; / ${a.itemsB.length}`]);
  const baseRows = [`Briefing, first try &nbsp; / ${S}`, "Send-backs", `Words built clean &nbsp; / ${W}`];
  const parts = [];

  if (d.id === "sleep-lab") {
    parts.push(cover(d), wordList(d, 1).replace('class="sec"', 'class=""'), slides(d, 2), checkpoints(d, 2), builders(d, 3));
    parts.push(`<section class="sec"><div class="step">Step 4</div><h2>Find your target</h2>
<table class="calc">
<tr><td class="k">I have to be awake by</td><td></td></tr>
<tr><td class="k">Sleep I'm aiming for (8 to 10 hours)</td><td></td></tr>
<tr><td class="k">Minutes I take to fall asleep</td><td></td></tr>
<tr><td class="k">Sleep I'm actually getting now</td><td></td></tr>
</table><h3>Work back from the wake time</h3>
<table class="calc">
<tr><td class="k">Asleep by = wake − sleep I'm aiming for</td><td></td></tr>
<tr><td class="k">Lights out = asleep by − minutes to fall asleep</td><td></td></tr>
<tr><td class="k">Wind-down = lights out − 60 minutes</td><td></td></tr>
<tr><td class="k">Shortfall = aiming for − actually getting</td><td></td></tr>
<tr><td class="k">Sleep debt by Friday = shortfall × 5</td><td></td></tr>
</table>
<div class="jot"><div class="lab">Turn and talk</div>${lines(3)}</div></section>`);
    parts.push(audit(d, 5, "Sleep audit"));
    parts.push(report(d, [...baseRows, "Lights out, school nights", ...auditRows]));
    parts.push(`<section class="sec"><div class="step">Homework · seven nights</div><h2>Sleep diary</h2>
<table class="calc" style="margin-bottom:3mm"><tr><td class="k">My target: wind-down · lights out · asleep by · wake</td><td></td></tr></table>
<table class="diary"><tr><th style="width:13%">Night</th><th>Lights out</th><th>Mins to fall asleep (latency)</th><th>Times woken</th><th>Wake time</th><th>Hours slept</th><th>Screens in the final hour? Y/N</th><th>Caffeine after 3pm? Y/N</th></tr>
${[1, 2, 3, 4, 5, 6, 7].map(i => `<tr><td><b>Night ${i}</b><br><span class="sm">date</span></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}</table>
<p class="sm" style="margin-top:2mm"><b>Hours slept</b> = wake time − lights out − minutes to fall asleep.</p>
<h3>End of the week</h3>
<div class="card">1. What was your average sleep, and how many nights fell inside the 8–10 hour range?${lines(1)}</div>
<div class="card">2. Compare your latency on nights with screens in the final hour against nights without. What do your own numbers show — and what would make that comparison stronger evidence?${lines(3)}</div>
<div class="card">3. Name <b>one</b> change for next week, say which mechanism it targets (body clock, sleep pressure, or environment), and state what you expect to see in the diary if it works.${lines(2)}</div>
</section>`);
  }

  if (d.id === "purple-lab") {
    parts.push(cover(d, `<div class="card"><h3 style="margin-top:0">Before: LGBTQIA+, letter by letter</h3>${lines(6)}</div>`));
    parts.push(wordList(d, 1), slides(d, 2), checkpoints(d, 2), builders(d, 3));
    parts.push(writing(d, 4, "Decode an unseen word", ["did all three things", "partly", "the near-miss"]));
    parts.push(audit(d, 5, "Evidence audit"));
    parts.push(report(d, [...baseRows, "Decode: self-marks", ...auditRows],
      `<div class="card" style="margin-top:3mm"><h3 style="margin-top:0">After: LGBTQIA+, letter by letter</h3>${lines(6)}</div>
<div class="jot"><div class="lab">Before and after: what changed?</div>${lines(3)}</div>`));
  }

  if (d.id === "stress-lab") {
    parts.push(cover(d, `<div class="card"><h3 style="margin-top:0">Before: ways someone your age could cope when stress gets too much</h3>${lines(7)}</div>`));
    parts.push(wordList(d, 1), slides(d, 2), checkpoints(d, 2), builders(d, 3));
    parts.push(writing(d, 4, "Work it through", ["met the criteria", "partly", "the near-miss"]));
    parts.push(audit(d, 5, "Stress audit"));
    parts.push(report(d, [...baseRows, "Work it through: self-marks", ...auditRows],
      `<div class="card" style="margin-top:3mm"><h3 style="margin-top:0">After: ways to cope, now</h3>${lines(6)}</div>
<div class="jot"><div class="lab">Before and after: what's new on the list?</div>${lines(2)}</div>`));
  }

  if (d.id === "study-lab") {
    const cues = ["rec", "rer"].flatMap(k => d.PAIRS[k].map(p => ({ k, sw: p[0] })));
    const test = (seed, lab) => {
      const order = seededShuffle(cues, seed);
      return `<table class="calc test"><tr><th style="width:26%">Swahili</th><th>English</th><th style="width:12%">List</th><th style="width:10%">✓</th></tr>
${order.map(c => `<tr><td class="ser"><b>${esc(c.sw)}</b></td><td></td><td>${c.k === "rec" ? "1" : "2"}</td><td></td></tr>`).join("")}</table>
<div class="tally">${lab}: List 1 ${box("", "14mm")} / 10 &nbsp;&nbsp; List 2 ${box("", "14mm")} / 10</div>`;
    };
    parts.push(cover(d, `<div class="card"><h3 style="margin-top:0">How I usually study for a test</h3>${lines(4)}</div>
<div class="card"><h3 style="margin-top:0">Prediction: which list will I remember better?</h3>${Object.values({ rer: "Reading three times", rec: "Reading once, then recalling", same: "About the same" }).map(tick).join("")}</div>
<div class="card"><h3 style="margin-top:0">List 1: recall</h3>
<table class="calc"><tr><th style="width:30%">Swahili</th><th>English</th><th style="width:12%">✓</th></tr>
${d.PAIRS.rec.map(p => `<tr><td class="ser"><b>${esc(p[0])}</b></td><td></td><td></td></tr>`).join("")}</table></div>`));
    parts.push(`<section class="sec"><div class="step">Step 1 · The experiment</div><h2>First test</h2>${test("first test", "First test")}</section>`);
    parts.push(slides(d, 2), checkpoints(d, 2), wordList(d, 3), builders(d, 4));
    parts.push(writing(d, 5, "Work it through", ["met the criteria", "partly", "the near-miss"]));
    parts.push(audit(d, 6, "Study audit"));
    parts.push(`<section class="sec"><div class="step">Step 7 · End of the lesson</div><h2>Test again</h2>${test("test again", "Test again")}
<div class="jot"><div class="lab">Stop and jot: what did the two tests show? What might a test next week show?</div>${lines(3)}</div></section>`);
    parts.push(report(d, ["Prediction", "First test: List 1 (recall) / 10 · List 2 (reread) / 10", "Test again: List 1 / 10 · List 2 / 10",
      ...baseRows, "Work it through: self-marks", ...auditRows]));
  }
  return parts.join("\n");
}

function redFlagsBooklet(d) {
  const V = d.VERDICT;
  return [
    cover(d, `<h3>Our agreement for this topic</h3><table>${d.AGREE.map((a, i) => `<tr><td style="width:7mm"><b>${i + 1}</b></td><td><b>${esc(a[0])}</b> ${esc(a[1])}</td></tr>`).join("")}</table>`),
    `<section class="sec"><div class="step">1 · Sort</div><h2>Green or red?</h2>
<table class="vote"><tr><th style="width:23%">Card</th><th>What happens</th><th style="width:12%">My vote G / R</th><th style="width:17%">After the reveal</th></tr>
${d.CARDS.map((c, i) => `<tr><td><span class="who">${i + 1}. ${esc(c.who)}</span><br><span class="sm">${esc(c.short)}</span></td><td class="s">${esc(c.story)}</td><td></td><td></td></tr>`).join("")}</table>
<p class="sm" style="margin-top:2mm">${Object.values(V).map(v => esc(v.lbl)).join(" · ")}</p></section>`,
    `<section class="sec"><div class="step">2 · Turn and talk</div><h2>Where does it change?</h2><div class="cols2">
${d.TALK.map((t, i) => `<div class="card"><h3 style="margin-top:0">${i + 1}. ${esc(t.title)}</h3><p>${esc(t.q)}</p>${lines(3)}</div>`).join("")}</div></section>`,
    `<section class="sec"><div class="step">3 · Article</div><h2>Are you in a toxic relationship?</h2><p class="sm">ReachOut Australia</p>
${d.ARTICLE.map((a, i) => `<div class="slide"><span class="num">${i + 1}</span><h3>${esc(a.title)}</h3>
<div class="pts" style="margin-top:1.5mm">${a.pts.map(p => `<div><span class="b">•</span><span>${p}</span></div>`).join("")}
${a.keep ? a.keep.map(k => `<div style="margin-left:7mm"><span class="b">–</span><span>${esc(k)}</span></div>`).join("") : ""}</div>
${a.redline ? `<div class="pull">${a.redline}</div>` : ""}</div>`).join("")}
<div class="jot"><div class="lab">Stop and jot</div>${lines(3)}</div></section>`,
    `<section class="sec"><div class="step">4 · Video</div><h2>Pause and predict</h2>
${d.STOPS.map((s, i) => `<div class="card"><h3 style="margin-top:0">Stop ${i + 1}</h3><p>${esc(s.q)}</p>${lines(2)}</div>`).join("")}</section>`,
    `<section class="sec"><div class="step">5 · Reflection</div><h2>Tess and Rory</h2>
<div class="teach">${esc(d.REFLECT.scenario)}</div>
${d.REFLECT.qs.map((q, i) => `<div class="card">${i + 1}. ${esc(q)}${lines(i === 1 ? 5 : 4)}</div>`).join("")}
<div class="jot"><div class="lab">${esc(d.REFLECT.priv)}</div>${lines(2)}</div></section>`,
    `<section class="sec"><div class="step">6 · Help</div><h2>Where to get help</h2>
<table class="help">${d.HELP.map(h => `<tr><td>${esc(h[0])}</td><td class="n">${esc(h[1])}</td></tr>`).join("")}</table></section>`
  ].join("\n");
}

/* ------------------------------------------------------------------ answers sheet */
function answers(d) {
  const keyRows = (items, pre) => items.map((q, k) => `<tr><td class="k">${pre(k)}</td><td><b>${esc(answerOf(q))}</b><div class="sm" style="color:#333">${q.explain}</div></td></tr>`).join("");
  if (d.id === "red-flags") {
    return `<div class="step">Work &amp; Life Education · ${esc(d.session)} · Teacher</div><h1>${esc(d.name)}: the reveal</h1>
<table class="keytbl"><tr><th>Card</th><th>Verdict and why</th></tr>
${d.CARDS.map((c, i) => `<tr><td class="k">${i + 1}. ${esc(c.who)}</td><td><b>${esc(d.VERDICT[c.v].lbl)}</b><div class="sm" style="color:#333">${esc(c.why)}</div><div class="sm">${esc(c.src)}</div></td></tr>`).join("")}</table>
<h2 style="margin-top:5mm">Turn and talk: the two ends of each</h2>
<table class="keytbl"><tr><th>Topic</th><th>Okay</th><th>Not okay</th></tr>${d.TALK.map(t => `<tr><td class="k">${esc(t.title)}</td><td>${esc(t.ok)}</td><td>${esc(t.no)}</td></tr>`).join("")}</table>`;
  }
  return `<div class="step">Work &amp; Life Education · ${esc(d.session)} · Hand out or project after students commit</div><h1>${esc(d.name)}: answers and criteria</h1>
<h2>Checkpoints</h2><table class="keytbl">${keyRows(d.SLIDES.map(s => s.q), k => k + 1)}</table>
<h2 style="margin-top:4mm">Word builders</h2><table class="keytbl">${d.WORDS.map((w, i) => `<tr><td class="k">${i + 1}</td><td><b>${esc(w.w)}</b> = ${w.tiles.map(t => `<code>${esc(t[0])}</code>`).join(" + ")}<div class="sm" style="color:#333">${w.note}</div></td></tr>`).join("")}</table>
${d.DECODE ? `<h2 class="sec">${d.id === "purple-lab" ? "Decode an unseen word" : "Work it through"}: criteria</h2>${d.SCENARIO ? `<div class="teach">${esc(d.SCENARIO)}</div>` : ""}
${d.DECODE.map((x, i) => `<div class="crit"><h3 style="margin-top:0">${i + 1}. ${esc(x.w)}</h3>${x.crit.replace(/<b>The near-miss/, "<br><b>The near-miss")}</div>`).join("")}` : ""}
<h2 class="sec">Audit</h2>
${d.AUDIT.map((a, si) => `<h3>Section ${si + 1}: ${esc(a.title)}</h3><table class="keytbl">${keyRows(a.itemsA, k => `${si + 1}.${k + 1}`)}${keyRows(a.itemsB, k => `${si + 1}.${k + 1}B`)}</table>`).join("")}`;
}

/* ------------------------------------------------------------------ write */
const page = (d, title, body) => `<!DOCTYPE html>
<!-- Generated by Work-Life-Education/tools/build-booklets.js from ${d.id}/index.html. Edit the module or the builder, not this file. -->
<html lang="en-AU"><head><meta charset="UTF-8"><title>${esc(title)}</title><style>${CSS(d.colour)}</style></head><body>
${body}
<p class="foot">${esc(d.name)} · Work &amp; Life Education · paper version of the online module. General information only — not individual medical advice.</p>
</body></html>`;

async function main() {
  const only = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  for (const m of MODULES) {
    if (only.length && !only.includes(m.id)) continue;
    const d = load(m.id);
    const jobs = [
      [`${m.id}.html`, `${m.id}-booklet.pdf`, page(d, `${d.name} booklet`, m.id === "red-flags" ? redFlagsBooklet(d) : labBooklet(d))],
      [`${m.id}-answers.html`, `${m.id}-answers.pdf`, page(d, `${d.name} answers`, answers(d))]
    ];
    for (const [html, pdf, src] of jobs) {
      fs.writeFileSync(path.join(OUT, html), src);
      const p = await browser.newPage();
      await p.goto("file://" + path.join(OUT, html));
      await p.pdf({ path: path.join(OUT, pdf), format: "A4", preferCSSPageSize: true, printBackground: true });
      const pages = (fs.readFileSync(path.join(OUT, pdf), "latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
      console.log(`${pdf}: ${pages} pages`);
      await p.close();
    }
  }
  await browser.close();
}
main().catch(e => { console.error(e); process.exit(1); });
