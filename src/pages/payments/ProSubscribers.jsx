import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const STATUS_STYLE = {
  active: 'bg-green-100 text-green-800', trialing: 'bg-blue-100 text-blue-800',
  past_due: 'bg-amber-100 text-amber-800', canceled: 'bg-zinc-100 text-zinc-700',
  unpaid: 'bg-red-100 text-red-800', expired: 'bg-zinc-100 text-zinc-700', incomplete: 'bg-zinc-100 text-zinc-700',
};

export default function ProSubscribers() {
  const [data, setData] = useState({ subscribers: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [grant, setGrant] = useState({ user_id: '', days: 30 });

  const load = async () => {
    setLoading(true);
    try { setData((await api.get('/subscriptions/admin/subscribers', { params: { search, status } })).data); }
    catch { toast.error('Failed to load subscribers'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [search, status]);

  const doGrant = async () => {
    if (!grant.user_id) return toast.error('Enter the user id');
    if (!confirm(`Give Pro to user ${grant.user_id} for ${grant.days} days?`)) return;
    try {
      await api.post('/subscriptions/admin/grant', { user_id: Number(grant.user_id), days: Number(grant.days) });
      toast.success('Pro granted'); setGrant({ user_id: '', days: 30 }); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };
  const revoke = async (user_id) => {
    if (!confirm('End this manual Pro membership now?')) return;
    try { await api.post('/subscriptions/admin/revoke', { user_id }); toast.success('Ended'); load(); }
    catch { toast.error('Failed'); }
  };

  const s = data.summary || {};
  const Card = ({ label, value }) => (
    <div className="bg-white rounded-2xl border border-line p-4">
      <div className="text-xs text-slate uppercase font-bold">{label}</div>
      <div className="text-2xl font-extrabold">{value ?? 0}</div>
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-extrabold tracking-tight mb-6">Pro subscribers</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card label="Active" value={s.active} />
        <Card label="Payment failing" value={s.past_due} />
        <Card label="Ended" value={s.ended} />
        <Card label="Monthly recurring revenue" value={Number(s.mrr || 0).toFixed(2)} />
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6 flex flex-wrap items-end gap-3">
        <label className="text-sm font-bold">User id
          <input className="block px-3 py-2 border rounded-lg w-32" value={grant.user_id} onChange={(e) => setGrant({ ...grant, user_id: e.target.value })} />
        </label>
        <label className="text-sm font-bold">Days
          <input className="block px-3 py-2 border rounded-lg w-24" type="number" min="1" value={grant.days} onChange={(e) => setGrant({ ...grant, days: e.target.value })} />
        </label>
        <button onClick={doGrant} className="px-4 py-2 rounded-xl bg-black text-white font-bold">Give Pro (manual)</button>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input placeholder="Search by user or email…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-80 px-3 py-2 border rounded-lg" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border rounded-lg">
          {['all', 'active', 'trialing', 'past_due', 'canceled', 'unpaid', 'expired'].map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>

      {loading ? <div>Loading…</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Plan</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Ends</th><th /></tr>
            </thead>
            <tbody>
              {data.subscribers.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-slate">No subscribers yet.</td></tr>}
              {data.subscribers.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-4 py-3"><div className="font-bold">{r.username}</div><div className="text-xs text-slate">{r.email} · #{r.user_id}</div></td>
                  <td className="px-4 py-3">{r.plan_code || '-'}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_STYLE[r.status] || ''}`}>{r.status}</span>{r.cancel_at_period_end ? <span className="ms-2 text-xs text-slate">cancels at end</span> : null}</td>
                  <td className="px-4 py-3">{r.source}</td>
                  <td className="px-4 py-3">{r.current_period_end ? new Date(r.current_period_end).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-end">{r.source === 'manual' && <button onClick={() => revoke(r.user_id)} className="font-bold underline">End</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
