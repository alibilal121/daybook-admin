import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { schoolsApi } from '../../../api/schools';
import { crud } from '../../../api/curriculum';

export default function SchoolEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState({
    id: '', name_ar: '', name_en: '', city: '', governorate: '',
    contact_name: '', contact_phone: '', status: 'trial',
  });
  const [classes, setClasses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    crud('grades').list().then(setGrades).catch(() => {});
  }, []);

  const load = async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const s = await schoolsApi.getSchool(id);
      setForm(s);
      setClasses(s.classes || []);
      setAnalytics(await schoolsApi.schoolAnalytics(id));
    } catch { toast.error(adminText('Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      if (isNew) {
        const r = await schoolsApi.createSchool(form);
        toast.success(adminText('Created'));
        nav(`/curriculum/schools/${r.id}`);
      } else {
        await schoolsApi.updateSchool(id, form);
        toast.success(adminText('Saved'));
      }
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Save failed')); }
    finally { setSaving(false); }
  };

  const addClass = async () => {
    const name = prompt(adminText('Class name (e.g. Grade 9A):'));
    if (!name) return;
    const gradeId = prompt(adminText('Grade ID (e.g. grade-9):'), 'grade-9');
    if (!gradeId) return;
    try {
      await schoolsApi.createClass({ school_id: id, name, grade_id: gradeId });
      toast.success(adminText('Class added'));
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const removeClass = async (classId) => {
    if (!confirm(adminText('Delete this class and its enrollments?'))) return;
    try { await schoolsApi.deleteClass(classId); toast.success(adminText('Deleted')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;

  return (
    <div className="p-8 max-w-5xl">
      

      <div className="flex items-center justify-between mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(isNew ? adminText('New School') : adminText('Edit School'))}</PageTitle>
        <div className="flex gap-2">
          {!isNew && (
            <button onClick={addClass}
              className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50">{actionLabel(adminText(" + Add class "))}</button>
          )}
          <button onClick={save} disabled={saving}
            className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
          </button>
        </div>
      </div>

      {/* Analytics card */}
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-2xl border border-line p-4 text-center">
            <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.classes')}</div>
            <div className="text-2xl font-extrabold tracking-tight text-ink mt-1">{analytics.classes}</div>
          </div>
          <div className="bg-white rounded-2xl border border-line p-4 text-center">
            <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.students')}</div>
            <div className="text-2xl font-extrabold tracking-tight text-ink mt-1">{analytics.students}</div>
          </div>
          <div className="bg-white rounded-2xl border border-line p-4 text-center">
            <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.attempts')}</div>
            <div className="text-2xl font-extrabold tracking-tight text-ink mt-1">{analytics.total_attempts}</div>
          </div>
          <div className="bg-white rounded-2xl border border-line p-4 text-center">
            <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.accuracy')}</div>
            <div className="text-2xl font-extrabold tracking-tight text-emerald-600 mt-1">{analytics.accuracy}%</div>
          </div>
        </div>
      )}

      {/* School form */}
      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.identity'))}</h2>

        {isNew && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional')}</label>
            <input type="text" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })}
              placeholder={adminText("e.g. sch-baghdad-1")} className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold mb-1">{adminText("Name (English) ")}<span className="text-rose-600">*</span></label>
            <input type="text" value={form.name_en} onChange={e => setForm({ ...form, name_en: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{adminText("Name (Arabic) ")}<span className="text-rose-600">*</span></label>
            <input type="text" value={form.name_ar} onChange={e => setForm({ ...form, name_ar: e.target.value })}
              dir="rtl" className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.city')}</label>
            <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.governorate')}</label>
            <input type="text" value={form.governorate} onChange={e => setForm({ ...form, governorate: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.contact_name')}</label>
            <input type="text" value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">{t('admin.auto.contact_phone')}</label>
            <input type="text" value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-1">{t('admin.auto.status')}</label>
          <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
            className="w-full h-10 px-3 rounded-xl border border-line">
            <option value="trial">{adminText(t('admin.auto.trial'))}</option>
            <option value="active">{adminText(t('admin.auto.active'))}</option>
            <option value="inactive">{adminText(t('admin.auto.inactive'))}</option>
          </select>
        </div>
      </div>

      {/* Classes */}
      {!isNew && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(adminText(" Classes ("))}{headingLabel(classes.length)})
          </h2>

          {classes.length === 0 ? (
            <p className="text-sm text-slate">{adminText("No classes yet. Click ")}<strong>{adminText("+ Add class")}</strong>.</p>
          ) : (
            <div className="space-y-2">
              {classes.map(c => (
                <div key={c.id} className="flex items-center gap-4 p-3 rounded-xl border border-line bg-zinc-50">
                  <div className="flex-1">
                    <div className="font-bold text-ink text-sm">{c.name}</div>
                    <div className="text-xs text-slate mt-0.5">
                      {c.grade_id} · {c.student_count}{adminText(" student")}{c.student_count === 1 ? '' : 's'}
                      {c.teacher_username && adminText(' · teacher: ') + c.teacher_username}
                    </div>
                  </div>
                  <Link to={`/curriculum/classes/${c.id}`}
                    className="text-emerald-700 hover:underline text-sm font-medium">{adminText(" Open ")}</Link>
                  <button onClick={() => removeClass(c.id)}
                    className="text-rose-600 hover:underline text-sm">{actionLabel(t('admin.auto.delete'))}</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
