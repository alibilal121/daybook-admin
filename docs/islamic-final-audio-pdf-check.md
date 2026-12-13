# Final audio and structural check

Deployed 14 October 2026 to Lesson Studio, the React student application, and all 27 existing Islamic lessons. Separate drafts and published content preserved.

## Repairs

1. The v3-based theme lacked `.quran-word.is-active` styling. Tracking state was updating, but the active word looked identical to the other words. Added an explicit gold background with dark teal text, visible in both light and dark modes. Quran spelling, recordings and the compact native audio controls were retained.
2. Timing data for Quran 3:153 (`book-1-0-01-185`, clipped recording) and 2:164 (`book-1-1-01-90`) included one interval each with its end before its start. The existing strict timing parser therefore rejected the entire timing list. The affected connected words now share the following valid recitation interval: words 10–11 for the 3:153 excerpt and words 22–23 for 2:164. These are shared highlighting intervals, not a claim of separate precise boundaries for the joined recitation. Stored `quranTimingGroups` records the grouping.
3. `book-1-0-01-76` contained `formulaParts: ["قاعدة الإدغام", ""]`. It was a heading incorrectly imported as a formula, explaining the empty yellow chip. Converted it into a normal heading above the two complete rules. The PDF source is page 13, printed page 10. The rules remain: noon sakinah/tanwin with ي ن م و gives idgham with ghunnah; with ر ل gives idgham without ghunnah.

## Checks completed

- All 298 Quran blocks pass alignment, valid interval, full word coverage, and active-word-at-time checks.
- All 27 lesson layouts preserve the existing block IDs, one marker per block, and source page associations for all 157 teaching pages.
- All five remaining formula blocks have complete nonempty parts. All 19 tables have consistent column counts. All expandable qaGroup blocks have answer IDs; all parent references resolve.
- Both final production builds passed. API content validation and guarded transactional readback passed for all 27 draft/published lessons.
- Desktop and 390px mobile layout checks passed for all 27 lessons in light and dark modes (108 checks).
- All 27 published student routes passed the final live scan: highlight rule present, no empty formula chip, no missing marker, no document overflow.
- Native playback was verified on the actual live student site for the two reported verses (19:4 and 19:5). Observed matching highlighted words: إِنِّى at about 1.4 seconds and ٱلْعَظْمُ at about 3.5 seconds for 19:4; خِفْتُ at about 1.7 seconds for 19:5. Gold highlighting also verified during live dark-mode playback. Original light preference and viewport override restored after testing.
- PDF pages 13 and 19 were inspected in detail for the reported rule and Quran examples. The earlier full teaching-page structural comparison and table repairs are documented in islamic-header-dark-pdf-review.md; this pass adds a systematic empty formula, table shape, question-reference, marker and audio audit across the whole book.

## Limits of the final check

This completes the reported functional repairs and book-wide structural/audio checks. It does not certify every imported Arabic letter, diacritic or OCR punctuation mark as a verbatim match to the PDF. Earlier formal-Arabic adaptations of dialect explanations remain. No new grading, mock-exam or learner database features were added.

## Source and rollback

Theme CSS in both projects: `src/lib/lesson-css/islamic.css` under `/path/to/local/workspace/daybook-admin` and `/path/to/local/workspace/web-deploy`.

Backups:
- Admin source/index: `/path/to/local/workspace/backups/islamic-studio-daybook-admin-20261014-201011`
- Student source/index: `/path/to/local/workspace/backups/islamic-studio-web-deploy-20261014-201036`
- Lesson rows/restore.sql: `/path/to/local/workspace/backups/islamic-final-audio-2026-10-14T20-11-12-823Z`

Rollback restores source/index backups and executes the row restore.sql through the existing API database connection. Old hashed assets retained. Save any subsequent edits before rollback.

Reusable Studio guidance: choose a heading for a rule label, and a formula only for a complete equation. Quran imports need aligned words and valid timing coverage. Two assimilated words may share one interval when the recording supplies no separate boundary; keep text unchanged and explicitly record that grouping.
