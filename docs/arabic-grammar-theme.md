# Arabic Grammar theme

Open an Arabic or Arabic Grammar school lesson in Lesson Studio. The Arabic Grammar theme palette replaces the unrelated Islamic palette for these subjects. Apply the theme, or add a section directly. Applying to a custom layout asks before replacing the layout and preserves the underlying blocks and native answers.

The reusable theme is `layout.theme = "arabic"`. `syncArabicLayout()` generates the full saved HTML/CSS, synchronizes `i18n.ar`, and rebuilds slots after editing, reordering or deleting blocks. Save the generated layout, not just the theme identifier. Published snapshots stay independent of drafts.

## Authoring

- Learning goals, grammar rules, worked examples, notes and summaries use ordinary editable heading/paragraph blocks.
- Grammar tables: edit column names and cells, add/remove rows and columns.
- Sentence analysis: add a word, grammatical role, case/marker and reason for each token. Learners tap words to reveal the verified analysis.
- Sentence experiments: author labeled variants, each with a complete sentence and an observation. Learners switch between these versions. This is controlled exploration; it does not automatically parse arbitrary free text.
- Comparisons, formulas and grammar maps have structured, editable fields.
- Questions use the section title for the question and paragraph text for the answer. The disclosure can start open or closed.
- Existing quiz, true/false, matching, writing and flashcard blocks retain native behavior and answers.

## Data and rendering

Visual roles use `props.arabicRole`: `table`, `comparison`, `formula`, `diagram`, `parsing`, `experiment`. Other roles are `hero`, `intro`, `section`, `text`, `rule`, `example`, `question`, `notes`, `summary`, `source`.

Shared fields: `arabicTitle`, `sourcePdfPage`, `visualCaption`. Hero fields: `arabicBadge`, `arabicSubtitle`, `arabicAuthor` (optional; do not invent attribution). Disclosure: `arabicOpen`.

- Tables: `tableColumns`, `tableRows`.
- Comparisons: `visualCards: [{title, text}]`.
- Formulas: `formulaParts: [string]`.
- Maps: `diagramRelations: [{from, label, to, note}]`.
- Parsing: `arabicTokens: [{word, role, case, reason}]`.
- Experiments: `arabicVariants: [{label, sentence, observation}]`.

Visual data regenerates plain-text fallback content for older renderers. Preserve scored block IDs and answer payloads when converting a lesson. Never turn an incorrect sentence into an unmarked model. Preserve source references and keep new content in draft unless publication was requested.

## Files

Admin: `src/lib/arabic-theme.js`, `src/lib/lesson-css/arabic.css`, and `src/components/lesson-studio/Arabic{ThemePanel,BlockFields,VisualBlock}.jsx`; integrated in `LessonStudio.jsx` and `BlockEditor.jsx`.

Learner: same template/CSS, `src/components/lesson-renderer/ArabicVisualBlock.jsx`, `BlockRenderer.jsx`, and the missing-layout fallback in `src/pages/school/Lesson.jsx`. Learner interface labels use `school.arabic.*` translations in both bundled catalogs.

Use indigo/copper teaching panels on warm paper inside a white application shell. Table scroll regions contain overflow on narrow screens. Controls use buttons, pressed state and live regions; no lesson-supplied scripts or HTML event handlers are evaluated.

Run `node --test scripts/arabic-theme.test.mjs` for template, preservation, regeneration and escaping checks. Build both apps after changes.
