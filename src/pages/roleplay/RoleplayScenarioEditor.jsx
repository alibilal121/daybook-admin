import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { BookOpen, Plus, Save, X, Pencil, CheckCircle2 } from 'lucide-react';
import api from '../../api/client';

const fresh = () => ({
  id: '', course_id: '', title: '', title_ar: '', description: '',
  description_ar: '', character_name: '', character_avatar: '',
  setting_description: '', system_prompt: '', starter_message: '',
  starter_hint: '', xp_reward: 30, difficulty: 1, order_number: 0,
  is_published: false,
});
const fields = [
  ['title', 'Title (English)', true],
  ['title_ar', 'Title (Arabic)', false],
  ['description', 'Description (English)', false],
  ['description_ar', 'Description (Arabic)', false],
  ['character_name', 'Character name', true],
  ['character_avatar', 'Character avatar / emoji', false],
  ['setting_description', 'Scene and setting', false],
  ['system_prompt', 'AI character instructions', true, 'textarea'],
  ['starter_message', 'Character opening line', true, 'textarea'],
  ['starter_hint', 'Helpful learner hint', false],
];

export default function RoleplayScenarioEditor() {
  useAdminText();

  const [courses, setCourses] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        api.get('/admin/learning/courses'),
        api.get('/admin/roleplay/scenarios'),
      ]);
      setCourses(Array.isArray(c.data) ? c.data : c.data?.courses || []);
      setScenarios(Array.isArray(s.data) ? s.data : []);
    } catch {
      toast.error(adminText('Unable to load roleplay scenarios'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const startNew = () => {
    setEditing(false);
    setForm({ ...fresh(), course_id: courses.find(c => c.is_published)?.id || courses[0]?.id || '' });
  };
  const startEdit = (s) => {
    setEditing(true);
    setForm({
      ...fresh(),
      ...s,
      is_published: s.is_published === 1 || s.is_published === true,
    });
  };
  const change = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const save = async (e) => {
    e.preventDefault();
    if (!form || busy) return;
    setBusy(true);
    const payload = {
      ...form,
      xp_reward: Number(form.xp_reward),
      difficulty: Number(form.difficulty),
      order_number: Number(form.order_number),
      is_published: Boolean(form.is_published),
    };
    try {
      if (editing) {
        await api.put(`/admin/roleplay/scenarios/${encodeURIComponent(form.id)}`, payload);
      } else {
        await api.post('/admin/roleplay/scenarios', payload);
      }
      toast.success(adminText(editing ? 'Scenario updated' : 'Scenario draft created'));
      setForm(null);
      await load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Could not save scenario'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6 mt-6" aria-label={adminText("Manage roleplay scenarios")}>
      <div className="flex items-start flex-wrap justify-between gap-3 mb-4">
        <div>
          <PageTitle as="h2" className="flex items-center gap-2 text-lg font-bold text-ink"><BookOpen size={20} />{headingLabel(adminText(" Language roleplay scenarios"))}</PageTitle>
          
        </div>
        <button type="button" onClick={startNew} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-white text-sm font-semibold hover:bg-indigo-700">
          <Plus size={16} />{actionLabel(adminText(" Add scenario "))}</button>
      </div>
      {loading ? <p className="text-sm text-slate py-5">{adminText("Loading scenarios…")}</p> : (
        scenarios.length ? (
          <div className="divide-y divide-line border border-line rounded-xl overflow-hidden">
            {scenarios.map(s => (
              <div key={s.id} className="flex flex-wrap gap-3 items-center p-3 sm:p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink" dir="auto">{s.title}</p>
                  <p className="text-xs text-slate mt-1">{s.course_name || s.course_id} · {s.character_name}</p>
                </div>
                <span className={`text-xs rounded-full px-2.5 py-1 ${s.is_published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {s.is_published ? adminText('Published') : adminText('Draft')}
                </span>
                <button type="button" onClick={() => startEdit(s)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 px-3 py-2 rounded-lg hover:bg-indigo-50">
                  <Pencil size={15} />{actionLabel(adminText(" Edit "))}</button>
              </div>
            ))}
          </div>
        ) : <p className="rounded-xl bg-raised p-5 text-sm text-slate">{adminText("No scenarios yet. Add a draft to get started.")}</p>
      )}
      {form && <form onSubmit={save} className="border border-line rounded-xl mt-5 p-4 sm:p-5 space-y-4 bg-raised">
        <div className="flex justify-between items-center gap-3">
          <h3 className="font-bold text-ink">{editing ? adminText('Edit scenario') : adminText('New scenario draft')}</h3>
          <button type="button" onClick={() => setForm(null)} aria-label={adminText("Close editor")} className="rounded-lg p-2 hover:bg-surface"><X size={18} /></button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-slate">{adminText("Scenario ID ")}<input required={!editing} readOnly={editing} value={form.id} maxLength={50} pattern="[a-zA-Z0-9_-]+" onChange={e => change('id', e.target.value)}
              placeholder={adminText("cafe_greeting")} className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink read-only:opacity-60" />
          </label>
          <label className="text-xs font-semibold text-slate">{adminText("Learning course ")}<select required value={form.course_id} onChange={e => change('course_id', e.target.value)}
              className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink">
              <option value="">{adminText("Choose a course")}</option>
              {courses.map(c => <option key={c.id} value={c.id}>{adminText(c.name || c.id)} · {adminText(c.language)}</option>)}
            </select>
          </label>
          {fields.map(([field, label, required, type]) =>
            <label key={field} className={`text-xs font-semibold text-slate ${type === 'textarea' ? 'sm:col-span-2' : ''}`}>
              {adminText(label)}
              {type === 'textarea' ? (
                <textarea required={required} rows={3} value={form[field] || ''} onChange={e => change(field, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink" />
              ) : (
                <input required={required} value={form[field] || ''} onChange={e => change(field, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink" />
              )}
            </label>
          )}
          {[['difficulty', 'Difficulty (1–5)', 1, 5], ['xp_reward', 'XP reward', 0, 100000], ['order_number', 'Display order', 0, 100000]].map(([field, label, min, max]) => (
            <label key={field} className="text-xs font-semibold text-slate">{adminText(label)}
              <input type="number" min={min} max={max} value={form[field]} onChange={e => change(field, e.target.value)}
                className="mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink" />
            </label>
          ))}
        </div>
        <label className="flex items-start gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.is_published} onChange={e => change('is_published', e.target.checked)} className="mt-1" />
          <span><strong>{adminText("Publish to students")}</strong><span className="block text-xs text-slate">{adminText("Only enable after testing the character prompt and opening message.")}</span></span>
        </label>
        <button disabled={busy} className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-50">
          {actionLabel(form.is_published ? <CheckCircle2 size={16} /> : <Save size={16} />)}
          {actionLabel(busy ? adminText('Saving…') : editing ? adminText('Save changes') : adminText('Create scenario'))}
        </button>
      </form>}
    </section>
  );
}
