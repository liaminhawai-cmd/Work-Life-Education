# Paper version and lesson plans

Everything in `paper/` and `lesson-plans/` is generated. Edit the module or the files
below and rebuild; never edit the output.

| File | What it does |
|---|---|
| `wle-data.js` | Reads each module's content straight out of `<module>/index.html`. Nothing is retyped. |
| `paper-lessons.js` | The only hand-written part of the paper version: one-line slide cues, stop-and-jot and turn-and-talk prompts, the recall words, the exit questions. |
| `build-paper.js` | `paper/<module>-slides.pptx` (the lesson, answers on reveal slides, full module text in the notes) and `paper/<module>-booklet.pdf` (only the spaces students write in). |
| `lesson-plans.js` | Two short plans per module in the department lesson table: one for the online module, one for the paper booklet and slides. Student-facing steps, no timings. |
| `build-lesson-plans.js` | Writes each plan as Word (`<id>-online.docx`, `<id>-paper.docx`) and as a OneNote page (`-onenote.html`, with a Copy for OneNote button). |

```
cd tools && npm install && cd ..
node tools/build-paper.js           # needs Playwright + Chromium
node tools/build-lesson-plans.js
```

## The paper lesson

The slides teach; the booklet is only for writing, so there is nothing to flip back to
and recall is real recall.

- **Words:** each word split into colour-coded parts (prefix, root, suffix, also labelled), with
  what each part means. Students write the meaning from the parts, then check. Then **cover and
  jot**: a dark slide shows the words only, students write meanings from memory, then check.
  The same jot comes back at the end of the lesson.
- **Briefing:** three rounds of teach → stop and jot, screen off → one hinge question per slide,
  every student writing a 1st try → reveal with the reason → fix in the Fix column.
- **Exit check:** four audit questions. Under 80% on a section: that section's reteach slide and
  its Set B questions. This is the module's mastery rule, run by hand.
- **Written tasks:** the criteria slides come after the writing, as the screen opens them only
  after something is typed.

pptxgenjs writes the company field unescaped, so it must not contain `&`
(LibreOffice and PowerPoint refuse the file).
