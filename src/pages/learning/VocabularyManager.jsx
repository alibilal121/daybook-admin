import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { clipsApi } from '../../api/clipsApi';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function VocabularyManager() {
  useAdminText();

  const { t } = useLocale();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    id: '', word: '', translation: '', pronunciation: '',
    part_of_speech: '', example_sentence: '', order_number: 0,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, vRes] = await Promise.all([
        api.get(`/admin/learning/courses/${courseId}`),
        api.get(`/admin/learning/vocabulary/course/${courseId}`),
      ]);
      setCourse(cRes.data);
      setWords(vRes.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  // "Hear it" coverage: how many published clip lines contain each word.
  const [clipCounts, setClipCounts] = useState({});
  useEffect(() => {
    if (!course?.language || !words.length) return;
    clipsApi.coverage(words.slice(0, 100).map((w) => w.word), course.language)
      .then(setClipCounts)
      .catch(() => setClipCounts({}));
  }, [course?.language, words]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = form.id || `voc_${Date.now()}_${Math.round(Math.random() * 1e5)}`;
      await api.post('/admin/learning/vocabulary', {
        ...form, id, course_id: courseId,
      });
      toast.success(adminText('Word added'));
      setShowNew(false);
      setForm(emptyForm);
      load();
    } catch (err) { toast.error(adminText(err.response?.data?.error || 'Failed')); }
    finally { setSaving(false); }
  };

  const handleBulkImport = async () => {
    if (!bulkText.trim()) return;
    // Parse: each line is "word = translation" or "word,translation"
    const lines = bulkText.split('\n').filter(l => l.trim());
    const parsed = lines.map(line => {
      const sep = line.includes('=') ? '=' : ',';
      const [word, translation] = line.split(sep).map(s => s.trim());
      return { word, translation };
    }).filter(w => w.word && w.translation);

    if (parsed.length === 0) return toast.error(adminText('No valid lines found'));

    setSaving(true);
    try {
      const res = await api.post(`/admin/learning/vocabulary/bulk/${courseId}`, { words: parsed });
      toast.success(adminText(`${res.data.inserted} of ${res.data.total} words imported`));
      setShowBulk(false);
      setBulkText('');
      load();
    } catch { toast.error(adminText('Import failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this word?'))) return;
    try {
      await api.delete(`/admin/learning/vocabulary/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleExport = () => {
    const csv = 'word,translation,pronunciation\n' +
      words.map(w => `"${w.word}","${w.translation}","${w.pronunciation || ''}"`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${courseId}-vocabulary.csv`;
    a.click();
    toast.success(adminText('Exported'));
  };

  const filtered = words.filter(w =>
    w.word.toLowerCase().includes(search.toLowerCase()) ||
    w.translation.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div>{adminText("Loading…")}</div>;

  return (
    <div>
      

      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('common.vocabulary'))}</PageTitle>
          <p className="text-sm text-slate">{words.length}{adminText(" words in ")}{course?.name}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport}
            className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(adminText(" 📤 Export CSV "))}</button>
          <button onClick={() => setShowBulk(true)}
            className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700">{actionLabel(adminText(" 📥 Bulk Import "))}</button>
          <button onClick={() => setShowNew(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" + Add Word "))}</button>
        </div>
      </div>

      <input placeholder={adminText("Search words…")} value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full md:w-80 px-3 py-2 border rounded-lg mb-4" />

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.vocab.newWord')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={adminText("Word (e.g. 你好)")} value={form.word}
              onChange={e => setForm({ ...form, word: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={adminText(t('admin.auto.translation_e_g_hello'))} value={form.translation}
              onChange={e => setForm({ ...form, translation: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText("Pronunciation (e.g. nǐ hǎo)")} value={form.pronunciation}
              onChange={e => setForm({ ...form, pronunciation: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.part_of_speech_noun_verb_adj'))} value={form.part_of_speech}
              onChange={e => setForm({ ...form, part_of_speech: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={adminText(t('admin.auto.example_sentence'))} value={form.example_sentence}
              onChange={e => setForm({ ...form, example_sentence: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" disabled={saving}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {actionLabel(saving ? adminText('Saving…') : adminText('Add Word'))}
              </button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('common.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      {showBulk && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.vocab.bulkImport')}</h3>
          <p className="text-sm text-slate mb-3">{t('admin.auto.one_word_per_line_format')}<code className="bg-zinc-100 px-1">word = translation</code>
            {' '}{adminText("or ")}<code className="bg-zinc-100 px-1">word, translation</code>
          </p>
          <textarea
            value={bulkText}
            onChange={e => setBulkText(e.target.value)}
            placeholder={adminText(`Hello = 你好\nGoodbye = 再见\nThank you = 谢谢`)}
            className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
            rows={10}
          />
          <div className="flex gap-2 mt-3">
            <button onClick={handleBulkImport} disabled={saving}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50">
              {actionLabel(saving ? adminText('Importing…') : adminText('Import'))}
            </button>
            <button onClick={() => { setShowBulk(false); setBulkText(''); }}
              className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('common.cancel'))}</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
            <tr>
              <th className="px-5 py-3">{t('admin.auto.word')}</th>
              <th className="px-5 py-3">{t('common.translation')}</th>
              <th className="px-5 py-3">{t('common.pronunciation')}</th>
              <th className="px-5 py-3">{t('admin.auto.type')}</th>
              <th className="px-5 py-3 text-end">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map(w => (
              <tr key={w.id} className="hover:bg-zinc-50">
                <td className="px-5 py-3 font-medium">
                  {w.word}
                  {clipCounts[w.word] !== undefined && (
                    <Link
                      to="/learning/clips"
                      title={adminText("Published Hear-it clips containing this word")}
                      className={`ms-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${clipCounts[w.word] ? 'bg-teal-50 text-teal-700' : 'bg-zinc-100 text-zinc-400'}`}
                    >
                      🎬 {clipCounts[w.word]}
                    </Link>
                  )}
                </td>
                <td className="px-5 py-3">{w.translation}</td>
                <td className="px-5 py-3 text-slate">{w.pronunciation || '—'}</td>
                <td className="px-5 py-3 text-slate text-xs">{w.part_of_speech || '—'}</td>
                <td className="px-5 py-3 text-end">
                  <button onClick={() => handleDelete(w.id)}
                    className="text-red-600 hover:text-red-800 text-xs">{actionLabel(t('common.delete'))}</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate">{t('admin.auto.no_words_yet')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
