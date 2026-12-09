// Builds the lesson plans from tools/lesson-plans.js, two forms of the same plan:
//   lesson-plans/<module>.docx           Word, A4, the department's lesson table,
//                                        then an answer key read from the module
//   lesson-plans/<module>-onenote.html   the same table as OneNote-safe HTML (inline
//                                        styles, plain tables). Open it, press "Copy for
//                                        OneNote", paste into a OneNote page: the table,
//                                        colours and links come across. On Windows the
//                                        Year 7 Humanities html2onenote.ps1 can also push
//                                        it into a section directly (see tools/README.md).
// Run from the repository root:  node tools/build-lesson-plans.js [module ...]
// Needs the docx package:        (cd tools && npm install)
const fs = require("fs"), path = require("path");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle,
  LevelFormat, ExternalHyperlink, AlignmentType, PageBreak } = require("docx");
const { plan, ids, SITE } = require("./lesson-plans");
const { strip, answerOf, ROOT } = require("./wle-data");
const OUT = path.join(ROOT, "lesson-plans");

const HEAD_FILL = "7030A0", HEAD_TEXT = "FFC000", PURPLE = "7030A0", LILAC = "E5E0EC", GREY = "5B6669";
const TINT = { plain: ["FFFFFF", "FFFFFF"], engage: ["A9D18E", "E2EFDA"], develop: ["F4B6B6", "FCE4E4"],
  apply: ["9DC3E6", "DEEBF7"], review: ["FFE699", "FFF2CC"] };
const LANE = { online: "Online module", paper: "Paper booklet" };
const BULLET_ROWS = ["Learning intention", "I will be successful when:"];
const url = u => u.startsWith("/") ? SITE + u.slice(1) : u;
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* **bold**, _italic_, [text](url) → tokens */
function tokens(s) {
  const out = [], re = /(\*\*[^*]+\*\*|_[^_\s][^_]*_|\[[^\]]+\]\([^)\s]+\))/g; let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index) });
    const x = m[0];
    if (x.startsWith("[")) { const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x); out.push({ t: lm[1], link: url(lm[2]) }); }
    else if (x.startsWith("**")) out.push({ t: x.slice(2, -2), b: true });
    else out.push({ t: x.slice(1, -1), i: true });
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ t: s.slice(last) });
  return out;
}

/* ============================================================== Word */
const FONT = "Aptos", SZ = 19;
const PW = 11906, PH = 16838, MARG = 720, W = PW - 2 * MARG, LW = 2050, CW = W - LW;
const line = { style: BorderStyle.SINGLE, size: 6, color: "808080" };
const borders = { top: line, bottom: line, left: line, right: line };
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, size: o.size || SZ, bold: o.b, italics: o.i, color: o.color });
const runs = (s, o = {}) => tokens(s).map(k => k.link
  ? new ExternalHyperlink({ link: k.link, children: [new TextRun({ text: k.t, font: FONT, size: o.size || SZ, color: "0563C1", underline: {} })] })
  : run(k.t, { ...o, b: o.b || k.b, i: o.i || k.i }));
const P = (s, o = {}) => new Paragraph({ children: typeof s === "string" ? runs(s, o) : s, spacing: { before: o.before || 0, after: o.after ?? 60 },
  alignment: o.align, numbering: o.bullet ? { reference: "dots", level: 0 } : undefined });
const cellOf = (kids, w, fill, pad = 70) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders,
  shading: { type: ShadingType.CLEAR, color: "auto", fill }, margins: { top: pad, bottom: pad, left: 110, right: 110 },
  children: kids.length ? kids : [P("")] });
function inner(rows, lw, iw = CW - 240) {
  return new Table({ width: { size: iw, type: WidthType.DXA }, columnWidths: [lw, iw - lw], rows: rows.map(([l, kids]) =>
    new TableRow({ cantSplit: true, children: [cellOf([P(l, { b: true, after: 0 })], lw, LILAC, 50), cellOf(kids, iw - lw, "FFFFFF", 50)] })) });
}
function docxBlocks(label, blocks) {
  if (!Array.isArray(blocks)) blocks = [blocks];
  const out = [];
  for (const b of blocks) {
    if (typeof b === "string") out.push(P(b, { bullet: BULLET_ROWS.includes(label) }));
    else if (b.sub) out.push(P(b.sub, { b: true, color: PURPLE, before: 60, after: 40 }));
    else if (b.note) out.push(P(b.note, { i: true, color: GREY, size: 17, before: 40 }));
    else if (b.keywords) out.push(inner(b.keywords.map(([w, m]) => [w, [P(m, { after: 0 })]]), 1900));
    else if (b.lanes) { out.push(inner(Object.keys(LANE).map(k => [LANE[k], b.lanes[k].map(t => P(t, { bullet: true, after: 30 }))]), 1500)); out.push(P("", { after: 40 })); }
  }
  return out;
}
function answerKey(p) {
  const d = p.module, kids = [new Paragraph({ children: [new PageBreak()] }), P("Answer key", { b: true, size: 28, color: PURPLE, after: 80 }),
    P(`Full explanations, and the criteria for the written tasks, are on the [answers sheet (PDF)](${p.kit.answers}).`, { after: 120 })];
  const tbl = (head, rows) => { kids.push(P(head, { b: true, color: PURPLE, before: 120, after: 40 }));
    kids.push(inner(rows.map(([a, b]) => [a, [P(b, { after: 0 })]]), 1100, W)); };
  if (d.id === "red-flags") {
    tbl("The sort: verdicts", d.CARDS.map((c, i) => [`${i + 1}. ${c.who}`, `${d.VERDICT[c.v].lbl}. ${c.why}`]));
    tbl("Turn and talk: the two ends", d.TALK.map(t => [t.title, `Okay: ${t.ok}  Not okay: ${t.no}`]));
    return kids;
  }
  tbl("Checkpoints", d.SLIDES.map((s, i) => [`Slide ${i + 1}`, answerOf(s.q)]));
  tbl("Word builders", d.WORDS.map((w, i) => [String(i + 1), `${w.w} = ${w.tiles.map(t => t[0]).join(" + ")}`]));
  d.AUDIT.forEach((a, si) => tbl(`Audit, section ${si + 1}: ${a.title}`, [
    ...a.itemsA.map((q, k) => [`${si + 1}.${k + 1}`, answerOf(q)]), ...a.itemsB.map((q, k) => [`${si + 1}.${k + 1}B`, answerOf(q)])]));
  return kids;
}
function docx(p) {
  const [left, right] = p.title.split(" - ");
  const rows = [new TableRow({ tableHeader: true, children: [
    cellOf([P(left, { b: true, color: HEAD_TEXT, align: AlignmentType.CENTER, after: 0 })], LW, HEAD_FILL),
    cellOf([P(right, { b: true, color: HEAD_TEXT, align: AlignmentType.CENTER, after: 0 })], CW, HEAD_FILL)] }),
    ...p.rows.map(([label, kind, blocks]) => new TableRow({ children: [
      cellOf([P(label, { b: true, after: 0 })], LW, TINT[kind][0]), cellOf(docxBlocks(label, blocks), CW, TINT[kind][1])] }))];
  return new Document({
    creator: "Work & Life Education", lastModifiedBy: "", title: p.title, description: "",
    styles: { default: { document: { run: { font: FONT, size: SZ } } } },
    numbering: { config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•",
      style: { paragraph: { indent: { left: 300, hanging: 200 } } } }] }] },
    sections: [{ properties: { page: { size: { width: PW, height: PH }, margin: { top: MARG, right: MARG, bottom: MARG, left: MARG } } },
      children: [P("Work & Life Education · Year 10", { color: GREY, size: 16, after: 60 }),
        new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [LW, CW], rows }), ...answerKey(p)] }] });
}

/* ============================================================== OneNote HTML */
const F = "font-family:Aptos,Calibri,sans-serif;font-size:10.5pt";
const td = (inner, fill, w, o = "") => `<td style="border:1px solid #808080;padding:4px 7px;vertical-align:top;background:#${fill};${w ? `width:${w}px;` : ""}${o}">${inner}</td>`;
const htmlRuns = (s, o = "") => tokens(s).map(k => k.link ? `<a href="${esc(k.link)}">${esc(k.t)}</a>`
  : k.b ? `<b>${esc(k.t)}</b>` : k.i ? `<i>${esc(k.t)}</i>` : esc(k.t)).join("");
const hp = (s, o = "") => `<p style="${F};margin:0 0 4px;${o}">${htmlRuns(s)}</p>`;
const hinner = (rows, lw, w = 560) => `<table style="border-collapse:collapse;width:${w}px">${rows.map(([l, c]) =>
  `<tr>${td(`<p style="${F};margin:0"><b>${esc(l)}</b></p>`, LILAC, lw)}${td(c, "FFFFFF", w - lw)}</tr>`).join("")}</table>`;
const ul = items => `<ul style="margin:0 0 0 16px;padding:0">${items.map(t => `<li style="${F};margin:0 0 3px">${htmlRuns(t)}</li>`).join("")}</ul>`;
function htmlBlocks(label, blocks) {
  if (!Array.isArray(blocks)) blocks = [blocks];
  const out = []; let pending = [];
  const flush = () => { if (pending.length) { out.push(BULLET_ROWS.includes(label) ? ul(pending) : pending.map(t => hp(t)).join("")); pending = []; } };
  for (const b of blocks) {
    if (typeof b === "string") { pending.push(b); continue; }
    flush();
    if (b.sub) out.push(`<p style="${F};margin:6px 0 3px;color:#${PURPLE}"><b>${esc(b.sub)}</b></p>`);
    else if (b.note) out.push(hp(b.note, `color:#${GREY};font-style:italic;font-size:9.5pt;margin-top:4px`));
    else if (b.keywords) out.push(hinner(b.keywords.map(([w, m]) => [w, hp(m, "margin:0")]), 150));
    else if (b.lanes) out.push(hinner(Object.keys(LANE).map(k => [LANE[k], ul(b.lanes[k])]), 120));
  }
  flush();
  return out.join("");
}
function onenote(p) {
  const [left, right] = p.title.split(" - ");
  const d = p.module;
  let key = "";
  const ktab = (head, rows) => key += `<p style="${F};margin:10px 0 3px;color:#${PURPLE}"><b>${esc(head)}</b></p>` +
    hinner(rows.map(([a, b]) => [a, hp(b, "margin:0")]), 90, 740);
  if (d.id === "red-flags") {
    ktab("The sort: verdicts", d.CARDS.map((c, i) => [`${i + 1}. ${c.who}`, `${d.VERDICT[c.v].lbl}. ${c.why}`]));
    ktab("Turn and talk: the two ends", d.TALK.map(t => [t.title, `Okay: ${t.ok}  Not okay: ${t.no}`]));
  } else {
    ktab("Checkpoints", d.SLIDES.map((s, i) => [`Slide ${i + 1}`, answerOf(s.q)]));
    ktab("Word builders", d.WORDS.map((w, i) => [String(i + 1), `${w.w} = ${w.tiles.map(t => t[0]).join(" + ")}`]));
    d.AUDIT.forEach((a, si) => ktab(`Audit, section ${si + 1}: ${a.title}`, [
      ...a.itemsA.map((q, k) => [`${si + 1}.${k + 1}`, answerOf(q)]), ...a.itemsB.map((q, k) => [`${si + 1}.${k + 1}B`, answerOf(q)])]));
  }
  const body = `<table style="border-collapse:collapse;width:760px">
<tr>${td(`<p style="${F};margin:0;text-align:center;color:#${HEAD_TEXT}"><b>${esc(left)}</b></p>`, HEAD_FILL, 170)}${td(`<p style="${F};margin:0;text-align:center;color:#${HEAD_TEXT}"><b>${esc(right)}</b></p>`, HEAD_FILL, 590)}</tr>
${p.rows.map(([label, kind, blocks]) => `<tr>${td(`<p style="${F};margin:0"><b>${esc(label)}</b></p>`, TINT[kind][0], 170)}${td(htmlBlocks(label, blocks), TINT[kind][1], 590)}</tr>`).join("\n")}
</table>
<p style="${F};margin:18px 0 4px;color:#${PURPLE};font-size:14pt"><b>Answer key</b></p>
${hp(`Full explanations, and the criteria for the written tasks, are on the [answers sheet (PDF)](${p.kit.answers}).`)}
${key}`;
  return { body, page: `<!DOCTYPE html>
<!-- Generated by Work-Life-Education/tools/build-lesson-plans.js from tools/lesson-plans.js and ${d.id}/index.html. Edit those, not this file. -->
<html lang="en-AU"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)} · OneNote lesson plan</title>
<style>body{margin:0;background:#f4efe6;font-family:"Segoe UI",Calibri,sans-serif}
.bar{position:sticky;top:0;display:flex;gap:10px;align-items:center;padding:10px 16px;background:#fbf7ee;border-bottom:1px solid #d8cfbb}
.bar a,.bar button{font:inherit;font-size:14px;padding:7px 14px;border-radius:7px;border:1px solid #7030A0;background:#fff;color:#7030A0;cursor:pointer;text-decoration:none}
.bar button.p{background:#7030A0;color:#fff}.bar .s{font-size:13px;color:#2f6a3e}
#plan{background:#fff;margin:16px auto;padding:20px;width:fit-content;box-shadow:0 1px 3px rgba(0,0,0,.1)}
@media print{.bar{display:none}#plan{box-shadow:none;margin:0;padding:0}}</style></head>
<body><div class="bar"><button class="p" id="copy" type="button">Copy for OneNote</button><a href="${esc(SITE + "lesson-plans/" + d.id + ".docx")}">Word copy</a><a href="${esc(SITE)}">Work &amp; Life Education</a><span class="s" id="st" role="status"></span></div>
<div id="plan">${body}</div>
<script>
document.getElementById("copy").addEventListener("click", async () => {
  const el = document.getElementById("plan"), st = document.getElementById("st");
  try {
    await navigator.clipboard.write([new ClipboardItem({
      "text/html": new Blob([el.innerHTML], { type: "text/html" }),
      "text/plain": new Blob([el.innerText], { type: "text/plain" }) })]);
  } catch (e) {
    const r = document.createRange(); r.selectNodeContents(el);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); s.removeAllRanges();
  }
  st.textContent = "Copied. Paste into a OneNote page.";
});
</script></body></html>` };
}

/* ============================================================== write */
(async () => {
  const only = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = [];
  for (const id of ids) {
    if (only.length && !only.includes(id)) continue;
    const p = plan(id);
    const buf = await Packer.toBuffer(docx(p));
    fs.writeFileSync(path.join(OUT, `${id}.docx`), buf);
    const on = onenote(p);
    fs.writeFileSync(path.join(OUT, `${id}-onenote.html`), on.page);
    fs.writeFileSync(path.join(OUT, `${id}-onenote-fragment.html`), `<html><body>${on.body}</body></html>`);
    manifest.push({ title: p.title, level: 1, html: `lesson-plans/${id}-onenote-fragment.html` });
    console.log(`${id}: docx ${buf.length} bytes, onenote ${on.page.length} chars`);
  }
  if (!only.length) fs.writeFileSync(path.join(OUT, "onenote-manifest.json"), JSON.stringify(manifest, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
