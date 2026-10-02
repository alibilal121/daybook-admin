import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function StoryGenerator() {
  const [topic, setTopic] = useState('ordering coffee');
  const [language, setLanguage] = useState('French');
  const [lines, setLines] = useState(6);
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
      const res = await api.post('/admin/ai/generate/story', {
        topic, language, lines, course_id: courseId || null,
      });
      setResult(res.data);
      toast.success(`Generated ${res.data.lines.length} lines via ${res.data.provider}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  const apply = async () => {
    if (!courseId) return toast.error('Select a course first');
    try {
      const res = await api.post('/admin/ai/apply/story', {
        course_id: courseId,
        title: result.title,
        lines: result.lines,
      });
      toast.success(`Story saved (ID: ${res.data.story_id})`);
    } catch (err) { toast.error('Failed to save'); }
  };

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/ai" className="hover:text-blue-600">{t('admin.auto.ai_studio')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.story')}</span>
      </div>

      <PageTitle as="h2" className="mb-2">{t('admin.auto.generate_story')}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.create_a_dialogue_based_learning_story')}</p>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.topic_scene')}</label>
            <input value={topic} onChange={e => setTopic(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.language')}</label>
            <input value={language} onChange={e => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.number_of_lines')}</label>
            <input type="number" min="3" max="20" value={lines}
              onChange={e => setLines(+e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.save_to_course')}</label>
            <select value={courseId} onChange={e => setCourseId(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg">
              <option value="">— Don't save yet —</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={generate} disabled={loading}
          className="bg-pink-600 text-white px-6 py-2 rounded-lg hover:bg-pink-700 disabled:opacity-50">
          {loading ? 'Generating…' : '✨ Generate Story'}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">
              {result.title}
              <span className="ml-2 text-xs bg-zinc-100 text-slate px-2 py-1 rounded">
                via {result.provider}
              </span>
            </h3>
            {courseId && (
              <button onClick={apply}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm">
                💾 Save Story
              </button>
            )}
          </div>

          <div className="space-y-3">
            {result.lines.map((l, i) => (
              <div key={i} className="flex gap-3 border rounded-lg p-3">
                <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1">
                  {l.speaker && (
                    <div className="text-xs font-semibold text-pink-700 mb-0.5">{l.speaker}</div>
                  )}
                  <div className="font-medium">{l.line_text}</div>
                  {l.line_translation && (
                    <div className="text-sm text-slate italic">{l.line_translation}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
