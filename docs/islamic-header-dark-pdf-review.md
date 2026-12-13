# Header, dark mode and PDF structure review

Published 14 October 2026. The approved v3 colors and continuous topic-panel layout remain. The cover spans the entire lesson container; its outer horizontal gutters were removed. The reading sheet stays centered at a maximum width of 996px. No sidebar or pagination was added.

Dark mode now follows the existing app `html.dark` preference, including tables, notes, definitions, Quran panels, inputs and pattern backgrounds. It persists after refresh. The testing browser's original light preference was restored.

## PDF comparison

All 157 teaching pages assigned to 27 lessons were checked for page coverage, sequence and visual structure using rendered page overviews, detailed table images and the saved blocks. Covers, advertisements and unit contents pages 1–4, 23, 64, 88, 114 and 140 remain outside the teaching-page map. Every mapped teaching page has source-associated blocks.

The source contains answered questions, alternate wordings referring to an earlier answer, and unanswered review/homework prompts. Empty question disclosures were changed to visible review prompts without inventing answers. Nine narrative/dialogue passages incorrectly classified as questions were returned to reading text; where applicable they remain attached to their original question's answer. The end-of-recitation summary no longer appears as the answer to the preceding exercise. The الرجولة introduction and list prompt were regrouped. These edits preserve original text and block IDs.

Table repairs directly checked against the original page images:
- PDF page 25 / printed 22: restored «يكتمون — يخفون» in its original row position.
- PDF page 99 / printed 96: repaired the damaged table and restored all five term/meaning rows with the visible exam references. The three loose duplicate imported meanings remain in stored data but are suppressed visually.

The 19 tables and 6 diagram groups remain in their source-associated positions. All 2387 existing block IDs and all 298 Quran text/audio/timing blocks are retained. Table fallback text is regenerated from the corrected structured rows. Separate draft and published fields were migrated independently, with status unchanged.

This is a structural and coherence audit, not certification of verbatim Arabic/OCR identity. Existing content contains formal-Arabic adaptations of dialect explanations and residual OCR punctuation/wording. A complete character-by-character/diacritics proof against the scan is not certified by this report. Decorative PDF photos are also not duplicated as teaching diagrams. No changes were made to grading, learner progress, review scheduling or mock-exam databases.

## Validation

Both final production builds passed. Backend content validation, guarded transaction and readback passed for 27 lessons. All 27 lessons passed desktop and 390px mobile checks in both themes (108 checks), with no document overflow or missing markers. All 27 live routes were verified in dark mode, including full-width cover measurements. A live refresh confirmed dark colors persist. The repaired محاسبة النفس table has five visible rows on the live student site.

## Files and rollback

Theme CSS:
`/path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css`
`/path/to/local/workspace/web-deploy/src/lib/lesson-css/islamic.css`

Admin source/index backup:
`/path/to/local/workspace/backups/islamic-studio-daybook-admin-20261014-185951`
Student source/index backup:
`/path/to/local/workspace/backups/islamic-studio-web-deploy-20261014-190015`
Database backup and restore.sql:
`/path/to/local/workspace/backups/islamic-header-dark-2026-10-14T19-00-49-221Z`

Restore the source backups and the backed-up live/source-dist indexes, then use the database restore.sql through the existing API database connection. Old hashed assets remain present. Back up any newer edits first. The previous release guide explains the reusable Studio fields; review questions now use the existing callout role with a visible label, and narration uses text instead of qaGroup.

### Final live contrast repair

The platform's native top/bottom bars used `bg-white/95`, which conflicted with the dark lesson text. A final CSS patch gives only those bars dark backgrounds in dark mode. Verified live bar background rgba(22,43,41,.97) and text rgb(238,228,203); stable cover animation opacity 1. The final screenshot shows the cover and both bars. Original light preference restored again after verification.

Additional source backups: admin `/path/to/local/workspace/backups/islamic-studio-daybook-admin-20261014-190700`, student `/path/to/local/workspace/backups/islamic-studio-web-deploy-20261014-190726`. Additional CSS-only lesson backup: `/path/to/local/workspace/backups/islamic-dark-bars-2026-10-14T19-07-56-007Z`. All 27 draft and published CSS fields read back with SHA256 b2327acbf756a813f663f0b3eb0b379ff1ab450cabb9fe864f18fb59c0806024. To roll back the whole change to the previously approved release, use the first source/index and database backups above.
