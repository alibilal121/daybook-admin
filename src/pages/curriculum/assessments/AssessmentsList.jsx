import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { assessmentsApi } from '../../../api/assessments';
import { crud } from '../../../api/curriculum';

export default function AssessmentsList() {
  useAdminText();

  const { t } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ grade_id: '', subject_id: '', status: '' });

  const load = async () => {
    setLoading(true);
    try { setRows(await assessmentsApi.list(filters)); }
    catch { toast.error(adminText('Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [filters.grade_id, filters.subject_id, filters.status]);

  const remove = async (id) => {
    if (!confirm(adminText('Delete this assessment?'))) return;
    try { await assessmentsApi.remove(id); toast.success(adminText('Deleted')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Delete failed')); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(t('admin.auto.mock_exams'))}</PageTitle>
          
        </div>
        <button
          onClick={() => nav('/curriculum/assessments/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
        >{actionLabel(adminText(" + New Assessment "))}</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filters.grade_id} onChange={e => setFilters({ ...filters, grade_id: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white">
          <option value="">{adminText(t('admin.auto.all_grades'))}</option>
          {grades.map(g => <option key={g.id} value={g.id}>{adminText(g.name || g.code)}</option>)}
        </select>
        <select value={filters.subject_id} onChange={e => setFilters({ ...filters, subject_id: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white">
          <option value="">{adminText(t('admin.auto.all_subjects'))}</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{adminText(s.name || s.code)}</option>)}
        </select>
        <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white">
          <option value="">{adminText(t('admin.auto.all_statuses'))}</option>
          <option value="draft">{adminText(t('admin.auto.draft'))}</option>
          <option value="published">{adminText(t('admin.auto.published'))}</option>
          <option value="archived">{adminText(t('admin.auto.archived'))}</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? (
          <div className="p-8 text-slate">{adminText("Loading…")}</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-slate">{t('admin.auto.no_assessments_yet_create_your_first_mock_exam')}</div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.code')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.title')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.kind')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.duration')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.blueprints')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.attempts')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.status')}</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-xs font-mono text-slate">{r.code}</td>
                  <td className="px-4 py-3 text-sm font-medium text-ink">
                    {r.title || r.title_en || r.code}
                  </td>
                  <td className="px-4 py-3 text-xs">{r.kind}</td>
                  <td className="px-4 py-3 text-xs">{r.duration_minutes}{adminText(" min")}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">
                      {r.blueprint_count}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {r.completed_count} / {r.attempt_count}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      r.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-700'
                    }`}>{adminText(r.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/assessments/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium mr-3">{adminText(" Edit ")}</Link>
                    <button onClick={() => remove(r.id)} className="text-red-600 hover:underline text-sm font-medium">{actionLabel(adminText(" Delete "))}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
