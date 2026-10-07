/* ═══════════════════════════════════════════════════════════════
   Erydu Lesson Framework — Figure Library
   Each entry = a self-contained visual asset.
   The CSS for each figure lives in lesson-css/figures-*.css.
   The HTML fragment is inserted by the pattern generator.
   ═══════════════════════════════════════════════════════════════ */

export const FIGURES = {

  /* ── Extracted from lesson-g12-bio-1-1-10 ────────────────── */
  'fig.tadpole-cell': {
    label: 'Tadpole + magnified cell + enzymes',
    tags: ['biology', 'lysosome', 'autophagy', 'cell'],
    cssFile: 'figures-cinematic.css',
    ariaLabel: 'رسم متحرك يشرح عمل الجسيمات الحالّة داخل الخلية',
    html: `
      <div class="b-cell"></div>
      <div class="ly b-ly1"><i></i><u></u></div>
      <div class="ly b-ly2"><i></i><u></u></div>
      <div class="ly b-ly3"><i></i><u></u></div>
      <div class="ly b-ly4"><i></i><u></u></div>
      <div class="ly b-ly5"><i></i><u></u></div>
      <div class="tg b-tag1"><b>الجسيمات الحالّة</b></div>
      <div class="ln b-tag1"></div>
      <div class="b-big">${Array.from({length:14},(_,i)=>`<div class="b-en b-en${i}"></div>`).join('')}</div>
      <div class="ln lnh b-tagm"></div>
      <div class="tg b-tagm"><b>غشاء أحادي الطبقة</b></div>
      <div class="tg b-tagn"><b>أكثر من 40 إنزيمًا محلِّلًا</b></div>
      <div class="b-neu"></div>
      <div class="b-vac"></div>
      <div class="b-bac"></div>
      <div class="ly b-lyt"><i></i><u></u></div>
      <div class="tg b-tag3"><b>خلية عدلة تبتلع كائنًا مجهريًا</b></div>
      <div class="b-patch"></div>
      <div class="ly b-lyc"><i></i><u></u></div>
      <div class="b-fd b-it1"></div><div class="b-fd b-it2"></div>
      <div class="b-mt b-it3"></div><div class="b-mc b-it4"></div>
      <div class="tg b-tag4"><b>تنظيف السايتوبلازم من الشوائب</b></div>
      <div class="b-tad"></div><div class="b-tail"></div><div class="b-legs"></div>
      <div class="b-lens"></div><div class="b-tc"></div>
      <div class="b-tcn b-tc"></div>
      <div class="ly b-tcl b-tc"><i></i><u></u></div>
      ${Array.from({length:10},(_,i)=>`<div class="b-ez b-ez${i}"></div>`).join('')}
      <div class="tg b-tag5"><b>التحلل الذاتي</b></div>
      <div class="b-ground"></div><div class="b-body"></div>
      ${Array.from({length:6},(_,i)=>`<div class="b-el b-el${i}"></div>`).join('')}
      <div class="b-plant"><i class="st"></i><i class="lf1"></i><i class="lf2"></i></div>
      <div class="tg b-tag6a"><b>تحطيم الخلايا بعد موت الكائن</b></div>
      <div class="tg b-tag6b"><b>تدوير العناصر في الطبيعة</b></div>
    `.trim().replace(/\n\s+/g,' '),
    cinematic: { segments: 6 },
  },

  'fig.cell-cross-section': {
    label: 'Cell cross-section (organelles)',
    tags: ['biology', 'cell', 'organelles', 'lab'],
    cssFile: 'figures-lab.css',
    ariaLabel: 'الشكل 1-12: الجسيمات الحالّة وموقعها في الخلية',
    html: `<span class="badge">للاطلاع</span>
      <i class="fh h1"></i><i class="fh h2"></i><i class="fh h3"></i>
      <i class="fh h4"></i><i class="fh h5"></i>`.trim(),
    hotspots: {
      h1: { label: 'جسيم حال' },
      h2: { label: 'جهاز كولجي' },
      h3: { label: 'حويصلة كولجي' },
      h4: { label: 'شبكة بلازمية ملساء' },
      h5: { label: 'شبكة بلازمية خشنة' },
    },
  },

  'fig.tadpole': {
    label: 'Tadpole → frog (metamorphosis stages)',
    tags: ['biology', 'metamorphosis', 'amphibian', 'stages'],
    cssFile: 'figures-stages.css',
    ariaLabel: 'تحول الدعموص إلى ضفدع وخلية من الذنب تتحلل ذاتيًا',
    html: `<div class="f-body"></div><div class="f-tail"></div>
           <div class="f-legs"></div><div class="f-lens"></div>
           <div class="f-cell"></div><div class="f-ly"></div>
           <div class="f-en"></div>`.replace(/\n\s+/g,' ').trim(),
    stages: {
      1: { show: ['body','tail'] },
      2: { show: ['body','tail','cell'], morph: { tail: 'scaleX(0.45)' } },
      3: { show: ['body','legs'],        morph: { tail: 'scaleX(0)'   } },
    },
  },

  'fig.hero-cell': {
    label: 'Hero mini-cell illustration',
    tags: ['biology', 'cell', 'hero'],
    cssFile: 'figures-shell.css',
    ariaLabel: '',
    html: `<div class="hc"></div><div class="hn"></div>
           <div class="hl hl1"></div><div class="hl hl2"></div>
           <div class="hl hl3"></div>`.replace(/\n\s+/g,' ').trim(),
  },

  /* ── Placeholders for future lessons ─────────────────────── */
  'fig.beaker':   { label: 'Beaker (diffusion/osmosis)',  tags: ['chemistry','diffusion'],   cssFile: null, html: null, status: 'NOT_BUILT' },
  'fig.heart':    { label: 'Heart (circulation)',         tags: ['biology','circulation'],   cssFile: null, html: null, status: 'NOT_BUILT' },
  'fig.chromosome':{label:'Chromosome (mitosis/meiosis)', tags: ['biology','genetics'],      cssFile: null, html: null, status: 'NOT_BUILT' },
  'fig.leaf':     { label: 'Leaf (photosynthesis)',       tags: ['biology','plants'],        cssFile: null, html: null, status: 'NOT_BUILT' },
};

export function getFigure(id) {
  const f = FIGURES[id];
  if (!f) throw new Error(`Unknown figure "${id}". Available: ${Object.keys(FIGURES).join(', ')}`);
  return f;
}

export function listFigures() {
  return Object.entries(FIGURES).map(([id, f]) => ({
    id, label: f.label, tags: f.tags, built: f.status !== 'NOT_BUILT'
  }));
}


/* ═══════════════════════════════════════════════════════════════
   Extended figures (appended by build script)
   ═══════════════════════════════════════════════════════════════ */
if (!FIGURES['fig.funnel-osmosis']) {
  Object.assign(FIGURES, {
    'fig.funnel-osmosis': {
      label: 'Thistle funnel osmosis experiment',
      tags: ['biology','osmosis','diffusion','water'],
      cssFile: 'figures-cinematic.css',
      ariaLabel: 'تجربة القمع: انتقال الماء عبر غشاء نصف نافذ',
      html: [
        '<div class="fo-stage"></div>',
        '<div class="fo-col"></div>',
        Array.from({length:8}, (_,i)=>'<div class="fo-wm fo-wm'+(i+1)+'"></div>').join(''),
        Array.from({length:5}, (_,i)=>'<div class="fo-sm fo-sm'+(i+1)+'"></div>').join(''),
        '<div class="tg fo-tag1"><b>ماء مقطر</b></div>',
        '<div class="tg fo-tag2"><b>محلول سكري</b></div>',
        '<div class="tg fo-tag3"><b>غشاء نصف نافذ</b></div>',
      ].join(''),
      cinematic: { segments: 5 },
    },
    'fig.cell-solutions': {
      label: 'Cell in three solution types',
      tags: ['biology','osmosis','cell','solutions'],
      cssFile: 'figures-stages.css',
      ariaLabel: 'تأثير المحاليل الثلاثة على الخلية',
      html: [
        '<div class="f-cell"></div>',
        '<div class="f-nucleus"></div>',
        '<div class="f-arrow-in f-arrow-in-1"></div>',
        '<div class="f-arrow-in f-arrow-in-2"></div>',
        '<div class="f-arrow-out f-arrow-out-1"></div>',
        '<div class="f-arrow-out f-arrow-out-2"></div>',
      ].join(''),
      stages: {
        1: {},
        2: { show: ['arrow-in-1','arrow-in-2'],  morph: { cell: 'scale(1.25)' } },
        3: { show: ['arrow-out-1','arrow-out-2'], morph: { cell: 'scale(0.75)' } },
      },
    },
  });
}


/* ═══ Extended figures (1-1-18) ═══ */
if (!FIGURES['fig.active-transport']) {
  Object.assign(FIGURES, {
    'fig.active-transport': {
      label: 'Active transport pump',
      tags: ['biology','transport','atp','membrane'],
      cssFile: 'figures-cinematic.css',
      ariaLabel: 'النقل الفعال عبر الغشاء البلازمي باستخدام ATP',
      html: [
        '<div class="at-membrane"></div>',
        '<div class="at-carrier"></div>',
        '<div class="at-atp"><b>ATP</b></div>',
        Array.from({length:3}, (_,i)=>'<div class="at-na at-na'+(i+1)+'"><b>Na⁺</b></div>').join(''),
        Array.from({length:2}, (_,i)=>'<div class="at-k  at-k' +(i+1)+'"><b>K⁺</b></div>').join(''),
        '<div class="tg at-tag-out"><b>خارج الخلية</b></div>',
        '<div class="tg at-tag-in"><b>داخل الخلية</b></div>',
      ].join(''),
      cinematic: { segments: 5 },
    },
    'fig.endocytosis-exocytosis': {
      label: 'Endocytosis and exocytosis',
      tags: ['biology','phagocytosis','pinocytosis','exocytosis'],
      cssFile: 'figures-stages.css',
      ariaLabel: 'البلعمة والشرب الخلوي والإخراج الخلوي',
      html: [
        '<div class="ee-membrane"></div>',
        '<div class="ee-particle"></div>',
        '<div class="ee-droplet"></div>',
        '<div class="ee-vesicle"></div>',
        '<div class="ee-release"></div>',
      ].join(''),
      stages: {
        1: { show: ['particle'],  morph: { vesicle: 'scale(1)' } },
        2: { show: ['droplet'],   morph: { vesicle: 'scale(.7)' } },
        3: { show: ['release'],   morph: { vesicle: 'scale(1.2) translateY(-3rem)' } },
      },
    },
  });
}


/* ═══ Extended figures (1-1-19) ═══ */
if (!FIGURES['fig.glycolysis']) {
  Object.assign(FIGURES, {
    'fig.glycolysis': {
      label: 'Glycolysis pathway',
      tags: ['biology','respiration','glycolysis','atp'],
      cssFile: 'figures-cinematic.css',
      ariaLabel: 'التحلل السكري: انشطار الكلوكوز إلى جزأين من البيروفي',
      html: [
        '<div class="gly-glucose"><b>C₆</b></div>',
        '<div class="gly-arrow"></div>',
        '<div class="gly-pyr gly-pyr1"><b>C₃</b></div>',
        '<div class="gly-pyr gly-pyr2"><b>C₃</b></div>',
        '<div class="gly-atp"><b>ATP</b></div>',
        '<div class="gly-atp-count"><b>+2</b></div>',
        '<div class="tg gly-tag-cyto"><b>السايتوبلازم</b></div>',
      ].join(''),
      cinematic: { segments: 5 },
    },
    'fig.respiration-paths': {
      label: 'Anaerobic vs aerobic respiration',
      tags: ['biology','respiration','krebs','fermentation'],
      cssFile: 'figures-stages.css',
      ariaLabel: 'مسارا التنفس: اللاهوائي والهوائي',
      html: [
        '<div class="rp-start"></div>',
        '<div class="rp-arrow-left"></div>',
        '<div class="rp-arrow-right"></div>',
        '<div class="rp-yeast"></div>',
        '<div class="rp-muscle"></div>',
        '<div class="rp-mito"></div>',
        '<div class="rp-krebs"></div>',
        '<div class="rp-atp-anaer"><b>2 ATP</b></div>',
        '<div class="rp-atp-aer"><b>38 ATP</b></div>',
        '<div class="tg rp-tag-start"><b>كلوكوز</b></div>',
        '<div class="tg rp-tag-left"><b>تنفس لاهوائي</b></div>',
        '<div class="tg rp-tag-right"><b>تنفس هوائي</b></div>',
      ].join(''),
      stages: {
        1: { show: ['start'],           morph: {} },
        2: { show: ['yeast','muscle'],  morph: {} },
        3: { show: ['mito','krebs'],    morph: {} },
      },
    },
  });
}


/* ═══ Extended figures (1-1-20) ═══ */
if (!FIGURES['fig.mitosis-stages']) {
  Object.assign(FIGURES, {
    'fig.mitosis-stages': {
      label: 'Mitosis phases animation',
      tags: ['biology','mitosis','cell-division'],
      cssFile: 'figures-cinematic.css',
      ariaLabel: 'أطوار الانقسام الخيطي في الخلية',
      html: [
        '<div class="mit-cell"></div>',
        '<div class="mit-pole mit-pole-top"></div>',
        '<div class="mit-pole mit-pole-bot"></div>',
        Array.from({length:6}, (_,i)=>'<div class="mit-chr mit-chr'+(i+1)+'"></div>').join(''),
        '<div class="mit-equator"></div>',
        '<div class="tg mit-tag-1"><b>الطور البيني</b></div>',
        '<div class="tg mit-tag-2"><b>الطور التمهيدي</b></div>',
        '<div class="tg mit-tag-3"><b>الطور الاستوائي</b></div>',
        '<div class="tg mit-tag-4"><b>الطور الانفصالي</b></div>',
        '<div class="tg mit-tag-5"><b>الطور النهائي</b></div>',
      ].join(''),
      cinematic: { segments: 5 },
    },
    'fig.mitosis-phases': {
      label: 'Mitosis 5 stages (stage-reveal)',
      tags: ['biology','mitosis','stages'],
      cssFile: 'figures-stages.css',
      ariaLabel: 'تفاصيل أطوار الانقسام الخيطي',
      html: [
        '<div class="mp-cell"></div>',
        '<div class="mp-chr mp-chr1"></div>',
        '<div class="mp-chr mp-chr2"></div>',
        '<div class="mp-chr mp-chr3"></div>',
        '<div class="mp-chr mp-chr4"></div>',
        '<div class="mp-spindle"></div>',
        '<div class="mp-nucleus1"></div>',
        '<div class="mp-nucleus2"></div>',
      ].join(''),
      stages: {
        1: {}, 2: {}, 3: {}, 4: {}, 5: {},
      },
    },
    'fig.meiosis-phases': {
      label: 'Meiosis two divisions',
      tags: ['biology','meiosis','crossing-over'],
      cssFile: 'figures-stages.css',
      ariaLabel: 'الانقسام الاختزالي الأول والثاني',
      html: [
        '<div class="me-parent"></div>',
        '<div class="me-cell1"></div>',
        '<div class="me-cell2"></div>',
        '<div class="me-cell3"></div>',
        '<div class="me-cell4"></div>',
        '<div class="me-chr me-chr-1"></div>',
        '<div class="me-chr me-chr-2"></div>',
        '<div class="me-chr me-chr-3"></div>',
        '<div class="me-chr me-chr-4"></div>',
        '<div class="tg me-tag-1"><b>خلية أم (2س)</b></div>',
        '<div class="tg me-tag-2"><b>بعد الانقسام الأول (س)</b></div>',
        '<div class="tg me-tag-3"><b>بعد الانقسام الثاني (س)</b></div>',
      ].join(''),
      stages: {
        1: {}, 2: {}, 3: {},
      },
    },
  });
}
