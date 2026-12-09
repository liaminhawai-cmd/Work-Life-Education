// The paper version of each module: a slide deck to teach from and a thin booklet
// to write in.
//   paper/<module>-slides.pptx    the lesson, slide by slide, answers on reveal slides
//                                 and the full module text in the speaker notes
//   paper/<module>-booklet.pdf    A4, double-sided: the prompts and the spaces students
//                                 write in, keyed to the slides (Jot 1, Q4, Exit 2 ...).
//                                 No answers, and nothing recalled shares a page with
//                                 what it recalls.
//   paper/<module>-booklet-pages.json  section -> page, for the lesson plans' links
//   paper/<module>-booklet.html   its print master
// Slide cues and prompts: tools/paper-lessons.js. Everything else is read from the
// module (tools/wle-data.js). Run from the repository root:
//   node tools/build-paper.js [module ...]      (needs pptxgenjs and Playwright)
const fs = require("fs"), path = require("path");
const PptxGenJS = require("pptxgenjs");
const { MODULES, load, strip, ROOT } = require("./wle-data");
const LESSONS = require("./paper-lessons");
const OUT = path.join(ROOT, "paper");

const INK = "1F1F1F", MUTED = "6B6256", LINE = "D8CFBB", PAPER = "FBF7EE", GOOD = "2F6A3E";
const TYPE = { prefix: ["2E75B6", "prefix"], root: ["548235", "root"], suffix: ["C55A11", "suffix"] };
const typeOf = f => f.endsWith("-") ? "prefix" : f.startsWith("-") ? "suffix" : "root";
const L = i => "ABCDEFG"[i];
const one = s => strip(s).replace(/\s*\n\s*/g, " ");
const fit = (t, big, small, at) => t.length > at ? small : big;   // shrink long text, rather than trust autofit

/* ================================================================ slides */
function deck(d) {
  const p = new PptxGenJS(); p.layout = "LAYOUT_16x9"; p.title = d.name; p.company = "Work and Life Education"; p.author = "";
  const A = d.colour.toUpperCase();
  const H = { fontFace: "Georgia", color: INK }, B = { fontFace: "Calibri", color: INK };
  let n = 0;
  function slide(label, o = {}) {
    const s = p.addSlide(); n++;
    s.background = { color: o.dark ? "15171A" : "FFFFFF" };
    if (!o.dark) s.addShape(p.ShapeType.rect, { x: 0, y: 0, w: 0.12, h: 5.625, fill: { color: A }, line: { color: A } });
    if (label) s.addText(label.toUpperCase(), { x: 0.45, y: 0.22, w: 8, h: 0.3, fontFace: "Calibri", fontSize: 11, bold: true, charSpacing: 1, color: o.dark ? "9AA0A6" : MUTED });
    s.addText(`${d.name} · ${n}`, { x: 7.4, y: 5.25, w: 2.4, h: 0.25, fontFace: "Calibri", fontSize: 9, color: o.dark ? "5F6368" : "A59C8E", align: "right" });
    return s;
  }
  const title = (s, t, o = {}) => s.addText(t, { x: 0.45, y: o.y ?? 0.5, w: 9.1, h: o.h ?? 0.8, ...H, fontSize: o.size ?? 30, bold: true, color: o.color ?? INK, valign: "top" });
  const bullets = (s, items, o = {}) => s.addText(items.map(t => ({ text: t, options: { bullet: { indent: 18 }, paraSpaceAfter: o.gap ?? 10 } })),
    { x: 0.55, y: o.y ?? 1.45, w: o.w ?? 9, h: o.h ?? 3.6, ...B, fontSize: o.size ?? 24, valign: "top" });
  const prompt = (kind, text, where, notes) => {
    const s = slide(kind + (where ? ` · booklet: ${where}` : ""), { dark: kind.startsWith("Stop and jot") });
    const dark = kind.startsWith("Stop and jot");
    s.addText(text, { x: 0.8, y: 1.3, w: 8.4, h: 3, fontFace: "Georgia", fontSize: fit(text, 34, 28, 90), bold: true, color: dark ? "FFFFFF" : INK, valign: "middle" });
    if (notes) s.addNotes(notes);
    return s;
  };

  /* --- words: parts → meaning, check, cover and jot --- */
  function partsSlides(words, first, batchNo) {
    const s = slide(`Words ${batchNo} · booklet: Words`);
    title(s, "What must each word mean?", { size: 24, y: 0.45, h: 0.5 });
    const top = 1.15, rh = Math.min(1.0, 3.9 / words.length);
    words.forEach((w, i) => {
      const y = top + i * rh;
      s.addText(`${first + i + 1}  ${w.w}`, { x: 0.45, y, w: 2.75, h: rh * 0.5, fontFace: "Georgia", fontSize: w.w.length > 12 ? 15 : 17, bold: true, color: INK, valign: "middle" });
      let x = 3.25;
      const want = w.tiles.map(([f, g]) => Math.max(0.8, f.length * 0.17 + 0.35, Math.min(g.length, 26) * 0.088 + 0.2));
      const scale = Math.min(1, (9.75 - 3.25 - 0.1 * (want.length - 1)) / want.reduce((a, b) => a + b, 0));
      w.tiles.forEach(([f, g], ti) => {
        const [col] = TYPE[typeOf(f)], tw = want[ti] * scale;
        s.addShape(p.ShapeType.roundRect, { x, y: y + 0.04, w: tw, h: 0.4, fill: { color: col }, line: { color: col }, rectRadius: 0.06 });
        s.addText(f, { x, y: y + 0.04, w: tw, h: 0.4, fontFace: "Consolas", fontSize: 15, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
        s.addText(g, { x, y: y + 0.46, w: tw, h: rh - 0.5, fontFace: "Calibri", fontSize: 12, color: MUTED, align: "center", valign: "top", margin: 0 });
        x += tw + 0.1;
      });
    });
    s.addText([["prefix", "2E75B6"], ["root", "548235"], ["suffix", "C55A11"]].map(([t, c]) => ({ text: `■ ${t}   `, options: { color: c } })),
      { x: 0.45, y: 5.18, w: 4, h: 0.3, fontFace: "Calibri", fontSize: 11, bold: true });
    s.addNotes(`Students write the meaning in their own words from the parts, before the check slide. Model the first one aloud: name each part, then put them together.\n\n` +
      words.map(w => `${w.w}: ${w.tiles.map(t => `${t[0]} (${t[1]})`).join(" + ")}. ${strip(w.note)}`).join("\n\n"));
    const c = slide(`Words ${batchNo} · check`);
    title(c, "Check: tick it, or fix it", { size: 24, y: 0.45, h: 0.5 });
    c.addTable(words.map((w, i) => [{ text: `${first + i + 1}  ${w.w}`, options: { bold: true, fontFace: "Georgia", fontSize: 15 } },
      { text: w.meaning, options: { fontSize: 16 } }]), { x: 0.45, y: 1.15, w: 9.1, colW: [2.6, 6.5], fontFace: "Calibri", color: INK,
      border: { type: "solid", pt: 0.75, color: LINE }, rowH: Math.min(0.72, 3.8 / words.length), valign: "middle" });
    c.addNotes(words.map(w => `${w.w}: ${strip(w.note)}`).join("\n\n"));
  }
  function coverJot(words, where, when) {
    const s = slide(`Cover and jot · booklet: ${where}`, { dark: true });
    s.addText(when, { x: 0.8, y: 0.65, w: 8.4, h: 0.6, fontFace: "Georgia", fontSize: 24, bold: true, color: "FFFFFF" });
    s.addText(words.map(w => ({ text: w.w, options: { breakLine: true } })), { x: 0.8, y: 1.45, w: 8.4, h: 3.4, fontFace: "Georgia", fontSize: 30, color: "FFFFFF", paraSpaceAfter: 6 });
    s.addNotes("Screen shows the words only. Students write each meaning from memory, no talking, about two minutes. Then the check slide.");
    const c = slide(`Cover and jot · check`);
    title(c, "Check: tick it, or fix it", { size: 24, y: 0.45, h: 0.5 });
    c.addTable(words.map(w => [{ text: w.w, options: { bold: true, fontFace: "Georgia", fontSize: 16 } }, { text: w.meaning, options: { fontSize: 15 } }]),
      { x: 0.45, y: 1.2, w: 9.1, colW: [2.6, 6.5], fontFace: "Calibri", color: INK, border: { type: "solid", pt: 0.75, color: LINE }, rowH: 0.7, valign: "middle" });
  }

  /* --- questions and answers --- */
  function question(tag, q, where, notes) {
    const s = slide(`${tag} · booklet: ${where}`);
    const qt = one(q.q);
    const qh = qt.length > 190 ? 1.45 : qt.length > 110 ? 1.2 : 0.9;
    s.addText(qt, { x: 0.45, y: 0.6, w: 9.1, h: qh, ...B, fontSize: fit(qt, 22, 18, 150), bold: true, valign: "top" });
    if (q.kind === "mcq") {
      const longest = Math.max(...q.opts.map(o => one(o).length));
      s.addText(q.opts.map((o, i) => ({ text: `${L(i)}   ${one(o)}`, options: { breakLine: true, paraSpaceAfter: 9 } })),
        { x: 0.6, y: 0.75 + qh, w: 8.9, h: 4.35 - qh, ...B, fontSize: longest > 110 ? 14 : longest > 70 ? 16 : 18, valign: "top" });
    } else s.addText(`Answer in ${q.unit || "a number"}.`, { x: 0.6, y: 2.2, w: 8.9, h: 0.5, ...B, fontSize: 18, color: MUTED });
    s.addNotes((notes ? notes + "\n\n" : "") + "Everyone writes a first try in the booklet before anyone answers. Then fingers up (A=1 to D=4), and the answer slide.");
  }
  function answer(tag, q, where) {
    const s = slide(`${tag} · answer`);
    const right = q.kind === "mcq" ? `${L(q.a)}   ${one(q.opts[q.a])}` : `${q.a}${q.unit ? " " + q.unit : ""}`;
    s.addText("✓  " + right, { x: 0.45, y: 0.6, w: 9.1, h: 1.2, ...B, fontSize: fit(right, 24, 19, 90), bold: true, color: GOOD, valign: "top" });
    const why = one(q.explain);
    s.addText(why, { x: 0.45, y: 1.9, w: 9.1, h: 3.1, ...B, fontSize: fit(why, 20, 16, 260), valign: "top" });
    s.addNotes(`Wrong? In the booklet's Fix column, write the right answer and the reason in a few words. ${where}`);
  }
  return { p, slide, title, bullets, prompt, partsSlides, coverJot, question, answer, H, B, A };
}

function labDeck(d) {
  const T = LESSONS[d.id], D = deck(d), { p } = D;
  const byWord = w => d.WORDS.find(x => x.w === w);
  // Title
  const t = D.slide(`Work & Life Education · ${d.session}`);
  D.title(t, d.name, { size: 44, y: 1.6, h: 1, color: D.A });
  t.addText("Booklet and pen out", { x: 0.45, y: 2.75, w: 9, h: 0.5, ...D.B, fontSize: 20, color: MUTED });
  // Study Lab: the experiment comes first
  if (d.id === "study-lab") {
    D.prompt("Do now", T.doNow + "\n\nThen tick your prediction: which list will you remember better?", "Do now");
    const phase = (lab, t, list, secs, notes) => {
      const s = D.slide(`${lab} · ${secs ? Math.round(secs / 60 * 10) / 10 + " min" : ""}`);
      D.title(s, t, { size: 26, y: 0.5, h: 0.6 });
      if (list) s.addTable(list.map(pr => [{ text: pr[0], options: { bold: true, fontFace: "Georgia" } }, { text: pr[1] }]),
        { x: 1.5, y: 1.25, w: 7, colW: [3.5, 3.5], fontSize: 17, fontFace: "Calibri", color: INK, border: { type: "solid", pt: 0.75, color: LINE }, rowH: 0.37 });
      s.addNotes(notes);
    };
    phase("Experiment", "List 1. Read these.", d.PAIRS.rec, 60, "60 seconds, then the next slide. Use a timer.");
    D.prompt("Experiment · 90 seconds", "List 1. Write the English for each word from memory.", "List 1 recall", "90 seconds. Screen shows no words.");
    phase("Experiment", "List 1. Check your answers.", d.PAIRS.rec, 30, "30 seconds.");
    ["Read these.", "Read them again.", "Read them one more time."].forEach(x => phase("Experiment", "List 2. " + x, d.PAIRS.rer, 60, "60 seconds each, three times. Same total time as List 1: three minutes."));
    D.prompt("Experiment · 2 minutes", "Count backwards from 300 in threes.", "", "Two minutes. Out loud, in your head, or on paper.");
    D.prompt("Experiment", "First test. Write the English for every word.", "First test", "Then students score each list out of 10. Ask them not to look at the Swahili words again before the end of the lesson.");
  } else {
    D.prompt("Do now", T.doNow, "Do now", "Silent, about three minutes. Guesses are fine. This comes back at the end.");
  }
  // Words
  const W = d.WORDS, nb = Math.ceil(W.length / 4);
  for (let b = 0, i = 0; b < nb; b++) { const k = Math.ceil((W.length - i) / (nb - b)); D.partsSlides(W.slice(i, i + k), i, b + 1); i += k; }
  const recall = T.recall.map(byWord);
  D.coverJot(recall, "Cover and jot 1", "Write what each word means.");
  // Briefing, in chunks
  let qn = 0;
  T.chunks.forEach((chunk, ci) => {
    chunk.forEach(i => {
      const sl = d.SLIDES[i], s = D.slide(`Briefing · ${i + 1} of ${d.SLIDES.length}`);
      const long = one(sl.title).length > 32;
      D.title(s, one(sl.title), { size: 30, y: 0.55, h: long ? 1.25 : 0.8 });
      D.bullets(s, T.cues[i], { size: T.cues[i].length > 3 ? 21 : 24, y: long ? 1.95 : 1.5, h: long ? 3.2 : 3.6 });
      s.addNotes([one(sl.lead), ...sl.pts.map(x => `${x[0]}: ${one(x[1])}`), sl.pull ? `${sl.pull.lbl}: ${one(sl.pull.t)}` : "", sl.src ? `Source: ${one(sl.src)}` : ""].filter(Boolean).join("\n\n"));
      if (T.talk[i]) D.prompt("Turn and talk", T.talk[i], "", "About a minute in pairs, then cold call two pairs.");
    });
    D.prompt("Stop and jot · screen off", T.jots[ci], `Jot ${ci + 1}`, "Screen dark. Two minutes, from memory, no talking. Students check against the next questions and answers.");
    const tags = chunk.map(i => { qn++; return [i, qn]; });
    tags.forEach(([i, k]) => D.question(`Q${k}`, d.SLIDES[i].q, `Q${k}`));
    tags.forEach(([i, k]) => D.answer(`Q${k}`, d.SLIDES[i].q, `Re-teach from briefing slide ${i + 1} if many missed it.`));
  });
  // The task
  if (d.id === "sleep-lab") {
    const s = D.slide("Find your target · booklet: My target");
    D.title(s, "Work back from your wake time", { size: 28 });
    D.bullets(s, ["Asleep by = wake time − sleep you need", "Lights out = asleep by − minutes to fall asleep", "Wind-down = lights out − 1 hour", "Sleep debt by Friday = nightly shortfall × 5"], { size: 22 });
    const m = D.slide("Find your target · worked example");
    D.title(m, "Wake 6.45am · 9 hours · 25 minutes to fall asleep", { size: 24 });
    D.bullets(m, ["Asleep by 9.45pm", "Lights out 9.20pm", "Wind-down 8.20pm"], { size: 26 });
    m.addNotes("Model it on the board before showing this. Forgetting the 25 minutes is the common error: it costs half an hour a night.");
    D.prompt("Turn and talk", "What would you have to change to hit your lights-out time on a school night?", "");
  } else {
    const task = d.id === "purple-lab" ? "Decode an unseen word" : "Work it through";
    const s = D.slide(`${task} · booklet: ${task}`);
    D.title(s, task, { size: 28 });
    if (d.SCENARIO) s.addText(d.SCENARIO, { x: 0.55, y: 1.3, w: 9, h: 1.3, ...D.B, fontSize: 17, italic: true, valign: "top" });
    D.bullets(s, d.DECODE.map((x, i) => `${i + 1}. ${x.w}${x.prompt ? ": " + x.prompt : ""}`), { y: d.SCENARIO ? 2.6 : 1.5, size: d.SCENARIO ? 16 : 30, h: 2.5, gap: 6 });
    s.addNotes(d.id === "purple-lab" ? "Never taught, but every part was. Students write what each word must mean, naming the parts. Criteria only after they've written." : "Students write all three before the criteria slides.");
    d.DECODE.forEach((x, i) => {
      const c = D.slide(`${task} · criteria ${i + 1} · self-mark in the booklet`);
      D.title(c, `${i + 1}. ${x.w}`, { size: 26, y: 0.5, h: 0.6 });
      const parts = one(x.crit).split(/(?=The near-miss)/);
      c.addText(parts[0].trim(), { x: 0.45, y: 1.25, w: 9.1, h: 2.4, ...D.B, fontSize: fit(parts[0], 19, 16, 300), valign: "top" });
      if (parts[1]) c.addText(parts[1].trim(), { x: 0.45, y: 3.7, w: 9.1, h: 1.4, ...D.B, fontSize: 17, color: "A83232", valign: "top" });
    });
  }
  // Exit check, then reteach and again
  const ex = T.exit;
  D.prompt("Exit check", "On your own. First try only.", "Exit check", "Four questions from the module's audit. Mark together after all four.");
  ex.forEach(([sec, k], j) => D.question(`Exit ${j + 1}`, d.AUDIT[sec].itemsA[k], `Exit ${j + 1}`));
  ex.forEach(([sec, k], j) => D.answer(`Exit ${j + 1}`, d.AUDIT[sec].itemsA[k], ""));
  const secs = [...new Set(ex.map(e => e[0]))];
  secs.forEach(sec => {
    const a = d.AUDIT[sec], items = one(a.reteach).split("•").map(x => x.trim()).filter(Boolean);
    const halves = items.join(" ").length > 380 ? [items.slice(0, Math.ceil(items.length / 2)), items.slice(Math.ceil(items.length / 2))] : [items];
    let s;
    halves.forEach((h, hi) => {
      s = D.slide(`Reteach · only if under 80% on this section`);
      D.title(s, one(a.title) + (halves.length > 1 ? ` (${hi + 1} of 2)` : ""), { size: 26, y: 0.5, h: 0.6 });
      D.bullets(s, h, { size: h.join(" ").length > 300 ? 16 : 18, y: 1.25, h: 3.9, gap: 8 });
    });
    s.addNotes("Skip this and the next questions if 80% or more of the class got this section right. This is the module's reteach rule, run by hand.");
    ex.filter(e => e[0] === sec).forEach(([, k], j) => {
      const q = a.itemsB[k], tag = `Again ${sec + 1}.${j + 1}`;
      D.question(tag, q, `Again`); D.answer(tag, q, "");
    });
  });
  // Close
  D.coverJot(recall, "Cover and jot 2", "Again, from memory.");
  if (d.id === "study-lab") D.prompt("Test again", "Same words, new order. Then score each list out of 10.", "Test again", "Ask: which list won now? What might a test next week show? What could make this test unfair? (List 1 always goes first; the lists are the same for everyone.)");
  if (d.id === "purple-lab" || d.id === "stress-lab") D.prompt("Before and after", d.id === "purple-lab" ? "Write LGBTQIA+ letter by letter again. Then compare with your Do now." : "Add to your Do now list. What's new?", "After");
  if (d.id === "sleep-lab") D.prompt("Homework", "Seven nights. One row each morning, not at the end of the week.", "Sleep diary", "Slide 4 is the reason: under chronic short sleep, how you feel stops tracking how you perform. Next session, students answer the three questions under the diary; Q2 is the assessable one.");
  return p;
}

function redFlagsDeck(d) {
  const D = deck(d), { p } = D;
  const t = D.slide(`Work & Life Education · ${d.session}`);
  D.title(t, d.name, { size: 44, y: 1.6, h: 1, color: D.A });
  const ag = D.slide("Our agreement for this topic");
  D.bullets(ag, d.AGREE.map(a => `${a[0]} ${a[1]}`), { size: 20, y: 0.8, h: 4.3 });
  ag.addNotes(strip(d.NOTES.agree));
  d.CARDS.forEach((c, i) => {
    const s = D.slide(`Card ${i + 1} of 12 · booklet: vote G or R`);
    D.title(s, c.who, { size: 30, y: 0.6 });
    s.addText(c.story, { x: 0.55, y: 1.5, w: 9, h: 3, ...D.B, fontSize: 24, valign: "top" });
    s.addNotes(`Students write G or R first, then hands up. Reveal comes later.\nVerdict: ${d.VERDICT[c.v].lbl}. ${c.why}`);
  });
  const VERD = { green: "2F6A3E", false: "6B6256", flag: "C55A11", light: "A32424" };
  Object.keys(d.VERDICT).forEach(v => {
    const s = D.slide("The reveal · booklet: after the reveal");
    D.title(s, d.VERDICT[v].lbl, { size: 32, color: VERD[v] });
    D.bullets(s, d.CARDS.map((c, i) => [c, i]).filter(([c]) => c.v === v).map(([c, i]) => `${i + 1}. ${c.who}: ${c.why}`), { size: 16, gap: 8, y: 1.3, h: 3.9 });
  });
  d.TALK.forEach((x, i) => {
    D.prompt(`Turn and talk ${i + 1} of 7`, x.q, "", `No answer on screen. Push for where it changes: how long, how often, why, how it leaves the other person.\nOkay: ${x.ok}\nNot okay: ${x.no}`);
  });
  d.ARTICLE.forEach((a, i) => {
    const s = D.slide(`Article · ${i + 1} of ${d.ARTICLE.length} · ReachOut Australia`);
    D.title(s, a.title, { size: 26, y: 0.5, h: 0.6 });
    const items = [...a.pts.map(one), ...(a.keep || []).map(k => "– " + k)];
    D.bullets(s, items, { size: items.join(" ").length > 330 ? 16 : 19, y: 1.2, h: a.redline ? 3.1 : 3.9, gap: 6 });
    if (a.redline) s.addText(one(a.redline), { x: 0.55, y: 4.4, w: 9, h: 0.7, ...D.B, fontSize: 16, bold: true, color: "A32424" });
  });
  D.prompt("Stop and jot · screen off", "Which turn and talk did the article answer? What did it say?", "Jot");
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  d.STOPS.forEach((st, i) => {
    const s = D.slide(`Video · stop ${i + 1} of ${d.STOPS.length} · booklet: Stop ${i + 1}`);
    s.addText([{ text: `▶  Play ${mmss(st.a)} to ${mmss(st.b)}`, options: { hyperlink: { url: `https://www.youtube.com/watch?v=${d.VIDEO_ID}&t=${st.a}s` }, color: "0563C1" } }],
      { x: 0.45, y: 0.6, w: 9, h: 0.5, ...D.B, fontSize: 18, bold: true });
    s.addText(st.q, { x: 0.45, y: 1.4, w: 9.1, h: 3.4, fontFace: "Georgia", fontSize: 28, bold: true, color: INK, valign: "top" });
    s.addNotes("Play the clip; stop at the end time. Students write one line before the next clip.\n\n" + strip(d.NOTES.video));
  });
  const r = D.slide("Reflection · booklet");
  D.title(r, "Tess and Rory", { size: 28, y: 0.5, h: 0.6 });
  r.addText(d.REFLECT.scenario, { x: 0.45, y: 1.2, w: 9.1, h: 1.6, ...D.B, fontSize: 17, italic: true, valign: "top" });
  D.bullets(r, d.REFLECT.qs.map((q, i) => `${i + 1}. ${q}`), { y: 2.85, h: 2.3, size: 16, gap: 6 });
  r.addNotes(strip(d.NOTES.reflect));
  const h = D.slide("Where to get help");
  h.addTable(d.HELP.map(x => [{ text: x[0], options: { fontSize: 20 } }, { text: x[1], options: { bold: true, fontFace: "Georgia", fontSize: 22 } }]),
    { x: 0.8, y: 0.8, w: 8.4, colW: [3.4, 5.0], fontFace: "Calibri", color: INK, border: { type: "solid", pt: 0.75, color: LINE }, rowH: 0.65 });
  h.addNotes(strip(d.NOTES.help));
  return p;
}

/* ================================================================ booklet */
// Fixed A4 pages, printed double-sided and stapled. Each page is laid out by hand so
// that nothing a student recalls sits on the same page as its answer: the Words grid
// and Cover and jot 1 are on opposite sides of a sheet, and so are List 1 recall,
// First test and Test again in Study Lab. Prompts are printed, so the booklet still
// makes sense away from the slides. Answers never are.
const esc = t => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const lines = n => `<div class="lines">${'<div class="ln"></div>'.repeat(n)}</div>`;
const tick = t => `<span class="tick">☐ ${esc(t)}</span>`;
const grid = (heads, rows, widths, h = 9) => `<table>${heads ? `<tr>${heads.map((x, i) => `<th style="width:${widths[i] || "auto"}">${x}</th>`).join("")}</tr>` : ""}
${rows.map(r => `<tr style="height:${h}mm">${r.map((c, i) => `<td${!heads && widths[i] ? ` style="width:${widths[i]}"` : ""}>${c}</td>`).join("")}</tr>`).join("")}</table>`;
// A writing box: small label, the printed prompt, then ruled lines.
const box = (lab, prompt, n, extra = "") => `<div class="box"><div class="lab">${lab}</div>${prompt ? `<div class="q">${esc(prompt)}</div>` : ""}${lines(n)}${extra}</div>`;
const h2 = (t, sub) => `<h2>${t}${sub ? ` <span>${sub}</span>` : ""}</h2>`;
const CSS = a => `@page{size:A4;margin:12mm 14mm}*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Segoe UI",Calibri,Arial,"Liberation Sans",sans-serif;font-size:10pt;color:#1f1f1f;line-height:1.3}
.pg{height:272mm;position:relative;break-after:page}.pg:last-child{break-after:auto}
.in{height:264mm;overflow:hidden}
.foot{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;font-size:8pt;color:#6b6256;border-top:1px solid #d8cfbb;padding-top:1mm}
h1{font-family:Georgia,serif;font-size:22pt;color:#${a}}
h2{font-family:Georgia,serif;font-size:13pt;color:#${a};margin:4mm 0 1.5mm;break-after:avoid}.in>h2:first-child{margin-top:0}
h2 span{font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:8.5pt;color:#6b6256;font-weight:400;margin-left:2mm}
.top{display:flex;align-items:baseline;gap:6mm}.top .s{color:#6b6256;font-size:9pt}
.name{display:flex;gap:6mm;margin:3mm 0 3mm}.name div{flex:1;border-bottom:1px solid #444;font-size:8.5pt;color:#666;padding-bottom:1mm}.name div:first-child{flex:2.5}
.ln{height:8mm;border-bottom:1px solid #b5afa4}.lines{padding-bottom:1mm}
.box{border:1px solid #9a948a;border-radius:2mm;padding:1.5mm 3mm 0;margin:0 0 3mm;break-inside:avoid}
.lab{font-size:8pt;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:#6b6256}
.q{font-weight:600;margin-top:.5mm}
.scen{font-style:italic;border-left:2.5mm solid #${a};padding:1mm 0 1mm 3mm;margin:0 0 3mm}
table{border-collapse:collapse;width:100%;margin-bottom:3mm;break-inside:avoid}th,td{border:1px solid #8f897d;padding:.8mm 2mm;vertical-align:middle;text-align:left}
th{background:#efebe3;font-size:7.5pt;text-transform:uppercase;letter-spacing:.3px}td:first-child{font-weight:700}
.parts{font-weight:400;font-size:7.5pt;color:#555;margin-top:.3mm}.parts b{color:#1f1f1f}
.f{font-weight:400;font-size:8pt;color:#6b6256}
.tick{margin-right:5mm;font-size:9.5pt}.marks{padding:1mm 0 2mm}.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm}
.score{margin:-1mm 0 3mm}
.strip{position:absolute;left:0;right:0;bottom:7mm;height:66mm}
.cut{border-top:1.5px dashed #6b6256;font-size:8pt;color:#6b6256;padding-top:1mm;margin-bottom:2mm}
.help td{font-weight:400}.help td:first-child{font-weight:700;width:42%}`;

// Book: pages of [section names, html]. Writes the page map the lesson plans link to.
function book(d, pages) {
  const map = {};
  pages.forEach(([names], i) => names.forEach(n => { map[n] = map[n] || i + 1; }));
  const html = `<!DOCTYPE html>
<!-- Generated by Work-Life-Education/tools/build-paper.js from ${d.id}/index.html and tools/paper-lessons.js. Edit those, not this file. -->
<html lang="en-AU"><head><meta charset="UTF-8"><title>${esc(d.name)} booklet</title><style>${CSS(d.colour)}</style></head><body>
${pages.map(([, body, abs = ""], i) => `<div class="pg"><div class="in">${i === 0 ? `<div class="top"><h1>${esc(d.name)}</h1><span class="s">Work &amp; Life Education · ${esc(d.session)}</span></div>
<div class="name"><div>Name</div><div>Class</div><div>Date</div></div>` : ""}${body}</div>${abs}
<div class="foot"><span>${esc(d.name)} · booklet</span><span>Page ${i + 1} of ${pages.length}</span></div></div>`).join("\n")}
</body></html>`;
  return { html, map, pages: pages.length };
}

const wordsGrid = (d, h = 11) => grid(["", "Word and its parts", "What it must mean", "✓ or fix"],
  d.WORDS.map((w, i) => [i + 1, `${esc(w.w)}<div class="parts">${w.tiles.map(t => `<b>${esc(t[0])}</b> ${esc(t[1])}`).join(" + ")}</div>`, "", ""]),
  ["5%", "40%", "", "14%"], h);
const jotGrid = T => grid(["Word", "Meaning", "✓"], T.recall.map(w => [esc(w), "", ""]), ["22%", "", "9%"], 9);
const exitGrid = T => grid(["", "1st try", "✓ ✗", "Again: only if you got one wrong in that section"], T.exit.map((_, i) => [`Exit ${i + 1}`, "", "", ""]), ["10%", "16%", "9%", ""], 9);
const extendBox = T => T.extend.map((x, i) => box(T.extend.length > 1 ? `Explore and extend ${i + 1}` : "Explore and extend", x, 4)).join("");

function briefing(d, T) {
  let k = 0;
  return T.chunks.map((c, ci) => {
    const a = c[0] + 1, b = c[c.length - 1] + 1;
    return box(`Jot ${ci + 1} · briefing slides ${a} to ${b} · screen off`, T.jots[ci], d.id === "purple-lab" && ci === 1 ? 3 : 2) +
      grid(["", "1st try", "✓ ✗", "Fix: the right answer, and why"], c.map(() => { k++; return [`Q${k}`, "", "", ""]; }), ["8%", "14%", "9%", ""], 8.5);
  }).join("");
}
function task(d) {
  const purple = d.id === "purple-lab";
  const marks = purple ? ["did all three things", "partly", "the near-miss"] : ["met the criteria", "partly", "the near-miss"];
  return (d.SCENARIO ? `<div class="scen">${esc(d.SCENARIO)}</div>` : "") +
    d.DECODE.map((x, i) => box(`${i + 1}. ${esc(x.w)}`, x.prompt || "Write what it must mean. Name each part, then put the parts together.",
      purple ? 6 : 5, `<p class="marks">${marks.map(tick).join("")}</p>`)).join("");
}
const seededTest = (d, seed) => grid(["Swahili", "English", "List", "✓"], seeded(d, seed).map(x => [esc(x), "", listOf(d, x), ""]), ["28%", "", "10%", "9%"], 7) +
  `<p class="score"><b>List 1</b> ____ / 10 &nbsp;&nbsp; <b>List 2</b> ____ / 10</p>`;

function labBooklet(d) {
  const T = LESSONS[d.id];
  const doNow = n => box("Do now", T.doNow, n);
  const words = h => h2("Words", "Read the parts. Write what each word must mean. Then check and fix.") + wordsGrid(d, h);
  const cj = n => h2(`Cover and jot ${n}`, "From memory. Then check.") + jotGrid(T);
  const brief = h2("Briefing", "First try in pen. Then tick or cross, and fix.") + briefing(d, T);
  const exit = h2("Exit check", "On your own. First try only.") + exitGrid(T);
  const after = box("After", T.after, d.id === "sleep-lab" ? 2 : 3);
  if (d.id === "sleep-lab") {
    const target = h2("My target", "Work back from your wake time.") + grid(null, [
      ["Wake time", ""], ["Sleep I need", ""], ["Minutes to fall asleep", ""], ["Sleep I actually get", ""],
      [`Asleep by <span class="f">= wake time − sleep I need</span>`, ""], [`Lights out <span class="f">= asleep by − minutes to fall asleep</span>`, ""],
      [`Wind-down <span class="f">= lights out − 1 hour</span>`, ""], [`Sleep debt by Friday <span class="f">= (need − get) × 5</span>`, ""]], ["58%", ""], 8.5);
    const diary = h2("Sleep diary", "Explore and extend. One row each morning for seven nights.") +
      grid(["Night", "Lights out", "Mins to fall asleep", "Times woken", "Wake time", "Hours slept", "Screens in final hour Y/N", "Caffeine after 3pm Y/N"],
        [1, 2, 3, 4, 5, 6, 7].map(i => [`Night ${i}`, "", "", "", "", "", "", ""]), ["11%"], 12) +
      `<p class="f" style="margin:-1mm 0 3mm">Hours slept = wake time − lights out − minutes to fall asleep</p>` +
      box("1", "What was your average sleep, and how many nights fell inside the 8–10 hour range?", 2) +
      box("2 · marked", "Compare your minutes to fall asleep on nights with screens in the final hour against nights without. What do your own numbers show, and what would make that comparison stronger evidence?", 5) +
      box("3", "Name one change for next week, the mechanism it targets (body clock, sleep pressure or environment), and what you expect to see in the diary if it works.", 3);
    return book(d, [
      [["Do now", "Words"], doNow(3) + words(14)],
      [["Cover and jot 1", "Briefing"], cj(1) + brief],
      [["My target", "Exit check", "Cover and jot 2", "After"], target + exit + cj(2) + after],
      [["Sleep diary", "Explore and extend"], diary]]);
  }
  const taskName = d.id === "purple-lab" ? "Decode an unseen word" : "Work it through";
  const taskH = h2(taskName, d.id === "purple-lab" ? "Not taught, but every part was." : "Write all three before you see the criteria.") + task(d);
  if (d.id === "study-lab") {
    const pred = `<div class="box"><div class="lab">Prediction</div><div class="q">Which list will you remember better?</div><p class="marks">${["Reading three times", "Reading once, then recalling", "About the same"].map(tick).join("")}</p></div>`;
    const plan = h2("Explore and extend", esc(T.extend[0])) + grid(["Session", "Day", "How I'll get it out of my head", "How I'll know it's working"],
      [1, 2, 3].map(i => [i, "", "", ""]), ["10%", "14%", "", "30%"], 22);
    return book(d, [
      [["Do now", "List 1 recall"], doNow(2) + pred + h2("List 1 recall", "Screen off. Write the English, then check.") +
        grid(["Swahili", "English", "✓"], d.PAIRS.rec.map(x => [esc(x[0]), "", ""]), ["30%", "", "9%"], 8.5)],
      [["First test", "Words"], h2("First test", "Every word. Then score each list.") + seededTest(d, "first") + words(10.5)],
      [["Cover and jot 1", "Briefing"], cj(1) + brief],
      [["Work it through", "Exit check"], taskH + exit],
      [["Test again", "Cover and jot 2"], h2("Test again", "Same words, new order. Don't look back at your first test.") + seededTest(d, "again") + cj(2)],
      [["After", "Explore and extend"], after + plan]]);
  }
  return book(d, [
    [["Do now", "Words"], doNow(5) + words(13)],
    [["Cover and jot 1", "Briefing"], cj(1) + brief],
    [d.id === "purple-lab" ? [taskName, "Exit check"] : [taskName], taskH + (d.id === "purple-lab" ? exit : "")],
    [["Exit check", "Cover and jot 2", "After", "Explore and extend"], (d.id === "purple-lab" ? "" : exit) + cj(2) + after + extendBox(T)]]);
}
const listOf = (d, sw) => d.PAIRS.rec.some(p => p[0] === sw) ? "1" : "2";
function seeded(d, seed) {
  const all = [...d.PAIRS.rec, ...d.PAIRS.rer].map(x => x[0]);
  let h = 7; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}
function redFlagsBooklet(d) {
  const T = LESSONS[d.id], mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const sort = h2("The sort", "Vote first. Write the real verdict after the reveal.") +
    grid(["Card", "My vote G / R", "After the reveal"], d.CARDS.map((c, i) => [`${i + 1}. ${esc(c.who)} <span class="f">${esc(c.short)}</span>`, "", ""]), ["46%", "16%", ""], 9);
  const art = h2("The article") + box("Jot · screen off", "Which turn and talk did the article answer? What did it say?", 4);
  const video = h2("Video: pause and predict", "One line at each stop, before the next clip.") +
    d.STOPS.map((s, i) => box(`Stop ${i + 1} · ${mmss(s.a)} to ${mmss(s.b)}`, s.q, 3)).join("");
  const reflect = h2("Tess and Rory") + `<div class="scen">${esc(d.REFLECT.scenario)}</div>` +
    d.REFLECT.qs.map((q, i) => box(`${i + 1}`, q, i === 1 ? 4 : 3)).join("");
  // Tear-off strip: the private box on the front, where to get help on the back.
  const priv = `<div class="strip"><div class="cut">✂ Tear off along this line and keep this strip. It is not handed in.</div>${box("Private", d.REFLECT.priv.replace(/^Private, not handed in\.\s*/, ""), 4)}</div>`;
  const help = `<div class="strip"><div class="cut">✂ The back of your private strip. Keep it.</div>${h2("Where to get help")}<table class="help">${d.HELP.map(h => `<tr><td>${esc(h[0])}</td><td>${esc(h[1])}</td></tr>`).join("")}</table></div>`;
  return book(d, [
    [["The sort", "The article"], sort + art],
    [["Video"], video],
    [["Tess and Rory", "Private"], reflect, priv],
    [["Explore and extend", "Where to get help"], extendBox(T), help]]);
}

/* ================================================================ write */
(async () => {
  const only = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  for (const m of MODULES) {
    if (only.length && !only.includes(m.id)) continue;
    const d = load(m.id);
    const p = m.id === "red-flags" ? redFlagsDeck(d) : labDeck(d);
    await p.writeFile({ fileName: path.join(OUT, `${m.id}-slides.pptx`) });
    const html = path.join(OUT, `${m.id}-booklet.html`);
    const bk = m.id === "red-flags" ? redFlagsBooklet(d) : labBooklet(d);
    fs.writeFileSync(html, bk.html);
    fs.writeFileSync(path.join(OUT, `${m.id}-booklet-pages.json`), JSON.stringify(bk.map, null, 1) + "\n");
    const pg = await browser.newPage();
    await pg.goto("file://" + html);
    const over = await pg.$$eval(".in", els => els.map((e, i) => e.scrollHeight > e.clientHeight + 1 ? `page ${i + 1} over by ${e.scrollHeight - e.clientHeight}px` : "").filter(Boolean));
    if (over.length) console.warn(`  ${m.id} booklet: ${over.join(", ")}`);
    await pg.pdf({ path: path.join(OUT, `${m.id}-booklet.pdf`), preferCSSPageSize: true, printBackground: true });
    await pg.close();
    const pages = (fs.readFileSync(path.join(OUT, `${m.id}-booklet.pdf`), "latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    console.log(`${m.id}: ${(p.slides||p._slides||[]).length} slides, booklet ${pages} pages`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
