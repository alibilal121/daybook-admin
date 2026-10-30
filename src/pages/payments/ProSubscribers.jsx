import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const STATUS_STYLE = {
  active: 'bg-green-100 text-green-800', trialing: 'bg-blue-100 text-blue-800',
  past_due: 'bg-amber-100 text-amber-800', canceled: 'bg-zinc-100 text-zinc-700',
  unpaid: 'bg-red-100 text-red-800', expired: 'bg-zinc-100 text-zinc-700', incomplete: 'bg-zinc-100 text-zinc-700',
};

export default function ProSubscribers() {
  useAdminText();

  const [data, setData] = useState({ subscribers: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [grant, setGrant] = useState({ identifier: '', days: 30 });
  const [resolved, setResolved] = useState(null);
  const [finding, setFinding] = useState(false);
  const [granting, setGranting] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setData((await api.get('/subscriptions/admin/subscribers', { params: { search, status } })).data); }
    catch { toast.error(adminText('Failed to load subscribers')); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [search, status]);

  const doLookup = async () => {
    const identifier = grant.identifier.trim();
    setResolved(null);
    if (!identifier) return toast.error(adminText('Enter an email address or user ID'));
    setFinding(true);
    try {
      const { data: result } = await api.get('/subscriptions/admin/users/resolve', { params: { identifier } });
      setResolved({ ...result.user, identifier });
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not find account'));
    } finally {
      setFinding(false);
    }
  };

  const matchConfirmed = resolved && resolved.identifier === grant.identifier.trim();
  const isUnavailable = resolved && (resolved.suspended || resolved.deletion_requested);
  const externalMembership = resolved && resolved.subscription_source !== 'manual' &&
    ['active', 'trialing', 'past_due'].includes(resolved.subscription_status);
  const validDays = Number.isInteger(Number(grant.days)) && Number(grant.days) >= 1 && Number(grant.days) <= 3650;
  const canGrant = !!matchConfirmed && !finding && !granting && !isUnavailable && !externalMembership && validDays;

  const doGrant = async () => {
    if (!canGrant) return toast.error(adminText('Find and verify the account and enter valid days first'));
    const message = `Give Pro to ${resolved.username} (${resolved.email}, user #${resolved.id}) for ${grant.days} days?`;
    if (!window.confirm(message)) return;
    setGranting(true);
    try {
      // Sending BOTH values makes the backend reject a stale or mismatched account.
      await api.post('/subscriptions/admin/grant', {
        user_id: resolved.id, email: resolved.email, days: Number(grant.days),
      });
      toast.success(adminText('Pro granted successfully'));
      setGrant({ identifier: '', days: 30 });
      setResolved(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to grant Pro')); }
    finally { setGranting(false); }
  };

  const revoke = async (user_id) => {
    if (!window.confirm('End this manual Pro membership now?')) return;
    try { await api.post('/subscriptions/admin/revoke', { user_id }); toast.success(adminText('Ended')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to end membership')); }
  };

  const s = data.summary || {};
  const Card = ({ label, value }) => (
    (useAdminText(), <div className="bg-white rounded-2xl border border-line p-4">
      <div className="text-xs text-slate uppercase font-bold">{adminText(label)}</div>
      <div className="text-2xl font-extrabold">{value ?? 0}</div>
    </div>)
  );

  return (
    <div>
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(adminText("Pro subscribers"))}</PageTitle>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card label={adminText("Active")} value={s.active} />
        <Card label={adminText("Payment failing")} value={s.past_due} />
        <Card label={adminText("Ended")} value={s.ended} />
        <Card label={adminText("Monthly recurring revenue")} value={Number(s.mrr || 0).toFixed(2)} />
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6">
        <div className="font-extrabold text-base mb-1">{adminText("Give Pro manually")}</div>
        <p className="text-sm text-slate mb-4">{adminText("Look up any registered account by its exact email address or user ID, even if it has never subscribed.")}</p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm font-bold flex-1 min-w-[230px]">{adminText("User email or ID ")}<input
              className="block mt-1 px-3 py-2 border rounded-lg w-full"
              type="text" dir="ltr" autoComplete="off"
              placeholder={adminText("email@example.com or 123")}
              value={grant.identifier}
              onChange={(e) => { setGrant((g) => ({ ...g, identifier: e.target.value })); setResolved(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); doLookup(); } }}
            />
          </label>
          <button
            type="button" disabled={finding || !grant.identifier.trim()}
            onClick={doLookup}
            className="px-4 py-2 rounded-xl border border-zinc-300 font-bold disabled:opacity-40"
          >{actionLabel(finding ? adminText('Finding…') : adminText('Find account'))}</button>
          <label className="text-sm font-bold">{adminText("Days ")}<input className="block mt-1 px-3 py-2 border rounded-lg w-28" type="number" min="1" max="3650" step="1"
              value={grant.days} onChange={(e) => setGrant((g) => ({ ...g, days: e.target.value }))} />
          </label>
          <button
            type="button" disabled={!canGrant} onClick={doGrant}
            className="px-4 py-2 rounded-xl bg-black text-white font-bold disabled:opacity-40 disabled:cursor-not-allowed"
          >{actionLabel(granting ? adminText('Granting…') : adminText('Give Pro (manual)'))}</button>
        </div>
        {matchConfirmed && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3" role="status">
            <div className="font-extrabold text-emerald-900">{adminText("Account found — verify before granting")}</div>
            <div className="mt-1 text-sm text-emerald-950 break-words">
              <strong>{resolved.username}</strong> · {resolved.email}{adminText(" · User ID #")}{resolved.id}
            </div>
            <div className="text-xs text-emerald-900 mt-1">{adminText(" Current subscription: ")}{resolved.subscription_status || adminText('none')}{resolved.subscription_source ? ` (${resolved.subscription_source})` : ''}
              {resolved.current_period_end ? `${adminText(" · Ends ")}${new Date(resolved.current_period_end).toLocaleDateString()}` : ''}
            </div>
            {isUnavailable && <p className="mt-2 text-sm font-bold text-red-700">{adminText("This account is suspended or pending deletion. Manual grant is blocked.")}</p>}
            {externalMembership && <p className="mt-2 text-sm font-bold text-amber-800">{adminText("This account has an external billing subscription. Manage it through the billing provider instead.")}</p>}
            {!validDays && <p className="mt-2 text-sm font-bold text-red-700">{adminText("Enter a whole number of days from 1 to 3650.")}</p>}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <input placeholder={adminText("Search subscribers by username, email, or ID…")} dir="ltr" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full md:w-96 px-3 py-2 border rounded-lg" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 border rounded-lg">
          {['all', 'active', 'trialing', 'past_due', 'canceled', 'unpaid', 'expired'].map((x) => <option key={x} value={x}>{adminText(x)}</option>)}
        </select>
      </div>

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr><th className="px-4 py-3">{adminText("User")}</th><th className="px-4 py-3">{adminText("Plan")}</th><th className="px-4 py-3">{adminText("Status")}</th><th className="px-4 py-3">{adminText("Source")}</th><th className="px-4 py-3">{adminText("Ends")}</th><th /></tr>
            </thead>
            <tbody>
              {data.subscribers.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-slate">{adminText("No subscribers yet.")}</td></tr>}
              {data.subscribers.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="px-4 py-3"><div className="font-bold">{r.username}</div><div className="text-xs text-slate">{r.email} · #{r.user_id}</div></td>
                  <td className="px-4 py-3">{r.plan_code || '-'}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_STYLE[r.status] || ''}`}>{adminText(r.status)}</span>{r.cancel_at_period_end ? <span className="ms-2 text-xs text-slate">{adminText("cancels at end")}</span> : null}</td>
                  <td className="px-4 py-3">{r.source}</td>
                  <td className="px-4 py-3">{r.current_period_end ? new Date(r.current_period_end).toLocaleDateString() : '-'}</td>
                  <td className="px-4 py-3 text-end">{r.source === 'manual' && <button onClick={() => revoke(r.user_id)} className="font-bold underline">{actionLabel(adminText("End"))}</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
