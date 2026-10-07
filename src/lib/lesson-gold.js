/* ═══════════════════════════════════════════════════════════════════
   Erydu Lesson Studio — Gold Examples
   The reference guide for how lessons are built. Every pattern in
   this file is battle-tested and used in production lessons.
   ═══════════════════════════════════════════════════════════════════ */

export const GOLD = {
  version: '1.0.0',
  intro: {
    title: 'دليل الأنماط الذهبية',
    subtitle: 'أمثلة جاهزة للنسخ واللصق — كل درس جديد يُبنى بنفس الطريقة',
    principles: [
      'كل درس يبدأ بـ shell واحد يحدد العنوان والأهداف.',
      'الأنماط (patterns) تُرتَّب في مصفوفة واحدة من الأعلى للأسفل.',
      'لا تكتب HTML أو CSS يدويًا — استخدم الأنماط الجاهزة.',
      'لا تخترع أسماء أصناف جديدة — استخدم الأصناف الموجودة.',
      'كل صورة (figure) لها معرّف فريد وتُضاف لـ lesson-figures.js قبل استخدامها.',
    ],
  },

  sections: [

    /* ═════════════════ SHELL ═════════════════ */
    {
      id: 'shell',
      category: 'Shell',
      icon: '🏛',
      title: 'Shell — إطار الدرس',
      titleEn: 'Lesson shell',
      purpose: 'الغلاف العلوي للدرس: البطل + الأهداف + البطاقة. يُستخدم مرة واحدة في بداية كل درس.',
      fields: [
        { name: 'title',          type: 'string',   req: true,  example: 'انقسام الخلية' },
        { name: 'subtitle',       type: 'string',   req: false, example: 'الانقسام الخيطي والانقسام الاختزالي' },
        { name: 'badge',          type: 'string',   req: false, example: 'الفصل الأول · الخلية' },
        { name: 'duration',       type: 'string',   req: false, example: '35 دقيقة' },
        { name: 'pageRef',        type: 'string',   req: false, example: 'ص 36 – 41' },
        { name: 'activityCount',  type: 'string',   req: false, example: 'تجربتان و12 نشاطاً تفاعلياً' },
        { name: 'objectives',     type: 'string[]', req: true,  example: ['تسمّي أطوار الانقسام…', 'تشرح الانقسام الاختزالي…', 'تقارن بين الانقسامَين…'] },
      ],
      example: {
        shell: {
          title: 'انقسام الخلية',
          subtitle: 'الانقسام الخيطي والانقسام الاختزالي',
          badge: 'الفصل الأول · الخلية',
          duration: '35 دقيقة',
          pageRef: 'ص 36 – 41',
          activityCount: 'تجربتان و12 نشاطاً تفاعلياً',
          objectives: [
            'تسمّي أطوار الانقسام الخيطي الخمسة وتشرح ما يحدث في كل طور',
            'تشرح الانقسام الاختزالي الأول والثاني وتذكر ناتجه النهائي',
            'تقارن بين الانقسام الخيطي والانقسام الاختزالي من حيث الناتج وعدد الكروموسومات',
          ],
        },
      },
      gotchas: [
        'الأهداف يُفضَّل أن تكون 3 قابلة للقياس.',
        'العنوان قصير — لا يتجاوز 5 كلمات.',
        'duration و pageRef يظهران كـ meta تحت العنوان.',
      ],
    },

    /* ═════════════════ SLOT ═════════════════ */
    {
      id: 'slot',
      category: 'Patterns',
      icon: '📝',
      title: 'Slot — فقرة نصية',
      titleEn: 'Text paragraph',
      purpose: 'فقرة نصية عادية. تُستخدم لكل الشرح النظري بين الأقسام.',
      fields: [
        { name: 'text', type: 'string', req: true, example: 'الفكرة الأولى في الدرس…' },
      ],
      example: {
        type: 'slot',
        text: 'تنمو الكائنات الحية وتتجدد خلاياها عبر عملية الانقسام الخلوي. وهناك نوعان رئيسيان من الانقسام: الانقسام الخيطي الذي يحافظ على عدد الكروموسومات، والانقسام الاختزالي الذي يخفض عدد الكروموسومات إلى النصف.',
      },
      gotchas: [
        'يمكن استخدام **النص** لتشديد الكلمات (يظهر غامقًا) — لكن بدون HTML.',
        'افصل الفكرتين بفقرتين منفصلتين — لا تكدّس أكثر من 3 جمل في slot واحد.',
      ],
    },

    /* ═════════════════ SECTION ═════════════════ */
    {
      id: 'section',
      category: 'Patterns',
      icon: '🔖',
      title: 'Section — رأس قسم مُرقَّم',
      titleEn: 'Numbered section header',
      purpose: 'يبدأ قسمًا جديدًا داخل الدرس. يُرقَّم تلقائيًا (01، 02، …).',
      fields: [
        { name: 'title', type: 'string',   req: true,  example: 'ما هو الانقسام الخيطي؟' },
        { name: 'tags',  type: 'object[]', req: false, example: [{ kind: 'book', label: 'من الكتاب' }] },
      ],
      example: {
        type: 'section',
        title: 'ما هو الانقسام الخيطي؟',
        tags: [{ kind: 'book', label: 'من الكتاب' }],
      },
      gotchas: [
        'kind المدعومة: "book" (أخضر فاتح) و "extra" (برتقالي).',
        'لا تكرر العنوان في الفقرة التي تلي القسم — القسم يكفي.',
      ],
    },

    /* ═════════════════ CINEMATIC ═════════════════ */
    {
      id: 'cinematic',
      category: 'Patterns',
      icon: '🎬',
      title: '🎬 Cinematic — الفيديو التفاعلي',
      titleEn: 'Cinematic animated section',
      purpose: 'شريط يشبه الفيديو، يعرض رسومًا متحركة مع ترجمة متزامنة ومؤشر تقدم وشرائح. يُستخدم للعمليات الديناميكية: تجربة، تحوّل، مسار، قصة.',
      fields: [
        { name: 'title',     type: 'string',   req: true,  example: 'فيديو تفاعلي: رحلة الماء عبر الغشاء' },
        { name: 'duration',  type: 'number',   req: true,  example: 40, note: 'بالثواني، بين 20 و 90' },
        { name: 'palette',   type: 'string',   req: false, example: 'sky', note: 'محجوز للاستخدام المستقبلي' },
        { name: 'figure',    type: 'string',   req: true,  example: 'fig.funnel-osmosis' },
        { name: 'subtitles', type: 'string[]', req: true,  example: ['جملة قصيرة…', '…', '…', '…', '…'] },
        { name: 'chips',     type: 'string[]', req: true,  example: ['التجربة', 'المحلول السكري', 'دخول الماء', 'ارتفاع المستوى', 'الاتزان'] },
      ],
      example: {
        type: 'cinematic',
        config: {
          title: 'فيديو تفاعلي: رحلة الماء عبر الغشاء',
          duration: 40,
          palette: 'sky',
          figure: 'fig.funnel-osmosis',
          subtitles: [
            'نضع غشاءً نصف نافذ على فتحة قمع، ثم نغمر القمع في إناء يحوي ماءً مقطرًا.',
            'نضيف محلولًا سكريًا داخل القمع، فيصبح تركيز الماء داخله أقل من تركيزه خارج القمع.',
            'ينتقل الماء من الإناء إلى داخل القمع عبر الغشاء النصف نافذ، بينما تبقى جزيئات السكر محتجزة في الداخل.',
            'مع دخول الماء، يرتفع مستوى السائل داخل أنبوبة القمع تدريجيًا.',
            'يستمر دخول الماء حتى يتساوى الضغط الهيدروستاتيكي مع الضغط التناضحي، فيتوقف عندئذ.',
          ],
          chips: ['التجربة', 'المحلول السكري', 'دخول الماء', 'ارتفاع المستوى', 'الاتزان'],
        },
      },
      generatedSummary: 'ينتج: <section class="bc"> + N ترجمة + N شرائح + شريط تقدم + زر إيقاف مؤقت. الأصناف: .bc .bc-top .bc-pause .bc-subs .bc-bar .bc-chips',
      gotchas: [
        'عدد الترجمة يجب أن يساوي عدد الـ chips بالضبط.',
        'الحد الأقصى 6 ترجمات (يدعمها نظام الشرائح).',
        'كل ترجمة ≤ 3 جمل قصيرة — ستقرأها الطالبة في 6-8 ثوان.',
        'figure يجب أن يكون موجودًا مسبقًا في lesson-figures.js.',
        'زر الإيقاف يعمل تلقائيًا — لا تكتب له كودًا.',
      ],
    },

    /* ═════════════════ LAB ═════════════════ */
    {
      id: 'lab',
      category: 'Patterns',
      icon: '🔬',
      title: '🔬 Lab — مختبر تفاعلي',
      titleEn: 'Click-to-highlight lab',
      purpose: 'صورة كبيرة داخل إطار داكن، عليها بقع إضاءة (hotspots). الطالبة تضغط على اسم في الأعلى فيُضيء الجزء في الصورة. يُستخدم لاستكشاف أجزاء عضو أو رسم توضيحي.',
      fields: [
        { name: 'title',  type: 'string',   req: true,  example: 'اكتشف موقع الجسيمات الحالة في الخلية' },
        { name: 'figure', type: 'string',   req: true,  example: 'fig.cell-cross-section' },
        { name: 'items',  type: 'object[]', req: true,  example: [{ key: 'h1', label: 'جسيم حال', note: 'حويصلة…' }] },
        { name: 'hint',   type: 'string',   req: false, example: 'اضغط على أي اسم ليضيء الجزء في الشكل.' },
      ],
      example: {
        type: 'lab',
        config: {
          title: 'اكتشف موقع الجسيمات الحالة في الخلية',
          figure: 'fig.cell-cross-section',
          items: [
            { key: 'h1', label: 'جسيم حال',               note: 'حويصلة محاطة بغشاء أحادي الطبقة تحتوي على إنزيمات محلِّلة.', open: true },
            { key: 'h2', label: 'جهاز كولجي',              note: 'عضية درستها في الصفحات السابقة.' },
            { key: 'h3', label: 'حويصلة كولجي',            note: 'حويصلة صغيرة تنفصل عن جهاز كولجي.' },
            { key: 'h4', label: 'شبكة بلازمية داخلية ملساء', note: 'أحد نوعي الشبكة البلازمية الداخلية.' },
            { key: 'h5', label: 'شبكة بلازمية داخلية خشنة', note: 'النوع الآخر، سطحها خشن لوجود حبيبات.' },
          ],
          hint: 'اضغط على أي اسم ليضيء الجزء في الشكل.',
        },
      },
      gotchas: [
        'كل item.key يجب أن يطابق hotspot موجود في fig.cell-cross-section.',
        'عدد البقع يتراوح بين 2 و 8.',
        'figure يجب أن يكون له hotspots في lesson-figures.js.',
      ],
    },

    /* ═════════════════ STAGE-REVEAL ═════════════════ */
    {
      id: 'stage-reveal',
      category: 'Patterns',
      icon: '🔄',
      title: '🔄 Stage-Reveal — الكشف التدريجي',
      titleEn: 'Multi-stage morph',
      purpose: 'صورة تتغير كلما فتحت الطالبة مرحلة جديدة. يُستخدم للأطوار، المراحل، التحولات.',
      fields: [
        { name: 'title',  type: 'string',   req: true,  example: 'أطوار الانقسام الخيطي — التفاصيل' },
        { name: 'figure', type: 'string',   req: true,  example: 'fig.mitosis-phases' },
        { name: 'stages', type: 'object[]', req: true,  example: [{ label: 'الطور التمهيدي', note: '…' }] },
        { name: 'hint',   type: 'string',   req: false, example: 'افتح الأطوار بالترتيب لمرافقة الخلية.' },
      ],
      example: {
        type: 'stage-reveal',
        config: {
          title: 'أطوار الانقسام الخيطي — التفاصيل',
          figure: 'fig.mitosis-phases',
          stages: [
            { label: '1) الطور البيني المتأخر', note: 'الخلية تستعد للانقسام: تتضاعف الكروموسومات داخل النواة.' },
            { label: '2) الطور التمهيدي',       note: 'تتكثف الكروموسومات ويبدأ الغشاء النووي بالانحلال.' },
            { label: '3) الطور الاستوائي',      note: 'تصطف الكروموسومات على خط الاستواء.' },
            { label: '4) الطور الانفصالي',       note: 'تنفصل الكروماتيدات وتتحرك نحو القطبين.' },
            { label: '5) الطور النهائي',         note: 'تتكون نواتان جديدتان، ثم يحدث الانقسام السايتوبلازمي.' },
          ],
          hint: 'افتح الأطوار بالترتيب لمرافقة الخلية.',
        },
      },
      gotchas: [
        'figure.stages يجب أن يُعرِّف سلوكًا لكل مرحلة (show/morph).',
        'عدد المراحل يتراوح بين 2 و 6.',
        'كل مرحلة تفتح بتأثير انتقالي ناعم (transition في CSS).',
      ],
    },

    /* ═════════════════ SELECTOR ═════════════════ */
    {
      id: 'selector',
      category: 'Patterns',
      icon: '🎯',
      title: '🎯 Selector — اختر المادة لترى أين',
      titleEn: 'Substance selector',
      purpose: 'اختيار عنصر من قائمة قصيرة (2-4 خيارات) لإضاءة منطقة كبيرة محددة في الصورة. يُستخدم لأسئلة من نوع «أين تُصنع X؟» — القارئ يختار من قليل من الاحتمالات ويرى المكان يضيء.',
      fields: [
        { name: 'title',   type: 'string',   req: true,  example: 'اختر المادة لترى أين تُصنع' },
        { name: 'figure',  type: 'string',   req: true,  example: 'fig.er-factories' },
        { name: 'options', type: 'object[]', req: true,  example: [{ key: 'carb', label: 'الكربوهيدرات', note: 'تُصنع على الأغشية الملساء.' }] },
        { name: 'hint',    type: 'string',   req: false, example: 'اختر مادة من الأعلى لتضيء موقع تصنيعها.' },
      ],
      example: {
        type: 'selector',
        config: {
          title: 'اختر المادة لترى أين تُصنع',
          figure: 'fig.er-factories',
          options: [
            { key: 'carb',  label: 'الكربوهيدرات', note: 'تُصنع على أغشية الشبكة البلازمية الداخلية الملساء.' },
            { key: 'lipid', label: 'الدهون',       note: 'تُصنع على أغشية الشبكة البلازمية الداخلية الملساء.' },
            { key: 'prot',  label: 'البروتينات',   note: 'تُصنع على الريبوسومات المرتبطة بالشبكة الخشنة.' },
          ],
          hint: 'اختر مادة من الأعلى لتضيء موقع تصنيعها في الشكل.',
        },
      },
      gotchas: [
        'عدد الخيارات من 2 إلى 4 (وليس 5 أو أكثر).',
        'كل خيار يُظهر منطقة كبيرة ملوّنة — وليس نقطة صغيرة كـ lab.',
        'figure يجب أن يحتوي على عناصر بأصناف zone-<key> لتُضاء عند الاختيار.',
        'المستخدم لا يحتاج كتابة JavaScript — الأنماط تتعامل مع التفاعل تلقائيًا عبر CSS.',
      ],
    },

    /* ═════════════════ PREDICT ═════════════════ */
    {
      id: 'predict',
      category: 'Patterns',
      icon: '🤔',
      title: '🤔 Predict — توقّع أولاً',
      titleEn: 'Predict-then-reveal',
      purpose: 'سؤال قصير بخيارات، والطالبة تختار قبل أن ترى الإجابة. يُستخدم قبل أي مفهوم مضاد للحدس.',
      fields: [
        { name: 'prompt',        type: 'string',   req: true,  example: 'ماذا يحدث لو أزلنا الغشاء؟' },
        { name: 'options',       type: 'string[]', req: true,  example: ['…', '…', '…'] },
        { name: 'correctIndex',  type: 'number',   req: true,  example: 1 },
        { name: 'explanations',  type: 'string[]', req: false, example: ['لا؛ …', 'صحيح! …', 'لا؛ …'] },
      ],
      example: {
        type: 'predict',
        config: {
          prompt: 'لو أزلنا غشاء السيولفان من القمع، ماذا يحدث؟',
          options: ['يستمر السكر بالتجمع في القمع', 'ينتشر السكر في الماء ويتساوى التركيز', 'لا شيء يتغير'],
          correctIndex: 1,
          explanations: [
            'لا؛ إزالة الغشاء تسمح للسكر بالمرور.',
            'صحيح! بدون الغشاء ينتشر السكر في كامل الإناء حتى يتساوى التركيز.',
            'لا؛ إزالة الغشاء تفتح مسارًا جديدًا لحركة الجزيئات.',
          ],
        },
      },
      gotchas: [
        'الخيارات من 2 إلى 4.',
        'الإجابة الصحيحة تُلوَّن أخضر، والباقي أحمر.',
        'explanations مفيدة جدًا — اكتب واحدة لكل خيار.',
      ],
    },

    /* ═════════════════ PRACTICE ═════════════════ */
    {
      id: 'practice',
      category: 'Patterns',
      icon: '📋',
      title: '📋 Practice — لافتة اختبر نفسك',
      titleEn: 'Practice banner',
      purpose: 'فاصل بصري قبل الأسئلة النهائية. يُستخدم مرة واحدة في نهاية الدرس.',
      fields: [
        { name: 'title',    type: 'string', req: false, example: 'اختبر نفسك' },
        { name: 'subtitle', type: 'string', req: false, example: 'أسئلة متنوعة على الدرس' },
      ],
      example: {
        type: 'practice',
        title: 'اختبر نفسك',
        subtitle: 'أسئلة متنوعة على الانقسام الخيطي والاختزالي',
      },
      gotchas: [
        'يوضع دائمًا بعد آخر section وقبل أول block.',
        'لا تكتب عنوانًا مختلفًا — "اختبر نفسك" هو النمط المعتمد.',
      ],
    },

    /* ═════════════════ CLOSING ═════════════════ */
    {
      id: 'closing',
      category: 'Patterns',
      icon: '🏁',
      title: '🏁 Closing — ختام الدرس',
      titleEn: 'Closing footer',
      purpose: 'اللافتة الأخيرة في الدرس، تخبر الطالبة أنها أنهت وتذكر الدرس التالي.',
      fields: [
        { name: 'title',    type: 'string', req: false, example: 'أحسنت! أنهيت درس انقسام الخلية' },
        { name: 'subtitle', type: 'string', req: false, example: 'الدرس التالي: مراجعة الفصل الأول' },
      ],
      example: {
        type: 'closing',
        title: 'أحسنت! أنهيت درس انقسام الخلية',
        subtitle: 'بهذا الدرس نكون قد أكملنا الفصل الأول بأكمله',
      },
      gotchas: [
        'subtitle يشير دائمًا إلى الدرس التالي — إن كان آخر درس، اكتب "أكملت الفصل".',
      ],
    },

    /* ═════════════════ BLOCKS ═════════════════ */
    {
      id: 'blocks',
      category: 'Blocks',
      icon: '🧩',
      title: '🧩 البلوكات التفاعلية (12 نوعًا)',
      titleEn: 'Interactive blocks',
      purpose: 'الأسئلة والأنشطة النهائية. كل بلوك يُرتَّب في مصفوفة blocks[] ولها معرّف فريد. يُستدعى بواسطة pattern من نوع "block".',
      fields: [
        { name: 'id',    type: 'string', req: true, example: 'q1' },
        { name: 'type',  type: 'string', req: true, example: 'custom.quiz' },
        { name: 'props', type: 'object', req: true, example: '{ question, options, answerIndex }' },
      ],
      example: {
        type: 'block',
        id: 'q1',
      },
      blockTypes: [
        { type: 'custom.quiz',       label: 'سؤال متعدد الخيارات', props: '{ question, options[], answerIndex, explanation }' },
        { type: 'custom.trueFalse',  label: 'صح / خطأ',            props: '{ question, answer, explanation? }' },
        { type: 'custom.matching',   label: 'توصيل',               props: '{ title, pairs[{left, right}] }' },
        { type: 'custom.flashcards', label: 'بطاقات تعليمية',       props: '{ title, cards[{front, back}] }' },
        { type: 'custom.fillBlanks', label: 'أكمل الفراغ',          props: '{ title, text (with *blanks*), caseSensitive? }' },
        { type: 'custom.sortOrder',  label: 'رتّب الخطوات',         props: '{ title, instruction, items[] }' },
        { type: 'custom.categorize', label: 'تصنيف',                props: '{ title, groups[{name, items[]}] }' },
        { type: 'custom.dragWords',  label: 'اسحب الكلمات',         props: '{ title, text, extraWords[] }' },
        { type: 'custom.typeAnswer', label: 'إجابة مكتوبة',         props: '{ question, answers[], hint, caseSensitive? }' },
        { type: 'custom.memory',     label: 'لعبة الذاكرة',         props: '{ title, pairs[{a, b}] }' },
        { type: 'custom.speedQuiz',  label: 'مراجعة سريعة',         props: '{ title, seconds, lives, questions[] }' },
        { type: 'custom.writing',    label: 'كتابة حرة',            props: '{ prompt, hint, sample }' },
        { type: 'divider',          label: 'فاصل بصري',          props: '{}' },
      ],
      fullExample: {
        id: 'q1',
        type: 'custom.quiz',
        props: {
          question: 'ما ناتج الانقسام الخيطي؟',
          options: ['أربع خلايا أحادية', 'خليتان متطابقتان وراثيًا', 'خليتان مختلفتان وراثيًا', 'خلية واحدة كبيرة'],
          answerIndex: 1,
          explanation: 'الانقسام الخيطي ينتج خليتين متطابقتين وراثيًا مع الخلية الأم، بعدد كروموسومات كامل.',
        },
      },
      gotchas: [
        'كل block.id يجب أن يكون فريدًا داخل الدرس.',
        'كل pattern.block.id يجب أن يطابق block.id موجودًا في المصفوفة.',
        'للـ fillBlanks: استخدم *الكلمة* لتحديد الفراغ.',
        'للـ quiz: answerIndex يبدأ من 0 (الخيار الأول = 0).',
      ],
    },

    /* ═════════════════ FIGURE ═════════════════ */
    {
      id: 'figure',
      category: 'Figures',
      icon: '🎨',
      title: '🎨 إضافة صورة جديدة (Figure)',
      titleEn: 'Adding a new figure',
      purpose: 'الصور (Figures) هي الرسوم المتحركة أو الثابتة داخل الأنماط. كل صورة: (1) HTML fragment في lesson-figures.js، (2) CSS في lesson-css/figures-*.css، (3) معرّف فريد.',
      steps: [
        'أضف كائنًا جديدًا في FIGURES داخل lesson-figures.js.',
        'أضف CSS الأصناف في lesson-css/figures-cinematic.css (للصور الديناميكية) أو figures-stages.css (للصور المتغيرة) أو figures-lab.css (للبقع).',
        'استخدم الصورة في pattern: figure: "fig.my-new-figure".',
      ],
      example: {
        js: {
          'fig.my-figure': {
            label: 'وصف الصورة بالإنجليزية',
            tags: ['biology', 'topic'],
            cssFile: 'figures-cinematic.css',
            ariaLabel: 'وصف عربي للمكفوفين',
            html: '<div class="my-shape"></div><div class="my-motion"></div>',
            cinematic: { segments: 5 },
          },
        },
        css: `.lesson-custom-scope .bs .my-shape {
  left: 10em; top: 8em; width: 20em; height: 12em;
  background: radial-gradient(circle, #ffd0b0, #c95b3a);
  border: .2em solid #8b2c1a;
}
.lesson-custom-scope .bs .my-motion {
  left: 12em; top: 10em; width: 3em; height: 3em;
  animation: my-move 40s linear infinite;
}
@keyframes my-move {
  0%   { transform: translate(0, 0); }
  50%  { transform: translate(20em, 0); }
  100% { transform: translate(0, 0); }
}`,
      },
      gotchas: [
        'كل صنف جديد يبدأ بـ .lesson-custom-scope .bs (للصور داخل cinematic).',
        'استخدم em للقياسات — لا px — لتتناسب مع حجم الشاشة.',
        'الحد الأقصى 8 عناصر animated في الصورة الواحدة — أكثر من ذلك يبطئ الصفحة.',
        'لا تستخدم صور ملفات (jpg/png) — ارسم بالأصناف أو SVG data URI.',
      ],
    },

    /* ═════════════════ STYLE REFERENCE ═════════════════ */
    {
      id: 'style-1-1-12',
      category: 'Style',
      icon: '🎨',
      title: '🎨 مرجع الأسلوب — درس الفجوات (1-1-12)',
      titleEn: 'Style Reference — Lesson 1-1-12',
      purpose: 'نظام التصميم الكامل لدرس «الفجوات». يحتوي على الألوان، الخطوط، أحجام النص، ارتفاع السطر المناسب للعربية، ونظام الحواف. استخدم هذه القيم عند بناء درس بأسلوب 1-1-12.',
      fields: [
        { name: 'النمط البصري', type: 'style', req: false, example: 'كريمي دافئ + أزرق مائي + بنفسجي' },
        { name: 'الخط',          type: 'style', req: false, example: 'IBM Plex Arabic' },
        { name: 'المقاس الأساسي', type: 'style', req: false, example: '18px' },
        { name: 'ارتفاع السطر',   type: 'style', req: false, example: '1.9 (نص) / 2.0 (فقرة)' },
        { name: 'الحواف',        type: 'style', req: false, example: '22px (عام) / 36px (hero)' },
      ],
      example: {
        tokens: {
          ink:    '#133a4a',
          muted:  '#526a74',
          aqua:   '#228da6',
          blue:   '#276ec7',
          teal:   '#0c5060',
          paper:  '#fffefa',
          line:   '#dce8e9',
          violet: '#9477c7',
          lime:   '#d8edb0',
          gold:   '#edb78b',
        },
        typography: {
          'font-family': '"IBM Plex Arabic", Tahoma, Arial, sans-serif',
          'h1':      { size: '62px', 'line-height': 1.4  },
          'h2':      { size: '30px', 'line-height': 1.55 },
          'h3':      { size: '21px', 'line-height': 1.7  },
          'subtitle':{ size: '24px', 'line-height': 1.6  },
          'body':    { size: '18px', 'line-height': 1.9  },
          'para':    { size: '18px', 'line-height': 2.0  },
          'meta':    { size: '13px', 'line-height': 1.5  },
          'letter-spacing': '.3px (على العناوين فقط)',
        },
        radius: {
          'hero':   '36px',
          'large':  '26–30px',
          'common': '22px',
          'small':  '8–14px',
          'circle': '50%',
        },
        structureGrammar: [
          'hero — بطاقة علوية بشبكة عمودين (نص يمين + صورة يسار)',
          'chapter-nav — شريط تنقل بين الأقسام بخلفية كريمية',
          'opening + path-card — الفكرة المركزية + مسار الفهم المرقّم',
          'section + section-number + overline — كل قسم مرقّم بـ 01، 02…',
          'anatomy-grid — شكل + تسميات جانبية',
          'compare-grid — مقارنة عنصرين جنبًا إلى جنب',
          'process-row — خطوات متتالية بأسهم',
          'summary-grid — ملخص الدرس في بطاقات',
          'video-card — فيديو حقيقي مدمج (ليس cinematic)',
          'legend + key-dot — مفتاح ألوان أسفل الشكل',
        ],
        skeleton: `<main class="vacuole-lesson" dir="rtl" lang="ar">
  <header class="hero">
    <div class="hero-text">
      <span class="eyebrow">الفصل الأول · الدرس NN</span>
      <h1>عنوان الدرس</h1>
      <p class="hero-subtitle">وصف قصير</p>
      <p class="hero-intro">جملة استهلالية</p>
      <div class="hero-meta">
        <span>الكتاب · ص XX</span>
        <span>الوقت المتوقع</span>
      </div>
    </div>
    <figure class="hero-figure">
      <img class="diagram hero-cell" src="..." alt="...">
      <figcaption>
        <span class="key-dot aqua"></span> عنصر 1
        <span class="key-dot violet"></span> عنصر 2
      </figcaption>
    </figure>
  </header>

  <nav class="chapter-nav">
    <a href="#a">القسم الأول</a>
    <a href="#b">القسم الثاني</a>
    <a href="#summary">الخلاصة</a>
  </nav>

  <section class="opening">
    <div class="opening-copy">
      <span class="overline">الفكرة التي تربط الدرس</span>
      <h2>عنوان الفكرة</h2>
      <div data-block="opening"></div>
    </div>
    <aside class="path-card">
      <span class="overline">مسار الفهم</span>
      <ol>
        <li><b>الخطوة 1</b><span>وصف</span></li>
        <li><b>الخطوة 2</b><span>وصف</span></li>
      </ol>
    </aside>
  </section>

  <section id="a" class="section">
    <div class="section-heading">
      <span class="section-number">01</span>
      <div>
        <span class="overline">من الخارج إلى الداخل</span>
        <h2>عنوان القسم</h2>
      </div>
    </div>
    <div data-block="p1"></div>
  </section>

  <!-- ... المزيد من الأقسام ... -->

  <footer class="lesson-footer">...</footer>
</main>`,
        rootCss: `.lesson-custom-scope {
  --ink:#133a4a; --muted:#526a74; --aqua:#228da6; --blue:#276ec7;
  --teal:#0c5060; --paper:#fffefa; --line:#dce8e9;
  --violet:#9477c7; --lime:#d8edb0; --gold:#edb78b;
  font-family: "IBM Plex Arabic", Tahoma, Arial, sans-serif;
  color: var(--ink);
  font-size: 18px;
  line-height: 1.9;
  direction: rtl;
  background: var(--paper);
}
.lesson-custom-scope .vacuole-lesson {
  max-width: 1080px;
  margin: 0 auto;
  padding: 16px 18px 34px;
}
.lesson-custom-scope h1 { font-size: 62px; line-height: 1.4; font-weight: 700; }
.lesson-custom-scope h2 { font-size: 30px; line-height: 1.55; font-weight: 700; }
.lesson-custom-scope h3 { font-size: 21px; line-height: 1.7; font-weight: 600; }
.lesson-custom-scope p  { font-size: 18px; line-height: 2; }
.lesson-custom-scope .hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 10px;
  background: linear-gradient(130deg, #103c59, #07565d);
  color: #f5fcff;
  border-radius: 36px;
  padding: 48px 44px 28px;
}
.lesson-custom-scope .overline {
  color: var(--aqua);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .3px;
}`,
      },
      gotchas: [
        'هذا النمط البصري يختلف عن 1-1-10 (الأخضر) — لا تخلط بينهما في نفس الدرس.',
        'ارتفاع السطر للعربية أساسي: 1.9 للنص و 2.0 للفقرات.',
        'الخط IBM Plex Arabic محمّل في الأنماط المشتركة — لا تحتاج تحميله.',
        'استخدم --aqua للعناوين الثانوية والـ overline، و --teal للعناوين الرئيسية.',
        'الحواف 22px هي القاعدة — استخدمها لكل البطاقات الصغيرة.',
        'هذا الدرس يستخدم <img> مع data URI (SVG base64)، بينما 1-1-10 يستخدم CSS-only. كلاهما صحيح.',
      ],
    },

    /* ═════════════════ AI PROMPT ═════════════════ */
    {
      id: 'ai-prompt',
      category: 'AI',
      icon: '🤖',
      title: '🤖 البرومبت الكامل للـ AI',
      titleEn: 'Full AI prompt template',
      purpose: 'انسخ هذا البرومبت والصقه في محادثة الـ AI (Claude / GPT) مع topic الدرس والنص من الكتاب. سيعطيك JSON جاهزًا لنسخه في Studio.',
      prompt: `أنت تبني درسًا على منصة Erydu التعليمية.

الدرس ملف JSON فيه ثلاث مصفوفات رئيسية:
1. shell   — إطار الدرس (عنوان، وصف، أهداف)
2. patterns — العناصر المرئية بالترتيب من الأعلى للأسفل
3. blocks  — الأسئلة التفاعلية

قواعد صارمة:
- لا تكتب HTML أو CSS يدويًا. الأنماط (patterns) تُولِّد HTML و CSS.
- لا تخترع أسماء أصناف جديدة.
- كل صورة (figure) يجب أن يكون معرّفها موجودًا مسبقًا في lesson-figures.js.
- كل block.id يُستدعى في patterns يجب أن يكون له كائن مطابق في blocks[].
- عدد الترجمة في cinematic = عدد الـ chips (بين 2 و 6).
- عنوان الدرس ≤ 5 كلمات. الأهداف = 3.

الأنماط المدعومة:
- slot         → { type, text }
- section      → { type, title, tags? }
- cinematic    → { type, config: { title, duration, palette, figure, subtitles[], chips[] } }
- lab          → { type, config: { title, figure, items[{key,label,note}], hint } }
- stage-reveal → { type, config: { title, figure, stages[{label,note}], hint } }
- predict      → { type, config: { prompt, options[], correctIndex, explanations[] } }
- practice     → { type, title, subtitle }
- block        → { type, id }
- closing      → { type, title, subtitle }

البلوكات المدعومة (12): custom.quiz، custom.trueFalse، custom.matching،
custom.flashcards، custom.fillBlanks، custom.sortOrder، custom.categorize،
custom.dragWords، custom.typeAnswer، custom.memory، custom.speedQuiz، custom.writing.

المطلوب الآن:
- الموضوع: {{TOPIC}}
- النص من الكتاب: {{TEXT}}

أنتج كائن JSON بالشكل:
{
  "shell": { ... },
  "patterns": [ ... ],
  "blocks": [ ... ]
}

بين 10 و 14 نمطًا، و 8 إلى 12 block.
لا تكتب أي شرح خارج JSON.`,

      gotchas: [
        'استبدل {{TOPIC}} و {{TEXT}} بمحتوى الدرس.',
        'إذا كان الدرس يحتاج صورة جديدة، أخبر الـ AI بمعرّف الصورة الموجودة.',
        'انسخ الناتج مباشرة إلى Studio → JSON Paste.',
      ],
    },

  ],
};

/* ─── Markdown generator for copy-paste to agents ─── */
export function goldToMarkdown() {
  const lines = [];
  lines.push('# ' + GOLD.intro.title);
  lines.push('');
  lines.push('_' + GOLD.intro.subtitle + '_');
  lines.push('');
  lines.push('## ' + 'المبادئ الأساسية');
  GOLD.intro.principles.forEach((p, i) => lines.push((i + 1) + '. ' + p));
  lines.push('');
  lines.push('---');
  lines.push('');
  for (const s of GOLD.sections) {
    lines.push('## ' + s.icon + '  ' + s.title);
    if (s.titleEn) lines.push('**' + s.titleEn + '**');
    lines.push('');
    lines.push('**الغرض:** ' + s.purpose);
    lines.push('');
    if (s.fields) {
      lines.push('**الحقول:**');
      lines.push('| الحقل | النوع | مطلوب | مثال |');
      lines.push('|---|---|---|---|');
      s.fields.forEach(f => lines.push('| `' + f.name + '` | ' + f.type + ' | ' + (f.req ? '✓' : '—') + ' | ' + f.example + ' |'));
      lines.push('');
    }
    if (s.example) {
      lines.push('**المثال:**');
      lines.push('```json');
      lines.push(JSON.stringify(s.example, null, 2));
      lines.push('```');
      lines.push('');
    }
    if (s.blockTypes) {
      lines.push('**الأنواع:**');
      s.blockTypes.forEach(b => lines.push('- `' + b.type + '` — ' + b.label + ' → `' + b.props + '`'));
      lines.push('');
    }
    if (s.gotchas && s.gotchas.length) {
      lines.push('**ملاحظات:**');
      s.gotchas.forEach(g => lines.push('- ' + g));
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  }
  return lines.join('\n');
}

/* ═══════════════════════════════════════════════════════════════
   fullLessonToMarkdown — one-click complete lesson template
   Generates a full markdown doc ready to paste into an AI agent.
   ═══════════════════════════════════════════════════════════════ */
export function fullLessonToMarkdown() {
  const L = [];
  const p = (...xs) => xs.forEach(x => L.push(x));

  p(
'# 🚀 Complete Lesson — Smart Template for AI',
'',
'## ⚡ READ THIS FIRST — Style & Images',
'',
'### 🎨 Style Selection',
'',
'**Send in your message: `Style: cream-aqua` or `Style: default`**',
'',
'| Style | Color | When to use |',
'|---|---|---|',
'| `default` | Green (original) | Lessons 1-1-10 → 1-1-20 |',
'| `cream-aqua` | Cream + Aqua + Violet (lesson 1-1-12 style) | All new lessons |',
'',
'**Add style to shell like this:**',
'```json',
'{ "shell": { "style": "cream-aqua", "title": "...", ... } }',
'```',
'',
'⚠️ **If I do not mention a style in my message, ASK ME FIRST before starting.**',
'',
'---',
'',
'### 🖼️ Images — Use Internet Search',
'',
'⚠️ **STRICT RULE: Before drawing ANY figure with CSS, search the internet first.**',
'',
'**How to search:**',
'1. Use the web search tool (Claude: Web Search · GPT: Browse).',
'2. Search Wikimedia Commons first: `site:commons.wikimedia.org [topic] [SVG]`',
'3. Or: `Wikimedia Commons [organ/object name] diagram SVG`',
'',
'**Image selection rules:**',
'- ✅ **SVG** — Best (scales without quality loss)',
'- ✅ **PNG** — Second best',
'- ✅ **JPG** — Only for photographs',
'- ❌ **Never Google Images** — unstable links',
'- ❌ **Never random sites** — may be deleted',
'- ❌ **Never copyrighted images**',
'',
'**Required URL format: direct Wikimedia URL** (starts with `https://upload.wikimedia.org/`)',
'',
'**When to use internet images:**',
'- Real photos of organs/creatures/people (heart, frog, Mendel)',
'- Microscope images (cell under microscope)',
'- Maps or complex diagrams',
'',
'**When to draw with CSS:**',
'- Geometric shapes (lines, circles, arrows)',
'- Processes and pathways (diffusion, division, respiration)',
'- Simple illustrations',
'',
'**The `image` pattern — usage:**',
'```json',
'{',
'  "type": "image",',
'  "config": {',
'    "url": "https://upload.wikimedia.org/wikipedia/commons/...",',
'    "alt": "alt text in Arabic",',
'    "caption": "شكل 1-5: ...",',
'    "animation": "pulse",',
'    "overlays": [',
'      { "type": "dot", "x": 40, "y": 35, "label": "الأذين", "color": "aqua", "pulse": true }',
'    ]',
'  }',
'}',
'```',
'',
'**Available animations:** `pulse` · `fade` · `zoom` · `float` · `none`',
'**Dot colors:** `aqua` · `gold` · `violet` · `blue`',
'',
'**If no Wikimedia image is found:**',
'- Say: "⚠️ No suitable image found, will draw with CSS."',
'- Then draw with CSS/SVG',
'- **Never invent URLs**',
'',
'---',
'',
'## 📖 How to Use This File',
'',
'You need three things:',
'1. **Lesson number** (e.g., 1-1-21)',
'2. **Style** — `cream-aqua` or `default`',
'3. **Book text** — paste at the end of your message',
'',
'Copy this file fully into an AI chat. The AI reads everything and produces **one command** ready to paste in the terminal.',
'',
'---',
'',
'## 🖼️ Guaranteed Figures (CSS-drawn) — fallback when no image available',
'',
'| ID | Fits for | Type |',
'|---|---|---|',
'| `fig.tadpole-cell` | Lysosome cycle | cinematic |',
'| `fig.cell-cross-section` | Cell cross-section (clickable) | lab |',
'| `fig.tadpole` | Tadpole → frog metamorphosis | stage-reveal |',
'| `fig.hero-cell` | Small hero cell | — |',
'| `fig.funnel-osmosis` | Funnel experiment (osmosis) | cinematic |',
'| `fig.cell-solutions` | Cell in 3 solutions | stage-reveal |',
'| `fig.active-transport` | Sodium-potassium pump | cinematic |',
'| `fig.endocytosis-exocytosis` | Phagocytosis/Pinocytosis/Exocytosis | stage-reveal |',
'| `fig.glycolysis` | Glucose splitting | cinematic |',
'| `fig.respiration-paths` | Aerobic/Anaerobic paths | stage-reveal |',
'| `fig.mitosis-stages` | Mitosis — video | cinematic |',
'| `fig.mitosis-phases` | Mitosis phases | stage-reveal |',
'| `fig.meiosis-phases` | Meiosis | stage-reveal |',
'',
'⚠️ **Each figure works ONLY in its listed pattern. Do not mix.**',
'',
'| If you use... | Use a figure of type... |',
'|---|---|',
'| cinematic | cinematic ONLY |',
'| stage-reveal | stage-reveal ONLY |',
'| lab | lab ONLY (has hotspots) |',
'| selector | selector (has zones) |',
'',
'**If no figure of the required type exists:**',
'- ❌ Do NOT use a figure of a different type',
'- ✅ Use the `image` pattern with a Wikimedia image',
'- ✅ Or say: "This lesson needs a new figure of type X"',
'',
'---',
'',
'## 📐 Strict Rules for the AI',
'',
'1. **Read the user message first:** It must contain `Style:` and `Lesson number:`.',
'2. **No hand-written HTML or CSS** — use patterns only.',
'3. **Before any CSS figure — search Wikimedia first.**',
'4. **Replace every [placeholder] with real book content** — no filler.',
'5. **Objectives = 3** measurable (verb + object).',
'6. **In cinematic: subtitle count = chip count** (between 4 and 6).',
'7. **Every pattern.block.id must match a block.id** in the blocks array.',
'8. **Subtitles short:** each ≤ 3 sentences.',
'9. **Scientific terms:** write them exactly as in the book.',
'10. **Output format:** one command per phase (see below).',
'',
'---',
'',
'## 📏 Response Size — One Command Per Phase',
'',
'⚠️ **STRICT RULE: Even if the lesson is large, output is ONE bash command only. Do NOT split into "save file then run".**',
'',
'**If the lesson is large (more than 4000 content lines):**',
'',
'Split into **phases**. Each phase is built with **one independent bash command**:',
'',
'**Example phase plan:**',
'- Phase 1: shell + section 1 + slot + cinematic + predict (one command)',
'- Phase 2: section 2 + slot + lab + predict (one command)',
'- Phase 3: section 3 + slot + stage-reveal (one command)',
'- Phase 4: practice + all blocks + closing (one command)',
'',
'After each phase, **wait** until user says "start next phase".',
'',
'**Each phase REPLACES the previous one in the database.** If you want to merge phases later, say so.',
'',
'---',
'',
'## 📤 Output Format',
'',
'````bash',
'cd ~/apps/erydu-api && node << \'BUILD_LESSON\'',
'require("dotenv").config();',
'const fs = require("fs");',
'const path = require("path");',
'const db = require("./config/database");',
'const HOME = process.env.HOME;',
'const ADMIN_LIB = HOME + "/daybook-admin/src/lib";',
'const CSS_DIR = ADMIN_LIB + "/lesson-css";',
'',
'const CONFIG = {',
'  "lessonId": "lesson-g12-bio-1-1-XX",',
'  "shell": { "style": "cream-aqua", ... },',
'  "patterns": [ ... ],',
'  "blocks": [ ... ]',
'};',
'',
'(async () => {',
'  try {',
'    const gen = await import("file://" + ADMIN_LIB + "/lesson-generator.js");',
'    const out = gen.compile(CONFIG);',
'    const fwFiles = ["shell","cinematic","lab","predict","figures-shell","figures-cinematic","figures-lab","figures-stages"];',
'    const fw = fwFiles.map(f => {',
'      try { return fs.readFileSync(path.join(CSS_DIR, f + ".css"), "utf8"); } catch { return ""; }',
'    }).join("\\n\\n");',
'    const fullCss = fw + "\\n\\n" + out.css;',
'    const sql = "UPDATE school_lessons SET title_ar=?, status=\'published\', " +',
'                "estimated_minutes=?, exercise_block_count=?, has_custom_layout=1, " +',
'                "published_at=COALESCE(published_at,NOW()), updated_at=NOW(), " +',
'                "content_json_published=? WHERE id=?";',
'    const payload = {',
'      version: 1,',
'      blocks: CONFIG.blocks,',
'      layout: { html: out.html, css: fullCss },',
'      i18n: { ar: { blocks: CONFIG.blocks, layout: { html: out.html, css: fullCss } } },',
'    };',
'    const [r] = await db.query(sql, [',
'      CONFIG.shell.title,',
'      parseInt(CONFIG.shell.duration) || 30,',
'      CONFIG.blocks.length,',
'      JSON.stringify(payload),',
'      CONFIG.lessonId,',
'    ]);',
'    console.log("✅ affectedRows: " + r.affectedRows);',
'    console.log("   HTML: " + out.html.length + " bytes");',
'    console.log("   CSS:  " + fullCss.length + " bytes");',
'    console.log("   Open: https://erydu.com/school/lessons/" + CONFIG.lessonId);',
'  } catch (e) {',
'    console.error("❌ " + e.message);',
'    if (e.stack) console.error(e.stack);',
'    process.exit(1);',
'  }',
'  process.exit(0);',
'})();',
'BUILD_LESSON',
'````',
'',
'**Explanation:** Copy one block, paste in terminal, press Enter.',
'',
'---',
'',
'## 📋 Patterns & Blocks',
'',
'### Available Patterns (11):',
'',
'| Pattern | Use |',
'|---|---|',
'| `slot` | Text paragraph |',
'| `section` | Numbered section header |',
'| `cinematic` | Animated video-like section |',
'| `lab` | Click-to-highlight |',
'| `selector` | Choose from short list |',
'| `stage-reveal` | Progressive stage reveal |',
'| `predict` | Predict before answering |',
'| `image` | Wikimedia image |',
'| `practice` | Test yourself banner |',
'| `block` | Mount a quiz block |',
'| `closing` | Lesson footer |',
'',
'### Available Blocks (13):',
'',
'`custom.quiz` · `custom.trueFalse` · `custom.matching` · `custom.flashcards` · `custom.fillBlanks` · `custom.sortOrder` · `custom.categorize` · `custom.dragWords` · `custom.typeAnswer` · `custom.memory` · `custom.speedQuiz` · `custom.writing` · `divider`',
'',
'### JSON Template (reference):',
'',
'```json',
JSON.stringify({
  lessonId: 'lesson-g12-bio-1-1-XX',
  shell: {
    style: 'cream-aqua',
    title: '[LESSON TITLE]',
    subtitle: '[SHORT DESCRIPTION]',
    badge: 'الفصل الأول · الخلية',
    duration: '[30] دقيقة',
    pageRef: 'ص [XX]',
    activityCount: '[2 activities and 10 questions]',
    objectives: ['[OBJ 1]', '[OBJ 2]', '[OBJ 3]'],
  },
  patterns: [
    { type: 'slot', text: '[INTRO PARAGRAPH]' },
    { type: 'section', title: '[SECTION 1 TITLE]', tags: [{ kind: 'book', label: 'من الكتاب' }] },
    { type: 'slot', text: '[THEORY]' },
    { type: 'cinematic', config: {
      title: '[VIDEO TITLE]', duration: 40, palette: 'sky',
      figure: 'fig.meiosis-phases',
      subtitles: ['[SUB 1]', '[SUB 2]', '[SUB 3]', '[SUB 4]', '[SUB 5]'],
      chips: ['[CHIP 1]', '[CHIP 2]', '[CHIP 3]', '[CHIP 4]', '[CHIP 5]'],
    }},
    { type: 'predict', config: {
      prompt: '[PREDICT QUESTION]',
      options: ['[A]', '[B]', '[C]'],
      correctIndex: 1,
      explanations: ['[WHY WRONG]', '[WHY RIGHT]', '[WHY WRONG]'],
    }},
    { type: 'practice', title: 'اختبر نفسك', subtitle: '[SHORT DESCRIPTION]' },
    { type: 'block', id: 'q1' },
    { type: 'block', id: 'q2' },
    { type: 'block', id: 'q3' },
    { type: 'block', id: 'tf1' },
    { type: 'block', id: 'tf2' },
    { type: 'block', id: 'm1' },
    { type: 'block', id: 'f1' },
    { type: 'block', id: 'ty1' },
    { type: 'block', id: 'w1' },
    { type: 'closing', title: 'أحسنت!', subtitle: 'الدرس التالي: [NEXT]' },
  ],
  blocks: [
    { id: 'q1', type: 'custom.quiz', props: { question: '[Q]', options: ['[A]', '[B]', '[C]', '[D]'], answerIndex: 0, explanation: '[WHY]' } },
    { id: 'q2', type: 'custom.quiz', props: { question: '[Q]', options: ['[A]', '[B]', '[C]', '[D]'], answerIndex: 1, explanation: '[WHY]' } },
    { id: 'q3', type: 'custom.quiz', props: { question: '[Q]', options: ['[A]', '[B]', '[C]', '[D]'], answerIndex: 2, explanation: '[WHY]' } },
    { id: 'tf1', type: 'custom.trueFalse', props: { question: '[STATEMENT]', answer: true } },
    { id: 'tf2', type: 'custom.trueFalse', props: { question: '[STATEMENT]', answer: false } },
    { id: 'm1', type: 'custom.matching', props: { title: '[TITLE]', pairs: [{ left: '[L1]', right: '[R1]' }, { left: '[L2]', right: '[R2]' }, { left: '[L3]', right: '[R3]' }] } },
    { id: 'f1', type: 'custom.fillBlanks', props: { title: '[TITLE]', text: '[TEXT WITH *BLANKS*]', caseSensitive: false } },
    { id: 'ty1', type: 'custom.typeAnswer', props: { question: '[Q]', answers: ['[ANSWER]'], hint: '[HINT]', caseSensitive: false } },
    { id: 'w1', type: 'custom.writing', props: { prompt: '[PROMPT]', hint: '[HINT]', sample: '[SAMPLE ANSWER]' } },
  ],
}, null, 2),
'```',
'',
'---',
'',
'## 🎨 Full Style Tokens (CSS values)',
'',
'**default** — write nothing. Original green.',
'',
'**cream-aqua** — activated via `"style": "cream-aqua"`:',
'- `--ink: #133a4a`  ·  `--muted: #526a74`',
'- `--aqua: #228da6`  ·  `--blue: #276ec7`  ·  `--teal: #0c5060`',
'- `--paper: #fffefa`  ·  `--line: #dce8e9`',
'- `--violet: #9477c7`  ·  `--lime: #d8edb0`  ·  `--gold: #edb78b`',
'',
'**Typography:**',
'- font-family: `"IBM Plex Arabic", Tahoma, Arial, sans-serif`',
'- body: 18px / 1.9  ·  paragraph: 18px / 2.0',
'',
'---',
'',
'## 🤖 Final AI Prompt (copy entirely)',
'',
'```',
'You are building a lesson on the Erydu platform.',
'',
'Read this entire file first.',
'',
'**My inputs:**',
'- Lesson number: 1-1-XX',
'- Style: cream-aqua  (or: default)',
'',
'**Your tasks:**',
'1. Read the template, style, and rules above.',
'2. Assess lesson size.',
'3. If large, give me a phase plan first, then produce Phase 1 only.',
'4. Search Wikimedia for images if needed.',
'5. Output ONE bash command per phase.',
'',
'**Rules:**',
'- Only Wikimedia images (upload.wikimedia.org URL).',
'- No hand-written HTML/CSS.',
'- JSON only inside CONFIG.',
'- No multi-step instructions.',
'',
'**Book text:**',
'"""',
'[I will paste here]',
'"""',
'```',
'',
'---',
'',
'## 📋 Summary',
'',
'**For the user:**',
'1. Copy this file fully → paste into AI.',
'2. Paste book text at the end.',
'3. AI replies with ONE bash command.',
'4. Copy command → paste in terminal → Enter.',
'5. Open the URL. Done.',
'',
'**For large lessons:** AI gives a plan → then Phase 1 → you verify → say "start Phase 2" → and so on.',
''
  );

  return L.join('\n');
}


