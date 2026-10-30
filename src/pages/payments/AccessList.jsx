import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function AccessList() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments/admin/access', { params: { search } });
      setRows(res.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const revoke = async (user_id, course_id) => {
    if (!confirm(adminText('Revoke access?'))) return;
    try {
      await api.post('/payments/admin/revoke-access', { user_id, course_id });
      toast.success(adminText('Revoked'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const typeColor = {
    free: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    granted: 'bg-purple-100 text-purple-800',
    admin: 'bg-amber-100 text-amber-800',
  };

  return (
    <div>
      

      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.auto.access_grants'))}</PageTitle>

      <input placeholder={adminText("Search by user or email…")}
        value={search} onChange={e => setSearch(e.target.value)}
        className="w-full md:w-80 px-3 py-2 border rounded-lg mb-4" />

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr>
                <th className="px-4 py-3">{t('admin.auto.user')}</th>
                <th className="px-4 py-3">{t('admin.auto.course')}</th>
                <th className="px-4 py-3">{t('admin.auto.access_type')}</th>
                <th className="px-4 py-3">{t('admin.auto.granted')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.username}</div>
                    <div className="text-xs text-slate">{r.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="mr-1">{r.course_icon}</span>{r.course_name}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${typeColor[r.access_type]}`}>
                      {r.access_type}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {new Date(r.granted_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button onClick={() => revoke(r.user_id, r.course_id)}
                      className="text-xs text-red-600 hover:text-red-800">{actionLabel(t('admin.auto.revoke'))}</button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate">{t('admin.auto.no_access_grants_yet')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
