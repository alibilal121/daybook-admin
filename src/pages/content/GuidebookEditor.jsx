import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

const EMPTY = {
  id: '',
  unitId: '',
  title: '',
  grammarNotes: '',
  keyPhrases: '',
  tips: '',
};

export default function GuidebookEditor() {
  const { t } = useLocale();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState(EMPTY);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) {
      // Load available units (those without guidebooks)
      api.get('/admin/guidebooks/units/available')
        .then((res) => setUnits(res.data))
        .catch(() => {});
    } else {
      Promise.all([
        api.get(`/admin/guidebooks/${id}`),
        api.get('/admin/guidebooks/units/available').catch(() => ({ data: [] })),
      ])
        .then(([gRes, uRes]) => {
          setForm(gRes.data);
          // Also include the current unit in the list (it's already taken)
          setUnits([
            { id: gRes.data.unitId, title: gRes.data.unitTitle, taken: true },
            ...uRes.data,
          ]);
        })
        .catch(() => toast.error('Failed to load'))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const set = (k, v) => setForm({ ...form, [k]: v });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    if (isNew && !form.id.trim()) return toast.error('ID is required');
    if (isNew && !form.unitId) return toast.error('Unit is required');

    setSaving(true);
    try {
      if (isNew) {
        await api.post('/admin/guidebooks', form);
      } else {
        await api.put(`/admin/guidebooks/${id}`, form);
      }
      toast.success('Saved');
      navigate('/content/guidebooks');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-zinc-400">Loading…</div>;
  }

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/content/guidebooks" className="hover:text-green-600">{t('admin.auto.guidebooks')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{isNew ? 'New' : 'Edit'}</span>
      </div>

      <PageTitle as="h1" className="mb-6">
        {isNew ? 'New Guidebook' : 'Edit Guidebook'}
      </PageTitle>

      <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
        {/* Meta */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">
            Metadata
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">ID</label>
              <input
                type="text"
                value={form.id}
                onChange={(e) => set('id', e.target.value)}
                disabled={!isNew}
                placeholder="guide-chinese-unit-3"
                className="w-full px-3 py-2 border rounded-lg font-mono text-sm disabled:bg-zinc-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.unit')}</label>
              <select
                value={form.unitId}
                onChange={(e) => set('unitId', e.target.value)}
                disabled={!isNew}
                className="w-full px-3 py-2 border rounded-lg text-sm disabled:bg-zinc-100"
              >
                <option value="">— Select a unit —</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.courseName ? `${u.courseName} · ` : ''}{u.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.title')}</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Greetings & Basics"
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">
            Content
          </h2>

          <div>
            <label className="block text-sm font-medium mb-1">
              📐 Grammar notes
            </label>
            <textarea
              value={form.grammarNotes}
              onChange={(e) => set('grammarNotes', e.target.value)}
              rows={8}
              placeholder="Explain grammar rules. Use • for bullets and \n for new lines."
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
            />
            <p className="text-xs text-zinc-400 mt-1">{t('admin.auto.plain_text_line_breaks_are_preserved')}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              💬 Key phrases
            </label>
            <textarea
              value={form.keyPhrases}
              onChange={(e) => set('keyPhrases', e.target.value)}
              rows={6}
              placeholder={'你好 (nǐ hǎo) — Hello\n再见 (zài jiàn) — Goodbye'}
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              💡 Tips
            </label>
            <textarea
              value={form.tips}
              onChange={(e) => set('tips', e.target.value)}
              rows={5}
              placeholder={t('admin.auto.quick_tips_to_help_learners_remember')}
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save Guidebook'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/content/guidebooks')}
            className="bg-zinc-100 hover:bg-slate-200 px-6 py-2 rounded-lg font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
