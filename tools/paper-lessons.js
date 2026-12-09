// The paper version of each lab, as taught from slides with a booklet to write in.
// This is the only hand-written part of the paper version: the short slide cues,
// the stop-and-jot and turn-and-talk prompts, and where they sit. Everything else
// (words, parts, questions, answers, explanations, reteach, criteria) is read from
// the module by tools/build-paper.js, so it cannot drift from the screen.
//
// cues     one line per idea, read in one glance. The full module text for that slide
//          goes in the speaker notes; the teacher explains, the slide prompts.
// chunks   the briefing in three parts: teach, then a no-screen stop and jot, then
//          one hinge question per slide, then the answers.
// talk     turn and talk, keyed to the slide it follows.
// recall   the words for look, cover, jot (straight after the word work, and again
//          at the end of the lesson).
// after    the Before/After or closing prompt, written at the end of the lesson.
// extend   Explore and extend: printed in the booklet and used in the lesson plans.
// exit     audit items as [section, index]; under 80% on a section means its reteach
//          slide and the same section's Set B items at those indexes.
module.exports = {
  "sleep-lab": {
    after: "“I'm fine on six hours.” What would you say now?",
    extend: ["Start your sleep diary tonight (page 4). One row each morning for seven nights, not at the end of the week.",
      "Next lesson, answer the three questions under the diary. Question 2 is marked: what do your numbers show, and what would make the comparison stronger evidence?"],
    doNow: "“I'm fine on six hours.” How would you know?",
    cues: [
      ["Process S: sleep pressure builds all day", "Process C: the body clock pushes alertness up", "The 10pm “second wind” hides the pressure"],
      ["Cycles of about 90 minutes, 4 to 6 a night", "Deep sleep early, REM late", "Cut the morning short, lose mostly REM"],
      ["The clock shifts 1 to 2 hours later", "Sleep pressure builds more slowly", "The need doesn't change: 8 to 10 hours"],
      ["On 6 hours a night, performance keeps dropping", "Feeling sleepy levels off", "“I'm fine” is how you feel, not how you perform"],
      ["Midpoint: halfway between asleep and awake", "Weekend midpoint − school midpoint = social jetlag", "The clock resets 1 to 2 hours a day at most"],
      ["Morning light pulls the clock earlier", "Late-evening light pushes it later", "Fixed wake time, then get outside"],
      ["Caffeine hides adenosine; it doesn't remove it", "Half-life: 5 to 6 hours", "A 3pm drink is still half there at 9pm"],
      ["Learning: very well established", "Safety: microsleeps, drowsy driving", "Mood: a strong link, mostly correlational"],
      ["Who says it, and what do they gain?", "Is it a measurement or an estimate?", "Does the claim match the study?"]
    ],
    chunks: [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
    jots: ["Process S and Process C: what does each one do?", "How do you work out social jetlag? Write the steps.", "Three questions to ask about any sleep claim."],
    talk: { 3: "Someone says they're fine on six hours. What would convince you either way?",
            7: "Why does “not sleeping gives you depression” lose an audience?" },
    recall: ["Circadian", "Latency", "Consolidation", "Chronotype", "Deprivation"],
    exit: [[0, 0], [0, 1], [1, 0], [1, 1]]
  },
  "purple-lab": {
    after: "Write LGBTQIA+ letter by letter again. Then compare it with your Do now. What changed?",
    extend: ["The 2017 survey: 61.6% voted yes, and distress also went up during the campaign. Why are both true?",
      "Supportive schools go with better mental health. List two other things that could explain it."],
    doNow: "Write what LGBTQIA+ stands for and means, letter by letter, as far as you can get.",
    cues: [
      ["Identity: what is your gender?", "Orientation: who are you attracted to?", "Separate questions: one answer doesn't predict the other"],
      ["L, G, B: attraction", "T: gender identity", "I: the body (sex characteristics)", "A: little or no attraction · Q and +"],
      ["1975: South Australia decriminalises first", "1994: Toonen wins at the UN", "1997: Tasmania last, 22 years later"],
      ["1969: Stonewall, New York", "1978: first Sydney Mardi Gras; 53 arrested and named", "2016: parliament and the newspaper apologise"],
      ["1990: the WHO removes homosexuality", "2013: “disorder” becomes “dysphoria”", "The identity isn't the illness; distress is the concern"],
      ["About 8 in 10 took part", "61.6% yes; the law changed within a month", "Distress rose during the campaign"],
      ["2010: started by two students", "One visible day of support", "Supportive schools go with better mental health"],
      ["Small, visible responses work", "Never out anyone", "Right name and pronouns; fix a slip briefly", "Silence in a group chat is public"]
    ],
    chunks: [[0, 1], [2, 3, 4], [5, 6, 7]],
    jots: ["Three axes. What question does each one answer?", "1969, 1975, 1978, 1990, 1997. What happened in each?", "One thing a bystander can do, and one thing never to do."],
    talk: { 0: "A trans woman is attracted to men. What is her orientation, and why?",
            6: "Supportive schools, better mental health. Why can't we say one causes the other?" },
    recall: ["Transgender", "Cisgender", "Intersex", "Asexual", "Decriminalise"],
    exit: [[0, 0], [0, 1], [1, 0], [1, 1]]
  },
  "stress-lab": {
    after: "Add to your Do now list. What's new?",
    extend: ["Swap booklets with a partner. Does their first step in Problem solve have something Jayden could do today?",
      "Take a real problem of your own through steps 1 to 6. You don't have to share it."],
    doNow: "List everything someone your age could do when stress gets too much.",
    cues: [
      ["Body: headaches, poor sleep, sick more often", "Feelings: overwhelmed, irritable, can't relax", "Actions: pulling away, forgetting; others notice first"],
      ["Adrenaline and cortisol get you ready to act", "Heart, breathing and muscles speed up", "Digestion slows: the churning stomach"],
      ["Short burst: can even help", "Chronic: stays on for weeks or months", "Built to switch off"],
      ["Can: how I prepare, use time, ask for help, respond", "Can't: other people, the past, some results", "I can control how I respond"],
      ["Define · goal · brainstorm · rule out", "Weigh up · choose · try · review", "Step 1 decides the rest: be specific"],
      ["Isn't: agreeing, liking it, giving up", "Is: recognising it, then acting on what's next", "“I didn't make the team. I'll ask the coach…”"],
      ["Treat yourself like a friend", "“I just had the thought that…”", "Talk to someone"],
      ["Before: prepare, sleep, organise", "During: breathe, read the instructions, coach yourself", "Stuck? Move on and come back"],
      ["Sleep, move, take breaks, stay connected", "Long-lasting or overwhelming: talk to an adult", "You don't have to manage alone"]
    ],
    chunks: [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
    jots: ["What stress does in the body, and when it becomes a problem.", "The 8 steps, in order.", "Two things to do in the exam room."],
    talk: { 3: "Your group member hasn't done their part and it's due Friday. What's in your control?",
            5: "What's the difference between accepting something and giving up?" },
    recall: ["Adrenaline", "Chronic", "Procrastinate", "Acceptance", "Resilience"],
    exit: [[0, 0], [0, 1], [1, 0], [1, 1]]
  },
  "study-lab": {
    after: "Which list won this time? Is it the same as your first test? What might a test next week show?",
    extend: ["Pick a subject you find hard. Plan three study sessions over the week. Write what you will do to get it out of your head in each one."],
    doNow: "How do you usually study for a test?",
    cues: [
      ["Fluency: easy to read feels like knowing it", "The test takes the notes away", "Close the book: what can you write?"],
      ["Minutes later: rereading wins or ties", "Days later: testing yourself wins", "Our second test checks this"],
      ["Brain dump, flashcards, practice questions", "Then check: the misses are what to study", "Harder is part of why it works"],
      ["Cram: 3 hours one night, fades fast", "Spaced: 3 × 1 hour on different days", "Same time, better result"],
      ["Blocked: all of one type, then the next", "Mixed: you have to choose the method", "The test won't tell you which method"],
      ["Ask why it's true and what it links to", "Explain it to someone who knows nothing", "Can't explain it? Now you know what to study"],
      ["Rereading, highlighting, summaries: low usefulness", "Highlight, cover, explain", "Summary from memory, then check"],
      ["Feels slower, more mistakes", "More of it sticks", "Feeling like learning isn't proof of learning"],
      ["Sleep consolidates learning", "All-nighters cost memory and attention", "Night before: short self-test, normal bedtime"]
    ],
    chunks: [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
    jots: ["Why does rereading feel like it works?", "Spacing and interleaving: what's the difference?", "How do you fix highlighting?"],
    talk: { 1: "Which list do you think did better on our first test? Why might that change?",
            7: "Noah got half his flashcards wrong and wants to go back to reading. What do you tell him?" },
    recall: ["Retrieve", "Retention", "Interleave", "Fluency", "Mnemonic"],
    exit: [[0, 0], [0, 1], [1, 0], [1, 1]]
  },
  // Red Flag, Red Light has no lab structure; only its extension task lives here.
  "red-flags": {
    extend: ["Pick one red-light card. Rewrite it so it becomes a green flag. What did you have to change: how long, how often, why, or how it leaves the other person feeling?"]
  }
};
