import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { schoolsApi } from '../../../api/schools';

export default function SchoolsList() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setRows(await schoolsApi.listSchools()); }
    catch { toast.error('Load failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id, name) => {
    if (!confirm(`Delete "${name}" and all its classes + enrollments?`)) return;
    try { await schoolsApi.deleteSchool(id); toast.success('Deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1">{t('admin.auto.schools')}</PageTitle>
          <p className="text-slate mt-1">{t('admin.auto.pilot_schools_and_their_classes')}</p>
        </div>
        <button onClick={() => nav('/curriculum/schools/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">
          + New School
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? <div className="p-8 text-slate">Loading…</div>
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
                    {r.name_en || r.name_ar}
                    {r.name_ar && r.name_en && <div className="text-xs text-slate" dir="rtl">{r.name_ar}</div>}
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
                    }`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/schools/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium mr-3">{t('admin.auto.open')}</Link>
                    <button onClick={() => remove(r.id, r.name_en || r.name_ar)} className="text-red-600 hover:underline text-sm font-medium">{t('admin.auto.delete')}</button>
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
