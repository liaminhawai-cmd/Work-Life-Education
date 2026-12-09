// Reads the content of each Work & Life Education module straight out of the
// module's own index.html: the word list, slides, checkpoints, audit, written
// task and (Red Flag, Red Light) the sort cards, turn and talks, article, video
// stops and reflection. The booklets and lesson plans are built from this, so a
// change to a module's data changes its paper booklet and its lesson plans the
// next time the builders run. Nothing is retyped.
//   const { load, MODULES } = require("./wle-data");
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");

/* The five modules, in teaching order. `session` is the session the module was
   built for; `colour` is the swatch the hub already uses. */
const MODULES = [
  { id: "sleep-lab",  name: "Sleep Lab",           session: "Session 5 · Sleep",                 colour: "39407e" },
  { id: "purple-lab", name: "Purple Lab",          session: "Session 6 · Wear it Purple",        colour: "5b2d86" },
  { id: "red-flags",  name: "Red Flag, Red Light", session: "Session 10 · Healthy relationships", colour: "a32424" },
  { id: "stress-lab", name: "Stress Lab",          session: "Session 11 · Managing stress",      colour: "1d5c73" },
  { id: "study-lab",  name: "Study Lab",           session: "Session 12 · Study smarter",        colour: "7a3b5e" }
];

function load(id) {
  const meta = MODULES.find(m => m.id === id);
  if (!meta) throw new Error("unknown module " + id);
  const html = fs.readFileSync(path.join(ROOT, id, "index.html"), "utf8");
  const js = html.slice(html.indexOf("<script>") + 8);
  const end = js.search(/\nconst KEY\b/);          // every module's data ends where its state begins
  if (end < 0) throw new Error(id + ": could not find the end of the data block (const KEY)");
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(js.slice(0, end).replace(/^const /gm, "var "), ctx);
  const d = { ...meta };
  for (const k of Object.keys(ctx)) d[k] = ctx[k];
  // The before-the-lesson prompt, verbatim from the intro screen where there is one.
  const intro = /<div class="screen" id="scr-intro">[\s\S]*?<div class="teach"[^>]*>([\s\S]*?)<\/div>/.exec(html);
  d.INTRO = intro ? intro[1].replace(/\s+/g, " ").trim() : null;
  if (id === "red-flags") {
    const ag = /const items = \[([\s\S]*?)\];/.exec(html.slice(html.indexOf("function renderAgree")));
    d.AGREE = ag ? vm.runInNewContext("[" + ag[1] + "]") : [];
    const help = html.slice(html.indexOf('<div class="svc">', html.indexOf("function renderHelp")));
    d.HELP = [...help.matchAll(/<span class="nm">([^<]+)<\/span><span class="num"[^>]*>([^<]+)<\/span>/g)].map(m => [m[1], m[2]]);
  }
  return d;
}

/* Plain text from the modules' inline HTML (they use <b>, <i>, <ul><li>). */
const strip = s => String(s == null ? "" : s)
  .replace(/<li>/g, "\n• ").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ")
  .replace(/[ \t]+/g, " ").replace(/\n\s*/g, "\n").trim();

/* A fixed shuffle (seeded by the word), so every printed booklet matches its answer key. */
function seededShuffle(arr, seedText) {
  let h = 2166136261; for (const ch of seedText) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* The answer to a checkpoint or audit item, as a string. */
const answerOf = q => q.kind === "mcq" ? "ABCDEFG"[q.a] + "  " + strip(q.opts[q.a]) : String(q.a) + (q.unit ? " " + q.unit : "");

module.exports = { MODULES, load, strip, seededShuffle, answerOf, ROOT };
