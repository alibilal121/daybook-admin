import { adminText, useAdminText } from "../../i18n/adminText";
// GameQuestionsPanel.jsx — admin bulk entry for the 3 Adventure games.
// Saves to question_bank (topic = lesson_id). If empty, the game falls back
// to the lesson's own custom.trueFalse / custom.quiz blocks, then to samples.

import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import { X, Plus, Trash2, Save, LoaderCircle } from 'lucide-react';
import { gameQuestionsApi } from '../../api/curriculum';

const GAMES = [
  {
    key: 'catcher',
    icon: '⭐',
    label: 'Answer Catcher',
    kind: 'tf',
    hint: 'The rider slides left / right to catch falling statements. TRUE lands on the green side, FALSE on the red. Write short, decisive statements (4–8 words). Aim for 4–8 per lesson.',
  },
  {
    key: 'snake',
    icon: '🐍',
    label: 'Snake Knowledge',
    kind: 'tf',
    hint: 'The snake eats TRUE statements and avoids FALSE ones. Same style as Catcher — clear, unambiguous true/false statements. The snake speeds up, so keep them tight.',
  },
  {
    key: 'cannon',
    icon: '💣',
    label: 'Answer Cannon',
    kind: 'mcq',
    hint: 'Aim the cannon at the correct answer. Provide 1 correct + exactly 3 wrong. Keep each option under 8 words. Only one answer must be clearly right.',
  },
];

export default function GameQuestionsPanel({ lessonId, lessonTitle, onClose }) {
  useAdminText();

  const { t } = useLocale();
  const [activeGame, setActiveGame] = useState('catcher');
  const [state, setState] = useState({
    catcher: { items: [], loading: true, saving: false },
    snake:   { items: [], loading: true, saving: false },
    cannon:  { items: [], loading: true, saving: false },
  });

  useEffect(() => {
    let alive = true;
    (async () => {
      await Promise.all(GAMES.map(async (g) => {
        try {
          const qType = g.kind === 'mcq' ? 'multiple-choice' : 'true-false';
          const rows = await gameQuestionsApi.list(lessonId, qType);
          if (!alive) return;
          const items = (rows || []).map((r) => {
            if (g.kind === 'mcq') {
              let opts = [];
              try { opts = typeof r.options === 'string' ? JSON.parse(r.options) : (r.options || []); } catch {}
              const correct = String(r.correct_answer || '');
              const wrong = opts.map(String).filter((o) => o && o !== correct);
              return { q: String(r.question || ''), correct, wrong };
            } else {
              const c = String(r.correct_answer || '').toLowerCase();
              return { text: String(r.question || ''), ok: c === 'true' || c === '1' || c === 'yes' };
            }
          });
          setState((s) => ({ ...s, [g.key]: { items, loading: false, saving: false } }));
        } catch (e) {
          if (!alive) return;
          setState((s) => ({ ...s, [g.key]: { items: [], loading: false, saving: false } }));
        }
      }));
    })();
    return () => { alive = false; };
  }, [lessonId]);

  const game = GAMES.find((g) => g.key === activeGame);
  const current = state[activeGame];

  const updateItem = (idx, patch) =>
    setState((s) => {
      const items = s[activeGame].items.slice();
      items[idx] = { ...items[idx], ...patch };
      return { ...s, [activeGame]: { ...s[activeGame], items } };
    });

  const addItem = () =>
    setState((s) => {
      const items = s[activeGame].items.slice();
      if (game.kind === 'mcq') items.push({ q: '', correct: '', wrong: ['', '', ''] });
      else items.push({ text: '', ok: true });
      return { ...s, [activeGame]: { ...s[activeGame], items } };
    });

  const removeItem = (idx) =>
    setState((s) => {
      const items = s[activeGame].items.slice();
      items.splice(idx, 1);
      return { ...s, [activeGame]: { ...s[activeGame], items } };
    });

  const save = async () => {
    setState((s) => ({ ...s, [activeGame]: { ...s[activeGame], saving: true } }));
    try {
      const clean = current.items.filter((it) => {
        if (game.kind === 'mcq') {
          const wrong = (it.wrong || []).map((w) => String(w || '').trim()).filter(Boolean);
          return (it.q || '').trim() && (it.correct || '').trim() && wrong.length >= 1;
        }
        return (it.text || '').trim();
      });
      await gameQuestionsApi.saveForLesson({
        lesson_id: lessonId,
        game_type: activeGame,
        questions: clean,
      });
      toast.success(adminText(`Saved ${clean.length} ${game.label} questions`));
      setState((s) => ({ ...s, [activeGame]: { ...s[activeGame], saving: false } }));
    } catch (e) {
      toast.error(adminText(e?.response?.data?.error || 'Save failed'));
      setState((s) => ({ ...s, [activeGame]: { ...s[activeGame], saving: false } }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
          <div>
            <h2 className="text-lg font-bold text-zinc-900">{adminText("🎮 Adventure Game Questions")}</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              {lessonTitle || lessonId}{adminText(" · these questions run in the Adventure mode ")}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-zinc-100" aria-label={adminText(t('admin.auto.close'))}>
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 px-5 pt-4 flex-wrap">
          {GAMES.map((g) => (
            <button
              key={g.key}
              onClick={() => setActiveGame(g.key)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
                activeGame === g.key
                  ? 'bg-violet-100 border-violet-300 text-violet-900'
                  : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50'
              }`}
            >
              {g.icon} {adminText(g.label)}
            </button>
          ))}
        </div>

        <div className="mx-5 mt-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 leading-relaxed">
          <strong>{adminText("How ")}{adminText(game.label)}{adminText(" plays:")}</strong> {adminText(game.hint)}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {current.loading ? (
            <div className="text-center py-8 text-zinc-400">
              <LoaderCircle size={24} className="animate-spin mx-auto" />
            </div>
          ) : current.items.length === 0 ? (
            <div className="text-center py-8 text-sm text-zinc-500">{adminText(" No ")}{adminText(game.label)}{adminText(" questions yet. The game will use the lesson's own content. ")}<br />
              <button onClick={addItem} className="mt-3 text-violet-700 underline">{adminText(" + Add the first question ")}</button>
            </div>
          ) : (
            <div className="space-y-3">
              {current.items.map((it, i) => (
                <div key={i} className="rounded-lg border border-zinc-200 p-3">
                  <div className="flex items-start gap-2">
                    <span className="text-xs font-mono text-zinc-400 mt-2 w-6 shrink-0">#{i + 1}</span>
                    <div className="flex-1 space-y-2 min-w-0">
                      {game.kind === 'tf' ? (
                        <>
                          <input
                            value={it.text || ''}
                            onChange={(e) => updateItem(i, { text: e.target.value })}
                            placeholder={adminText(t('admin.auto.statement'))}
                            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
                          />
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs text-zinc-500">{t('admin.auto.true_or_false')}</span>
                            <button
                              onClick={() => updateItem(i, { ok: true })}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                                it.ok === true
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'border-zinc-200 text-zinc-500'
                              }`}
                            >{adminText(" ✓ True ")}</button>
                            <button
                              onClick={() => updateItem(i, { ok: false })}
                              className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                                it.ok === false
                                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                                  : 'border-zinc-200 text-zinc-500'
                              }`}
                            >{adminText(" ✗ False ")}</button>
                          </div>
                        </>
                      ) : (
                        <>
                          <input
                            value={it.q || ''}
                            onChange={(e) => updateItem(i, { q: e.target.value })}
                            placeholder={adminText(t('admin.auto.question'))}
                            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
                          />
                          <input
                            value={it.correct || ''}
                            onChange={(e) => updateItem(i, { correct: e.target.value })}
                            placeholder={adminText("✓ Correct answer")}
                            className="w-full px-3 py-2 border border-emerald-200 bg-emerald-50/50 rounded text-sm"
                          />
                          {[0, 1, 2].map((wi) => (
                            <input
                              key={wi}
                              value={((it.wrong || [])[wi]) || ''}
                              onChange={(e) => {
                                const w = [...(it.wrong || ['', '', ''])];
                                w[wi] = e.target.value;
                                updateItem(i, { wrong: w });
                              }}
                              placeholder={adminText(`✗ Wrong ${wi + 1}`)}
                              className="w-full px-3 py-2 border border-rose-200 bg-rose-50/30 rounded text-sm"
                            />
                          ))}
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(i)}
                      className="p-2 rounded hover:bg-rose-50 text-rose-600 shrink-0"
                      aria-label={adminText(t('admin.auto.remove'))}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
              <button
                onClick={addItem}
                className="w-full py-2 rounded-lg border-2 border-dashed border-zinc-300 text-sm text-zinc-500 hover:border-violet-300 hover:text-violet-700"
              >
                <Plus size={14} className="inline mr-1" />{t('admin.auto.add_question')}</button>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-zinc-200 flex items-center justify-between bg-zinc-50">
          <div className="text-xs text-zinc-500">{adminText(" Leave empty → game falls back to the lesson's own content ")}</div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-zinc-600 hover:bg-zinc-200">{adminText(" Cancel ")}</button>
            <button
              onClick={save}
              disabled={current.saving}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
            >
              {current.saving && <LoaderCircle size={14} className="animate-spin" />}
              <Save size={14} />{adminText(" Save ")}{adminText(game.label)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
