/* ═══════════════════════════════════════════════════════════════
   Erydu Lesson Framework — Generator
   compile({ shell, patterns }) → { html, css }
   The generator knows nothing about figures' internals.
   It only inserts figure HTML and adds CSS class hooks.
   ═══════════════════════════════════════════════════════════════ */

import { getFigure } from './lesson-figures.js';

const esc = (s) => String(s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ─── Shell ─────────────────────────────────────────────── */
function buildShell(cfg) {
  if (cfg.heroLayout === 'raw') return cfg.heroHtml || '';
  const objectives = (cfg.objectives||[]).map(o => `<li>${esc(o)}</li>`).join('');
  const meta = [cfg.duration, cfg.pageRef, cfg.activityCount].filter(Boolean)
    .map(m => `<span>${esc(m)}</span>`).join('');

  /* ── Split hero (1-1-12 style) ── */
  if (cfg.heroLayout === 'split') {
    const figHtml = cfg.heroImage
      ? `<figure class="ph-hero-figure">
          <img src="${cfg.heroImage}" alt="${esc(cfg.heroFigureAlt||'')}" loading="lazy">
          ${cfg.heroFigureCaption ? `<figcaption>${cfg.heroFigureCaption}</figcaption>` : ''}
        </figure>`
      : '';
    return `
<header class="ph-hero ph-hero-split">
  <div class="ph-hero-text">
    ${cfg.badge ? `<span class="ph-eyebrow-badge">${esc(cfg.badge)}</span>` : ''}
    <h1 class="ph-title">${esc(cfg.title)}</h1>
    ${cfg.subtitle ? `<p class="ph-sub">${esc(cfg.subtitle)}</p>` : ''}
    ${cfg.heroIntro ? `<p class="ph-hero-intro">${esc(cfg.heroIntro)}</p>` : ''}
    ${meta ? `<div class="ph-meta">${meta}</div>` : ''}
  </div>
  ${figHtml}
</header>
${objectives ? `<section class="ph-objectives"><h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2><ul class="ph-obj">${objectives}</ul></section>` : ''}
`.trim();
  }

  /* ── Centered hero (default, 1-1-10 style) ── */
  return `
<header class="ph-hero">
  ${cfg.badge ? `<div class="ph-badge">${esc(cfg.badge)}</div>` : ''}
  <h1 class="ph-title">${esc(cfg.title)}</h1>
  ${cfg.subtitle ? `<p class="ph-sub">${esc(cfg.subtitle)}</p>` : ''}
  <div class="ho" aria-hidden="true"><div class="hc"></div><div class="hn"></div><div class="hl hl1"></div><div class="hl hl2"></div><div class="hl hl3"></div></div>
  ${meta ? `<div class="ph-meta">${meta}</div>` : ''}
</header>
${objectives ? `<section class="ph-objectives"><h2 class="ph-eyebrow">بنهاية هذا الدرس ستكون قادرًا على أن</h2><ul class="ph-obj">${objectives}</ul></section>` : ''}
`.trim();
}

function buildSectionHead(n, title, tags=[]) {
  const tagHtml = tags.map(t => `<span class="ph-tag ${t.kind||'book'}">${esc(t.label)}</span>`).join('');
  const num = String(n).padStart(2, '0');
  return `<section class="ph-sec"><div class="ph-sec-head"><span class="ph-num">${num}</span><h2 class="ph-h2">${esc(title)}</h2></div><div class="ph-tags">${tagHtml}</div></section>`;
}

/* ─── Cinematic ─────────────────────────────────────────── */
function buildCinematic(cfg) {
  const fig = getFigure(cfg.figure);
  const N = (cfg.subtitles||[]).length;
  const dur = cfg.duration || 40;
  const chips = cfg.chips || cfg.subtitles || [];
  const subs = cfg.subtitles || [];

  const subsHtml = subs.map((s,i) => `<p class="c${i+1}">${esc(s)}</p>`).join('');
  const chipsHtml = chips.map(c => `<span>${esc(c)}</span>`).join('');
  const scriptHtml = subs.map(s => `<li>${esc(s)}</li>`).join('');

  // Generate subtitle keyframes (evenly spaced)
  const capKf = Array.from({length:N}, (_,i) => {
    const segStart = (i / N) * 100;
    const segEnd   = ((i+1) / N) * 100;
    const w = segEnd - segStart;
    const enter = (segStart + 0.10*w).toFixed(3);
    const hold  = (segStart + 0.15*w).toFixed(3);
    const exit  = (segStart + 0.90*w).toFixed(3);
    const end   = (segStart + 0.95*w).toFixed(3);
    return `@keyframes b-cap${i+1}{0%{opacity:0;transform:translateY(.5rem)}${enter}%{opacity:0;transform:translateY(.5rem)}${hold}%{opacity:1;transform:none}${exit}%{opacity:1;transform:none}${end}%{opacity:0;transform:none}100%{opacity:0;transform:translateY(.5rem)}}`;
  }).join('\n');

  // Chip keyframes
  const chKf = Array.from({length:N}, (_,i) => {
    const segStart = (i / N) * 100;
    const segEnd   = ((i+1) / N) * 100;
    const w = segEnd - segStart;
    const on  = (segStart + 0.15*w).toFixed(3);
    const off = (segStart + 0.90*w).toFixed(3);
    const INACT = 'background:rgba(255,255,255,.14);color:rgba(255,255,255,.78)';
    const ACT   = 'background:#F59E0B;color:#3b2100';
    return `@keyframes b-ch${i}{0%{${INACT}}${segStart.toFixed(3)}%{${INACT}}${on}%{${ACT}}${off}%{${ACT}}${segEnd.toFixed(3)}%{${INACT}}100%{${INACT}}}`;
  }).join('\n');

  const css = `
.bc[data-dur="${dur}"] .bc-subs .c1{animation:b-cap1 ${dur}s ease infinite}
${Array.from({length:N},(_,i)=>`.lesson-custom-scope .bc-subs .c${i+1}{animation:b-cap${i+1} ${dur}s ease infinite}`).join('\n')}
${Array.from({length:N},(_,i)=>`.lesson-custom-scope .bc-chips span:nth-child(${i+1}){animation:b-ch${i} ${dur}s linear infinite}`).join('\n')}
.lesson-custom-scope .bc-prog i{animation:b-prog ${dur}s linear infinite}
${capKf}
${chKf}
@keyframes b-prog{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}
`.trim();

  const html = `
<section class="bc" data-dur="${dur}">
  <div class="bc-top"><span class="bc-rec"></span><b>${esc(cfg.title||'فيديو تفاعلي')}</b><span class="bc-dur">${dur} ثانية</span></div>
  <details class="bc-pause"><summary aria-label="إيقاف أو تشغيل"></summary></details>
  <div class="bs" role="img" aria-label="${esc(cfg.ariaLabel||fig.ariaLabel||'')}">${fig.html||''}</div>
  <div class="bc-subs">${subsHtml}</div>
  <div class="bc-bar"><div class="bc-prog"><i></i></div></div>
  <div class="bc-chips">${chipsHtml}</div>
  <ol class="bc-script">${scriptHtml}</ol>
</section>
`.trim();

  return { html, css };
}

/* ─── Lab ───────────────────────────────────────────────── */
function buildLab(cfg) {
  const fig = getFigure(cfg.figure);
  const items = cfg.items || [];
  const details = items.map((it,i) => {
    const open = it.open || i === 0 ? ' open' : '';
    const key = it.key || 'h'+(i+1);
    return `<details class="pt p${key}"${open}><summary>${esc(it.label)}</summary><div class="note">${esc(it.note)}</div></details>`;
  }).join('\n');
  const html = `
<div class="lab">
  <p class="lab-head"><i></i>${esc(cfg.title||'اكتشف')}</p>
  ${details}
  <div class="fig" role="img" aria-label="${esc(fig.ariaLabel||'')}">${fig.html||''}</div>
  <p class="lab-hint">${esc(cfg.hint||'اضغط على أي اسم ليضيء الجزء في الشكل.')}</p>
</div>
`.trim();

  // Highlight rules: when a specific <details> is open, its matching shape lights up
  const css = items.map((it,i) => {
    const key = it.key || 'h'+(i+1);
    return `.lesson-custom-scope .p${key}[open] ~ .fig .${key}{opacity:1}`;
  }).join('\n');

  return { html, css };
}

/* ─── Stage reveal ──────────────────────────────────────── */
function buildStages(cfg) {
  const fig = getFigure(cfg.figure);
  const stages = cfg.stages || [];
  const details = stages.map((s,i) => {
    const open = i === 0 ? ' open' : '';
    return `<details class="pt s${i+1}"${open}><summary>${esc(s.label)}</summary><div class="note">${esc(s.note)}</div></details>`;
  }).join('\n');
  const html = `
<div class="lab">
  <p class="lab-head"><i></i>${esc(cfg.title||'المراحل')}</p>
  ${details}
  <div class="fig3" role="img" aria-label="${esc(fig.ariaLabel||'')}">${fig.html||''}</div>
  <p class="lab-hint">${esc(cfg.hint||'افتح المراحل بالترتيب وراقب التغيّر.')}</p>
</div>
`.trim();

  // Stage CSS: for each stage with a morph declaration, emit a rule
  let css = '';
  for (const [idx, stg] of Object.entries(fig.stages||{})) {
    const morph = stg.morph || {};
    for (const [part, transform] of Object.entries(morph)) {
      css += `.lesson-custom-scope .s${idx}[open] ~ .fig3 .f-${part}{transform:${transform}}\n`;
    }
    // Parts that appear in this stage but not before
    for (const part of (stg.show||[])) {
      css += `.lesson-custom-scope .s${idx}[open] ~ .fig3 .f-${part}{opacity:1;transform:none}\n`;
    }
  }
  return { html, css };
}

/* ─── Predict ───────────────────────────────────────────── */
function buildPredict(cfg) {
  const opts = cfg.options || [];
  const correct = cfg.correctIndex ?? 0;
  const items = opts.map((o,i) => {
    const klass = i === correct ? 'ok' : 'no';
    const expl = (cfg.explanations && cfg.explanations[i]) ||
                 (i === correct ? 'إجابة صحيحة!' : 'ليس صحيحًا.');
    return `<details class="ph-det ${klass}"><summary>${esc(o)}</summary><div class="bd">${esc(expl)}</div></details>`;
  }).join('\n');
  return {
    html: `<div class="lab"><p class="lab-head"><i></i>توقّع أولًا ثم اكتشف</p><p class="lab-q">${esc(cfg.prompt||'')}</p>${items}</div>`,
    css: '',
  };
}

/* ═══════════════════════════════════════════════════════════
   PUBLIC API
   ═══════════════════════════════════════════════════════════ */
/* ─── Selector (اختر المادة) ─────────────────────────────── */
function buildSelector(cfg) {
  const fig = getFigure(cfg.figure);
  const opts = cfg.options || [];
  const slug = 'sel-' + String(cfg.figure || 'x').replace(/[^a-zA-Z0-9]/g, '-');
  const inputs = opts.map((o, i) =>
    '<input type="radio" name="' + slug + '" id="' + slug + '-' + esc(o.key) + '"' + (i === 0 ? ' checked' : '') + ' class="sel-radio" hidden>'
  ).join('');
  const labels = opts.map((o) =>
    '<label for="' + slug + '-' + esc(o.key) + '" class="sel-btn sel-btn-' + esc(o.key) + '">' + esc(o.label) + '</label>'
  ).join('');
  const notes = opts.map((o) =>
    '<label for="' + slug + '-' + esc(o.key) + '" class="sel-note sel-note-' + esc(o.key) + '">' + esc(o.note || '') + '</label>'
  ).join('');
  const html = [
    '<div class="lab lab-selector">',
    '  <p class="lab-head"><i></i>' + esc(cfg.title || 'اختر لترى') + '</p>',
    '  ' + inputs,
    '  <div class="sel-buttons">' + labels + '</div>',
    '  <div class="fig" role="img" aria-label="' + esc(fig.ariaLabel || '') + '">' + (fig.html || '') + '</div>',
    '  <div class="sel-notes">' + notes + '</div>',
    '  <p class="lab-hint">' + esc(cfg.hint || 'اختر مادة من الأعلى لتضيء موقع تصنيعها في الشكل.') + '</p>',
    '</div>',
  ].join('\n');
  const css = opts.map((o) =>
    '#' + slug + '-' + o.key + ':checked ~ .fig .zone-' + o.key + '{opacity:1;transform:none}'
    + '\n' +
    '#' + slug + '-' + o.key + ':checked ~ .sel-buttons .sel-btn-' + o.key + '{background:linear-gradient(135deg,#0F766E,#0B5A54);color:#fff;border-color:transparent}'
    + '\n' +
    '#' + slug + '-' + o.key + ':checked ~ .sel-notes .sel-note-' + o.key + '{display:block}'
  ).join('\n');
  return { html, css };
}

/* ═══════ Vacuole layout helpers (1-1-12 style) ═══════ */
function buildVacuoleHero(cfg) {
  const meta = [cfg.pageRef, cfg.duration, cfg.activityCount]
    .filter(Boolean)
    .map(m => `<span>${esc(m)}</span>`).join('');
  const intro = cfg.heroIntro ? `<p class="hero-intro">${esc(cfg.heroIntro)}</p>` : '';
  const figCaption = cfg.heroFigureCaption || '';
  const figHtml = cfg.heroImage
    ? `<figure class="hero-figure">
         <img class="diagram hero-cell" src="${cfg.heroImage}" alt="${esc(cfg.heroFigureAlt||'')}" loading="lazy">
         ${figCaption ? `<figcaption>${figCaption}</figcaption>` : ''}
       </figure>`
    : '';
  return `<header class="hero" id="start">
  <div class="hero-text">
    ${cfg.badge ? `<span class="eyebrow">${esc(cfg.badge)}</span>` : ''}
    <h1>${esc(cfg.title)}</h1>
    ${cfg.subtitle ? `<p class="hero-subtitle">${esc(cfg.subtitle)}</p>` : ''}
    ${intro}
    ${meta ? `<div class="hero-meta">${meta}</div>` : ''}
  </div>
  ${figHtml}
</header>`;
}

function buildVacuoleNav(cfg) {
  if (!cfg.chapterNav || !cfg.chapterNav.length) return '';
  const links = cfg.chapterNav.map(l => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join('');
  return `<nav class="chapter-nav" aria-label="أقسام الدرس">${links}</nav>`;
}

function buildVacuoleOpening(cfg) {
  if (!cfg.opening) return '';
  const o = cfg.opening;
  const pathItems = (o.pathCard || []).map(p =>
    `<li><b>${esc(p.title)}</b><span>${esc(p.desc)}</span></li>`
  ).join('');
  return `<section class="opening">
  <div class="opening-copy">
    ${o.overline ? `<span class="overline">${esc(o.overline)}</span>` : ''}
    <h2>${esc(o.title)}</h2>
    <div data-block-render>${o.text ? `<p>${esc(o.text)}</p>` : ''}</div>
  </div>
  ${pathItems ? `<aside class="path-card">
    <span class="overline">مسار الفهم</span>
    <ol>${pathItems}</ol>
  </aside>` : ''}
</section>`;
}

function buildVacuoleFooter(cfg) {
  const f = cfg.footer || {};
  const sourceNote = cfg.sourceNote ? `<details class="source-note">
  <summary>${esc(cfg.sourceNote.title||'المرجع')}</summary>
  <div><p>${esc(cfg.sourceNote.text||'')}</p></div>
</details>` : '';
  return `${sourceNote}
<footer class="lesson-footer">
  <div>
    ${f.overline ? `<span class="overline">${esc(f.overline)}</span>` : ''}
    <h2>${esc(f.title||'أحسنت!')}</h2>
    ${f.subtitle ? `<p>${esc(f.subtitle)}</p>` : ''}
  </div>
  <a href="#start">العودة إلى بداية الدرس ↑</a>
</footer>`;
}

export function compile({ shell = {}, patterns = [] } = {}) {
  const parts = [];
  const styleAttr = shell.style && typeof shell.style === 'string'
      ? ` data-style="${esc(shell.style)}"`
      : '';
    if (shell.layout === 'vacuole') {
      parts.push(`<main class="vacuole-lesson" dir="rtl" lang="ar">`);
      parts.push(buildVacuoleHero(shell));
      parts.push(buildVacuoleNav(shell));
      parts.push(buildVacuoleOpening(shell));
    } else {
      parts.push(`<div class="ph-lesson ph-ar"${styleAttr}>`);
      
    }
  parts.push(buildShell(shell));

  let sectionN = 0;
  let css = '';

  for (const p of patterns) {
    if (p.type === 'section') {
      sectionN++;
      parts.push(buildSectionHead(sectionN, p.title, p.tags));
      continue;
    }
    if (p.type === 'raw') { parts.push(p.html||''); continue; }
    if (p.type === 'slot') {
      parts.push(`<div class="ph-slot"><p>${esc(p.text||'')}</p></div>`);
      continue;
    }
    if (p.type === 'cinematic')     { const r = buildCinematic(p.config); parts.push(r.html); css += '\n' + r.css; continue; }
    if (p.type === 'lab')           { const r = buildLab(p.config);       parts.push(r.html); css += '\n' + r.css; continue; }
    if (p.type === 'stage-reveal')  { const r = buildStages(p.config);    parts.push(r.html); css += '\n' + r.css; continue; }
    if (p.type === 'predict')       { const r = buildPredict(p.config);   parts.push(r.html); css += '\n' + r.css; continue; }
    if (p.type === 'practice')      { parts.push(`<section class="ph-practice"><b>${esc(p.title||'اختبر نفسك')}</b><span>${esc(p.subtitle||'')}</span></section>`); continue; }
    if (p.type === 'block')         { parts.push(`<div class="ph-slot"><div data-block="${esc(p.id)}"></div></div>`); continue; }
    if (p.type === 'selector') { const r = buildSelector(p.config); parts.push(r.html); css += '\n' + r.css; continue; }
    if (p.type === 'closing')       { parts.push(`<footer class="ph-closing"><b>${esc(p.title||'أحسنت!')}</b><span>${esc(p.subtitle||'')}</span></footer>`); continue; }
  }

  if (shell.layout === 'vacuole') {
    parts.push(buildVacuoleFooter(shell));
    parts.push(`</main>`);
  } else {
    parts.push(`</div>`);
  }
  return { html: parts.join('\n'), css: css.trim() };
}
