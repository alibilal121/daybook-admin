import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const STYLE = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-green-100 text-green-800', rejected: 'bg-zinc-100 text-zinc-700' };

export default function ManualPayments() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setRows((await api.get('/payment-methods/admin/manual', { params: { status } })).data); }
    catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [status]);

  const approve = async (r) => {
    if (!confirm(`Approve ${Number(r.amount).toLocaleString()} ${r.currency} from ${r.username}? Access starts now.`)) return;
    try { await api.post(`/payment-methods/admin/manual/${r.id}/approve`); toast.success('Approved'); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };
  const reject = async (r) => {
    const note = prompt('Reason (the learner can see it):', 'We did not receive the transfer');
    if (note === null) return;
    try { await api.post(`/payment-methods/admin/manual/${r.id}/reject`, { note }); toast.success('Rejected'); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-extrabold tracking-tight">Payments to review</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border rounded-lg">
          {['pending', 'approved', 'rejected', 'all'].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      <p className="text-sm text-slate mb-4">Check the transfer in your wallet or bank first. Approving pays the order or starts Pro immediately. A request without a transfer number has not been paid yet.</p>
      {loading ? <div>Loading…</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr><th className="px-4 py-3">Learner</th><th className="px-4 py-3">For</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Transfer no.</th><th className="px-4 py-3">Status</th><th /></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-slate">Nothing here.</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-line align-top">
                  <td className="px-4 py-3"><div className="font-bold">{r.username}</div><div className="text-xs text-slate">{r.email} · #{r.user_id}</div></td>
                  <td className="px-4 py-3">{r.kind === 'subscription' ? `Pro (${r.plan_code})` : `Order ${r.order_id}`}</td>
                  <td className="px-4 py-3 font-bold">{Number(r.amount).toLocaleString()} {r.currency}</td>
                  <td className="px-4 py-3">{r.method_name || r.method_code}</td>
                  <td className="px-4 py-3">{r.reference || <span className="text-rose-700 font-bold">not sent yet</span>}{r.note ? <div className="text-xs text-slate">{r.note}</div> : null}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${STYLE[r.status] || ''}`}>{r.status}</span>{r.admin_note ? <div className="text-xs text-slate">{r.admin_note}</div> : null}</td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    {r.status === 'pending' && (<>
                      <button onClick={() => approve(r)} className="font-bold underline text-emerald-700 me-3">Approve</button>
                      <button onClick={() => reject(r)} className="font-bold underline text-rose-700">Reject</button>
                    </>)}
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
