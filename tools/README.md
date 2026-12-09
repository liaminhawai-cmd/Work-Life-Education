# Booklets and lesson plans

Everything in `booklets/` and `lesson-plans/` is generated. Edit the module, or the
files below, and rebuild; never edit the output.

| File | What it does |
|---|---|
| `wle-data.js` | Reads each module's content (words, slides, checkpoints, audit, written task, Red Flag cards) straight out of `<module>/index.html`. Nothing is retyped, so paper and screen cannot drift. |
| `build-booklets.js` | Paper booklet per module (`booklets/<module>-booklet.pdf`) and the answers-and-criteria sheet (`-answers.pdf`), with their HTML print masters. |
| `lesson-plans.js` | The lesson plan content: one plan per module in the department lesson table (Engage / Develop and Discover / Apply / Review and reflect), with an **Online module** lane and a **Paper booklet** lane for every step. |
| `build-lesson-plans.js` | Writes each plan as Word (`lesson-plans/<module>.docx`) and as a OneNote page (`lesson-plans/<module>-onenote.html`), each with an answer key read from the module. |

```
cd tools && npm install && cd ..       # once: the docx package
node tools/build-booklets.js           # needs Playwright + Chromium
node tools/build-lesson-plans.js
```

## How the paper keeps the online mastery loops

- **Checkpoints:** a 1st try box for every question, written before any marking. Every ✗ means
  re-read that slide, then a 2nd try. The tally keeps first tries and send-backs, as the report does.
- **Audit:** Set A, marked together. 0 to 3 out of 5 (under the module's 80%) means the reteach box,
  then Set B.
- **Word builders:** the module's own decoy parts, in a fixed shuffled order that matches the key.
- **Written tasks:** the criteria are not in the booklet. They are on the answers sheet, handed out
  only after students have written, as the screen opens them only after something is typed.

The booklet carries labels, not instructions (STYLE_GUIDE.md §3): the lesson plan says how to run it.

## OneNote

The `-onenote.html` page has a **Copy for OneNote** button: paste into a OneNote page and the table,
colours and links come across. On Windows with OneNote desktop, `html2onenote.ps1` from
`Year-7-Humanities` (`curriculum/history/ancient-china/lesson-2-1-build/`) can push all five into a
section in one go using `lesson-plans/onenote-manifest.json` (paths in it are relative to the
repository root).
