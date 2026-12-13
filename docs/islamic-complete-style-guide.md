# Islamic theme — complete v3 release

Deployed 14 October 2026 to Studio and the React student website, including all 27 existing book lessons. Continuous lesson with topic separator panels; no sidebar or pagination. Theme colors, Arabic fonts, background pattern and hero retained from v3. Tables, comparisons, formulas, diagrams, definitions, notes, homework and collapsible questions now share the theme colors. Question arrows are present. Native Quran audio retained.

## Edit the theme

Full CSS on the live host:
`/path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css`
Student copy:
`/path/to/local/workspace/web-deploy/src/lib/lesson-css/islamic.css`

Show it in SSH:
```sh
cat /path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css
```

Layout generator in both projects: `src/lib/islamic-theme.js`. Visual table/diagram renderer: admin `src/components/lesson-studio/IslamicVisualBlock.jsx`, student `src/components/lesson-renderer/IslamicVisualBlock.jsx`. Studio controls: `src/components/lesson-studio/IslamicBlockFields.jsx`.

Use Islamic blocks in Studio. Assign a Topic section and its title. Related blocks inherit the preceding section. Start a new topic section only at a genuine subject boundary. Use table grids for terms and explanations, not loose paragraphs. Use note/definition/homework roles for labeled panels. Use qaGroup for a question, then assign its answer blocks via Parent question. Existing legacy question blocks remain supported. Quran blocks keep original text, audio and timings. Save and publish normally. Saved Islamic layouts are regenerated from the structured blocks.

CSS-only edits need both source copies updated, both applications built, and saved lesson layout.css updated; editing the source file alone does not change already saved layouts.

## Backups and rollback

Admin source/index backup:
`/path/to/local/workspace/backups/islamic-studio-daybook-admin-20261014-175317`
Student source/index backup:
`/path/to/local/workspace/backups/islamic-studio-web-deploy-20261014-175326`
All lesson rows before this release and restore.sql:
`/path/to/local/workspace/backups/islamic-complete-style-2026-10-14T17-53-38-248Z`

Restore the backed-up source files and each live-index.html to the corresponding live index.html; restore source-dist-index.html to each source dist/index.html. Old hashed assets were retained. Execute the database restore.sql through the existing API database connection. Before rollback, back up any new edits made after this release; the SQL restores the previous lesson snapshots.

## Verification

Both final production builds passed. Backend validation and transactional readback passed for published and draft content of all 27 lessons. All 27 rendered without document overflow on desktop and 390px mobile; all 27 live student routes rendered with topic sections. 2387 block IDs retained, including 19 tables, 6 diagram groups and 298 Quran/audio blocks. One live question was expanded to verify its answer and arrow.

This release verifies styling, structure and preservation. It does not claim a new word-by-word Arabic or diacritics audit against the entire PDF, or new AI grading/database/mock-exam functionality.
