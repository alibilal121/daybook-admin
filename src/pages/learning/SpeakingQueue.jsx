import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function SpeakingQueue() {
  useAdminText();

  const { t } = useLocale();
  const [pending, setPending] = useState([]);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('pending');
  const [grading, setGrading] = useState(null);
  const [score, setScore] = useState(5);
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, aRes] = await Promise.all([
        api.get('/admin/insights/speaking/pending'),
        api.get('/admin/insights/speaking/all'),
      ]);
      setPending(pRes.data);
      setAll(aRes.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleGrade = async () => {
    if (!grading) return;
    try {
      await api.post(`/admin/insights/speaking/${grading.id}/grade`, {
        score, feedback, status: 'graded',
      });
      toast.success(adminText('Graded'));
      setGrading(null);
      setFeedback('');
      setScore(5);
      load();
    } catch { toast.error(adminText('Failed to grade')); }
  };

  const items = tab === 'pending' ? pending : all;

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.speaking_submissions'))}</PageTitle>
        
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('pending')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'pending' ? 'bg-blue-600 text-white' : 'bg-zinc-100'
          }`}>{actionLabel(adminText(" Pending ("))}{actionLabel(pending.length)})
        </button>
        <button onClick={() => setTab('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium ${
            tab === 'all' ? 'bg-blue-600 text-white' : 'bg-zinc-100'
          }`}>{actionLabel(t('admin.auto.all_submissions'))}</button>
      </div>

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="space-y-3">
          {items.map(s => (
            <div key={s.id} className="bg-white rounded-2xl border border-line p-4">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold">{s.username}</span>
                    <span className="text-xs text-slate">· {s.lesson_title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      s.status === 'graded' ? 'bg-green-100 text-green-800' :
                      s.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                      'bg-red-100 text-red-800'
                    }`}>{adminText(s.status)}</span>
                    {s.score && (
                      <span className="text-xs font-semibold text-purple-700">
                        {s.score}/5
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-ink mb-2 italic">
                    "{s.exercise_question}"
                  </div>
                  <audio controls src={s.audio_url} className="w-full max-w-md h-10" />
                  {s.feedback && (
                    <div className="mt-2 text-xs bg-zinc-50 p-2 rounded italic text-slate">{adminText(" Feedback: \"")}{s.feedback}"
                    </div>
                  )}
                </div>
                {s.status === 'pending' && (
                  <button onClick={() => setGrading(s)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm whitespace-nowrap">{actionLabel(adminText(" Grade "))}</button>
                )}
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="bg-white rounded-2xl border border-line p-12 text-center text-slate">
              {tab === 'pending' ? adminText('No pending submissions. 🎉') : adminText('No submissions yet.')}
            </div>
          )}
        </div>
      )}

      {grading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-line-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-semibold mb-4">{t('admin.auto.grade_submission')}</h3>
            <div className="mb-4">
              <div className="text-sm text-slate mb-2">
                <strong>{grading.username}</strong> · {grading.lesson_title}
              </div>
              <div className="text-sm italic text-ink mb-2">
                "{grading.exercise_question}"
              </div>
              <audio controls src={grading.audio_url} className="w-full h-10" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">{t('admin.auto.score')}</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(n => (
                  <button key={n} onClick={() => setScore(n)}
                    className={`flex-1 py-2 rounded-lg border-2 font-bold ${
                      score === n
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white border-line'
                    }`}>
                    {actionLabel(n)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">{t('admin.auto.feedback_optional')}</label>
              <textarea value={feedback}
                onChange={e => setFeedback(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg"
                rows={3}
                placeholder={adminText("Great pronunciation! Watch out for the 'r' sound.")} />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => { setGrading(null); setFeedback(''); setScore(5); }}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(adminText(" Cancel "))}</button>
              <button onClick={handleGrade}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(t('admin.auto.save_grade'))}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
