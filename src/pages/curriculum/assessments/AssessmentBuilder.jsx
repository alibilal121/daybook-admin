import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { assessmentsApi } from '../../../api/assessments';
import { crud } from '../../../api/curriculum';
import WrittenPaperPanel from './WrittenPaperPanel';
import TranslationsField from '../_shared/TranslationsField';

export default function AssessmentBuilder() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState({
    id: '', code: '', translations: { title: {} },
    grade_id: '', subject_id: '',
    kind: 'mock_exam', duration_minutes: 60, status: 'draft',
  });
  const [blueprints, setBlueprints] = useState([]);
  const [skills, setSkills] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
    crud('skills').list({ limit: 200 }).then(setSkills).catch(() => {});
  }, []);

  const load = async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const a = await assessmentsApi.get(id);
      // Load translations for this assessment code
      const stats = await fetch('/api/admin/i18n/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
      }).then(r => r.json());
      const langs = (stats.languages || []).map(l => l.code);
      const titleMap = { ar: a.title_ar || '', en: a.title_en || '' };
      for (const lang of langs) {
        const list = await fetch(`/api/admin/i18n/languages/${lang}/translations`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }
        }).then(r => r.json()).catch(() => []);
        const tKey = `school.assessment.${a.code}.title`;
        const t = (list || []).find(x => x.key === tKey);
        if (t && t.value) titleMap[lang] = t.value;
      }
      setForm({
        ...a,
        translations: { title: titleMap },
      });
      setBlueprints(a.blueprints || []);
    } catch { toast.error(adminText('Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const save = async () => {
    if (!form.code) return toast.error(adminText('Code required'));
    setSaving(true);
    try {
      // Strip the joined title/blueprint_count fields before sending
      const {
        title, title_en, title_ar, blueprint_count, attempt_count,
        completed_count, created_at, updated_at, blueprints,
        ...clean
      } = form;
      // Ensure translations exist
      clean.translations = form.translations || { title: {} };

      if (isNew) {
        const r = await assessmentsApi.create(clean);
        toast.success(adminText('Created'));
        nav(`/curriculum/assessments/${r.id}`);
      } else {
        await assessmentsApi.update(id, clean);
        toast.success(adminText('Saved'));
      }
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Save failed')); }
    finally { setSaving(false); }
  };

  const addBp = async () => {
    if (isNew) return toast.error(adminText('Save first'));
    const bp = await assessmentsApi.addBlueprint(id, {
      skill_id: skills[0]?.id || null,
      item_count: 5,
      weight: 1.0,
      difficulty_min: 1.0,
      difficulty_max: 5.0,
    });
    setBlueprints([...blueprints, bp]);
  };

  const updateBp = async (bpId, patch) => {
    setBlueprints(blueprints.map(b => b.id === bpId ? { ...b, ...patch } : b));
    await assessmentsApi.updateBlueprint(bpId, patch);
  };

  const removeBp = async (bpId) => {
    if (!confirm(adminText('Remove this blueprint?'))) return;
    await assessmentsApi.removeBlueprint(bpId);
    setBlueprints(blueprints.filter(b => b.id !== bpId));
  };

  const doPreview = async () => {
    try {
      const r = await assessmentsApi.previewSelection(id);
      setPreview(r);
      toast.success(adminText(`${r.total} items would be selected`));
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Preview failed')); }
  };

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;

  const totalItems = blueprints.reduce((a, b) => a + Number(b.item_count || 0), 0);

  return (
    <div className="p-8 max-w-5xl">
      

      <div className="flex items-center justify-between mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(isNew ? adminText('New Assessment') : adminText('Edit Assessment'))}</PageTitle>
        <div className="flex gap-2">
          {!isNew && blueprints.length > 0 && (
            <button onClick={doPreview}
              className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50">{actionLabel(adminText(" 👁 Preview selection "))}</button>
          )}
          <button onClick={save} disabled={saving}
            className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
          </button>
        </div>
      </div>

      {/* Identity */}
      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.identity'))}</h2>

        {isNew && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional')}</label>
            <input type="text" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
          </div>
        )}

        <div className="mb-4">
          <label className="block text-sm font-bold mb-1">{adminText("Code ")}<span className="text-rose-600">*</span></label>
          <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}
            placeholder={adminText("e.g. mock-g9-math-term1")}
            className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
        </div>

        <TranslationsField
          label={adminText(t('admin.auto.title'))}
          fieldKey={`school.assessment.${form.code || 'new'}.title`}
          value={form.translations?.title || {}}
          onChange={(next) => setForm({ ...form, translations: { ...form.translations, title: next } })}
        />

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.grade')}</label>
            <select value={form.grade_id} onChange={e => setForm({ ...form, grade_id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line">
              <option value="">—</option>
              {grades.map(g => <option key={g.id} value={g.id}>{adminText(g.name || g.code)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.subject')}</label>
            <select value={form.subject_id} onChange={e => setForm({ ...form, subject_id: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line">
              <option value="">—</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{adminText(s.name || s.code)}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.kind')}</label>
            <select value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line">
              <option value="quiz">{adminText(t('admin.auto.quiz'))}</option>
              <option value="unit_test">{adminText(t('admin.auto.unit_test'))}</option>
              <option value="term_exam">{adminText(t('admin.auto.term_exam'))}</option>
              <option value="mock_exam">{adminText(t('admin.auto.mock_exam'))}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.duration_min')}</label>
            <input type="number" value={form.duration_minutes}
              onChange={e => setForm({ ...form, duration_minutes: Number(e.target.value) })}
              className="w-full h-10 px-3 rounded-xl border border-line" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.status')}</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line">
              <option value="draft">{adminText(t('admin.auto.draft'))}</option>
              <option value="published">{adminText(t('admin.auto.published'))}</option>
              <option value="archived">{adminText(t('admin.auto.archived'))}</option>
            </select>
          </div>
        </div>
      </div>

      {!isNew && <WrittenPaperPanel assessmentId={id} />}

      {/* Written papers have fixed questions; no random blueprint is needed. */}
      {!form.paper_config && (isNew ? (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 text-sm text-amber-900">{t('admin.auto.save_the_assessment_first_to_start_adding_blueprints')}</div>
      ) : (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide">{headingLabel(adminText(" Blueprints ("))}{headingLabel(blueprints.length)}) · {headingLabel(totalItems)}{headingLabel(adminText(" items total "))}</h2>
            <button onClick={addBp} className="h-9 px-4 rounded-lg bg-sky-600 text-white font-bold text-xs hover:bg-sky-700">{actionLabel(adminText(" + Add blueprint "))}</button>
          </div>

          {blueprints.length === 0 ? (
            <p className="text-sm text-slate">{t('admin.auto.no_blueprints_yet_add_one_to_define_which_skills_the_exam_co')}</p>
          ) : (
            <div className="space-y-3">
              {blueprints.map(b => (
                <div key={b.id} className="grid grid-cols-12 gap-3 items-center p-3 rounded-xl border border-line bg-zinc-50">
                  <div className="col-span-4">
                    <select value={b.skill_id || ''} onChange={e => updateBp(b.id, { skill_id: e.target.value || null })}
                      className="w-full h-9 px-2 rounded-lg border border-line text-xs bg-white">
                      <option value="">{adminText("(any skill)")}</option>
                      {skills.map(s => <option key={s.id} value={s.id}>{adminText(s.title)} ({adminText(s.code)})</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input type="number" min={1} max={100} value={b.item_count}
                      onChange={e => updateBp(b.id, { item_count: Number(e.target.value) })}
                      className="w-full h-9 px-2 rounded-lg border border-line text-xs" />
                  </div>
                  <div className="col-span-2">
                    <input type="number" step="0.1" min={1} max={5} value={b.difficulty_min}
                      onChange={e => updateBp(b.id, { difficulty_min: Number(e.target.value) })}
                      className="w-full h-9 px-2 rounded-lg border border-line text-xs" />
                  </div>
                  <div className="col-span-2">
                    <input type="number" step="0.1" min={1} max={5} value={b.difficulty_max}
                      onChange={e => updateBp(b.id, { difficulty_max: Number(e.target.value) })}
                      className="w-full h-9 px-2 rounded-lg border border-line text-xs" />
                  </div>
                  <div className="col-span-2 text-end">
                    <button onClick={() => removeBp(b.id)}
                      className="text-rose-600 hover:underline text-xs">{actionLabel(t('admin.auto.remove'))}</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 grid grid-cols-12 gap-3 text-[10px] text-slate uppercase font-bold">
            <div className="col-span-4">{t('admin.auto.skill')}</div>
            <div className="col-span-2">{t('admin.auto.count')}</div>
            <div className="col-span-2">{t('admin.auto.diff_min')}</div>
            <div className="col-span-2">{t('admin.auto.diff_max')}</div>
            <div className="col-span-2"></div>
          </div>
        </div>
      ))}

      {/* Preview */}
      {preview && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide">{headingLabel(adminText(" Auto-selection preview · "))}{headingLabel(preview.total)}{headingLabel(adminText(" items "))}</h2>
            <button onClick={() => setPreview(null)} className="text-xs text-slate hover:text-ink">{actionLabel(t('admin.auto.close'))}</button>
          </div>

          {preview.warnings?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-900">
              {preview.warnings.map((w, i) => <div key={i}>⚠ {w}</div>)}
            </div>
          )}

          <div className="space-y-2 max-h-96 overflow-auto">
            {preview.items.map((it, i) => (
              <div key={it.item_id} className="flex items-center gap-3 p-2 rounded-lg border border-line text-xs">
                <span className="w-6 text-slate font-bold">{i + 1}</span>
                <span className="font-mono text-slate w-48 truncate">{it.code}</span>
                <span className="px-2 py-0.5 bg-zinc-100 rounded font-mono">{it.template_code}</span>
                <span className="text-slate">{adminText("diff ")}{Number(it.difficulty).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
