# دليل استخدام الجداول والملاحظات والمخططات الإسلامية

تم نشر مكونات قابلة لإعادة الاستخدام في Lesson Studio وفي واجهة الطالب React. الدرس ليس صورة من PDF: النص والخلايا والأمثلة والعلاقات قابلة للتحرير.

## الاستخدام في Studio

1. افتح الدرس من Lessons list → Content.
2. من Islamic theme اختر **Explanation table / جدول توضيحي**.
3. اكتب عنوان الجدول وأسماء الأعمدة، ثم اكتب النص في الخلايا مباشرة. استعمل Add row / Add column لإضافة صف أو عمود، وRemove row / Remove column لحذفه. لا تحتاج إلى HTML أو JSON.
4. استخدم **Comparison examples / أمثلة مقارنة** للأمثلة المتقابلة، مثل النون الساكنة والتنوين.
5. استخدم **Rule formula / قاعدة توضيحية** لعرض أجزاء القاعدة والرموز + و= بصورة منفصلة.
6. استخدم **Note / definition / homework / ملاحظة / تعريف / واجب**. اكتب عنوانًا صريحًا: «ملاحظة ذهبية» أو «ملاحظة إثرائية» أو «تعريف الغنة» أو «واجب». اكتب النص في البلوك النصي، واختر الذهبي للمهم، ولون التنبيه للتحذير، والأخضر للتعريف.
7. استخدم **Relationship diagram / مخطط العلاقات**. لكل علاقة أدخل: من، العلاقة، إلى، والشرط أو الحكم. يظهر الشرط أسفل العلاقة، فلا يعتمد الفهم على اللون وحده.
8. عاين العرض، واحفظ، ثم انشر. الحفظ وحده يعدل المسودة؛ واجهة الطالب تستعمل النسخة المنشورة.

في الهاتف يمكن سحب الجدول أفقيًا؛ الصفحة نفسها لا تتسع خارج الشاشة. حافظ على عدد الأعمدة الضروري، ولا تضع فقرات طويلة في خلية صغيرة. معاني الكلمات تستعمل عمودين، واستخراج الأحكام ثلاثة، وجدول الأمثلة الشامل خمسة.

## الملفات على الخادم

| الوظيفة | ملف الإدارة | ملف الطالب |
|---|---|---|
| تعريف الأقسام، إنشاء البلوكات، إعادة توليد التخطيط والنص البديل | `/path/to/local/workspace/daybook-admin/src/lib/islamic-theme.js` | `/path/to/local/workspace/web-deploy/src/lib/islamic-theme.js` |
| عرض الجدول والمقارنة والقاعدة والملاحظة والمخطط | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/IslamicVisualBlock.jsx` | `/path/to/local/workspace/web-deploy/src/components/lesson-renderer/IslamicVisualBlock.jsx` |
| تحرير الخلايا والعلاقات والأمثلة | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/IslamicVisualFields.jsx` | — |
| اختيار النوع وربط الحقول | `/path/to/local/workspace/daybook-admin/src/components/lesson-studio/IslamicBlockFields.jsx` | — |
| معاينة / ربط العرض | `/path/to/local/workspace/daybook-admin/src/pages/curriculum/lessons/LessonStudio.jsx` | `/path/to/local/workspace/web-deploy/src/components/lesson-renderer/BlockRenderer.jsx` |
| الألوان والأحجام والتجاوب | `/path/to/local/workspace/daybook-admin/src/lib/lesson-css/islamic.css` | `/path/to/local/workspace/web-deploy/src/lib/lesson-css/islamic.css` |

التطبيق الحي للإدارة: `/path/to/local/workspace/realtime.erydu.com/admin`. تطبيق الطالب: `/path/to/local/workspace/public_html`. مصدر الطالب الحقيقي هو `web-deploy`.

## نموذج البيانات

```json
{
  "id": "unique-table-id",
  "type": "paragraph",
  "props": {
    "islamicRole": "table",
    "islamicTitle": "أحكام الحروف المقطعة «عسق»",
    "sourcePdfPage": 15,
    "tableColumns": ["موضع الحكم", "نوع الحكم", "السبب"],
    "tableRows": [
      ["عين سين", "إخفاء", "لمجيء السين بعد النون الساكنة."],
      ["سين قاف", "إخفاء", "لمجيء القاف بعد النون الساكنة."]
    ]
  },
  "content": [{"type":"text","text":"نص بديل يعاد توليده عند الحفظ"}]
}
```

الأدوار الجديدة: `table`, `comparison`, `formula`, `callout`, `diagram`.

- المقارنة: `visualCards: [{title, text}]`.
- القاعدة: `formulaParts: ["نون ساكنة أو تنوين", "+", "باء", "=", "إقلاب"]`.
- الملاحظة: النص في `content`؛ العنوان في `islamicTitle`؛ اللون `visualTone: gold | warning | teal`.
- المخطط: `diagramRelations: [{from, label, to, note}]`.
- التعليق الاختياري: `visualCaption`.

`syncIslamicLayout` يعيد توليد علامات البلوكات والتخطيط وCSS والنص البديل للجداول والمقارنات والقواعد والمخططات من البيانات الحالية. لا تعدل HTML المولد وحده، لأنه يستبدل عند الحفظ التالي. أنماط الدروس المنشورة محفوظة داخل `content.layout.css`؛ تعديل CSS المصدر يستلزم إعادة توليد التخطيط للدروس القديمة ونشره.

## أمر كامل للوكيل القادم

> اعمل على مشروع Erydu الحالي، واستعمل المكونات الإسلامية الموجودة قبل إضافة أي مكونات أخرى. اقرأ AGENTS.md في مشروعي daybook-admin وweb-deploy. مصدر الإدارة `/path/to/local/workspace/daybook-admin`، ومصدر الطالب `/path/to/local/workspace/web-deploy`، والخادم الخلفي `/path/to/local/workspace/apps/erydu-api`. اقرأ `docs/islamic-visual-components.md` وتعريفات `ISLAMIC_PARTS` و`makeIslamicBlock` و`syncIslamicLayout`. احتفظ بالبلوك القياسي paragraph مع props.islamicRole؛ لا تستبدل الجداول بصور PDF ولا بفقرات مسطحة. الجداول تستعمل tableColumns/tableRows، والمقارنة visualCards، والقاعدة formulaParts، والملاحظات عنوانًا صريحًا مع visualTone، والمخططات diagramRelations. حافظ على العربية الفصحى، والمؤلف «الفريق العراقي»، والخلفية الخارجية وأشرطة التطبيق البيضاء. حافظ على نصوص القرآن ومراجعها وروابط الصوت وتوقيت الكلمات ومعرفات البلوكات الموجودة؛ لا تعِد توليدها لمجرد تغيير التصميم. قارن كل جدول وملاحظة ومخطط تعليمي بالصفحة المصدر قبل تغيير المحتوى، واحفظ sourcePdfPage كمرجع صغير دون عناوين مكررة «المحتوى — صفحة». عند توسيع الأدوار حدّث محرر Studio ومعاينته وReact student وCSS في المشروعين معًا، وحافظ على النص البديل للعملاء الأقدم. خذ نسخة احتياطية من المصادر والبيانات قبل النشر، وافحص التعديلات المتزامنة، وابنِ المشروعين واحدًا بعد الآخر باستخدام GOMAXPROCS=2. لا تحذف ملفات assets القديمة. أعد توليد content.layout للدروس المتأثرة، ثم انشر النسختين والتحقق من الطالب وStudio. تحقق من الجدول الكامل ذي 28 صفًا، والجداول ذات عمودين وثلاثة وخمسة أعمدة، وملاحظات الإخفاء والحروف المقطعة، ومخططات النسب والمصاهرة والرضاع، والعرض على الهاتف، وعدم اتساع الصفحة أفقيًا. لا تسجل إجابات أو مكافآت طالب حقيقية أثناء اختبار العرض. اكتب تقريرًا يفرق بين ما نُشر وما بقي مقترحًا؛ لا تعتبر مجرد وجود نصوص جميع الصفحات دليلًا على صحة التنسيق أو اكتمال الفحص التحريري.
