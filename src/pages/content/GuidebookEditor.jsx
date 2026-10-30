import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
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
  useAdminText();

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
        .catch(() => toast.error(adminText('Failed to load')))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const set = (k, v) => setForm({ ...form, [k]: v });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error(adminText('Title is required'));
    if (isNew && !form.id.trim()) return toast.error(adminText('ID is required'));
    if (isNew && !form.unitId) return toast.error(adminText('Unit is required'));

    setSaving(true);
    try {
      if (isNew) {
        await api.post('/admin/guidebooks', form);
      } else {
        await api.put(`/admin/guidebooks/${id}`, form);
      }
      toast.success(adminText('Saved'));
      navigate('/content/guidebooks');
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      

      <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight text-ink mb-6">
        {headingLabel(isNew ? adminText('New Guidebook') : adminText('Edit Guidebook'))}
      </PageTitle>

      <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
        {/* Meta */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">{headingLabel(adminText(" Metadata "))}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{adminText("ID")}</label>
              <input
                type="text"
                value={form.id}
                onChange={(e) => set('id', e.target.value)}
                disabled={!isNew}
                placeholder={adminText("guide-chinese-unit-3")}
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
                <option value="">{adminText("— Select a unit —")}</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {adminText(u.courseName ? `${u.courseName} · ` : '')}{adminText(u.title)}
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
              placeholder={adminText("Greetings & Basics")}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-5">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">{headingLabel(adminText(" Content "))}</h2>

          <div>
            <label className="block text-sm font-medium mb-1">{adminText(" 📐 Grammar notes ")}</label>
            <textarea
              value={form.grammarNotes}
              onChange={(e) => set('grammarNotes', e.target.value)}
              rows={8}
              placeholder={adminText("Explain grammar rules. Use • for bullets and \\n for new lines.")}
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
            />
            <p className="text-xs text-zinc-400 mt-1">{t('admin.auto.plain_text_line_breaks_are_preserved')}</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{adminText(" 💬 Key phrases ")}</label>
            <textarea
              value={form.keyPhrases}
              onChange={(e) => set('keyPhrases', e.target.value)}
              rows={6}
              placeholder={adminText('你好 (nǐ hǎo) — Hello\n再见 (zài jiàn) — Goodbye')}
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{adminText(" 💡 Tips ")}</label>
            <textarea
              value={form.tips}
              onChange={(e) => set('tips', e.target.value)}
              rows={5}
              placeholder={adminText(t('admin.auto.quick_tips_to_help_learners_remember'))}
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
            {actionLabel(saving ? adminText('Saving…') : adminText('Save Guidebook'))}
          </button>
          <button
            type="button"
            onClick={() => navigate('/content/guidebooks')}
            className="bg-zinc-100 hover:bg-slate-200 px-6 py-2 rounded-lg font-semibold"
          >{actionLabel(adminText(" Cancel "))}</button>
        </div>
      </form>
    </div>
  );
}
