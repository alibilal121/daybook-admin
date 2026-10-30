import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { getCreators, verifyCreator, suspendCreator, unsuspendCreator } from '../../api/marketplace';
import { CheckCircle, XCircle, UserCheck, Ban, RotateCw } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Creators() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getCreators().then(setRows).catch(() => toast.error(adminText('Failed'))).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const suspend = async (id, name) => {
    const reason = prompt(adminText(`Reason for suspending ${name}?`));
    if (!reason) return;
    try { await suspendCreator(id, reason); toast.success(adminText('Suspended')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const unsuspend = async (id, name) => {
    if (!confirm(adminText(`Unsuspend ${name}? Their books will stay archived — you'll need to republish them.`))) return;
    try { await unsuspendCreator(id); toast.success(adminText('Unsuspended')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const verify = async (id, name) => {
    if (!confirm(adminText(`Mark ${name} as a verified creator?`))) return;
    try { await verifyCreator(id); toast.success(adminText('Verified')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.creators'))}</PageTitle>
          
        </div>
        <button onClick={load} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{actionLabel(t('admin.auto.refresh'))}</button>
      </div>

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       rows.length === 0 ? <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">{t('admin.auto.no_creators_yet')}</div> : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                <th className="px-4 py-3">{t('admin.auto.role')}</th>
                <th className="px-4 py-3">{t('admin.auto.verified')}</th>
                <th className="px-4 py-3">{t('admin.auto.books')}</th>
                <th className="px-4 py-3">{t('admin.auto.published')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map(r => (
                <tr key={r.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{r.username}</div>
                    <div className="text-xs text-zinc-400">{r.email}</div>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">{adminText(r.role)}</span></td>
                  <td className="px-4 py-3">
                    {r.verified
                      ? <span className="inline-flex items-center gap-1 text-emerald-600 text-xs font-medium"><CheckCircle size={14} />{adminText(" Verified")}</span>
                      : <span className="inline-flex items-center gap-1 text-zinc-400 text-xs"><XCircle size={14} />{t('admin.auto.unverified')}</span>}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{r.book_count}</td>
                  <td className="px-4 py-3 tabular-nums">{r.published_count}</td>
                  <td className="px-4 py-3">
                    {r.suspended_at
                      ? <span className="text-xs text-rose-600 inline-flex items-center gap-1" title={adminText(r.suspended_reason || '')}><Ban size={12} />{t('admin.auto.suspended')}</span>
                      : <span className="text-xs text-emerald-600">{t('admin.auto.active')}</span>}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <div className="inline-flex gap-1">
                      {!r.verified && (
                        <button onClick={() => verify(r.id, r.username)} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-1">
                          <UserCheck size={12} />{actionLabel(t('admin.auto.verify'))}</button>
                      )}
                      {r.suspended_at ? (
                        <button onClick={() => unsuspend(r.id, r.username)} className="text-xs px-3 py-1.5 rounded-lg border border-emerald-300 text-emerald-700 hover:bg-emerald-50 inline-flex items-center gap-1">
                          <RotateCw size={12} />{actionLabel(t('admin.auto.unsuspend'))}</button>
                      ) : (
                        <button onClick={() => suspend(r.id, r.username)} className="text-xs px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1">
                          <Ban size={12} />{actionLabel(t('admin.auto.suspend'))}</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
