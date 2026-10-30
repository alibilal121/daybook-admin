import LessonsList from '../lessons/LessonsList';
import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { schoolsApi } from '../../../api/schools';

export default function SchoolsList() {
  useAdminText();

  const { t, lang } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setRows(await schoolsApi.listSchools()); }
    catch { toast.error(adminText('Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id, name) => {
    if (!confirm(adminText(`Delete "${name}" and all its classes + enrollments?`))) return;
    try { await schoolsApi.deleteSchool(id); toast.success(adminText('Deleted')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(t('admin.auto.schools'))}</PageTitle>
          
        </div>
        <button onClick={() => nav('/curriculum/schools/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">{actionLabel(adminText(" + New School "))}</button>
      </div>

      <details open className="mb-6 rounded-xl border border-line bg-white p-4 sm:p-5">
        <summary className="cursor-pointer text-sm font-semibold text-ink">{lang === 'ar' ? 'تصفّح المنهج' : 'Browse curriculum'}</summary>
        <LessonsList embedded />
      </details>
      <h2 className="mb-3 text-sm font-semibold text-ink">{t('admin.auto.schools')}</h2>
      <div className="bg-white rounded-xl border border-line overflow-x-auto">
        {loading ? <div className="p-8 text-slate">{adminText("Loading…")}</div>
         : rows.length === 0 ? <div className="p-8 text-slate">{t('admin.auto.no_schools_yet')}</div>
         : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.name')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.city')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.contact')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.classes')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.students')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.status')}</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-sm font-medium text-ink">
                    <bdi dir="auto">{lang === 'ar' ? (r.name_ar || r.name_en) : (r.name_en || r.name_ar)}</bdi>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">{r.city || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate">{r.contact_name || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono">{r.class_count}</td>
                  <td className="px-4 py-3 text-xs font-mono">{r.student_count}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      r.status === 'active' ? 'bg-emerald-100 text-emerald-800'
                      : r.status === 'trial' ? 'bg-amber-100 text-amber-800'
                      : 'bg-zinc-100 text-zinc-700'
                    }`}>{adminText(r.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/schools/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium me-3">{t('admin.auto.open')}</Link>
                    <button onClick={() => remove(r.id, r.name_en || r.name_ar)} className="text-red-600 hover:underline text-sm font-medium">{actionLabel(t('admin.auto.delete'))}</button>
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
