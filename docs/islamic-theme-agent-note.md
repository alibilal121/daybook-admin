# Important corrections for agents creating Islamic lessons

The lesson `lesson-g12-islamic-1-1-03` exposed these authoring mistakes. Follow these rules for every new lesson:

1. **Generate the complete layout.** `layout: {theme: "islamic"}` alone is incomplete saved content. Pass the full content through `syncIslamicLayout` in `src/lib/islamic-theme.js` before saving/publishing; store its returned `layout.html` and `layout.css`. The student app now has a fallback for incomplete imports, but authored content must still save the generated layout.
2. **Set heading levels.** A hero heading needs `props.level: 1`; section headings need `props.level: 2`. Keep stable, unique block IDs and one `data-block` marker per block.
3. **Put question text in the title field.** For a question block, `props.islamicTitle` contains the question, `content[0].text` contains only the answer. Set `islamicNumber`, optional `islamicExam`, and `islamicOpen`. Do not put both question and answer into the paragraph while leaving the title blank: the accordion will display only “سؤال”.
4. **Give accordion sections titles.** Introduction and notes need `islamicTitle`; summary needs its own title too. Choose `islamicOpen` deliberately. Do not invent teacher names, textbook pages, exam years, or marks.
5. **Store real line breaks.** In JavaScript use `"first\nsecond"`, not `"first\\nsecond"`. After JSON decoding, text must contain actual newline characters. Use `JSON.stringify` once on the structured object; do not manually double-escape the strings. Each note/answer paragraph may use its own line.
6. **Match audio to displayed words.** A reference such as `5:2` may describe an excerpt, not the complete verse. Never attach full-verse playback and assume it matches an excerpt. Find the exact contiguous words, use the recording's real segments, and provide matching excerpt audio or a player with verified start/end boundaries.
7. **Provide genuine word timings.** Save `quranTimings` as `[word_index_1_based, start_ms, end_ms]` and `quranAlignedWords` as the corresponding original words. Rebase word indices and timestamps when trimming an excerpt. Never copy timestamps from another recording or divide the duration evenly. If timing is unavailable, state that accurately.
8. **Check both views after publication.** Confirm actual student-page rendering after refresh, not only the Studio preview: fonts, colors, section titles, question/answer separation, line breaks, audio start/end and highlighting. Check the saved published snapshot, all block slots, and mobile overflow. Keep the outside background white and standard application bars.
9. **Preserve content and drafts.** Back up the row before a repair. Keep original lesson wording and IDs. Draft and published content are independent; do not publish unrelated draft edits. Do not rewrite textbook wording or religious quotations without the owner's source/authorization.

## Correct block examples

```js
const blocks = [
  {
    id: 'islamic-hero', type: 'heading',
    props: {islamicRole: 'hero', level: 1, islamicBadge: 'التربية الإسلامية · السادس الإعدادي'},
    content: [{type: 'text', text: 'حديث التعاون بين المسلمين'}]
  },
  {
    id: 'islamic-section-1', type: 'heading',
    props: {islamicRole: 'section', level: 2},
    content: [{type: 'text', text: 'نص الحديث الشريف'}]
  },
  {
    id: 'islamic-question-1', type: 'paragraph',
    props: {
      islamicRole: 'question',
      islamicTitle: 'علام يحث الحديث الشريف؟',
      islamicNumber: '١', islamicExam: 'وزاري 1/2017', islamicOpen: false
    },
    content: [{type: 'text', text: 'الإجابة الصحيحة من المصدر.\nالفقرة التالية بسطر مستقل.'}]
  }
];
const content = syncIslamicLayout({version: 1, blocks, layout: {theme: 'islamic'}});
// Use the existing authenticated curriculum save/publish flow with `content`.
// Verify content.layout.html and content.layout.css are nonempty before saving.
```

## Paths

- Admin template: `/path/to/local/workspace/daybook-admin/src/lib/islamic-theme.js`
- Admin CSS: `/path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css`
- Field editor: `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/IslamicBlockFields.jsx`
- Studio: `/path/to/local/workspace/daybook-admin/src/pages/curriculum/lessons/LessonStudio.jsx`
- Student fallback template/CSS: `/path/to/local/workspace/web-deploy/src/lib/islamic-theme.js` and `src/lib/lesson-css/islamic.css` (keep synchronized with admin)
- Student page: `/path/to/local/workspace/web-deploy/src/pages/school/Lesson.jsx`
- Quran player/timing files exist in admin `src/components/lesson-studio/` and student `src/components/lesson-renderer/`.
- Persistent guide: `/path/to/local/workspace/daybook-admin/docs/islamic-theme.md`
- Agent correction note: `/path/to/local/workspace/daybook-admin/docs/islamic-theme-agent-note.md`

## This lesson's excerpt

Displayed excerpt: Quran 5:2, words 38–46, beginning «وتعاونوا» and ending «والعدوان».

Source recording: Alafasy `005002.mp3`. Source clip begins at 63,880 ms and lasts 10,795 ms. Provider word segments start at 63,980 ms and end at 74,670 ms. The excerpt recording is `/path/to/local/workspace/web-deploy/public/audio/quran/005002-w38-46-alafasy.mp3`, served from `https://erydu.com/audio/quran/005002-w38-46-alafasy.mp3`. Its nine saved timings are rebased to the clip, with 100 ms of leading silence. Do not apply these excerpt timings to the original full recording.

Primary provider documentation: https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/list-ayah-recitation/
