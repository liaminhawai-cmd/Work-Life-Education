# Paper version and lesson plans

Everything in `paper/` and `lesson-plans/` is generated. Edit the module or the files
below and rebuild; never edit the output.

| File | What it does |
|---|---|
| `wle-data.js` | Reads each module's content straight out of `<module>/index.html`. Nothing is retyped. |
| `paper-lessons.js` | The only hand-written part of the paper version: one-line slide cues, Do now, stop-and-jot, turn-and-talk, After and Explore and extend prompts, the recall words, the exit questions. The lesson plans read the same prompts. |
| `build-paper.js` | `paper/<module>-slides.pptx` (the lesson, answers on reveal slides, full module text in the notes) and `paper/<module>-booklet.pdf` (prompts and the spaces students write in, no answers), plus `paper/<module>-booklet-pages.json` (section → page). |
| `lesson-plans.js` | Two short plans per module in the department lesson table: one for the online module, one for the paper booklet and slides. Student-facing steps, no timings. Every resource is linked where it is used: booklet sections open the PDF at their page, online steps open the module, video stops open YouTube at the stop. Build the paper version first. |
| `build-lesson-plans.js` | Writes each plan as Word (`<id>-online.docx`, `<id>-paper.docx`) and as a OneNote page (`-onenote.html`, with a Copy for OneNote button). |

```
cd tools && npm install && cd ..
node tools/build-paper.js           # needs Playwright + Chromium
node tools/build-lesson-plans.js
```

## The paper lesson

The slides teach; the booklet holds the prompts and the spaces to write in, never the
answers.

**Printing:** A4, double-sided, stapled. Each page is laid out by hand (the build warns if
a page overflows). Nothing recalled shares a page with what it recalls: Words and Cover and
jot 1 are on opposite sides of a sheet, and so are List 1 recall, First test and Test again
in Study Lab. Red Flag, Red Light ends with a tear-off strip: the private reflection on the
front, where to get help on the back, so students keep both and hand in the rest.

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
