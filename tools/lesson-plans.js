// Lesson plans for the five Work & Life Education modules, written the way the Year 7
// Humanities and English plans are: the lesson page the students follow, in the
// department table, addressed to the student ("Open...", "Write...", "Check..."),
// numbered steps, a bold name for each activity, keywords with definitions, and an
// Explore and extend row. Two plans per module: one run from the online module, one
// from the paper booklet and slides.
//
// Every resource is linked where it is used. Booklet sections open the PDF at their
// page (paper/<id>-booklet-pages.json, written by build-paper.js, so run that first);
// online steps open the module; video stops open YouTube at the stop.
// Built by tools/build-lesson-plans.js. Keyword definitions are read from the module;
// prompts shared with the booklet (Do now, jots, After, Explore and extend) are read
// from tools/paper-lessons.js, so the plan and the booklet say the same thing.
//
// Markup: **bold**, _italic_, [text](url). A url starting "/" is on the WLE site.
const fs = require("fs"), path = require("path");
const { load, ROOT } = require("./wle-data");
const LESSONS = require("./paper-lessons");
const SITE = "https://liaminhawai-cmd.github.io/Work-Life-Education/";

/* ---------- links ---------- */
const pages = id => JSON.parse(fs.readFileSync(path.join(ROOT, "paper", `${id}-booklet-pages.json`), "utf8"));
const bk = (d, sec, label = sec) => {
  const n = pages(d.id)[sec];
  if (!n) throw new Error(`${d.id}: no booklet page for "${sec}"`);
  return `[${label}, page ${n}](/paper/${d.id}-booklet.pdf#page=${n})`;
};
const slides = (d, label = "slides") => `[${label}](/paper/${d.id}-slides.pptx)`;
const mod = (d, label = d.name) => `[${label}](/${d.id}/)`;
const other = (d, mode) => mode === "online"
  ? `No devices? [Paper booklet version of this lesson](/lesson-plans/${d.id}-paper-onenote.html)`
  : `Devices? [Online module version of this lesson](/lesson-plans/${d.id}-online-onenote.html)`;
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const stop = (d, i) => `[Stop ${i + 1}, ${mmss(d.STOPS[i].a)} to ${mmss(d.STOPS[i].b)}](https://www.youtube.com/watch?v=${d.VIDEO_ID}&t=${d.STOPS[i].a}s)`;
const HELP_URL = { "1800RESPECT": "https://www.1800respect.org.au/", "Kids Helpline": "https://kidshelpline.com.au/",
  "ReachOut PeerChat": "https://au.reachout.com/peerchat", "eSafety Commissioner": "https://www.esafety.gov.au/report" };
const help = d => d.HELP.map(([n, v]) => HELP_URL[n] ? `[${n}](${HELP_URL[n]}): ${v}` : `${n}: ${v}`);

/* ---------- shared rows ---------- */
const kw = (d, names) => ({ keywords: names.map(n => { const w = d.WORDS.find(x => x.w.toLowerCase() === n.toLowerCase()); return [w.w, w.meaning]; }) });
const needPaper = d => [`Booklet: [${d.name} booklet (PDF)](/paper/${d.id}-booklet.pdf), printed double-sided`,
  `Slides: [${d.name} slides](/paper/${d.id}-slides.pptx)`, "Pen", other(d, "paper")];

// The word work, the briefing in three rounds, and the exit check: the same shape in
// every lab, so it is written once.
const wordSteps = d => [
  `Open ${bk(d, "Words")}. Read the parts of each word. Write what each word must mean.`,
  `Check the meanings on the ${slides(d)}. Fix any you got wrong.`,
  `${bk(d, "Cover and jot 1")}: write what each word means from memory. Then check.`];
const rounds = d => { const T = LESSONS[d.id]; let q = 0;
  return T.chunks.map((c, ci) => { const a = c[0] + 1, b = c[c.length - 1] + 1, q0 = q + 1; q += c.length;
    return `Briefing slides ${a} to ${b}. **Stop and jot**, screen off: ${T.jots[ci]} Then do Q${q0} to Q${q}${ci ? "" : ` in ${bk(d, "Briefing")}`}: first try, check, fix.`; }); };
const exitSteps = d => [`${bk(d, "Exit check")}: four questions on your own. First try only.`,
  "Got one wrong in a section? Read its reteach slide, then do the Again question."];
const review = (d, extra = []) => [`${bk(d, "Cover and jot 2")}: the five words again, from memory. Check them.`, ...extra];
const extend = d => ({ ul: LESSONS[d.id].extend });

const PLANS = {
  "sleep-lab": d => { const T = LESSONS[d.id]; return { title: "Session 5 - Sleep Lab", rows: [
    ["You will need", "plain", needPaper(d)],
    ["Learning intention", "plain", { ul: ["To understand what decides when we sleep, and to plan my own sleep from evidence"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain the difference between when I sleep and how much I need",
      "I can work back from my wake time to a lights-out time", "I can tell whether a sleep claim shows a cause or only a link"] }],
    ["Keywords", "plain", [kw(d, ["Circadian", "Latency", "Consolidation", "Chronotype", "Deprivation", "Restorative"])]],
    ["Lesson focus", "plain", ["**When do I need to be asleep, and how would I know if I'm not getting enough?**"]],
    ["Engage", "engage", ["**Discuss**", T.doNow,
      { ul: [`Write your answer in ${bk(d, "Do now")}.`, "Share it with a partner.", "Keep it. Briefing slide 4 answers it."] }]],
    ["Develop and Discover", "develop", [{ ol: [...wordSteps(d), ...rounds(d)] }]],
    ["Apply", "apply", ["**Find your target**", { ol: [
      `Open ${bk(d, "My target")}. Write your wake time, the sleep you need, the minutes you take to fall asleep, and the sleep you get now.`,
      "Work back: asleep by, then lights out, then wind-down. Work out your sleep debt by Friday.",
      "Check against the worked example on the slides.", ...exitSteps(d)] }]],
    ["Explore and extend", "apply", [{ ul: [`Start the ${bk(d, "Sleep diary")} tonight. One row each morning for seven nights.`, T.extend[1]] }]],
    ["Review and reflect:", "review", review(d, [`**Turn and talk**: ${T.after}`])]
  ] }; },

  "purple-lab": d => { const T = LESSONS[d.id]; return { title: "Session 6 - Purple Lab", rows: [
    ["You will need", "plain", needPaper(d)],
    ["Learning intention", "plain", { ul: ["To use the words for gender and sexuality precisely, and to read the history and data behind Wear it Purple Day"] }],
    ["I will be successful when:", "plain", { ul: ["I can keep identity, attraction and the body apart as separate questions",
      "I can work out an unseen word from its parts", "I can tell an association from a cause in survey data"] }],
    ["Keywords", "plain", [kw(d, ["Transgender", "Cisgender", "Intersex", "Asexual", "Aromantic", "Decriminalise"])]],
    ["Lesson focus", "plain", ["**What do the words mean, where did Wear it Purple Day come from, and what helps at school?**"]],
    ["Engage", "engage", ["**Before**", `${T.doNow} Use ${bk(d, "Do now")}.`,
      { ul: ["Guesses are fine. This is not marked.", "Keep it. You will write it again at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: [...wordSteps(d), ...rounds(d)] }]],
    ["Apply", "apply", ["**Decode an unseen word**", { ol: [
      `Open ${bk(d, "Decode an unseen word")}. You have not been taught these two words.`,
      "For each word, write what it must mean. Name each part, then put the parts together.",
      "Look at the criteria on the slides. Tick _did all three things_, _partly_ or _the near-miss_.", ...exitSteps(d)] }]],
    ["Explore and extend", "apply", [extend(d), `Write in ${bk(d, "Explore and extend")}.`]],
    ["Review and reflect:", "review", review(d, [`**After**: ${T.after} (${bk(d, "After")}.)`])]
  ] }; },

  "red-flags": d => { const T = LESSONS[d.id]; return { title: "Session 10 - Red Flag, Red Light", rows: [
    ["You will need", "plain", needPaper(d)],
    ["Learning intention", "plain", { ul: ["To tell healthy, unhealthy and unsafe behaviour apart, and know where to get help"] }],
    ["I will be successful when:", "plain", { ul: ["I can sort a behaviour as a green flag, false red flag, red flag or red light, and say why",
      "I can explain how the same early behaviour could come from someone keen or someone manipulative", "I can name two places to get help"] }],
    ["Keywords", "plain", [{ keywords: [["Green flag", "The healthy version."], ["False red flag", "Not a warning sign at all."],
      ["Red flag", "Look closer: it could be innocent, so watch the pattern."], ["Red light", "A line crossed. Get help."],
      ["Love bombing", "Flooding someone with attention so they trust you quickly."], ["Mirroring", "Copying someone's likes so they feel close quickly."]] }]],
    ["Lesson focus", "plain", ["**Two columns aren't enough. How can you tell what a behaviour means?**"]],
    ["Engage", "engage", ["**Agreement**", `Read our agreement for this topic on the ${slides(d)}. Show your hand if you agree to it.`, "**The sort**",
      { ol: [`Open ${bk(d, "The sort")}.`, "For each card, write G or R before the class votes.",
        "After the reveal, write the real verdict. Which cards changed your mind?"] }]],
    ["Develop and Discover", "develop", [{ ol: [
      "**Turn and talk**, seven times. For each one, where does it change? Think about how long, how often, why, and how it leaves the other person feeling.",
      "Read the article on the slides with your teacher. Look for the under-18 rule.",
      `**Stop and jot**, screen off, in ${bk(d, "The article")}: which turn and talk did the article answer? What did it say?`] }]],
    ["Apply", "apply", ["**Video: pause and predict**", { ol: [
      `Open ${bk(d, "Video")}. Watch each clip. Your teacher stops it at the question.`,
      `Write one line before the next clip. Don't wait for someone else's answer.`] },
      { ul: d.STOPS.map((s, i) => `${stop(d, i)}: ${s.q}`) }]],
    ["Explore and extend", "apply", [extend(d), `Write in ${bk(d, "Explore and extend")}.`]],
    ["Review and reflect:", "review", [{ ol: [`Open ${bk(d, "Tess and Rory")}. Read about Tess and Rory and answer the three questions.`,
      "Question 3: use one idea from the article and one from the video.",
      `Write the ${bk(d, "Private", "private strip")}. Tear it off and keep it. It is not handed in.`,
      `On the back of the strip: ${bk(d, "Where to get help", "where to get help")}. Circle two places you could go.`] },
      { ul: help(d) }]]
  ] }; },

  "stress-lab": d => { const T = LESSONS[d.id]; return { title: "Session 11 - Stress Lab", rows: [
    ["You will need", "plain", needPaper(d)],
    ["Learning intention", "plain", { ul: ["To sort a stressful situation into what I can and can't control, and choose a strategy for each part"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain what stress does in the body, and when it becomes a problem",
      "I can take a problem I can control through the 8 steps", "I can use an acceptance strategy on something I can't change"] }],
    ["Keywords", "plain", [kw(d, ["Adrenaline", "Chronic", "Procrastinate", "Perspective", "Acceptance", "Resilience"])]],
    ["Lesson focus", "plain", ["**Which part of this can I do something about, and what do I do with the part I can't?**"]],
    ["Engage", "engage", ["**Before**", `${T.doNow} Use ${bk(d, "Do now")}.`,
      { ul: ["Write as many as you can.", "Keep your list. You will add to it at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: [...wordSteps(d), ...rounds(d)] }]],
    ["Apply", "apply", ["**Work it through**", { ol: [
      `Open ${bk(d, "Work it through")}. Read about Jayden's week.`,
      "Write all three answers: what he can and can't control, one problem through the steps, and what he could say to himself about the group chat.",
      "Look at the criteria on the slides. Tick _met the criteria_, _partly_ or _the near-miss_ for each answer.", ...exitSteps(d)] }]],
    ["Explore and extend", "apply", [extend(d), `Write in ${bk(d, "Explore and extend")}.`]],
    ["Review and reflect:", "review", review(d, [`**After**: ${T.after} (${bk(d, "After")}.)`])]
  ] }; },

  "study-lab": d => { const T = LESSONS[d.id]; return { title: "Session 12 - Study Lab", rows: [
    ["You will need", "plain", needPaper(d)],
    ["Learning intention", "plain", { ul: ["To test, with my own results, whether rereading or recall practice works better"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain why familiar isn't the same as remembered",
      "I can name retrieval, spacing, interleaving and elaboration in a study plan", "I can say what a test straight after studying can and can't show"] }],
    ["Keywords", "plain", [kw(d, ["Retrieve", "Retention", "Interleave", "Fluency", "Mnemonic", "Consolidate"])]],
    ["Lesson focus", "plain", ["**Does the way I study actually work, and how would I know?**"]],
    ["Engage", "engage", ["**The experiment**", { ol: [
      `${T.doNow} Write it in ${bk(d, "Do now")}, then tick your prediction: which list will you remember better?`,
      `List 1: read it on the ${slides(d)}. Then, screen off, write the English in ${bk(d, "List 1 recall")}. Check.`,
      "List 2: read it three times.",
      "Count backwards from 300 in threes.",
      `${bk(d, "First test")}: write the English for every word. Score each list out of 10.`,
      "Don't look at the Swahili words again before the end of the lesson."] }]],
    ["Develop and Discover", "develop", [{ ol: [...wordSteps(d), ...rounds(d)] }]],
    ["Apply", "apply", ["**Work it through**", { ol: [
      `Open ${bk(d, "Work it through")}. Read about Alex's study plan.`,
      "Write all three answers: why Alex might not be ready, Alex's week rewritten with the same three hours, and a plan for a real test of your own.",
      "Look at the criteria on the slides. Tick _met the criteria_, _partly_ or _the near-miss_ for each answer.", ...exitSteps(d)] }]],
    ["Explore and extend", "apply", [extend(d), `Plan it in ${bk(d, "Explore and extend")}.`]],
    ["Review and reflect:", "review", [{ ol: [`${bk(d, "Test again")}: the same words in a new order. Score each list out of 10.`,
      `${bk(d, "Cover and jot 2")}: the five words, from memory.`,
      `**After**: ${T.after} (${bk(d, "After")}.)`] }]]
  ] }; }
};

/* ---------- the online module versions: same lesson, run from the module ---------- */
const needOnline = (d, extra = []) => [`Online: ${mod(d)}`, "Laptop or tablet", ...extra, other(d, "online")];
const steps = (d, o) => [
  `${mod(d, `Step ${o.n.words}, The word list`)}: read each word. Look at the parts: prefix, root, suffix. Click “I've read them all”.`,
  `${mod(d, `Step ${o.n.brief}, The briefing`)}: watch the ${d.SLIDES.length} slides. Your teacher presents.`,
  `Do the checkpoints, one question per slide. Get one wrong and you go back to that slide and read it again. The question comes back later. Your first try is what goes on your report.`,
  `${mod(d, `Step ${o.n.build}, Word builders`)}: build each word from its parts. Some tiles belong to other words. Aim for every word clean.`];
const audit = (d, o) => `${mod(d, `Step ${o.n.audit}, ${o.auditName}`)}: two sections of five. Under 80% on a section gives you a reteach, then a fresh set. Read the reteach before you start the fresh set.`;
const report = (d, copy) => `Open the ${mod(d, "Report")}. Enter your name and ID. ${copy ? "Click Copy row for class sheet and paste it into the shared sheet." : "Print it or show your teacher."}`;
const ONLINE = {
  "sleep-lab": d => { const T = LESSONS[d.id], o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Sleep audit" };
    return [["You will need", "plain", needOnline(d, ["Exercise book"])],
    ["Engage", "engage", ["**Discuss**", T.doNow, { ul: ["Write your answer in your exercise book.", "Share it with a partner.", "Keep it. Briefing slide 4 answers it."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o) }]],
    ["Apply", "apply", ["**Find your target**", { ol: [`${mod(d, "Step 4, Find your target")}: enter the time you wake up, the sleep you need, the minutes you take to fall asleep and the sleep you get now.`,
      "Read your lights-out time and your sleep debt by Friday. Click Lock this in.", audit(d, o)] }]],
    ["Explore and extend", "apply", [{ ul: [`Print the sleep diary from the ${mod(d, "Report")}, or use ${bk(d, "Sleep diary", "the booklet's diary")}. Fill in one row each morning for seven nights.`, T.extend[1]] }]],
    ["Review and reflect:", "review", [report(d), "How many checkpoints did you get right first time? Which one sent you back?", `**Turn and talk**: ${T.after}`]]]; },
  "purple-lab": d => { const T = LESSONS[d.id], o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Evidence audit" };
    return [["You will need", "plain", needOnline(d)],
    ["Engage", "engage", ["**Before**", `${mod(d)} opens on a box. ${T.doNow} Click “That's my best guess”.`, { ul: ["Guesses are fine. This is not marked.", "It comes back on your report next to what you know at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o) }]],
    ["Apply", "apply", ["**Decode an unseen word**", { ol: [`${mod(d, "Step 4, Decode")}: you were not taught these two words.`,
      "For each word, write what it must mean. Name each part, then put the parts together.", "Click Show the criteria. Mark your own answer: did all three things, partly, or the near-miss.", audit(d, o)] }]],
    ["Explore and extend", "apply", [extend(d)]],
    ["Review and reflect:", "review", [report(d), "Look at your Before beside your scores. What changed?"]]]; },
  "stress-lab": d => { const T = LESSONS[d.id], o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Stress audit" };
    return [["You will need", "plain", needOnline(d)],
    ["Engage", "engage", ["**Before**", `${mod(d)} opens on a box. ${T.doNow} Click “That's my list”.`, { ul: ["Write as many as you can.", "It comes back on your report."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o) }]],
    ["Apply", "apply", ["**Work it through**", { ol: [`${mod(d, "Step 4, Work it through")}: read about Jayden's week.`,
      "Write three answers: what he can and can't control, one problem taken through the steps, and what he could say to himself about the group chat.",
      "The criteria open once you have written something. Mark your own answers.", audit(d, o)] }]],
    ["Explore and extend", "apply", [{ ul: ["Swap answers with a partner. Does their first step in Problem solve have something Jayden could do today?", T.extend[1]] }]],
    ["Review and reflect:", "review", [report(d, true), "Look at your Before list on the report. What would you add now?"]]]; },
  "study-lab": d => { const T = LESSONS[d.id], o = { n: { words: 3, brief: 2, build: 4, audit: 6 }, auditName: "Study audit" };
    return [["You will need", "plain", needOnline(d, ["Paper and pen"])],
    ["Engage", "engage", ["**The experiment**", { ol: [`${mod(d, "Step 1, The experiment")}: write how you usually study. Tick your prediction.`,
      "Close your laptop. Your teacher runs the lists on the projector. List 1 is read once, recalled on paper and checked. List 2 is read three times.",
      "Count backwards from 300 in threes.", "Open your laptop. Click Test now and write the English for every word.",
      "Don't look at the Swahili words again before the end of the lesson."] }]],
    ["Develop and Discover", "develop", [{ ol: [steps(d, o)[1], steps(d, o)[2], steps(d, o)[0], steps(d, o)[3]] }]],
    ["Apply", "apply", ["**Work it through**", { ol: [`${mod(d, "Step 5, Work it through")}: read about Alex's study plan.`,
      "Write three answers: why Alex might not be ready, Alex's week rewritten with the same three hours, and a plan for a real test of your own.",
      "The criteria open once you have written something. Mark your own answers.", audit(d, o)] }]],
    ["Explore and extend", "apply", [extend(d)]],
    ["Review and reflect:", "review", [`${mod(d, "Step 7, Test again")}: the same words in a new order. Compare with your first test.`,
      T.after, report(d, true)]]]; },
  "red-flags": d => [["You will need", "plain", [`Online: ${mod(d)}, on the projector. You don't need a device.`, "Exercise book", other(d, "online")]],
    ["Engage", "engage", ["**Agreement**", `Read our agreement for this topic in ${mod(d)}. Show your hand if you agree to it.`, "**The sort**",
      { ol: ["Your teacher shows each card on the projector.", "Write G or R in your exercise book before the class votes.", "After the reveal, write the real verdict. Which cards changed your mind?"] }]],
    ["Develop and Discover", "develop", [{ ol: ["**Turn and talk**, seven times. For each one, where does it change? Think about how long, how often, why, and how it leaves the other person feeling.",
      "Read the article with your teacher. Look for the under-18 rule.", "**Stop and jot**, screen off: which turn and talk did the article answer? What did it say?"] }]],
    ["Apply", "apply", ["**Video: pause and predict**", { ol: ["Watch each clip. Your teacher stops it at the question.",
      "Write one line in your exercise book before the next clip. Don't wait for someone else's answer."] },
      { ul: d.STOPS.map((s, i) => `${stop(d, i)}: ${s.q}`) }]],
    ["Explore and extend", "apply", [extend(d)]],
    ["Review and reflect:", "review", [{ ol: [`Read about Tess and Rory. Answer the three questions on the reflection sheet (${bk(d, "Tess and Rory", "booklet")}).`,
      "Question 3: use one idea from the article and one from the video.", "Write the private strip. Tear it off and keep it. It is not handed in.",
      "Find where to get help. Circle two places you could go."] }, { ul: help(d) }]]]
};

function plan(id, mode) {
  const d = load(id), p = PLANS[id](d);
  if (mode === "online") {
    const keep = p.rows.slice(1, 5);            // intention, success criteria, keywords, focus
    const on = ONLINE[id](d);
    p.rows = [on[0], ...keep, ...on.slice(1)];
    p.title = p.title + ": online module";
  } else p.title = p.title + ": paper booklet";
  p.mode = mode; p.module = d; return p;
}
module.exports = { plan, SITE, ids: Object.keys(PLANS), modes: ["online", "paper"] };
