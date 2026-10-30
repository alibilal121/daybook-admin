import { adminText, useAdminText } from "../../i18n/adminText";
import { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { X, Copy, Check, Plus } from 'lucide-react';
import { LESSON_SNIPPETS, SNIPPET_CATEGORIES } from '../../lib/lesson-snippets';

export default function SnippetPickerModal({ onClose, onInsert }) {
  useAdminText();

  const { t } = useLocale();
  const [activeCat, setActiveCat] = useState('all');
  const [copiedId, setCopiedId] = useState(null);

  const filtered = activeCat === 'all'
    ? LESSON_SNIPPETS
    : LESSON_SNIPPETS.filter(s => s.category === activeCat);

  const handleCopy = (snippet) => {
    const text = `<style>\n${snippet.css}\n</style>\n\n${snippet.html}`;
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(snippet.id);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleInsert = (snippet) => {
    if (onInsert) onInsert(snippet);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">{adminText("📚 Snippet Library")}</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              {LESSON_SNIPPETS.length}{adminText(" interactive patterns · click to copy or insert ")}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-100">
            <X size={18} />
          </button>
        </div>

        {/* Category tabs */}
        <div className="px-5 py-3 border-b border-zinc-100 flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveCat('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeCat === 'all' ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
            }`}
          >{adminText(" All (")}{LESSON_SNIPPETS.length})
          </button>
          {SNIPPET_CATEGORIES.map((cat) => {
            const count = LESSON_SNIPPETS.filter(s => s.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCat(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeCat === cat.id ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                }`}
              >
                {cat.icon} {adminText(cat.label)} ({count})
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((snippet) => (
              <div
                key={snippet.id}
                className="border border-zinc-200 rounded-xl overflow-hidden hover:border-emerald-400 transition group"
              >
                <div className="p-4 bg-zinc-50 border-b border-zinc-100">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="font-semibold text-sm text-zinc-900">{snippet.name}</div>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 bg-white px-2 py-0.5 rounded-full border">
                      {adminText(snippet.category)}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">{adminText(snippet.desc)}</p>
                </div>
                <div className="p-3 flex gap-2">
                  <button
                    onClick={() => handleCopy(snippet)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-medium text-zinc-700 transition"
                  >
                    {copiedId === snippet.id ? (
                      <><Check size={14} />{t('admin.auto.copied')}</>
                    ) : (
                      <><Copy size={14} />{adminText(" Copy HTML+CSS")}</>
                    )}
                  </button>
                  {onInsert && (
                    <button
                      onClick={() => handleInsert(snippet)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-xs font-medium text-white transition"
                    >
                      <Plus size={14} />{adminText(" Insert ")}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer hint */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50 text-xs text-zinc-600 text-center">
          💡 <strong>{t('admin.auto.copy')}</strong>{adminText(" to paste anywhere · ")}<strong>{t('admin.auto.insert')}</strong>{adminText(" appends to the current Custom Layout HTML ")}</div>
      </div>
    </div>
  );
}
