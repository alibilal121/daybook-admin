import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { workflowApi } from '../../../api/workflow';

export default function PendingReview() {
  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  const load = async () => {
    setLoading(true);
    try { setRows(await workflowApi.pending()); }
    catch { toast.error('Load failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const act = async (action, id, code) => {
    let comment = null;
    if (action === 'reject') {
      comment = prompt(`Reason for rejecting "${code}"?`);
      if (comment === null) return;
    }
    setActing(id);
    try {
      await workflowApi[action]('item', id, comment);
      toast.success(action === 'approve' ? 'Item approved' : 'Sent back');
      await load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Action failed');
    } finally {
      setActing(null);
    }
  };

  return (
    <div className="p-8 max-w-5xl">
      <div className="text-sm text-slate mb-4">
        <Link to="/curriculum/workflow" className="hover:text-emerald-600">{t('admin.auto.workflow')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.pending_review')}</span>
      </div>

      <PageTitle as="h1" className="mb-1">{t('admin.auto.pending_review')}</PageTitle>
      <p className="text-slate mb-6">{t('admin.auto.items_waiting_for_your_approval')}</p>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? (
          <div className="p-8 text-slate">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-5xl mb-3">🎉</div>
            <div className="font-bold text-ink">{t('admin.auto.nothing_waiting')}</div>
            <p className="text-sm text-slate mt-1">{t('admin.auto.all_items_have_been_reviewed')}</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.code')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.title')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.template')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.skills')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.submitted')}</th>
                <th className="w-48"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-xs font-mono text-slate">{r.code}</td>
                  <td className="px-4 py-3 text-sm font-medium text-ink">{r.title || r.code}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-mono bg-zinc-100 px-2 py-0.5 rounded">{r.template_code}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">{r.skill_count}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {new Date(r.updated_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/items/${r.id}`} className="text-slate hover:text-ink text-sm mr-3">{t('admin.auto.view')}</Link>
                    <button onClick={() => act('reject', r.id, r.code)} disabled={acting === r.id}
                      className="text-rose-600 hover:underline text-sm font-medium mr-3 disabled:opacity-40">{t('admin.auto.send_back')}</button>
                    <button onClick={() => act('approve', r.id, r.code)} disabled={acting === r.id}
                      className="text-emerald-700 hover:underline text-sm font-bold disabled:opacity-40">
                      Approve
                    </button>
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
