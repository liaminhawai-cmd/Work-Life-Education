// Lesson plans for the five Work & Life Education modules, written the way the Year 7
// Humanities and English plans are: the lesson page the students follow, in the
// department table, addressed to the student ("Open...", "Write...", "Check..."),
// numbered steps, a bold name for each activity, keywords with definitions, and an
// Explore and extend row. Each step works from the booklet and slides, or from the
// online module, whichever the class is using.
// Built by tools/build-lesson-plans.js. Keyword definitions are read from the module.
//
// Markup: **bold**, _italic_, [text](url). A url starting "/" is on the WLE site.
const { load } = require("./wle-data");
const SITE = "https://liaminhawai-cmd.github.io/Work-Life-Education/";
const need = (d, extra = []) => [
  `Slides: [${d.name} slides](/paper/${d.id}-slides.pptx)`,
  `Booklet: [${d.name} booklet (PDF)](/paper/${d.id}-booklet.pdf)`,
  ...extra, "Pen"];
const kw = (d, names) => ({ keywords: names.map(n => { const w = d.WORDS.find(x => x.w.toLowerCase() === n.toLowerCase()); return [w.w, w.meaning]; }) });
const words = (a, b) => [
  `Look at the parts of each word on the slides. Write what each word must mean. (Booklet: Words.)`,
  "Check the meanings, and fix any you got wrong.",
  `Cover and jot: the screen shows ${a}. Write what each one means from memory, then check.`];
let Q = 0;
const round = (a, b, jot) => { const q0 = Q + 1; Q += b - a + 1; if (Q >= 9) Q = 0; return `Slides ${a} to ${b}. Stop and jot: ${jot} Then do Q${a} to Q${b}: first try, check, fix.`; };
const PLANS = {
  "sleep-lab": d => ({ title: "Session 5 - Sleep Lab", rows: [
    ["You will need", "plain", need(d)],
    ["Learning intention", "plain", { ul: ["To understand what decides when we sleep, and to plan my own sleep from evidence"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain the difference between when I sleep and how much I need",
      "I can work back from my wake time to a lights-out time", "I can tell whether a sleep claim shows a cause or only a link"] }],
    ["Keywords", "plain", [kw(d, ["Circadian", "Latency", "Consolidation", "Chronotype", "Deprivation", "Restorative"])]],
    ["Lesson focus", "plain", ["**When do I need to be asleep, and how would I know if I'm not getting enough?**"]],
    ["Engage", "engage", ["**Discuss**", "“I'm fine on six hours.” How would you know?",
      { ul: ["Write your answer in Do now.", "Share it with a partner.", "Keep it. Slide 4 answers it."] }]],
    ["Develop and Discover", "develop", [{ ol: [
      ...words("five of the words", ""),
      round(1, 3, "what do Process S and Process C each do?"),
      round(4, 6, "how do you work out social jetlag? Write the steps."),
      round(7, 9, "three questions to ask about any sleep claim.")] }]],
    ["Apply", "apply", ["**Find your target**", { ol: [
      "Open My target in your booklet.",
      "Write your wake time, the sleep you need, and the minutes you take to fall asleep.",
      "Work back: asleep by, then lights out, then wind-down.",
      "Write your sleep debt by Friday: the nightly shortfall × 5.",
      "Do the four exit questions on your own. First try only.",
      "Under 80% on a section? Read its reteach slide, then do the Again questions."] }]],
    ["Explore and extend", "apply", [{ ul: ["Start your sleep diary tonight. Fill in one row each morning for seven nights.",
      "Answer the three diary questions next lesson. Question 2 is the one that is marked: what do your numbers show, and what would make the comparison stronger evidence?"] }]],
    ["Review and reflect:", "review", ["Cover and jot again: the five words, from memory. Check them.",
      "Turn and talk: “I'm fine on six hours.” What would you say now?"]]
  ] }),

  "purple-lab": d => ({ title: "Session 6 - Purple Lab", rows: [
    ["You will need", "plain", need(d)],
    ["Learning intention", "plain", { ul: ["To use the words for gender and sexuality precisely, and to read the history and data behind Wear it Purple Day"] }],
    ["I will be successful when:", "plain", { ul: ["I can keep identity, attraction and the body apart as separate questions",
      "I can work out an unseen word from its parts", "I can tell an association from a cause in survey data"] }],
    ["Keywords", "plain", [kw(d, ["Transgender", "Cisgender", "Intersex", "Asexual", "Aromantic", "Decriminalise"])]],
    ["Lesson focus", "plain", ["**What do the words mean, where did Wear it Purple Day come from, and what helps at school?**"]],
    ["Engage", "engage", ["**Before**", "Write what LGBTQIA+ stands for and means, letter by letter, as far as you can get.",
      { ul: ["Guesses are fine. This is not marked.", "Keep it. You will write it again at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: [
      ...words("five of the words", ""),
      round(1, 2, "three questions, and which one each letter answers."),
      round(3, 5, "what happened in 1969, 1975, 1978, 1990 and 1997?"),
      round(6, 8, "one thing a bystander can do, and one thing never to do.")] }]],
    ["Apply", "apply", ["**Decode an unseen word**", { ol: [
      "Open Decode in your booklet. Your teacher has not taught you these two words.",
      "For each word, write what it must mean. Name each part, then put the parts together.",
      "Look at the criteria. Tick _did all three things_, _partly_ or _the near-miss_.",
      "Do the four exit questions on your own. First try only.",
      "Under 80% on a section? Read its reteach slide, then do the Again questions."] }]],
    ["Explore and extend", "apply", [{ ul: ["The 2017 survey: 61.6% voted yes, and distress also went up during the campaign. Why are both true?",
      "Supportive schools go with better mental health. List two other things that could explain it."] }]],
    ["Review and reflect:", "review", ["Cover and jot again: the five words, from memory.",
      "After: write LGBTQIA+ letter by letter again. Compare it with your Before. What changed?"]]
  ] }),

  "red-flags": d => ({ title: "Session 10 - Red Flag, Red Light", rows: [
    ["You will need", "plain", [`Slides: [${d.name} slides](/paper/${d.id}-slides.pptx)`, `Booklet: [${d.name} booklet (PDF)](/paper/${d.id}-booklet.pdf)`, "Pen"]],
    ["Learning intention", "plain", { ul: ["To tell healthy, unhealthy and unsafe behaviour apart, and know where to get help"] }],
    ["I will be successful when:", "plain", { ul: ["I can sort a behaviour as a green flag, false red flag, red flag or red light, and say why",
      "I can explain how the same early behaviour could come from someone keen or someone manipulative", "I can name two places to get help"] }],
    ["Keywords", "plain", [{ keywords: [["Green flag", "The healthy version."], ["False red flag", "Not a warning sign at all."],
      ["Red flag", "Look closer: it could be innocent, so watch the pattern."], ["Red light", "A line crossed. Get help."],
      ["Love bombing", "Flooding someone with attention so they trust you quickly."], ["Mirroring", "Copying someone's likes so they feel close quickly."]] }]],
    ["Lesson focus", "plain", ["**Two columns aren't enough. How can you tell what a behaviour means?**"]],
    ["Engage", "engage", ["**Agreement**", "Read our agreement for this topic. Show your hand if you agree to it.",
      "**The sort**", { ol: ["Open the Sort page in your booklet.", "For each card, write G or R before the class votes.",
        "After the reveal, write the real verdict. Which cards changed your mind?"] }]],
    ["Develop and Discover", "develop", [{ ol: [
      "Turn and talk, seven times. For each one, where does it change? Think about how long, how often, why, and how it leaves the other person feeling.",
      "Read the article with your teacher. Look for the under-18 rule.",
      "Stop and jot: which turn and talk did the article answer? What did it say?"] }]],
    ["Apply", "apply", ["**Video: pause and predict**", { ol: [
      "Watch each clip. Your teacher stops it at the question.",
      "Write one line in your booklet before the next clip. Don't wait for someone else's answer.",
      "Stop 3: is it a red flag or a red light now? What has changed?"] }]],
    ["Explore and extend", "apply", [{ ul: ["Write two possible replies from Rory: one from someone who's just keen, and one that's a red flag or red light. What is the main difference?"] }]],
    ["Review and reflect:", "review", [{ ol: ["Read about Tess and Rory. Answer the three questions in your booklet.",
      "Question 3: use one idea from the article and one from the video.",
      "Write the private box. It is not handed in.",
      "Find the help slide. Write down two places you could go."] }]]
  ] }),

  "stress-lab": d => ({ title: "Session 11 - Stress Lab", rows: [
    ["You will need", "plain", need(d)],
    ["Learning intention", "plain", { ul: ["To sort a stressful situation into what I can and can't control, and choose a strategy for each part"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain what stress does in the body, and when it becomes a problem",
      "I can take a problem I can control through the 8 steps", "I can use an acceptance strategy on something I can't change"] }],
    ["Keywords", "plain", [kw(d, ["Adrenaline", "Chronic", "Procrastinate", "Perspective", "Acceptance", "Resilience"])]],
    ["Lesson focus", "plain", ["**Which part of this can I do something about, and what do I do with the part I can't?**"]],
    ["Engage", "engage", ["**Before**", "List everything someone your age could do when stress gets too much.",
      { ul: ["Write as many as you can.", "Keep your list. You will add to it at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: [
      ...words("five of the words", ""),
      round(1, 3, "what stress does in the body, and when it becomes a problem."),
      round(4, 6, "write the 8 steps in order."),
      round(7, 9, "two things to do in the exam room.")] }]],
    ["Apply", "apply", ["**Work it through**", { ol: [
      "Open Work it through in your booklet. Read about Jayden's week.",
      "Split his week into what he can control and what he can't. Give at least two of each.",
      "Pick one thing he can control. Take it through the steps.",
      "Write what Jayden could say to himself about the group chat, using one of the three strategies.",
      "Look at the criteria. Tick _met the criteria_, _partly_ or _the near-miss_ for each answer.",
      "Do the four exit questions on your own. First try only. Under 80% on a section? Read its reteach slide, then do the Again questions."] }]],
    ["Explore and extend", "apply", [{ ul: ["Swap booklets with a partner. Does their first step in problem solve have something Jayden could do today?",
      "Take a real problem of your own through steps 1 to 6. You don't have to share it."] }]],
    ["Review and reflect:", "review", ["Cover and jot again: the five words, from memory.",
      "After: add to your Before list. What's new?"]]
  ] }),

  "study-lab": d => ({ title: "Session 12 - Study Lab", rows: [
    ["You will need", "plain", need(d)],
    ["Learning intention", "plain", { ul: ["To test, with my own results, whether rereading or recall practice works better"] }],
    ["I will be successful when:", "plain", { ul: ["I can explain why familiar isn't the same as remembered",
      "I can name retrieval, spacing, interleaving and elaboration in a study plan", "I can say what a test straight after studying can and can't show"] }],
    ["Keywords", "plain", [kw(d, ["Retrieve", "Retention", "Interleave", "Fluency", "Mnemonic", "Consolidate"])]],
    ["Lesson focus", "plain", ["**Does the way I study actually work, and how would I know?**"]],
    ["Engage", "engage", ["**The experiment**", { ol: [
      "Write how you usually study. Tick your prediction: which list will you remember better?",
      "Laptops closed. List 1: read it, then write the English from memory, then check.",
      "List 2: read it three times.",
      "Count backwards from 300 in threes.",
      "First test: write the English for every word. Score each list out of 10.",
      "Don't look at the Swahili words again before the end of the lesson."] }]],
    ["Develop and Discover", "develop", [{ ol: [
      round(1, 3, "why does rereading feel like it works?"),
      round(4, 6, "spacing and interleaving: what's the difference?"),
      round(7, 9, "how do you fix highlighting?"),
      ...words("five of the words", "")] }]],
    ["Apply", "apply", ["**Work it through**", { ol: [
      "Open Work it through in your booklet. Read about Alex's study plan.",
      "Explain why Alex might not be ready.",
      "Rewrite Alex's week, starting Monday. Use the same three hours.",
      "Plan a real test you have coming up: when, what you will do, and how you will know it's working.",
      "Look at the criteria. Tick _met the criteria_, _partly_ or _the near-miss_ for each answer.",
      "Do the four exit questions on your own. First try only. Under 80% on a section? Read its reteach slide, then do the Again questions."] }]],
    ["Explore and extend", "apply", [{ ul: ["Pick a subject you find hard. Plan three study sessions over the week. Write what you will do to get it out of your head in each one."] }]],
    ["Review and reflect:", "review", [{ ol: ["Test again: the same words in a new order. Score each list out of 10.",
      "Which list won this time? Is it the same as your first test?",
      "Stop and jot: what might a test next week show? What could make this test unfair?"] }]]
  ] })
};


/* ---------- the online module versions: same lesson, run from the module ---------- */
const steps = (d, o) => [
  `Open [${d.name}](/${d.id}/). ${o.openStep}`,
  `Step ${o.n.words}, The word list: read each word. Look at the parts: prefix, root, suffix. Click “I've read them all”.`,
  `Step ${o.n.brief}, The briefing: watch the ${d.SLIDES.length} slides. Your teacher presents.`,
  `Do the checkpoints, one question per slide. Get one wrong and you go back to that slide and read it again. The question comes back later. Your first try is what goes on your report.`,
  `Step ${o.n.build}, Word builders: build each word from its parts. Some tiles belong to other words. Aim for every word clean.`];
const audit = o => `Step ${o.n.audit}, ${o.auditName}: two sections of five. Under 80% on a section gives you a reteach, then a fresh set. Read the reteach before you start the fresh set.`;
const ONLINE = {
  "sleep-lab": d => { const o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Sleep audit", openStep: "Start at Step 1." };
    return [["You will need", "plain", [`Online: [${d.name}](/${d.id}/)`, "Laptop or tablet", "Exercise book"]],
    ["Engage", "engage", ["**Discuss**", "“I'm fine on six hours.” How would you know?", { ul: ["Write your answer in your exercise book.", "Share it with a partner.", "Keep it. Slide 4 answers it."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o) }]],
    ["Apply", "apply", ["**Find your target**", { ol: ["Step 4, Find your target: enter the time you wake up, the sleep you need, the minutes you take to fall asleep and the sleep you get now.",
      "Read your lights-out time and your sleep debt by Friday. Click Lock this in.", audit(o)] }]],
    ["Explore and extend", "apply", [{ ul: ["Report and sleep diary: print the diary page and fill in one row each morning for seven nights.",
      "Answer the three diary questions next lesson. Question 2 is the one that is marked: what do your numbers show, and what would make the comparison stronger evidence?"] }]],
    ["Review and reflect:", "review", ["Open the Report. Enter your name and ID. Print it or show your teacher.",
      "How many checkpoints did you get right first time? Which one sent you back?", "Turn and talk: “I'm fine on six hours.” What would you say now?"]]]; },
  "purple-lab": d => { const o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Evidence audit", openStep: "Before anything else, write what LGBTQIA+ stands for and means, letter by letter, as far as you can get. Guesses are fine. Click “That's my best guess”." };
    return [["You will need", "plain", [`Online: [${d.name}](/${d.id}/)`, "Laptop or tablet"]],
    ["Engage", "engage", ["**Before**", "The module opens on a box. Write what LGBTQIA+ stands for and means, letter by letter.", { ul: ["Guesses are fine. This is not marked.", "It comes back on your report next to what you know at the end."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o).slice(1) }]],
    ["Apply", "apply", ["**Decode an unseen word**", { ol: ["Step 4, Decode: you were not taught these two words.",
      "For each word, write what it must mean. Name each part, then put the parts together.", "Click Show the criteria. Mark your own answer: did all three things, partly, or the near-miss.", audit(o)] }]],
    ["Explore and extend", "apply", [{ ul: ["The 2017 survey: 61.6% voted yes, and distress also went up during the campaign. Why are both true?",
      "Supportive schools go with better mental health. List two other things that could explain it."] }]],
    ["Review and reflect:", "review", ["Open the Report. Enter your name and ID. Print it or show your teacher.",
      "Look at your Before beside your scores. What changed?"]]]; },
  "stress-lab": d => { const o = { n: { words: 1, brief: 2, build: 3, audit: 5 }, auditName: "Stress audit", openStep: "Before anything else, list everything someone your age could do when stress gets too much. Click “That's my list”." };
    return [["You will need", "plain", [`Online: [${d.name}](/${d.id}/)`, "Laptop or tablet"]],
    ["Engage", "engage", ["**Before**", "The module opens on a box. List everything someone your age could do when stress gets too much.", { ul: ["Write as many as you can.", "It comes back on your report."] }]],
    ["Develop and Discover", "develop", [{ ol: steps(d, o).slice(1) }]],
    ["Apply", "apply", ["**Work it through**", { ol: ["Step 4, Work it through: read about Jayden's week.",
      "Write three answers: what he can and can't control, one problem taken through the steps, and what he could say to himself about the group chat.",
      "The criteria open once you have written something. Mark your own answers.", audit(o)] }]],
    ["Explore and extend", "apply", [{ ul: ["Swap answers with a partner. Does their first step in problem solve have something Jayden could do today?",
      "Take a real problem of your own through steps 1 to 6. You don't have to share it."] }]],
    ["Review and reflect:", "review", ["Open the Report. Enter your name and ID. Click Copy row for class sheet and paste it into the shared sheet.",
      "Look at your Before list on the report. What would you add now?"]]]; },
  "study-lab": d => { const o = { n: { words: 3, brief: 2, build: 4, audit: 6 }, auditName: "Study audit" };
    return [["You will need", "plain", [`Online: [${d.name}](/${d.id}/)`, "Laptop or tablet", "Paper and pen"]],
    ["Engage", "engage", ["**The experiment**", { ol: ["Open Study Lab. Step 1, The experiment: write how you usually study. Tick your prediction.",
      "Close your laptop. Your teacher runs the lists on the projector. List 1 is read once, recalled on paper and checked. List 2 is read three times.",
      "Count backwards from 300 in threes.", "Open your laptop. Click Test now and write the English for every word.",
      "Don't look at the Swahili words again before the end of the lesson."] }]],
    ["Develop and Discover", "develop", [{ ol: [`Step 2, The briefing: watch the ${d.SLIDES.length} slides. Your teacher presents.`,
      "Do the checkpoints, one question per slide. Get one wrong and you go back to that slide and read it again. The question comes back later.",
      "Step 3, The word list: read each word. Look at the parts: prefix, root, suffix.", "Step 4, Word builders: build each word from its parts. Some tiles belong to other words."] }]],
    ["Apply", "apply", ["**Work it through**", { ol: ["Step 5, Work it through: read about Alex's study plan.",
      "Write three answers: why Alex might not be ready, Alex's week rewritten with the same three hours, and a plan for a real test of your own.",
      "The criteria open once you have written something. Mark your own answers.", audit(o)] }]],
    ["Explore and extend", "apply", [{ ul: ["Pick a subject you find hard. Plan three study sessions over the week. Write what you will do to get it out of your head in each one."] }]],
    ["Review and reflect:", "review", ["Step 7, Test again: the same words in a new order. Compare with your first test.",
      "Which list won this time? Is it the same as before? What might a test next week show?",
      "Open the Report. Enter your name and ID. Click Copy row for class sheet and paste it into the shared sheet."]]]; },
  "red-flags": d => [["You will need", "plain", [`Online: [${d.name}](/${d.id}/), on the projector. You don't need a device.`, "Exercise book"]],
    ["Engage", "engage", ["**Agreement**", "Read our agreement for this topic. Show your hand if you agree to it.", "**The sort**",
      { ol: ["Your teacher shows each card on the projector.", "Write G or R in your exercise book before the class votes.", "After the reveal, write the real verdict. Which cards changed your mind?"] }]],
    ["Develop and Discover", "develop", [{ ol: ["Turn and talk, seven times. For each one, where does it change? Think about how long, how often, why, and how it leaves the other person feeling.",
      "Read the article with your teacher. Look for the under-18 rule.", "Stop and jot: which turn and talk did the article answer? What did it say?"] }]],
    ["Apply", "apply", ["**Video: pause and predict**", { ol: ["Watch each clip. Your teacher stops it at the question.", "Write one line in your exercise book before the next clip. Don't wait for someone else's answer.", "Stop 3: is it a red flag or a red light now? What has changed?"] }]],
    ["Explore and extend", "apply", [{ ul: ["Write two possible replies from Rory: one from someone who's just keen, and one that's a red flag or red light. What is the main difference?"] }]],
    ["Review and reflect:", "review", [{ ol: ["Read about Tess and Rory. Your teacher prints the reflection sheet for you. Answer the three questions.",
      "Question 3: use one idea from the article and one from the video.", "Write the private box. It is not handed in.", "Find the help slide. Write down two places you could go."] }]]]
};

function plan(id, mode) {
  const d = load(id), p = PLANS[id](d);
  if (mode === "online") {
    const keep = p.rows.slice(1, 5);            // intention, success criteria, keywords, focus
    p.rows = [ONLINE[id](d)[0], ...keep, ...ONLINE[id](d).slice(1)];
    p.title = p.title + ": online module";
  } else p.title = p.title + ": paper booklet";
  p.mode = mode; p.module = d; return p;
}
module.exports = { plan, SITE, ids: Object.keys(PLANS), modes: ["online", "paper"] };
