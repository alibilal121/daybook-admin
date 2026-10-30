import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const STATUS_STYLE = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-zinc-100 text-zinc-700',
};

export default function ProRefunds() {
  useAdminText();

  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});

  const load = async () => {
    setLoading(true);
    try { setRows((await api.get('/subscriptions/admin/refunds', { params: { status } })).data.requests || []); }
    catch { toast.error(adminText('Failed to load refund requests')); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [status]);

  const decide = async (r, decision) => {
    const msg = decision === 'approved'
      ? 'Approve this refund request? Return the money yourself in Stripe (or by hand for transfers). A manual Pro membership ends now.'
      : 'Reject this refund request?';
    if (!confirm(adminText(msg))) return;
    try {
      await api.post(`/subscriptions/admin/refunds/${r.id}/decide`, { status: decision, note: notes[r.id] || '' });
      toast.success(adminText(decision === 'approved' ? 'Approved' : 'Rejected'));
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  return (
    <div>
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(adminText("Pro refund requests"))}</PageTitle>
      <p className="text-sm text-slate mb-6">{adminText("Learners ask from the Manage tab of the Pro screen. Approving records the decision; the money is returned in the Stripe dashboard (or by hand for Iraqi transfers).")}</p>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border rounded-lg mb-4">
        {['pending', 'approved', 'rejected', 'all'].map((x) => <option key={x} value={x}>{adminText(x)}</option>)}
      </select>
      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="space-y-3">
          {rows.length === 0 && <div className="bg-white rounded-2xl border border-line p-6 text-slate">{adminText("No requests.")}</div>}
          {rows.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-bold">{r.username} <span className="text-xs text-slate font-normal">{r.email} · #{r.user_id}</span></div>
                  <div className="text-xs text-slate">{r.plan_code || '-'} · {r.source || '-'} · {new Date(r.created_at).toLocaleString()}</div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_STYLE[r.status] || ''}`}>{adminText(r.status)}</span>
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap">{r.reason}</p>
              {r.status === 'pending' ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <input placeholder={adminText("Note to the learner (optional)")} value={notes[r.id] || ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} className="flex-1 min-w-[200px] px-3 py-2 border rounded-lg" />
                  <button onClick={() => decide(r, 'approved')} className="px-4 py-2 rounded-xl bg-black text-white font-bold">{actionLabel(adminText("Approve"))}</button>
                  <button onClick={() => decide(r, 'rejected')} className="px-4 py-2 rounded-xl border font-bold">{actionLabel(adminText("Reject"))}</button>
                </div>
              ) : r.admin_note ? <p className="mt-2 text-xs text-slate">{adminText("Note: ")}{r.admin_note}</p> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
