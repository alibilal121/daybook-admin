// lesson-snippets.js — reusable interactive HTML+CSS patterns
// Paste into any lesson's Custom Layout to add interactivity.
// All patterns are pure HTML/CSS — no JS, no sanitizer issues.

export const SNIPPET_CATEGORIES = [
  { id: 'reveal',    label: 'Reveal',    icon: '👁️', desc: 'Click to reveal answers' },
  { id: 'play',      label: 'Play',      icon: '🎮', desc: 'Games & interactive elements' },
  { id: 'structure', label: 'Structure', icon: '📐', desc: 'Layout patterns' },
];

export const LESSON_SNIPPETS = [

  // ═══════════════════════════════════════════════════════════
  //  1. ACCORDION — click-to-reveal Q&A
  // ═══════════════════════════════════════════════════════════
  {
    id: 'accordion',
    category: 'reveal',
    name: 'Accordion Q&A',
    desc: 'Collapsible list of questions. Click each to reveal the answer.',
    html: `<div class="sn-accordion">
  <details class="sn-item">
    <summary>
      <span class="sn-q">اكتب السؤال هنا</span>
      <span class="sn-arrow">▾</span>
    </summary>
    <div class="sn-body">
      <p>اكتب الإجابة هنا. يمكن أن تحتوي على نص، صيغ، أو أمثلة.</p>
    </div>
  </details>

  <details class="sn-item">
    <summary>
      <span class="sn-q">السؤال الثاني</span>
      <span class="sn-arrow">▾</span>
    </summary>
    <div class="sn-body">
      <p>الإجابة الثانية...</p>
    </div>
  </details>
</div>`,
    css: `.sn-accordion{display:flex;flex-direction:column;gap:.75rem}
.sn-item{background:linear-gradient(135deg,#f8fafc 0%,#fff 100%);border:1.5px solid rgba(15,23,42,.1);border-radius:.9rem;overflow:hidden;transition:border-color .25s ease,box-shadow .25s ease}
.sn-item:hover{border-color:#f59e0b}
.sn-item[open]{border-color:#f59e0b;box-shadow:0 4px 16px rgba(245,158,11,.15)}
.sn-item summary{list-style:none;padding:1rem 1.15rem;display:flex;align-items:center;gap:.85rem;cursor:pointer;user-select:none}
.sn-item summary::-webkit-details-marker{display:none}
.sn-item summary:hover{background:rgba(245,158,11,.04)}
.sn-q{flex:1;font-weight:600;color:#0f172a;font-size:.95rem}
.sn-arrow{color:#f59e0b;font-size:1rem;transition:transform .3s ease}
.sn-item[open] .sn-arrow{transform:rotate(180deg)}
.sn-body{padding:0 1.15rem 1.15rem;background:linear-gradient(180deg,#fffbeb 0%,#fff 100%);border-top:1px dashed rgba(245,158,11,.3);margin-top:0;animation:snFade .35s ease}
@keyframes snFade{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:translateY(0)}}
.sn-body p{font-size:.9rem;color:#334155;line-height:1.75;margin:.75rem 0 0}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  2. STEPS — numbered walkthrough with reveal
  // ═══════════════════════════════════════════════════════════
  {
    id: 'steps',
    category: 'reveal',
    name: 'Numbered Steps',
    desc: 'Step-by-step walkthrough. Reveal each step as you go.',
    html: `<div class="sn-steps">
  <details class="sn-step">
    <summary><span class="sn-num">1</span><span class="sn-step-title">اكتب عنوان الخطوة</span><span class="sn-arrow">▾</span></summary>
    <div class="sn-step-body">
      <p>تفاصيل الخطوة الأولى. يمكن تضمين حساب أو صيغة.</p>
      <div class="sn-eq">ΔT = 25.5 − 21.0 = 4.5 °C</div>
    </div>
  </details>

  <details class="sn-step">
    <summary><span class="sn-num">2</span><span class="sn-step-title">الخطوة الثانية</span><span class="sn-arrow">▾</span></summary>
    <div class="sn-step-body">
      <p>تفاصيل الخطوة الثانية.</p>
    </div>
  </details>

  <details class="sn-step sn-final">
    <summary><span class="sn-num sn-check">✓</span><span class="sn-step-title">النتيجة النهائية</span><span class="sn-arrow">▾</span></summary>
    <div class="sn-step-body">
      <p class="sn-final-eq">النتيجة: −1334 kJ/mol</p>
    </div>
  </details>
</div>`,
    css: `.sn-steps{display:flex;flex-direction:column;gap:.65rem}
.sn-step{background:#fff;border:1.5px solid rgba(15,23,42,.1);border-radius:.85rem;overflow:hidden;transition:border-color .25s ease}
.sn-step:hover{border-color:#f59e0b}
.sn-step[open]{border-color:#f59e0b;box-shadow:0 4px 14px rgba(245,158,11,.14)}
.sn-step summary{list-style:none;padding:.9rem 1.1rem;display:flex;align-items:center;gap:.85rem;cursor:pointer;user-select:none}
.sn-step summary::-webkit-details-marker{display:none}
.sn-num{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-family:"Courier New",monospace;font-weight:700;font-size:.85rem;flex-shrink:0}
.sn-check{background:linear-gradient(135deg,#10b981,#059669)}
.sn-step-title{flex:1;font-weight:600;color:#0f172a;font-size:.92rem}
.sn-arrow{color:#f59e0b;transition:transform .3s ease}
.sn-step[open] .sn-arrow{transform:rotate(180deg)}
.sn-step-body{padding:.5rem 1.1rem 1.1rem;background:linear-gradient(180deg,#fffbeb 0%,#fff 100%);border-top:1px dashed rgba(245,158,11,.3);animation:snFade .35s ease}
.sn-step-body p{font-size:.88rem;color:#334155;line-height:1.7;margin:.5rem 0}
.sn-eq{font-family:"Courier New",monospace;font-size:.85rem;color:#0f172a;padding:.5rem .75rem;background:#fff;border-inline-start:3px solid #f59e0b;border-radius:.5rem;direction:ltr;margin:.5rem 0}
.sn-final{border-color:rgba(16,185,129,.4)}
.sn-final summary{background:linear-gradient(135deg,#d1fae5,#f0fdf4)}
.sn-final-eq{background:linear-gradient(135deg,#10b981,#059669);color:#fff;font-weight:700;padding:.65rem .85rem;border-radius:.5rem;border-inline-start:4px solid #059669}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  3. TABS — tab switcher with radio buttons
  // ═══════════════════════════════════════════════════════════
  {
    id: 'tabs',
    category: 'structure',
    name: 'Tab Switcher',
    desc: 'Horizontal tabs. Click to switch between sections.',
    html: `<div class="sn-tabs">
  <input type="radio" name="sn-tabs-1" id="sn-t1" class="sn-tab-input" checked>
  <input type="radio" name="sn-tabs-1" id="sn-t2" class="sn-tab-input">
  <input type="radio" name="sn-tabs-1" id="sn-t3" class="sn-tab-input">

  <div class="sn-tab-nav">
    <label for="sn-t1" class="sn-tab-btn">القسم الأول</label>
    <label for="sn-t2" class="sn-tab-btn">القسم الثاني</label>
    <label for="sn-t3" class="sn-tab-btn">القسم الثالث</label>
  </div>

  <div class="sn-tab-pane sn-p1"><p>محتوى القسم الأول...</p></div>
  <div class="sn-tab-pane sn-p2"><p>محتوى القسم الثاني...</p></div>
  <div class="sn-tab-pane sn-p3"><p>محتوى القسم الثالث...</p></div>
</div>`,
    css: `.sn-tabs{background:#fff;border:1.5px solid rgba(15,23,42,.1);border-radius:1rem;overflow:hidden}
.sn-tab-input{position:absolute;opacity:0;pointer-events:none}
.sn-tab-nav{display:flex;background:#f8fafc;border-bottom:1px solid rgba(15,23,42,.1)}
.sn-tab-btn{flex:1;padding:.85rem 1rem;text-align:center;cursor:pointer;font-weight:600;font-size:.88rem;color:#64748b;transition:all .2s ease;border-bottom:3px solid transparent}
.sn-tab-btn:hover{color:#0f172a;background:#f1f5f9}
.sn-tab-pane{display:none;padding:1.25rem;animation:snFade .3s ease}
#sn-t1:checked ~ .sn-tab-nav label[for="sn-t1"],
#sn-t2:checked ~ .sn-tab-nav label[for="sn-t2"],
#sn-t3:checked ~ .sn-tab-nav label[for="sn-t3"]{color:#0891b2;border-bottom-color:#0891b2;background:#fff}
#sn-t1:checked ~ .sn-p1,#sn-t2:checked ~ .sn-p2,#sn-t3:checked ~ .sn-p3{display:block}
.sn-tab-pane p{font-size:.9rem;color:#334155;line-height:1.75;margin:0}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  4. FLIP CARDS — 3D flip on hover/click
  // ═══════════════════════════════════════════════════════════
  {
    id: 'flipcards',
    category: 'play',
    name: 'Flip Cards',
    desc: 'Cards that flip in 3D to reveal the answer. Great for vocabulary.',
    html: `<div class="sn-flip-grid">
  <div class="sn-flip" tabindex="0">
    <div class="sn-flip-inner">
      <div class="sn-flip-front"><div class="sn-flip-word">الكلمة</div></div>
      <div class="sn-flip-back"><div class="sn-flip-answer">المعنى</div></div>
    </div>
  </div>

  <div class="sn-flip" tabindex="0">
    <div class="sn-flip-inner">
      <div class="sn-flip-front"><div class="sn-flip-word">كلمة ٢</div></div>
      <div class="sn-flip-back"><div class="sn-flip-answer">المعنى ٢</div></div>
    </div>
  </div>

  <div class="sn-flip" tabindex="0">
    <div class="sn-flip-inner">
      <div class="sn-flip-front"><div class="sn-flip-word">كلمة ٣</div></div>
      <div class="sn-flip-back"><div class="sn-flip-answer">المعنى ٣</div></div>
    </div>
  </div>
</div>`,
    css: `.sn-flip-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1rem;padding:1rem 0}
.sn-flip{perspective:1000px;height:170px;cursor:pointer;outline:none}
.sn-flip-inner{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.4,.2,.2,1);transform-style:preserve-3d}
.sn-flip:hover .sn-flip-inner,.sn-flip:focus .sn-flip-inner{transform:rotateY(180deg)}
.sn-flip-front,.sn-flip-back{position:absolute;inset:0;backface-visibility:hidden;border-radius:1rem;padding:1.25rem 1rem;display:flex;align-items:center;justify-content:center;text-align:center;box-shadow:0 6px 20px rgba(15,23,42,.1);border:2px solid}
.sn-flip-front{background:linear-gradient(135deg,#fff 0%,#f8fafc 100%);border-color:rgba(15,23,42,.1)}
.sn-flip-back{background:linear-gradient(135deg,#ecfdf5 0%,#d1fae5 100%);border-color:#10b981;transform:rotateY(180deg)}
.sn-flip-word{font-weight:700;color:#0f172a;font-size:1.05rem}
.sn-flip-answer{font-weight:600;color:#047857;font-size:.95rem}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  5. COMPARISON — two/three column reveal
  // ═══════════════════════════════════════════════════════════
  {
    id: 'compare',
    category: 'structure',
    name: 'Comparison Columns',
    desc: 'Side-by-side comparison with hover highlight.',
    html: `<div class="sn-compare">
  <div class="sn-col sn-col-a">
    <div class="sn-col-head"><span class="sn-col-ico">🔥</span><span>العمود الأول</span></div>
    <ul class="sn-col-list">
      <li>النقطة الأولى</li>
      <li>النقطة الثانية</li>
      <li>النقطة الثالثة</li>
    </ul>
  </div>
  <div class="sn-col sn-col-b">
    <div class="sn-col-head"><span class="sn-col-ico">❄️</span><span>العمود الثاني</span></div>
    <ul class="sn-col-list">
      <li>النقطة الأولى</li>
      <li>النقطة الثانية</li>
      <li>النقطة الثالثة</li>
    </ul>
  </div>
</div>`,
    css: `.sn-compare{display:grid;grid-template-columns:1fr 1fr;gap:1rem;padding:1rem 0}
.sn-col{background:#fff;border-radius:1rem;padding:1.25rem;border:2px solid;transition:transform .25s ease,box-shadow .25s ease}
.sn-col:hover{transform:translateY(-4px);box-shadow:0 12px 30px rgba(15,23,42,.12)}
.sn-col-a{border-color:rgba(239,68,68,.35);background:linear-gradient(180deg,#fef2f2,#fff)}
.sn-col-b{border-color:rgba(6,182,212,.35);background:linear-gradient(180deg,#f0f9ff,#fff)}
.sn-col-head{display:flex;align-items:center;gap:.65rem;font-weight:700;font-size:1.05rem;color:#0f172a;margin-bottom:1rem;padding-bottom:.75rem;border-bottom:1px dashed rgba(15,23,42,.1)}
.sn-col-ico{font-size:1.5rem}
.sn-col-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:.5rem}
.sn-col-list li{padding:.6rem .85rem;background:rgba(255,255,255,.7);border-radius:.5rem;font-size:.88rem;color:#334155;transition:background .2s ease}
.sn-col-list li:hover{background:#fff}
@media(max-width:640px){.sn-compare{grid-template-columns:1fr}}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  6. TIMELINE — horizontal event list
  // ═══════════════════════════════════════════════════════════
  {
    id: 'timeline',
    category: 'structure',
    name: 'Timeline',
    desc: 'Horizontal timeline of events with clickable reveals.',
    html: `<div class="sn-timeline">
  <div class="sn-tl-line"></div>
  <details class="sn-tl-point">
    <summary><span class="sn-tl-dot"></span><span class="sn-tl-year">1789</span></summary>
    <div class="sn-tl-card"><p>الحدث الأول</p></div>
  </details>
  <details class="sn-tl-point">
    <summary><span class="sn-tl-dot"></span><span class="sn-tl-year">1850</span></summary>
    <div class="sn-tl-card"><p>الحدث الثاني</p></div>
  </details>
  <details class="sn-tl-point">
    <summary><span class="sn-tl-dot"></span><span class="sn-tl-year">1911</span></summary>
    <div class="sn-tl-card"><p>الحدث الثالث</p></div>
  </details>
</div>`,
    css: `.sn-timeline{position:relative;padding:4rem 1rem 2rem;overflow-x:auto}
.sn-tl-line{position:absolute;top:3rem;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#f59e0b,#f59e0b,transparent);border-radius:2px}
.sn-tl-point{position:relative;display:inline-block;margin-inline-end:3rem;vertical-align:top;cursor:pointer}
.sn-tl-point>summary{list-style:none;display:flex;flex-direction:column;align-items:center;gap:.5rem}
.sn-tl-point>summary::-webkit-details-marker{display:none}
.sn-tl-dot{width:18px;height:18px;background:#f59e0b;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 3px #f59e0b;transition:transform .25s ease}
.sn-tl-point:hover .sn-tl-dot{transform:scale(1.3)}
.sn-tl-year{font-family:"Courier New",monospace;font-weight:700;color:#78350f;font-size:.9rem}
.sn-tl-card{position:absolute;top:3rem;left:50%;transform:translateX(-50%);min-width:180px;background:#fff;padding:.85rem 1rem;border-radius:.75rem;border:2px solid #f59e0b;box-shadow:0 8px 24px rgba(245,158,11,.2);margin-top:.5rem;animation:snFade .35s ease;z-index:2}
.sn-tl-card p{font-size:.85rem;color:#334155;margin:0;text-align:center}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  7. HOTSPOTS — image with clickable markers
  // ═══════════════════════════════════════════════════════════
  {
    id: 'hotspots',
    category: 'play',
    name: 'Image Hotspots',
    desc: 'Image with clickable numbered markers revealing info.',
    html: `<div class="sn-hotspot">
  <img src="https://placehold.co/800x500/0891b2/fff?text=Chemistry+Diagram" alt="Diagram">
  <details class="sn-hot" style="top:30%;left:25%">
    <summary><span class="sn-hot-num">1</span></summary>
    <div class="sn-hot-card">
      <div class="sn-hot-title">العنوان ١</div>
      <p>الوصف الأول للنقطة.</p>
    </div>
  </details>
  <details class="sn-hot" style="top:55%;left:60%">
    <summary><span class="sn-hot-num">2</span></summary>
    <div class="sn-hot-card">
      <div class="sn-hot-title">العنوان ٢</div>
      <p>الوصف الثاني.</p>
    </div>
  </details>
</div>`,
    css: `.sn-hotspot{position:relative;border-radius:1rem;overflow:hidden;box-shadow:0 8px 24px rgba(15,23,42,.1)}
.sn-hotspot img{width:100%;display:block}
.sn-hot{position:absolute;z-index:2}
.sn-hot summary{list-style:none;cursor:pointer}
.sn-hot summary::-webkit-details-marker{display:none}
.sn-hot-num{display:flex;align-items:center;justify-content:center;width:34px;height:34px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;border-radius:50%;font-weight:700;font-size:.9rem;box-shadow:0 4px 12px rgba(245,158,11,.5);animation:snPulse 2s ease-in-out infinite}
@keyframes snPulse{0%,100%{transform:scale(1);box-shadow:0 4px 12px rgba(245,158,11,.5)}50%{transform:scale(1.08);box-shadow:0 8px 24px rgba(245,158,11,.7)}}
.sn-hot-card{position:absolute;top:44px;left:50%;transform:translateX(-50%);min-width:200px;background:#fff;padding:1rem;border-radius:.75rem;border:2px solid #f59e0b;box-shadow:0 8px 24px rgba(15,23,42,.15);z-index:3}
.sn-hot-title{font-weight:700;color:#78350f;font-size:.9rem;margin-bottom:.35rem}
.sn-hot-card p{font-size:.82rem;color:#334155;margin:0;line-height:1.6}`,
  },

  // ═══════════════════════════════════════════════════════════
  //  8. CONFETTI — CSS celebration at lesson end
  // ═══════════════════════════════════════════════════════════
  {
    id: 'confetti',
    category: 'play',
    name: 'Confetti Celebration',
    desc: 'Pure-CSS confetti animation for lesson completion.',
    html: `<div class="sn-confetti">
  <div class="sn-cf-header">
    <div class="sn-cf-icon">🎉</div>
    <div class="sn-cf-title">أحسنت! أتممت الدرس</div>
    <div class="sn-cf-sub">استمر على هذا التقدم</div>
  </div>
  <div class="sn-cf-bits">
    <span class="sn-bit"></span><span class="sn-bit"></span><span class="sn-bit"></span>
    <span class="sn-bit"></span><span class="sn-bit"></span><span class="sn-bit"></span>
    <span class="sn-bit"></span><span class="sn-bit"></span><span class="sn-bit"></span>
    <span class="sn-bit"></span><span class="sn-bit"></span><span class="sn-bit"></span>
  </div>
</div>`,
    css: `.sn-confetti{position:relative;overflow:hidden;text-align:center;padding:3rem 1.5rem;background:linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#7c3aed 100%);border-radius:1.25rem;color:#f1f5f9}
.sn-cf-header{position:relative;z-index:2}
.sn-cf-icon{font-size:3rem;margin-bottom:.5rem;animation:snBounce 1.5s ease-in-out infinite}
@keyframes snBounce{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-12px) rotate(4deg)}}
.sn-cf-title{font-family:Georgia,serif;font-size:1.3rem;font-weight:700;color:#fbbf24;margin-bottom:.35rem}
.sn-cf-sub{font-size:.9rem;color:#cbd5e1}
.sn-cf-bits{position:absolute;inset:0;pointer-events:none;z-index:1}
.sn-bit{position:absolute;width:8px;height:14px;border-radius:2px;animation:snFall linear infinite}
.sn-bit:nth-child(1){left:8%;background:#fbbf24;animation-duration:3s;animation-delay:0s}
.sn-bit:nth-child(2){left:16%;background:#f97316;animation-duration:4s;animation-delay:.2s}
.sn-bit:nth-child(3){left:24%;background:#ec4899;animation-duration:3.5s;animation-delay:.4s}
.sn-bit:nth-child(4){left:32%;background:#06b6d4;animation-duration:4.5s;animation-delay:.6s}
.sn-bit:nth-child(5){left:40%;background:#a855f7;animation-duration:3.2s;animation-delay:.8s}
.sn-bit:nth-child(6){left:48%;background:#10b981;animation-duration:4.2s;animation-delay:1s}
.sn-bit:nth-child(7){left:56%;background:#fbbf24;animation-duration:3.8s;animation-delay:.3s}
.sn-bit:nth-child(8){left:64%;background:#f97316;animation-duration:4.1s;animation-delay:.5s}
.sn-bit:nth-child(9){left:72%;background:#ec4899;animation-duration:3.6s;animation-delay:.7s}
.sn-bit:nth-child(10){left:80%;background:#06b6d4;animation-duration:4.3s;animation-delay:.9s}
.sn-bit:nth-child(11){left:88%;background:#a855f7;animation-duration:3.4s;animation-delay:1.1s}
.sn-bit:nth-child(12){left:96%;background:#10b981;animation-duration:4.4s;animation-delay:.15s}
@keyframes snFall{0%{transform:translateY(-100%) rotate(0);opacity:1}100%{transform:translateY(400px) rotate(720deg);opacity:0}}`,
  },

];

export function getSnippetById(id) {
  return LESSON_SNIPPETS.find(s => s.id === id);
}
