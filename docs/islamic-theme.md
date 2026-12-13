# دليل الثيم الإسلامي والتلاوة

## الاستخدام من الاستوديو

افتح: https://realtime.erydu.com/admin/#/curriculum/lessons/lesson-g12-islamic-1-1-02/content

1. اختر «الثيم الإسلامي» ثم نوع القسم: عنوان، مقدمة، عنوان قسم، نص، آية، سؤال وجواب، ملاحظات، خلاصة.
2. اكتب النص في البلوك بصورة طبيعية. حقول العنوان والمدرس والصف والصفحة اختيارية. اكتب كل إجابة/ملاحظة بسطر مستقل.
3. لإضافة القرآن افتح «استيراد سورة مع التلاوة»: رقم السورة 1–114، أول آية، وآخر آية. ترك آخر آية فارغًا يعني حتى نهاية السورة. اختر القارئ واضغط الاستيراد. الاستيراد يضيف بلوكات ولا يستبدل نصك.
4. لإضافة الصوت إلى آية موجودة، أدخل مرجعًا مثل `18:13` واضغط تحميل تلاوة العفاسي وتوقيت الكلمات. يجب أن تطابق الكلمات الآية؛ تستخدم المقارنة تطبيع التشكيل وبعض اختلافات الرسم.
5. لتسجيل خاص: رابط HTTPS، اسم القارئ، وتوقيت JSON حقيقي من التسجيل بوحدة ملي ثانية. مثال صيغة فقط: `[[1,40,680],[2,690,1450]]`. الرقم الأول ترتيب الكلمة من 1. لا تستخدم هذه التوقيتات مع تسجيل مختلف.
6. عاين، احفظ المسودة، ثم انشر عندما تصبح جاهزة. تشغيل الصوت بالضغط؛ لا يبدأ تلقائيًا عند فتح الدرس. خيار الانتقال التالي يشغّل تلاوة البلوك التالي بعد انتهاء الحالية.

النص قرآني بخط الأميري وباقي الدرس بخط القاهرة. يحتفظ كارت الدرس بزخرفته؛ المساحة المحيطة بيضاء والشريطان يستخدمان ألوان التطبيق المعتادة. أزيل Gold Examples من قائمة الاستوديو؛ الملاحظات الذهبية ضمن الثيم ما زالت موجودة.

قد لا تتوفر توقيتات كلمات لبعض القراء أو الآيات. الصوت يعمل مع رسالة توضح غياب التوقيت. تغيير كلمات آية مستوردة إلى نص غير مطابق يوقف التمييز؛ أعد الاستيراد أو حدّث التسجيل والتوقيت المطابقين. خدمة الاستيراد الخارجية تحتاج اتصالًا وتوفر المزود. بيانات التوقيت تُحفظ مع البلوك؛ الطالب لا يحتاج طلب API للمزامنة، لكنه يحتاج الوصول إلى ملف الصوت.

## أين الكود؟

على خادم `eryducom@nl1-cl8-ats1.a2hosting.com`، المنفذ `7822`:

| الوظيفة | المسار المطلق |
|---|---|
| قائمة الأقسام وتوليد قالب HTML | `/path/to/local/workspace/daybook-admin/src/lib/islamic-theme.js` |
| ألوان وخطوط وزخرفة الثيم | `/path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css` |
| حقول كل بلوك | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/IslamicBlockFields.jsx` |
| استيراد السور ومدى الآيات | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/QuranImportPanel.jsx` |
| تحميل الصوت والكلمات والتوقيت | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/quranImport.js` |
| مشغل المعاينة | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/QuranRecitation.jsx` |
| التحقق من الكلمات والتوقيت | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/quranTiming.js` |
| صفحة الاستوديو | `/path/to/local/workspace/daybook-admin/src/pages/curriculum/lessons/LessonStudio.jsx` |
| محرر النص العادي | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/BlockEditor.jsx` |
| تنقية HTML وتركيب البلوكات | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/LessonLayoutRenderer.jsx` |
| ربط مشغل الطالب | `/path/to/local/workspace/web-deploy/src/components/lesson-renderer/BlockRenderer.jsx` |
| مشغل الطالب والتوقيت | `/path/to/local/workspace/web-deploy/src/components/lesson-renderer/QuranRecitation.jsx` و`quranTiming.js` في المجلد نفسه |
| صفحة الطالب والشريطان | `/path/to/local/workspace/web-deploy/src/pages/school/Lesson.jsx` |
| حفظ/نشر والتحقق من المحتوى | `/path/to/local/workspace/apps/erydu-api/services/school/curriculumService.js` |
| هذا الدليل | `/path/to/local/workspace/daybook-admin/docs/islamic-theme.md` |

لا يوجد قالب منفصل مطلوب: `layout.theme = "islamic"` هو القالب القابل لإعادة الاستخدام. `syncIslamicLayout` يعيد توليد HTML/CSS عند تحرير البلوكات. لا تعدّل HTML الناتج مباشرة؛ التعديل التالي قد يعيد توليده.

## شكل بلوك التلاوة

```json
{
  "id": "unique-verse-id",
  "type": "paragraph",
  "content": [{"type":"text","text":"﴿نص الآية الصحيح﴾"}],
  "props": {
    "islamicRole": "verse",
    "quranReference": "18:13",
    "quranAudioUrl": "https://verses.quran.com/Alafasy/mp3/018013.mp3",
    "quranReciterName": "مشاري العفاسي",
    "quranReciterId": 7,
    "quranTimings": [[1,40,680],[2,690,1450]],
    "quranAlignedWords": ["الكلمة الأولى","الكلمة الثانية"],
    "quranAutoAdvance": true
  }
}
```

المثال يوضح البنية فقط؛ يجب إدخال جميع كلمات الآية وتوقيتها المطابق. الاستيراد يُنشئ البيانات الصحيحة تلقائيًا. `quranAlignedWords` تحفظ الكلمات الأصلية للتحقق من أن النص المحرر يطابق التوقيت. التوقيتات القديمة للمزود رباعية `[startWord0,endWordExclusive,startMs,endMs]`؛ يحولها المستورد إلى الثلاثية `[word1,startMs,endMs]`. مجموعة كلمات لها توقيت واحد تُضاء كمجموعة، ولا تُقسّم مدتها اصطناعيًا.

## إضافة قسم جديد

أضف داخل `ISLAMIC_PARTS` في `islamic-theme.js`:

```js
{ role: 'reflection', label: 'Reflection', labelAr: 'تدبر', type: 'paragraph' },
```

أضف داخل `buildIslamicLayout` بعد تعريف `content`:

```js
if (role === 'reflection') return `<aside class="reflection">${content}</aside>`;
```

وأضف إلى `islamic.css`:

```css
.il .reflection {
  margin: 20px 0;
  padding: 18px;
  border-inline-start: 4px solid #1f5c5a;
  border-radius: 12px;
  background: #f4f8f5;
}
```

سيظل النص قابلًا للتحرير في بلوك paragraph العادي. لأي سلوك React إضافي، أضف ربط الدور في `PreviewBlock` في الاستوديو وفي `SingleBlock` في `BlockRenderer.jsx` للطالب. حافظ على تطابق مشغلي القرآن وملفي التوقيت في الإدارة والطلاب. لا تضع scripts أو event handlers في قالب HTML؛ القالب مُنقّى بواسطة DOMPurify.

تغيير CSS المصدر يحدّث المسودات عند فتحها/تحريرها عبر canonicalization. لتحديث الدروس المنشورة سابقًا، استعمل خدمة الحفظ والنشر أو ترحيلًا محددًا مع نسخة احتياطية؛ لا تنشر مسودات أخرى ضمن تحديث الألوان. الحقلان `content_json` و`content_json_published` مستقلان في `school_lessons`.

## مصدر البيانات

المستورد الحالي يستعمل legacy public Quran.com API، الذي تم التحقق من استجابته وCORS، ويحفظ بيانات الصوت/التوقيت داخل المحتوى. الوثائق الحديثة للخدمة تصف API جديدًا يتطلب اعتمادًا؛ إذا أُوقف المسار العام، انقل طلبات الاستيراد إلى الخادم مع اعتماد Quran Foundation محفوظ في متغيرات البيئة، دون أي سر في React.

توثيق رسمي: https://api-docs.quran.com/docs/content_apis_versioned/4.0.0/list-ayah-recitation/


---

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
