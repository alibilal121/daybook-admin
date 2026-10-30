import { adminText, useAdminText } from "../../i18n/adminText";
import React, { useState, useMemo } from 'react';
import { GOLD, goldToMarkdown, fullLessonToMarkdown } from '../../lib/lesson-gold';

const CATEGORIES = ['Shell', 'Style', 'Patterns', 'Figures', 'Blocks', 'AI'];

export default function GoldExamplesPanel({ onClose }) {
  useAdminText();

  const [active, setActive] = useState(GOLD.sections[0].id);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return GOLD.sections;
    const q = search.trim().toLowerCase();
    return GOLD.sections.filter(s =>
      s.title.toLowerCase().includes(q) ||
      s.titleEn.toLowerCase().includes(q) ||
      s.purpose.toLowerCase().includes(q)
    );
  }, [search]);

  const section = GOLD.sections.find(s => s.id === active);

  const copy = (text, label) => {
    const write = (t) => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t);
      } else {
        const ta = document.createElement('textarea');
        ta.value = t; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
      }
    };
    write(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  };

  const buildAiPromptForSection = (s) => {
    return [
      'أنت تبني درسًا على منصة Erydu التعليمية.',
      '',
      'النمط المطلوب استخدامه:',
      '**' + s.title + '** — ' + s.purpose,
      '',
      'الحقول:',
      (s.fields || []).map(f => '- ' + f.name + ' (' + f.type + ') ' + (f.req ? '[مطلوب]' : '[اختياري]')).join('\n'),
      '',
      'المثال المرجعي:',
      '```json',
      JSON.stringify(s.example, null, 2),
      '```',
      '',
      'ملاحظات:',
      (s.gotchas || []).map(g => '- ' + g).join('\n'),
      '',
      'استخدم هذا النمط بالضبط. لا تخترع CSS جديدًا.',
    ].join('\n');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-6xl h-[85vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-200 bg-gradient-to-r from-emerald-50 to-blue-50">
          <div>
            <h2 className="font-bold text-lg text-zinc-900">📚 دليل الأنماط الذهبية</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              أمثلة جاهزة — انسخ الكود أو البرومبت والصقه في أي درس أو AI
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => copy(goldToMarkdown(), 'md')}
              className="text-xs px-3 py-1.5 rounded-lg bg-zinc-900 text-white hover:bg-zinc-700"
            >
              {copied === 'md' ? '✓ نُسخ' : '📄 نسخ كـ Markdown'}
            </button>
            <button
              onClick={() => copy(fullLessonToMarkdown(), 'full')}
              className="text-xs px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-blue-600 text-white hover:from-emerald-700 hover:to-blue-700 font-semibold"
              title="انسخ قالب درس كامل مع الأسلوب — جاهز للصق في AI"
            >
              {copied === 'full' ? '✓ نُسخ!' : '🚀 نسخ الدرس الكامل'}
            </button>
            <button
              onClick={onClose}
              className="text-xs px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
            >
              ✕ إغلاق
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar */}
          <div className="w-72 border-l border-zinc-200 flex flex-col bg-zinc-50/50">
            <div className="p-3 border-b border-zinc-200">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="ابحث…"
                className="w-full text-sm px-3 py-2 rounded-lg border border-zinc-300 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {CATEGORIES.map(cat => {
                const items = filtered.filter(s => s.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat} className="mb-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-2 py-1">
                      {cat}
                    </div>
                    {items.map(s => (
                      <button
                        key={s.id}
                        onClick={() => setActive(s.id)}
                        className={
                          'w-full text-right px-3 py-2 rounded-lg text-sm mb-0.5 transition ' +
                          (active === s.id
                            ? 'bg-emerald-100 text-emerald-900 font-semibold'
                            : 'text-zinc-700 hover:bg-zinc-100')
                        }
                      >
                        <span className="ml-1">{s.icon}</span>
                        {s.title}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detail */}
          <div className="flex-1 overflow-y-auto p-6">
            {section && (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-zinc-900">{section.icon} {adminText(section.title)}</h3>
                    <p className="text-sm text-zinc-500 mt-1">{section.titleEn}</p>
                  </div>
                  {section.example && (
                    <button
                      onClick={() => copy(buildAiPromptForSection(section), 'ai-' + section.id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                    >
                      {copied === adminText('ai-') + section.id ? '✓ نُسخ' : '🤖 نسخ كبرومبت AI'}
                    </button>
                  )}
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-5">
                  <p className="text-sm text-amber-900 leading-relaxed">{section.purpose}</p>
                </div>

                {section.fields && (
                  <div className="mb-5">
                    <h4 className="font-bold text-sm text-zinc-800 mb-2">الحقول</h4>
                    <div className="border border-zinc-200 rounded-lg overflow-hidden">
                      <table className="w-full text-xs">
                        <thead className="bg-zinc-50">
                          <tr>
                            <th className="text-right px-3 py-2 font-semibold text-zinc-700">الحقل</th>
                            <th className="text-right px-3 py-2 font-semibold text-zinc-700">النوع</th>
                            <th className="text-right px-3 py-2 font-semibold text-zinc-700">مطلوب</th>
                            <th className="text-right px-3 py-2 font-semibold text-zinc-700">مثال</th>
                          </tr>
                        </thead>
                        <tbody>
                          {section.fields.map((f, i) => (
                            <tr key={i} className="border-t border-zinc-100">
                              <td className="px-3 py-2 font-mono text-emerald-700">{f.name}</td>
                              <td className="px-3 py-2 text-zinc-600">{adminText(f.type)}</td>
                              <td className="px-3 py-2">{f.req ? '✓' : '—'}</td>
                              <td className="px-3 py-2 text-zinc-700">{String(f.example)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {section.example && (
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-sm text-zinc-800">المثال</h4>
                      <button
                        onClick={() => copy(JSON.stringify(section.example, null, 2), 'ex-' + section.id)}
                        className="text-xs px-2 py-1 rounded bg-zinc-100 hover:bg-zinc-200"
                      >
                        {copied === adminText('ex-') + section.id ? '✓ نُسخ' : 'نسخ'}
                      </button>
                    </div>
                    <pre className="bg-zinc-900 text-emerald-300 text-xs p-4 rounded-lg overflow-x-auto leading-relaxed whitespace-pre-wrap" dir="ltr">
{JSON.stringify(section.example, null, 2)}
                    </pre>
                  </div>
                )}

                {section.blockTypes && (
                  <div className="mb-5">
                    <h4 className="font-bold text-sm text-zinc-800 mb-2">الأنواع (12)</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {section.blockTypes.map((b, i) => (
                        <div key={i} className="border border-zinc-200 rounded-lg p-2.5 bg-white">
                          <div className="font-mono text-xs text-emerald-700 font-semibold">{adminText(b.type)}</div>
                          <div className="text-xs text-zinc-700 mt-0.5">{adminText(b.label)}</div>
                          <div className="text-[10px] text-zinc-500 mt-1 font-mono" dir="ltr">{b.props}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {section.prompt && (
                  <div className="mb-5">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-sm text-zinc-800">البرومبت</h4>
                      <button
                        onClick={() => copy(section.prompt, 'prompt')}
                        className="text-xs px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                      >
                        {copied === 'prompt' ? '✓ نُسخ' : 'نسخ البرومبت'}
                      </button>
                    </div>
                    <pre className="bg-zinc-50 border border-zinc-200 text-xs p-4 rounded-lg overflow-x-auto leading-relaxed whitespace-pre-wrap" dir="rtl">
{section.prompt}
                    </pre>
                  </div>
                )}

                {section.gotchas && section.gotchas.length > 0 && (
                  <div className="mb-5">
                    <h4 className="font-bold text-sm text-zinc-800 mb-2">ملاحظات مهمة</h4>
                    <ul className="space-y-1.5">
                      {section.gotchas.map((g, i) => (
                        <li key={i} className="text-sm text-zinc-700 flex gap-2">
                          <span className="text-amber-500 flex-shrink-0">⚠</span>
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
