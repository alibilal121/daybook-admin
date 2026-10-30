import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function LessonPreview() {
  useAdminText();

  const { t } = useLocale();
  const { lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('none');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/admin/learning/lessons/${lessonId}`).catch(() => ({ data: null })),
      api.get(`/admin/learning/lessons/${lessonId}/exercises`).catch(() => ({ data: [] })),
    ]).then(([l, e]) => {
      setLesson(l.data);
      setExercises(e.data || []);
    }).finally(() => setLoading(false));
  }, [lessonId]);

  const ex = exercises[idx];

  const parseOpts = (opts) => {
    if (!opts) return [];
    if (Array.isArray(opts)) return opts;
    try { const p = JSON.parse(opts); return Array.isArray(p) ? p : []; } catch { return []; }
  };

  const options = parseOpts(ex?.options);

  const check = () => {
    if (selected === null) return;
    const chosen = options[selected];
    const isCorrect = chosen === ex.correct_answer;
    setStatus(isCorrect ? 'correct' : 'wrong');
  };

  const next = () => {
    if (idx < exercises.length - 1) {
      setIdx(idx + 1);
      setSelected(null);
      setStatus('none');
    } else {
      toast.success(adminText('🎉 Lesson complete!'));
    }
  };

  if (loading) return <div className="p-8 text-center text-slate">{adminText("Loading…")}</div>;
  if (!ex) return (
    <div className="p-8 text-center">
      <div className="text-5xl mb-3">📭</div>
      <div className="font-bold text-ink">{t('admin.auto.no_exercises_to_preview')}</div>
      <Link to={`/learning/lessons/${lessonId}/exercises`} className="text-blue-600 underline mt-2 inline-block">{t('admin.auto.add_exercises')}</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-white pb-32">
      {/* Top bar */}
      <header className="max-w-4xl mx-auto flex items-center gap-6 px-6 py-5">
        <Link to={`/learning/lessons/${lessonId}/exercises`}
          className="text-zinc-400 hover:text-ink text-2xl">✕</Link>

        <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-400 rounded-full transition-all"
            style={{ width: `${((idx + (status === 'correct' ? 1 : 0)) / exercises.length) * 100}%` }}
          />
        </div>

        <div className="flex items-center text-rose-500 font-bold">
          ❤️ 5
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-6">
        {/* Question */}
        <div className="flex items-start gap-3 mb-8">
          <div className="text-5xl">🦉</div>
          <div className="bg-white border border-line rounded-2xl px-4 py-3 font-bold text-ink">
            {ex.question}
          </div>
        </div>

        {/* Image */}
        {ex.image_url && (
          <div className="mb-6 text-center">
            <img src={ex.image_url} alt="" className="w-40 h-40 object-contain mx-auto" />
          </div>
        )}

        {/* Options grid */}
        {options.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-8">
            {options.map((opt, i) => {
              const isSelected = selected === i;
              const isCorrect = status !== 'none' && opt === ex.correct_answer;
              const isWrong = status === 'wrong' && isSelected && opt !== ex.correct_answer;
              return (
                <button
                  key={i}
                  onClick={() => status === 'none' && setSelected(i)}
                  disabled={status !== 'none'}
                  className={`rounded-2xl border-2 border-b-4 p-4 font-bold text-start transition ${
                    isCorrect ? 'border-green-400 bg-green-100 text-green-700' :
                    isWrong ? 'border-rose-400 bg-rose-100 text-rose-700' :
                    isSelected ? 'border-sky-400 bg-sky-50 text-sky-700' :
                    'border-line bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt}</span>
                    <span className="text-xs text-zinc-400 font-mono">{i + 1}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* True/False */}
        {ex.type === 'true-false' && (
          <div className="grid grid-cols-2 gap-3 mb-8">
            {['true', 'false'].map(v => {
              const isCorrect = status !== 'none' && v === ex.correct_answer;
              const isSelected = selected === v;
              return (
                <button
                  key={v}
                  onClick={() => status === 'none' && setSelected(v)}
                  disabled={status !== 'none'}
                  className={`rounded-2xl border-2 border-b-4 p-5 font-bold capitalize transition ${
                    isCorrect ? 'border-green-400 bg-green-100 text-green-700' :
                    isSelected && status === 'wrong' ? 'border-rose-400 bg-rose-100 text-rose-700' :
                    isSelected ? 'border-sky-400 bg-sky-50' :
                    'border-line bg-white'
                  }`}
                >
                  {actionLabel(v)}
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className={`fixed bottom-0 left-0 right-0 border-t-2 transition ${
        status === 'correct' ? 'bg-green-100 border-green-200' :
        status === 'wrong' ? 'bg-rose-100 border-rose-200' :
        'bg-white border-line'
      }`}>
        <div className="max-w-4xl mx-auto flex items-center justify-between px-6 py-5">
          <div className={`font-bold text-lg ${
            status === 'correct' ? 'text-green-600' :
            status === 'wrong' ? 'text-rose-600' : 'invisible'
          }`}>
            {status === 'correct' ? adminText('✅ Nicely done!') :
             status === 'wrong' ? adminText('❌ Try again.') : '·'}
          </div>

          {status === 'wrong' ? (
            <button
              onClick={() => { setSelected(null); setStatus('none'); }}
              className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-2xl font-bold uppercase tracking-wide border-b-4 border-rose-700 active:border-b-0"
            >{actionLabel(t('admin.auto.retry'))}</button>
          ) : status === 'correct' ? (
            <button
              onClick={next}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-2xl font-bold uppercase tracking-wide border-b-4 border-green-700 active:border-b-0"
            >
              {actionLabel(idx === exercises.length - 1 ? adminText('Finish') : adminText('Next'))}
            </button>
          ) : (
            <button
              onClick={check}
              disabled={selected === null}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-2xl font-bold uppercase tracking-wide border-b-4 border-green-700 active:border-b-0 disabled:opacity-40"
            >{actionLabel(t('admin.auto.check'))}</button>
          )}
        </div>
      </footer>
    </div>
  );
}
