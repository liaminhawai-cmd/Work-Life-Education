// Lesson plans for the five Work & Life Education modules, in the department's lesson
// table (the Year 7 Humanities and English layout). Kept short on purpose: the slides
// carry the content and the speaker notes carry the detail, so the plan says only what
// the teacher does and what students do. Each band ends with one "online" line for
// running the same step from the module instead.
// Built by tools/build-lesson-plans.js into lesson-plans/<module>.docx and
// lesson-plans/<module>-onenote.html.
//
// Markup: **bold**, _italic_, [text](url). A url starting "/" is on the WLE site.
const { load } = require("./wle-data");
const SITE = "https://liaminhawai-cmd.github.io/Work-Life-Education/";
const K = id => ({ module: `/${id}/`, slides: `/paper/${id}-slides.pptx`, booklet: `/paper/${id}-booklet.pdf` });

/* The parts every lab shares. */
function lab(d, o) {
  const k = K(d.id);
  return [
    ["You will need", "plain", [`[Slides](${k.slides}) · [booklet](${k.booklet}), one each · or online: [${d.name}](${k.module})`]],
    ["Learning intention", "plain", [o.li]],
    ["I will be successful when:", "plain", o.sc],
    ["Keywords", "plain", [o.words.join(" · ")]],
    ["Engage", "engage", [{ sub: `Do now · 5 min` }, o.engage, { online: o.engageOnline }]],
    ["Develop and Discover", "develop", [
      { sub: "Words · 10 min" },
      "Students write what each word must mean from its parts, then check and fix. **Cover and jot:** screen shows the words only; meanings from memory, then check.",
      { sub: `Briefing · ${o.briefMin} min` },
      "Three rounds: teach from the cues → **stop and jot**, screen off → every student writes a **1st try** to each question → fingers up → reveal → fix wrong answers in the Fix column.",
      "If many miss a question, reteach that slide before moving on. Turn and talks are on the slides.",
      { online: "Steps 1 to 3. A wrong checkpoint sends the student back to the slide; the report keeps the first try." }]],
    ["Apply", "apply", [{ sub: o.task }, ...o.apply, { online: o.applyOnline }]],
    ["Review and reflect:", "review", [
      { sub: "Exit check · 10 min" },
      "Four questions, 1st try only, marked together. **Under 80% on a section:** its reteach slide, then the _Again_ questions. Otherwise skip them.",
      "**Cover and jot 2:** the same words, from memory.",
      ...(o.close || []),
      { online: "The audit does the same: under 80% gives a reteach and a fresh set. The report shows first attempts." }]]
  ];
}

const PLANS = {
  "sleep-lab": d => ({ title: "Session 5 - Sleep Lab", rows: lab(d, {
    li: "To understand what decides when we sleep, and to plan my own sleep from evidence",
    sc: ["I can explain the difference between when I sleep and how much I need",
      "I can work back from my wake time to a lights-out time",
      "I can tell whether a sleep claim shows a cause or only a link"],
    words: ["circadian", "latency", "consolidation", "chronotype", "deprivation"],
    engage: "“I'm fine on six hours.” How would you know? Students jot, then two or three answers on the board. Slide 4 of the briefing answers it.",
    engageOnline: "Open the module; the hook is the same, spoken.",
    briefMin: 25,
    task: "Find your target · 10 min",
    apply: ["Model the worked example on the board before the slide reveals it. Students fill in **My target**; the common error is leaving out the minutes to fall asleep."],
    applyOnline: "Step 4 does the arithmetic for them.",
    close: ["**Homework:** the sleep diary, one row each morning for seven nights. Next lesson, think-pair-share diary question 2 before students write it: it's the assessable one."]
  }) }),
  "purple-lab": d => ({ title: "Session 6 - Purple Lab", rows: lab(d, {
    li: "To use the words for gender and sexuality precisely, and to read the history and data behind Wear it Purple Day",
    sc: ["I can keep identity, attraction and the body apart as separate questions",
      "I can work out an unseen word from its parts",
      "I can tell an association from a cause in survey data"],
    words: ["transgender", "cisgender", "intersex", "asexual", "decriminalise"],
    engage: "LGBTQIA+, letter by letter, as far as students can get. Never marked; it's the before-photo they compare with at the end. Nobody is asked about themselves: every task is about words, history and evidence.",
    engageOnline: "The module opens on the same task.",
    briefMin: 25,
    task: "Decode an unseen word · 10 min",
    apply: ["Two words never taught, every part already met. Students write both before the criteria slides, then self-mark.",
      "Cold call two answers and test them against the near-miss on the slide."],
    applyOnline: "Step 4; the criteria open only after something is written.",
    close: ["**After:** LGBTQIA+ letter by letter again, then compare with the Do now."]
  }) }),
  "stress-lab": d => ({ title: "Session 11 - Stress Lab", rows: lab(d, {
    li: "To sort a stressful situation into what I can and can't control, and choose a strategy for each part",
    sc: ["I can explain what stress does in the body, and when it becomes a problem",
      "I can take a problem I can control through the 8 steps",
      "I can use an acceptance strategy on something I can't change"],
    words: ["adrenaline", "chronic", "procrastinate", "acceptance", "resilience"],
    engage: "List everything someone your age could do when stress gets too much. It comes back at the end. Every task uses a fictional student; nobody shares their own experience.",
    engageOnline: "The module opens on the same list.",
    briefMin: 25,
    task: "Work it through · 15 min",
    apply: ["Jayden's week, three answers, all written before the criteria slides. Then self-mark each.",
      "Pairs swap: does the problem-solve answer have a first step Jayden could take today?"],
    applyOnline: "Step 4; the criteria open only after something is written.",
    close: ["**After:** add to the Do now list. What's new?"]
  }) }),
  "study-lab": d => ({ title: "Session 12 - Study Lab", rows: (() => {
    const r = lab(d, {
      li: "To test, with my own results, whether rereading or recall practice works better",
      sc: ["I can explain why familiar isn't the same as remembered",
        "I can name retrieval, spacing, interleaving and elaboration in a study plan",
        "I can say what a test straight after studying can and can't show"],
      words: ["retrieve", "retention", "interleave", "fluency", "mnemonic"],
      engage: "How do you usually study? Tick a prediction. Then run **the experiment** from the slides with a timer (timings in the notes): List 1 read once, recalled, checked; List 2 read three times; count back; first test. Students score each list out of 10.",
      engageOnline: "Step 1 runs the timing on the projector and marks the test.",
      briefMin: 25,
      task: "Work it through · 10 min",
      apply: ["Alex's plan, three answers, all written before the criteria slides. Then self-mark each."],
      applyOnline: "Step 5; the criteria open only after something is written.",
      close: ["**Test again:** same words, new order. Which list won now? What might a test next week show? What makes this test unfair?"]
    });
    r[4][2][0] = { sub: "Do now and the experiment · 15 min" };
    return r;
  })() }),
  "red-flags": d => {
    const k = K(d.id);
    return { title: "Session 10 - Red Flag, Red Light", rows: [
      ["You will need", "plain", [`[Slides](${k.slides}) · [booklet](${k.booklet}), one each · or the teacher-led page: [${d.name}](${k.module})`]],
      ["Learning intention", "plain", ["To tell healthy, unhealthy and unsafe behaviour apart, and know where to get help"]],
      ["I will be successful when:", "plain", ["I can sort a behaviour as a green flag, false red flag, red flag or red light, and say why",
        "I can explain how the same early behaviour could come from someone keen or someone manipulative",
        "I can name two places to get help"]],
      ["Keywords", "plain", ["green flag · false red flag · red flag · red light · love bombing · mirroring"]],
      ["Engage", "engage", [{ sub: "Agreement and the sort · 12 min" },
        "Read the agreement; show of hands. Stop personal stories kindly before details come out, and follow up privately. Don't promise confidentiality.",
        "Each card: students write **G or R** in the booklet before the class votes. At the reveal they write the real verdict. Cold call who changed their mind, and why.",
        { online: "The page runs the sort on the projector (G and R keys)." }]],
      ["Develop and Discover", "develop", [{ sub: "Turn and talk, then the article · 18 min" },
        "Seven turn and talks, no answer on screen. Push for where it changes: how long, how often, why, how it leaves the other person.",
        "Article slides, chalk and talk. Say the under-18 rule out loud. Then **stop and jot**, screen off: which turn and talk did the article answer?"]],
      ["Apply", "apply", [{ sub: "Video · 22 min" },
        "Each slide plays one clip from YouTube. When it stops, every student writes one line before the next clip. Turn and talk on stop 3: red flag or red light now?"]],
      ["Review and reflect:", "review", [{ sub: "Reflection and help · 9 min" },
        "Tess and Rory, in the booklet. A strong Q3 says how you'd tell the difference over time; a weak one lists red flags. The private box isn't collected.",
        "Leave the help slide up as students leave, and say who the wellbeing staff are.",
        { online: "The page prints the reflection sheet on its own." }]]
    ] };
  }
};

function plan(id) { const d = load(id); const p = PLANS[id](d); p.module = d; return p; }
module.exports = { plan, SITE, ids: Object.keys(PLANS) };
