import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../api/client';
import { crud } from '../../../api/curriculum';
import TranslationsField from '../_shared/TranslationsField';

const EDGE_TYPES = [
  { value: 'requires',    label: 'Requires (hard prerequisite)' },
  { value: 'recommends',  label: 'Recommends (soft)' },
  { value: 'introduces',  label: 'Introduces (order hint)' },
  { value: 'assesses',    label: 'Assesses (measurement)' },
];

export default function SkillEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState({
    id: '',
    code: '',
    grade_id: '',
    subject_id: '',
    difficulty: 2,
    bloom_level: '',
    decay_days: 90,
    translations: { title: {}, description: {} },
  });

  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [prereqs, setPrereqs] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [newPrereq, setNewPrereq] = useState({ prerequisite_id: '', edge_type: 'requires' });

  useEffect(() => {
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
    api.get('/admin/curriculum/skills').then(r => setAllSkills(r.data)).catch(() => {});
  }, []);

  const loadSkill = async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const r = await api.get(`/admin/curriculum/skills/${id}`);
      const s = r.data;
      // Fetch translations for this skill
      const stats = await api.get('/admin/i18n/stats').then(x => x.data);
      const langs = (stats.languages || []).map(l => l.code);
      const titleMap = {}, descMap = {};
      for (const lang of langs) {
        const resp = await api.get(`/admin/i18n/languages/${lang}/translations`);
        const list = resp.data || [];
        const tKey = `school.skill.${s.code}.title`;
        const dKey = `school.skill.${s.code}.description`;
        const t = list.find(x => x.key === tKey);
        const d = list.find(x => x.key === dKey);
        if (t && t.value) titleMap[lang] = t.value;
        if (d && d.value) descMap[lang] = d.value;
      }
      setForm({
        id: s.id,
        code: s.code,
        grade_id: s.grade_id || '',
        subject_id: s.subject_id || '',
        difficulty: s.difficulty ?? 2,
        bloom_level: s.bloom_level || '',
        decay_days: s.decay_days ?? 90,
        translations: { title: titleMap, description: descMap },
      });
      const pr = await api.get(`/admin/curriculum/skills/${id}/prerequisites`);
      setPrereqs(pr.data || []);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Load failed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSkill(); }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      if (isNew) {
        const r = await api.post('/admin/curriculum/skills', form);
        toast.success(adminText('Skill created'));
        nav(`/curriculum/skills/${r.data.id}`);
      } else {
        await api.put(`/admin/curriculum/skills/${id}`, form);
        toast.success(adminText('Saved'));
      }
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const addPrereq = async () => {
    if (!newPrereq.prerequisite_id) return toast.error(adminText('Pick a prerequisite'));
    try {
      await api.post(`/admin/curriculum/skills/${id}/prerequisites`, newPrereq);
      toast.success(adminText('Prerequisite added'));
      setNewPrereq({ prerequisite_id: '', edge_type: 'requires' });
      const pr = await api.get(`/admin/curriculum/skills/${id}/prerequisites`);
      setPrereqs(pr.data || []);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to add'));
    }
  };

  const removePrereq = async (edgeId) => {
    if (!confirm(adminText('Remove this prerequisite?'))) return;
    try {
      await api.delete(`/admin/curriculum/skills/${id}/prerequisites/${edgeId}`);
      toast.success(adminText('Removed'));
      const pr = await api.get(`/admin/curriculum/skills/${id}/prerequisites`);
      setPrereqs(pr.data || []);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to remove'));
    }
  };

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;

  return (
    <div className="p-8 max-w-3xl">
      

      <div className="flex items-center justify-between mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold text-ink">
          {headingLabel(isNew ? adminText('New Skill') : adminText('Edit Skill'))}
        </PageTitle>
        <div className="flex gap-2">
          {!isNew && (
            <Link
              to={`/curriculum/skills/${id}/graph`}
              className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50 flex items-center"
            >{adminText(" 🕸 View graph ")}</Link>
          )}
          <button
            onClick={save}
            disabled={saving}
            className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50"
          >
            {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.identity'))}</h2>

        {isNew && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional_auto_if_empty')}</label>
            <input
              type="text"
              value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              placeholder={adminText("e.g. skill-g9-math-linear-1v")}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm font-mono"
            />
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-bold mb-1">{adminText("Code ")}<span className="text-rose-600">*</span></label>
          <input
            type="text"
            value={form.code}
            onChange={e => setForm({ ...form, code: e.target.value })}
            placeholder={adminText("e.g. g9.math.linear.onevar")}
            className="w-full h-10 px-3 rounded-xl border border-line text-sm font-mono"
          />
          <p className="text-xs text-slate mt-1">{t('admin.auto.immutable_used_as_the_translation_key_changing_this_breaks_e')}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.grade')}</label>
            <select
              value={form.grade_id}
              onChange={e => setForm({ ...form, grade_id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line"
            >
              <option value="">—</option>
              {grades.map(g => <option key={g.id} value={g.id}>{adminText(g.name || g.code)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.subject')}</label>
            <select
              value={form.subject_id}
              onChange={e => setForm({ ...form, subject_id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line"
            >
              <option value="">—</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{adminText(s.name || s.code)}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">{adminText("Difficulty (1–5)")}</label>
            <input
              type="number" min={1} max={5}
              value={form.difficulty}
              onChange={e => setForm({ ...form, difficulty: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-xl border border-line"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.bloom_level')}</label>
            <select
              value={form.bloom_level}
              onChange={e => setForm({ ...form, bloom_level: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line"
            >
              <option value="">—</option>
              {['remember','understand','apply','analyze','evaluate','create'].map(b => (
                <option key={b} value={b}>{adminText(b)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.decay_days')}</label>
            <input
              type="number"
              value={form.decay_days}
              onChange={e => setForm({ ...form, decay_days: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-xl border border-line"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.content_per_language'))}</h2>

        <TranslationsField
          label={adminText("Title *")}
          fieldKey="title"
          value={form.translations.title}
          onChange={(next) => setForm({ ...form, translations: { ...form.translations, title: next } })}
        />
        <TranslationsField
          label={adminText(t('admin.auto.description'))}
          fieldKey="description"
          value={form.translations.description}
          onChange={(next) => setForm({ ...form, translations: { ...form.translations, description: next } })}
          multiline
        />
      </div>

      {!isNew && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(adminText(" Prerequisites ("))}{headingLabel(prereqs.length)})
          </h2>

          {prereqs.length > 0 ? (
            <ul className="divide-y divide-line mb-4">
              {prereqs.map(p => (
                <li key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-ink">{p.prerequisite_title}</div>
                    <div className="text-xs text-slate font-mono">{p.prerequisite_code}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 uppercase">
                      {p.edge_type}
                    </span>
                    <button
                      onClick={() => removePrereq(p.id)}
                      className="text-red-600 hover:underline text-sm"
                    >{actionLabel(adminText(" Remove "))}</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate mb-4">{t('admin.auto.no_prerequisites_yet')}</p>
          )}

          <div className="border-t border-line pt-4 mt-2">
            <div className="text-xs font-bold text-slate uppercase mb-2">{t('admin.auto.add_prerequisite')}</div>
            <div className="flex gap-2">
              <select
                value={newPrereq.prerequisite_id}
                onChange={e => setNewPrereq({ ...newPrereq, prerequisite_id: e.target.value })}
                className="flex-1 h-10 px-3 rounded-xl border border-line text-sm"
              >
                <option value="">{adminText("Pick a skill…")}</option>
                {allSkills
                  .filter(s => s.id !== id)
                  .map(s => <option key={s.id} value={s.id}>{adminText(s.title)} ({adminText(s.code)})</option>)}
              </select>
              <select
                value={newPrereq.edge_type}
                onChange={e => setNewPrereq({ ...newPrereq, edge_type: e.target.value })}
                className="h-10 px-3 rounded-xl border border-line text-sm"
              >
                {EDGE_TYPES.map(t => <option key={t.value} value={t.value}>{adminText(t.label)}</option>)}
              </select>
              <button
                onClick={addPrereq}
                className="h-10 px-5 rounded-xl bg-sky-600 text-white font-bold hover:bg-sky-700"
              >{actionLabel(adminText(" Add "))}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
