import { adminText, useAdminText } from "../../../i18n/adminText";
// Simple per-template preview renderer.
// The real game renderers come later in the student app; this is author feedback.

export default function ItemPreview({ templateCode, payload, lang = 'en' }) {
  useAdminText();

  const { t } = useLocale();
  if (!payload) return <div className="text-slate text-sm">{t('admin.auto.no_payload_yet')}</div>;

  const g = (v) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object' && !Array.isArray(v)) return v[lang] ?? v.en ?? '';
    return v;
  };

  switch (templateCode) {
    case 'mcq': {
      const q = g(payload.question);
      const opts = (payload.options || []).map(o => g(o));
      const correct = payload.correct_index ?? -1;
      return (
        <div className="space-y-3">
          <div className="font-bold text-lg" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>{q}</div>
          <ul className="space-y-2">
            {opts.map((o, i) => (
              <li
                key={i}
                className={`px-3 py-2 rounded-lg border-2 text-sm ${
                  i === correct ? 'border-emerald-500 bg-emerald-50' : 'border-line'
                }`}
                dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}
              >
                {i === correct ? '✅ ' : '◯ '}{o}
              </li>
            ))}
          </ul>
          {payload.explanation && (
            <div className="text-xs text-slate bg-zinc-50 p-3 rounded-lg" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
              💡 {g(payload.explanation)}
            </div>
          )}
        </div>
      );
    }

    case 'fill_blank': {
      const txt = g(payload.text);
      const blanks = payload.blanks || [];
      return (
        <div className="space-y-3" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
          <div className="text-base">{txt}</div>
          <ul className="text-xs text-slate space-y-1">
            {blanks.map((b, i) => (
              <li key={i}>{adminText("Blank ")}{i + 1}: {(b.accepted_answers || []).map(a => g(a)).join(' / ')}</li>
            ))}
          </ul>
        </div>
      );
    }

    case 'drag_match': {
      const left = (payload.left_items || []).map(x => g(x));
      const right = (payload.right_items || []).map(x => g(x));
      const pairs = payload.correct_pairs || [];
      return (
        <div className="grid grid-cols-2 gap-4" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
          <div>
            <div className="text-xs font-bold text-slate uppercase mb-2">{t('admin.auto.left')}</div>
            <ul className="space-y-1">
              {left.map((x, i) => <li key={i} className="px-3 py-2 bg-sky-50 rounded-lg text-sm">{x}</li>)}
            </ul>
          </div>
          <div>
            <div className="text-xs font-bold text-slate uppercase mb-2">{t('admin.auto.right')}</div>
            <ul className="space-y-1">
              {right.map((x, i) => <li key={i} className="px-3 py-2 bg-emerald-50 rounded-lg text-sm">{x}</li>)}
            </ul>
          </div>
          <div className="col-span-2 text-xs text-slate">{adminText(" Pairs: ")}{pairs.map(([a, b], i) => <span key={i} className="inline-block mr-2 bg-zinc-100 px-2 py-0.5 rounded">{a}→{b}</span>)}
          </div>
        </div>
      );
    }

    case 'sorting': {
      const cats = (payload.categories || []).map(c => g(c));
      const items = payload.items || [];
      return (
        <div className="space-y-3" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
          <div className="grid grid-cols-2 gap-3">
            {cats.map((c, ci) => (
              <div key={ci} className="border-2 border-dashed border-line rounded-xl p-3">
                <div className="font-bold text-sm mb-2">{c}</div>
                <ul className="space-y-1 text-xs">
                  {items.filter(it => it.category_index === ci).map((it, ii) => (
                    <li key={ii} className="bg-zinc-100 px-2 py-1 rounded">{g(it.text)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'step_solver': {
      const prompt = g(payload.prompt);
      const steps = payload.steps || [];
      return (
        <div className="space-y-3" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
          <div className="font-bold text-base">{prompt}</div>
          <ol className="space-y-2 list-decimal list-inside">
            {steps.map((s, i) => (
              <li key={i} className="border-l-2 border-sky-300 pl-3 text-sm">
                <div className="font-semibold">{g(s.step_label) || `${adminText("Step ")}${i + 1}`}</div>
                <div className="text-xs text-slate">{adminText("Accept: ")}{(s.accepted_answers || []).map(a => g(a)).join(' / ')}</div>
              </li>
            ))}
          </ol>
        </div>
      );
    }

    case 'timed_mock': {
      return (
        <div className="space-y-2" dir={lang === 'ar' || lang === 'ku' ? 'rtl' : 'ltr'}>
          <div className="font-bold text-lg">{g(payload.title)}</div>
          <div className="text-xs text-slate">
            ⏱ {payload.duration_seconds}s · {payload.item_ids?.length || 0}{adminText(" items ")}</div>
        </div>
      );
    }

    default:
      return <pre className="text-xs bg-zinc-50 p-3 rounded-lg overflow-auto">{JSON.stringify(payload, null, 2)}</pre>;
  }
}
