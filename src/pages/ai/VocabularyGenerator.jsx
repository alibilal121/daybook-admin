import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function VocabularyGenerator() {
  useAdminText();

  const { t } = useLocale();
  const [topic, setTopic] = useState('greetings');
  const [language, setLanguage] = useState('Spanish');
  const [count, setCount] = useState(10);
  const [courseId, setCourseId] = useState('');
  const [courses, setCourses] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/learning/courses').then(res => setCourses(res.data)).catch(() => {});
  }, []);

  const generate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/admin/ai/generate/vocabulary', {
        topic, language, count, course_id: courseId || null,
      });
      setResult(res.data);
      toast.success(adminText(`Generated ${res.data.words.length} words via ${res.data.provider}`));
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed'));
    } finally { setLoading(false); }
  };

  const apply = async () => {
    if (!courseId) return toast.error(adminText('Select a course first'));
    try {
      const res = await api.post('/admin/ai/apply/vocabulary', {
        course_id: courseId,
        words: result.words,
      });
      toast.success(adminText(`Added ${res.data.inserted} words to course`));
    } catch (err) { toast.error(adminText('Failed to apply')); }
  };

  return (
    <div>
      

      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(t('admin.auto.generate_vocabulary'))}</PageTitle>
      

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.topic')}</label>
            <input value={topic} onChange={e => setTopic(e.target.value)}
              placeholder={adminText("e.g. greetings, food, family")}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.language')}</label>
            <input value={language} onChange={e => setLanguage(e.target.value)}
              placeholder={adminText("e.g. Spanish, Chinese")}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.number_of_words')}</label>
            <input type="number" min="3" max="50" value={count}
              onChange={e => setCount(+e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.save_to_course_optional')}</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg">
              <option value="">{adminText("— Don't save yet —")}</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{adminText(c.icon)} {adminText(c.name)}</option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={generate} disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {actionLabel(loading ? adminText('Generating…') : adminText('✨ Generate Vocabulary'))}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">{adminText(" Generated ")}{result.words.length}{adminText(" words ")}<span className="ml-2 text-xs bg-zinc-100 text-slate px-2 py-1 rounded">{adminText(" via ")}{result.provider}
              </span>
            </h3>
            {courseId && (
              <button onClick={apply}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm">{actionLabel(adminText(" 💾 Apply to Course "))}</button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
                <tr>
                  <th className="px-4 py-2">{t('admin.auto.word')}</th>
                  <th className="px-4 py-2">{t('admin.auto.translation')}</th>
                  <th className="px-4 py-2">{t('admin.auto.pronunciation')}</th>
                  <th className="px-4 py-2">{t('admin.auto.example')}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.words.map((w, i) => (
                  <tr key={i}>
                    <td className="px-4 py-2 font-medium">{w.word}</td>
                    <td className="px-4 py-2">{w.translation}</td>
                    <td className="px-4 py-2 text-slate">{w.pronunciation || '—'}</td>
                    <td className="px-4 py-2 text-xs text-slate">{w.example_sentence || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
