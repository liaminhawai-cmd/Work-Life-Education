// The lesson plans for the five Work & Life Education modules, one plan per module,
// in the department's lesson table: purple header, then You will need, Learning
// intention, Success criteria, Keywords, Lesson focus, and the coloured Engage /
// Develop and Discover / Apply / Review and reflect bands (the Year 7 Humanities and
// English plans use the same table).
//
// Every teaching step has two lanes, so one plan runs either way, or mixed in one room:
//   online  what happens in the module, where its mastery loop (send-back to the
//           slide, reteach and fresh set, first-try record) does the checking
//   paper   the same step in the booklet, where the loop is run by hand and by the
//           room: stop and jot, turn and talk, show-me fingers, cold call, the
//           booklet's 1st try / 2nd try boxes, and the answers sheet given out only
//           after students have committed
// Built by tools/build-lesson-plans.js into lesson-plans/<module>.docx and
// lesson-plans/<module>-onenote.html. Keywords and counts are read from the
// module, so they cannot disagree with it.
//
// Markup inside strings: **bold**, _italic_, [text](url). A url starting "/" is a
// page on the Work & Life Education site.
const { load } = require("./wle-data");

const SITE = "https://liaminhawai-cmd.github.io/Work-Life-Education/";
const kit = id => ({
  module: `/${id}/`,
  booklet: `/booklets/${id}-booklet.pdf`,
  answers: `/booklets/${id}-answers.pdf`
});

/* Rows shared by the four labs (sleep, purple, stress, study): the word list,
   briefing + checkpoints, word builders and audit run the same way in each. */
function labRows(d, o) {
  const k = kit(d.id), S = d.SLIDES.length, W = d.WORDS.length;
  const words = {
    label: "Develop and Discover", kind: "develop", sub: `Word list · ${o.t.words}`,
    online: [`**Step ${o.step.words}, The word list.** Students read the ${W} words: meaning, then the prefix, root and suffix that build it.`,
      "Read three aloud together and name each part. Choral read the word, then the parts."],
    paper: [`**Booklet, Word list.** Read three words aloud together; students say the parts back.`,
      "**Stop and jot:** cover the meaning column, write the meaning of two words from their parts alone, then uncover and check.",
      "**Turn and talk:** which part of a word did you already know from somewhere else?"]
  };
  const brief = {
    label: "Develop and Discover", kind: "develop", sub: `The briefing · ${o.t.slides}`,
    online: [`**Step ${o.step.slides}, The briefing.** Press _Present mode_ and teach the ${S} slides from the front (arrow keys, Esc to exit). ${o.pause}`,
      "Students watch; devices stay closed until the checkpoints."],
    paper: [`**Booklet, The briefing.** The same ${S} slides are printed. Project the module's Present mode if you can; if not, read the booklet's slides with the class.`,
      `At slides ${o.pauseAt}: **stop and jot** one sentence in the margin, then **turn and talk**: what would someone who hadn't seen this slide get wrong?`,
      "**Cold call** two pairs. Push for the near-miss: _not just what, but what it is commonly confused with._"]
  };
  const check = {
    label: "Apply", kind: "apply", sub: `Checkpoints · ${o.t.check}`,
    online: [`**Checkpoints.** One question per slide on students' own devices. A wrong answer reprints the slide with an 8-second re-read, and the question comes back later. The report keeps the first try and counts send-backs.`],
    paper: ["**Booklet, Checkpoints.** Students fold the briefing pages back. Brain dump first in the _Stop and jot_ box: everything from the slides, no peeking.",
      "Students write a **1st try** for every question before any marking.",
      "**Show me:** read each answer letter; students hold up fingers for A to D, then mark ✓ or ✗. Read the explanation from the answers sheet, which names the rule.",
      `**Send-back by hand:** every ✗ means re-read that slide in the booklet, then a **2nd try**. Tally first tries out of ${S} and send-backs at the top of the page.`]
  };
  const build = {
    label: "Apply", kind: "apply", sub: `Word builders · ${o.t.build}`,
    online: [`**Step ${o.step.build}, Word builders.** Build each word from its parts. The tile bank includes decoy parts from real neighbouring words, so guessing by shape fails. A clean build is one with no wrong tile.`],
    paper: ["**Booklet, Word builders.** Word list closed. Students write the parts in order from the tile bank, then the whole word, and tick _clean_ only if they did not cross anything out.",
      "**Turn and talk:** for one decoy each, say which word it would build instead.",
      "Check against the answers sheet; tally clean builds."]
  };
  const auditRow = {
    label: "Apply", kind: "apply", sub: `${o.auditName} · ${o.t.audit}`,
    online: [`**Step ${o.step.audit}, ${o.auditName}.** Two sections, five questions each. Under 80% on a section gives a reteach and a fresh set of five; both scores go on the report.`],
    paper: ["**Booklet, the audit.** Read the section's opening box aloud. Students do Set A alone, in silence, 1st try only.",
      "Mark Set A together from the answers sheet. **4 or 5:** go on to the next section. **0 to 3:** read the reteach box, then Set B. This is the module's 80% rule.",
      "While the Set B students work, the 4-or-5 group **turn and talk** on the hardest Set A question: why is the near-miss option wrong?"]
  };
  return { words, brief, check, build, auditRow };
}

function head(d, o) {
  const k = kit(d.id);
  return [
    ["You will need", "plain", [
      `**Online:** [${d.name}](${k.module}) on students' devices; the projector for Present mode`,
      `**Paper:** [${d.name} booklet (PDF)](${k.booklet}), one per student · [answers and criteria (PDF)](${k.answers}) for you to read from or project`,
      ...(o.need || [])]],
    ["Learning intention", "plain", [o.li]],
    ["I will be successful when:", "plain", o.sc],
    ["Keywords", "plain", { keywords: (o.keywords || d.WORDS.slice(0, 6)).map(w => typeof w === "string" ? d.WORDS.find(x => x.w === w) : w).map(w => [w.w, w.meaning]) }],
    ["Lesson focus", "plain", [`**${o.focus}**`]]
  ];
}

function review(d, extra) {
  return ["Review and reflect:", "review", [
    { sub: "Report" },
    { lanes: {
      online: ["Students fill in name and ID on the **Report** and print or show it. The report keeps first attempts, send-backs and any self-marks, and labels self-marks as self-marked.",
        ...(extra.online || [])],
      paper: ["Students fill in **My report** at the back of the booklet from their own tallies: first tries, send-backs, clean builds, Set A and Set B.",
        ...(extra.paper || [])] } },
    ...(extra.after || []),
    { note: "What neither report can tell you: whether a student had help, or whether a self-mark is honest. Both record first attempts." }]];
}

const PLANS = {
  "sleep-lab": d => {
    const o = { step: { words: 1, slides: 2, build: 3, audit: 5 }, auditName: "Sleep audit",
      t: { words: "5 min", slides: "20 min", check: "15 min", build: "10 min", audit: "20 min" },
      pauseAt: "4, 5, 7 and 9", pause: "Slides 4, 5, 7 and 9 are the ones worth pausing on.",
      li: "To understand how the body clock and sleep pressure decide when we sleep, and to plan my own sleep from evidence",
      sc: ["I can explain the difference between sleep timing and sleep duration",
        "I can work back from my wake time to a lights-out time, allowing for sleep latency",
        "I can say whether a sleep claim is a measurement or an estimate, and whether it shows a cause or a link"],
      keywords: ["Circadian", "Homeostasis", "Latency", "Consolidation", "Chronotype", "Deprivation"],
      focus: "When do I need to be asleep, and how would I know if I'm not getting enough?" };
    const r = labRows(d, o);
    return { title: "Session 5 - Sleep Lab", rows: [
      ...head(d, o),
      ["Engage", "engage", [{ sub: "Hook · 5 min" }, { lanes: {
        online: ["Before devices open: **turn and talk** — _\"I'm fine on six hours.\" How would you know?_ Take three answers and leave them on the board. Slide 4 answers it."],
        paper: ["Same question. **Stop and jot** one line on the cover page, then **turn and talk**. Keep the answers on the board for slide 4."] } }]],
      [r.words.label, r.words.kind, [{ sub: r.words.sub }, { lanes: r.words }]],
      [r.brief.label, r.brief.kind, [{ sub: r.brief.sub }, { lanes: r.brief }]],
      [r.check.label, r.check.kind, [{ sub: r.check.sub }, { lanes: r.check }]],
      [r.build.label, r.build.kind, [{ sub: r.build.sub }, { lanes: r.build }]],
      ["Apply", "apply", [{ sub: "Find your target · 5 min" }, { lanes: {
        online: ["**Step 4, Find your target.** Each student enters their wake time, target sleep, minutes to fall asleep and current sleep; the page works back to lights-out and the week's debt."],
        paper: ["**Booklet, Find your target.** Model one on the board first (wake 6.45, 9 hours, 25 minutes → lights out 9.20pm). Students fill in the two tables.",
          "**Turn and talk** (box on the page): what would you have to change to hit your lights-out time on a school night?"] } }]],
      [r.auditRow.label, r.auditRow.kind, [{ sub: r.auditRow.sub }, { lanes: r.auditRow }]],
      review(d, {
        online: ["Print the report page: the seven-night **sleep diary** prints on its own page."],
        paper: ["The **sleep diary** is the last page of the booklet: tear it out or keep the booklet."],
        after: [{ sub: "Homework and next session" },
          "Seven nights, one row each morning, not at the end of the week (slide 4 is the reason).",
          "Next session: students answer the three questions under the diary. **Question 2 is the assessable one:** it asks them to treat their own data as evidence and say what would make it stronger. **Think-pair-share** it before they write."] })
    ] };
  },

  "purple-lab": d => {
    const o = { step: { words: 1, slides: 2, build: 3, audit: 5 }, auditName: "Evidence audit",
      t: { words: "5 min", slides: "20 min", check: "15 min", build: "10 min", audit: "20 min" },
      pauseAt: "1, 4 and 8", pause: "Slides 1, 4 and 8 are the ones worth pausing on.",
      li: "To use the language of gender and sexuality precisely, and to read the history and data behind Wear it Purple Day",
      sc: ["I can keep identity, attraction and sex characteristics apart as separate questions",
        "I can work out an unseen word from its parts",
        "I can tell an association from a cause in survey data"],
      keywords: ["Transgender", "Cisgender", "Intersex", "Asexual", "Aromantic", "Decriminalise"],
      focus: "What do the words mean, where did the day come from, and what helps at school?" };
    const r = labRows(d, o);
    return { title: "Session 6 - Purple Lab (Wear it Purple)", rows: [
      ...head(d, o),
      ["Engage", "engage", [{ sub: "Before-photo · 5 min" }, { lanes: {
        online: ["The module opens on its intro screen: students write what **LGBTQIA+** stands for, letter by letter, as far as they can get. It is never marked; it comes back on the report next to what they know by the end."],
        paper: ["Same task in the **Before** box on the booklet cover. Silent, 3 minutes, guesses welcome. Collect nothing; it stays in the booklet for the after-photo."] } },
        { note: "Ground rules: nobody is asked to identify themselves or share personal experience; every task is about words, history and evidence. If discussion turns personal, take it to the wellbeing team, not the class." }]],
      [r.words.label, r.words.kind, [{ sub: r.words.sub }, { lanes: r.words }]],
      [r.brief.label, r.brief.kind, [{ sub: r.brief.sub }, { lanes: r.brief },
        { note: "School-specific content (this year's Wear it Purple date, clubs, policies) belongs in your own slides alongside this." }]],
      [r.check.label, r.check.kind, [{ sub: r.check.sub }, { lanes: r.check }]],
      [r.build.label, r.build.kind, [{ sub: r.build.sub }, { lanes: r.build }]],
      ["Apply", "apply", [{ sub: "Decode an unseen word · 5 min" }, { lanes: {
        online: ["**Step 4.** Two words the page never taught. Students write what each must mean, naming the parts. The criteria only open once something is written; students self-mark and the report labels it self-marked."],
        paper: ["**Booklet, Decode.** Students write both answers first. Only then give out (or project) the **criteria** from the answers sheet.",
          "Students tick _did all three things / partly / the near-miss_. **Cold call** two answers aloud and test them against the near-miss together."] } }]],
      [r.auditRow.label, r.auditRow.kind, [{ sub: r.auditRow.sub }, { lanes: r.auditRow }]],
      review(d, {
        online: ["The report shows the before-photo beside the scores. The verification code changes if name, ID or scores change."],
        paper: ["Students write the **After** box on the report page without looking back, then compare with the cover. **Stop and jot:** what changed?"] })
    ] };
  },

  "stress-lab": d => {
    const o = { step: { words: 1, slides: 2, build: 3, audit: 5 }, auditName: "Stress audit",
      t: { words: "5 min", slides: "15 min", check: "10 min", build: "10 min", audit: "15 min" },
      pauseAt: "4, 5 and 6", pause: "Slides 4, 5 and 6 (control, the 8 steps, acceptance) are worth pausing on.",
      li: "To sort a stressful situation into what I can control and what I can't, and choose a strategy for each",
      sc: ["I can explain what stress does in the body, and why chronic stress is different from a short burst",
        "I can take a problem I can control through the 8 steps",
        "I can use an acceptance strategy on something I can't change"],
      keywords: ["Adrenaline", "Chronic", "Procrastinate", "Perspective", "Acceptance", "Resilience"],
      focus: "Which part of this can I do something about, and what do I do with the part I can't?" };
    const r = labRows(d, o);
    return { title: "Session 11 - Stress Lab (managing stress, part 2)", rows: [
      ...head(d, o),
      ["Engage", "engage", [{ sub: "Before list · 5 min" }, { lanes: {
        online: ["The intro screen asks students to list everything someone their age could do when stress gets too much. It comes back on the report so you can compare before and after."],
        paper: ["Same list in the **Before** box on the booklet cover. Then **turn and talk:** put a star by the two that would work best before an exam, and say why."] } },
        { note: "The stress curve was done in class last session, so it isn't repeated. Nobody has to share personal experience; every task uses a fictional student. If a student says they're struggling, check in privately and follow the school's referral process." }]],
      [r.words.label, r.words.kind, [{ sub: r.words.sub }, { lanes: r.words }]],
      [r.brief.label, r.brief.kind, [{ sub: r.brief.sub }, { lanes: r.brief }]],
      [r.check.label, r.check.kind, [{ sub: r.check.sub }, { lanes: r.check }]],
      [r.build.label, r.build.kind, [{ sub: r.build.sub }, { lanes: r.build }]],
      ["Apply", "apply", [{ sub: "Work it through · 15 min" }, { lanes: {
        online: ["**Step 4.** Jayden's week: three written answers (control, problem solve, accept). Students can't see the criteria until they've written something, then they self-mark."],
        paper: ["**Booklet, Work it through.** Read Jayden's week aloud. Students write all three answers before any criteria are shown.",
          "Give out or project the **criteria** from the answers sheet. Students tick _met the criteria / partly / the near-miss_ for each.",
          "**Turn and talk:** swap booklets; does your partner's problem-solve answer have a first step Jayden could do today?"] } }]],
      [r.auditRow.label, r.auditRow.kind, [{ sub: r.auditRow.sub }, { lanes: r.auditRow }]],
      review(d, {
        online: ["**Copy row for class sheet** puts one tab-separated row on the clipboard; students paste it into a shared spreadsheet."],
        paper: ["Students write the **After** list on the report page and compare: **stop and jot** what's new on the list."] })
    ] };
  },

  "study-lab": d => {
    const o = { step: { words: 3, slides: 2, build: 4, audit: 6 }, auditName: "Study audit",
      t: { words: "5 min", slides: "20 min", check: "10 min", build: "10 min", audit: "15 min" },
      pauseAt: "1, 2 and 8", pause: "Slides 1, 2 and 8 are worth pausing on; slide 2 explains what the first scores probably show.",
      li: "To test, with my own results, whether rereading or recall practice works better, and to plan my study from the evidence",
      sc: ["I can explain why familiar isn't the same as remembered",
        "I can name retrieval, spacing, interleaving and elaboration in a study plan",
        "I can say what a test straight after studying can and can't show"],
      keywords: ["Retrieve", "Retention", "Metacognition", "Interleave", "Fluency", "Mnemonic"],
      focus: "Does the way I study actually work, and how would I know?" };
    const r = labRows(d, o);
    return { title: "Session 12 - Study Lab (study smarter)", rows: [
      ...head(d, o),
      ["Engage", "engage", [{ sub: "The experiment · 15 min" }, { lanes: {
        online: ["Students open **The experiment**, write how they study and make their prediction, then close laptops.",
          "You press **Run it on the projector.** Both lists get exactly three minutes: List 1 is read once, recalled on paper, then checked; List 2 is read three times. Two minutes counting backwards, then laptops open for **Test now**."],
        paper: ["Students write **How I usually study** and tick a **prediction** on the booklet cover.",
          "Run the projector timer the same way. List 1 recall goes in the booklet's _List 1: recall_ table. After the count-back, students do the **First test** page and score each list out of 10.",
          "No projector? Read the lists aloud at the same timings; the word pairs are in the module."] } },
        { note: "Ask students not to look at the Swahili words again before the end of the lesson, or the second test won't mean much." }]],
      [r.brief.label, r.brief.kind, [{ sub: r.brief.sub }, { lanes: r.brief }]],
      [r.check.label, r.check.kind, [{ sub: r.check.sub }, { lanes: r.check }]],
      [r.words.label, r.words.kind, [{ sub: r.words.sub }, { lanes: r.words }]],
      [r.build.label, r.build.kind, [{ sub: r.build.sub }, { lanes: r.build }]],
      ["Apply", "apply", [{ sub: "Work it through · 10 min" }, { lanes: {
        online: ["**Step 5.** Alex's study plan: three written answers, then self-mark against the criteria, which open only after something is written."],
        paper: ["**Booklet, Work it through.** All three answers first, then give out the **criteria**. Students tick a self-mark for each.",
          "**Turn and talk:** read your partner's _Fix Alex's week_. Is there getting-it-out in every session?"] } }]],
      [r.auditRow.label, r.auditRow.kind, [{ sub: r.auditRow.sub }, { lanes: r.auditRow }]],
      ["Review and reflect:", "review", [{ sub: "Test again and report · 5 min" }, { lanes: {
        online: ["Finishing the audit takes students straight to **Test again**. Then they copy their report row into the class sheet. Paste the sheet's rows into **Class results** on the projector run screen to show the class averages."],
        paper: ["**Booklet, Test again** (the words are in a new order). Score each list out of 10, then fill in **My report**.",
          "**Show of hands** for each list's score band to get a rough class average on the board.",
          "**Stop and jot** (box on the page): what did the two tests show? What might a test next week show?"] } },
        "**What to expect:** rereading often ties or wins straight after studying; recall practice usually pulls ahead after a delay (Roediger & Karpicke, 2006). Half an hour is short, so the gap may be small or not there yet. Ask: _what could make this test unfair?_ (List 1 always goes first; the lists are the same for everyone.)",
        { note: "What neither report can tell you: whether a student had help, or whether a self-mark is honest. Both record first attempts." }]]
    ] };
  },

  "red-flags": d => {
    const k = kit(d.id);
    return { title: "Session 10 - Red Flag, Red Light (healthy relationships)", rows: [
      ["You will need", "plain", [
        `**Online:** [${d.name}](${k.module}) on the projector. This one is teacher-led: students don't need devices.`,
        `**Paper:** [${d.name} booklet (PDF)](${k.booklet}), one per student · [the reveal (PDF)](${k.answers}): verdicts and reasons for the 12 cards, and both ends of each turn and talk`,
        "The video plays from the page. Watch it before class and note who made it so you can credit them."]],
      ["Learning intention", "plain", ["To tell the difference between healthy, unhealthy and unsafe behaviour in relationships, and know where to get help"]],
      ["I will be successful when:", "plain", ["I can sort behaviours into green flags, false red flags, red flags and red lights, and say why",
        "I can explain how the same early behaviour can come from someone keen or someone manipulative",
        "I can name two places to get help"]],
      ["Keywords", "plain", { keywords: [["Green flag", "The healthy version."], ["False red flag", "Not a warning sign at all."],
        ["Red flag", "Look closer: could be innocent, watch the pattern."], ["Red light", "A line crossed: get help."],
        ["Love bombing", "Flooding someone with attention so they trust you quickly."], ["Mirroring", "Copying someone's likes so they feel close quickly."]] }],
      ["Lesson focus", "plain", ["**Two columns aren't enough: how can you tell what a behaviour means?**"]],
      ["Engage", "engage", [{ sub: "Agreement · 3 min" }, { lanes: {
        online: ["Read the agreement on screen and get a show of hands. Leave it up while students settle."],
        paper: ["The agreement is on the booklet cover. Read it aloud; show of hands."] } },
        { note: "If a student starts telling a personal story, stop them kindly before the details come out (\"Thanks, can we chat after class?\") and follow up privately. Don't promise confidentiality. If a student tells you about harm, follow the school's child safety procedures and the PROTECT reporting requirements." },
        { sub: "The sort · 8 min" }, { lanes: {
          online: ["Read each card out. The class votes green or red, then you place it (G or R keys work). Keep it moving; save discussion for the reveal.",
            "When all 12 are placed, press **Reveal** and click through the cards."],
          paper: ["Students write their own **G or R** vote for each card in the booklet before the class vote: a committed first answer.",
            "At the reveal, students write the real verdict in _After the reveal_. **Cold call:** who changed their mind on a card, and what made them?"] } },
        { note: "The reveal uses four groups instead of two. Kai, Ruby, Chloe and Ben are red flags: worth a closer look, but they could be innocent. Amira and Jack are false red flags. The rest of the lesson explains why two columns aren't enough." }]],
      ["Develop and Discover", "develop", [{ sub: "Turn and talk · 8 min" }, { lanes: {
        online: ["Seven look-alike pairs, no answer on screen. Read the question, give pairs about a minute, take two or three answers."],
        paper: ["Same seven questions in the booklet. Pairs talk first, then **stop and jot** one line each: the point where it changes."] } },
        "Push for where it changes: how long, how often, why they're doing it, and how it leaves the other person feeling. Leave it open; the article comes next.",
        { sub: "The article · 10 min" }, { lanes: {
          online: ["Chalk and talk through the article slides, section by section (ReachOut Australia, _Are you in a toxic relationship?_)."],
          paper: ["Students follow the same sections in the booklet. **Stop and jot** at the end: which turn and talk did the article answer?"] } },
        "Link back to the turn and talks (\"this is the one we talked about\"). On _Keeping it secret_, say the under-18 rule out loud: it is the one thing in the lesson that isn't open to judgement."]],
      ["Apply", "apply", [{ sub: "Video, pause and predict · 22 min" }, { lanes: {
        online: ["Play a clip. When it stops, ask the question and have students answer before you play the next one. If the video won't play at school, use _Open on YouTube_ on each clip."],
        paper: ["Five stops, one line each in the booklet, written **before** the next clip plays. **Turn and talk** on stop 3: red flag or red light now? What's changed?"] } },
        "The people in the video are adults who live together and travel. Link it back: the video says the same tactics come up in friendship groups and with online scammers."]],
      ["Review and reflect:", "review", [{ sub: "Reflection · 7 min, finish at home if needed" }, { lanes: {
        online: ["The page's **Print** button prints just the reflection sheet on one A4 page."],
        paper: ["The reflection is in the booklet: Tess and Rory, three questions, and the private box."] } },
        "A strong answer to Q3 says how you'd tell the difference, for example watching what happens over time or how they react when you slow things down. A weak answer just lists red flags. The private box isn't collected.",
        { sub: "Help · 2 min" },
        "Read the numbers out (they're on screen and on the booklet's last page) and leave them up as students leave. Tell students who the wellbeing staff are and where to find them; offer a private chat to anyone who wants one."]]
    ] };
  }
};

/* The plan, plus the answer key appendix, built from the module's data. */
function plan(id) {
  const d = load(id);
  const p = PLANS[id](d);
  p.module = d; p.kit = kit(id); p.SITE = SITE;
  return p;
}

module.exports = { plan, SITE, ids: Object.keys(PLANS) };
