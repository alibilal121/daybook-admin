import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function ExerciseGenerator() {
  const { t } = useLocale();
  const [language, setLanguage] = useState('Spanish');
  const [vocabText, setVocabText] = useState('Hola\nAdiós\nGracias\nPor favor');
  const [count, setCount] = useState(10);
  const [lessonId, setLessonId] = useState('');
  const [lessons, setLessons] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    const vocab = vocabText.split('\n').filter(l => l.trim())
      .map(line => {
        const [word, translation] = line.split('=').map(s => s.trim());
        return { word, translation: translation || '' };
      });
    if (vocab.length === 0) return toast.error('Add some words first');

    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/admin/ai/generate/exercises', {
        vocab, language, count, lesson_id: lessonId || null,
      });
      setResult(res.data);
      toast.success(`Generated ${res.data.exercises.length} exercises via ${res.data.provider}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  const apply = async () => {
    if (!lessonId) return toast.error('Select a lesson first');
    try {
      const res = await api.post('/admin/ai/apply/exercises', {
        lesson_id: lessonId,
        exercises: result.exercises,
      });
      toast.success(`Added ${res.data.inserted} exercises to lesson`);
    } catch (err) { toast.error('Failed to apply'); }
  };

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/ai" className="hover:text-blue-600">{t('admin.auto.ai_studio')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.exercises')}</span>
      </div>

      <PageTitle as="h2" className="mb-2">{t('admin.auto.generate_exercises')}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.paste_a_word_list_one_per_line_format')}<code>word = translation</code>).
      </p>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.language')}</label>
            <input value={language} onChange={e => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.number_of_exercises')}</label>
            <input type="number" min="3" max="50" value={count}
              onChange={e => setCount(+e.target.value)}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">{t('admin.auto.vocabulary_list')}</label>
          <textarea value={vocabText} onChange={e => setVocabText(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg font-mono text-sm" rows={6}
            placeholder="Hola = Hello&#10;Adiós = Goodbye" />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">{t('admin.auto.save_to_lesson_optional')}</label>
          <input value={lessonId} onChange={e => setLessonId(e.target.value)}
            placeholder="e.g. spanish-l1-1"
            className="w-full px-3 py-2 border rounded-lg" />
          <p className="text-xs text-slate mt-1">{t('admin.auto.paste_the_lesson_id_from_the_course_editor')}</p>
        </div>

        <button onClick={generate} disabled={loading}
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50">
          {loading ? 'Generating…' : '✨ Generate Exercises'}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">
              Generated {result.exercises.length} exercises
              <span className="ml-2 text-xs bg-zinc-100 text-slate px-2 py-1 rounded">
                via {result.provider}
              </span>
            </h3>
            {lessonId && (
              <button onClick={apply}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm">
                💾 Apply to Lesson
              </button>
            )}
          </div>

          <div className="space-y-3">
            {result.exercises.map((ex, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                    {ex.type}
                  </span>
                  <span className="text-xs text-slate">Difficulty {ex.difficulty || 1}</span>
                  <span className="text-xs text-slate">{ex.xp_reward || 5} XP</span>
                </div>
                <div className="font-medium mb-1">{ex.question}</div>
                {ex.options && Array.isArray(ex.options) && (
                  <div className="text-sm text-slate space-y-0.5 ml-4">
                    {ex.options.map((o, j) => <div key={j}>• {o}</div>)}
                  </div>
                )}
                <div className="text-sm text-green-700 mt-2">✓ {ex.correct_answer}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
