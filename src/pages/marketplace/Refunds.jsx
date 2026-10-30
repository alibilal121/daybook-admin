import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { RefreshCw, Undo2, Search } from 'lucide-react';
import { getAdminOrders, refundOrder, getRefundLog } from '../../api/marketplace';
import { toast } from 'react-toastify';

const STATUS_BADGE = {
  pending:  'border-amber-200 bg-amber-50 text-amber-900',
  paid:     'border-emerald-200 bg-emerald-50 text-emerald-900',
  failed:   'border-rose-200 bg-rose-50 text-rose-900',
  refunded: 'border-zinc-200 bg-zinc-50 text-zinc-600',
  cancelled:'border-zinc-200 bg-white text-zinc-500',
};

function RefundModal({ order, onClose, onConfirm }) {
  useAdminText();

  const { t } = useLocale();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return toast.error(adminText('Reason required'));
    setBusy(true);
    try { await onConfirm(order.id, reason); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold text-lg mb-2">{t('admin.auto.refund_order')}</h3>
        <div className="text-sm text-zinc-600 mb-4">
          <div><strong>{order.book_title_ar || order.book_title_en}</strong></div>
          <div className="text-xs text-zinc-500 mt-1">{adminText("Buyer: ")}{order.buyer_name}{adminText(" · Amount: ")}{Number(order.amount).toLocaleString()} {order.currency}</div>
        </div>
        <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.reason')}</label>
        <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3}
          placeholder={adminText(t('admin.auto.why_are_you_refunding_this_order'))} className="w-full border rounded-lg p-2 text-sm mb-4" />
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
          <button type="submit" disabled={busy} className="px-4 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 text-sm disabled:opacity-50">
            {actionLabel(busy ? adminText('Refunding…') : adminText('Confirm refund'))}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Refunds() {
  useAdminText();

  const { t } = useLocale();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [log, setLog] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [refundTarget, setRefundTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      getAdminOrders({ status: statusFilter, limit: 200 }).catch(() => []),
      getRefundLog().catch(() => []),
    ]).then(([o, r]) => { setOrders(o); setLog(r); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [statusFilter]);

  const doRefund = async (orderId, reason) => {
    try {
      await refundOrder(orderId, reason);
      toast.success(adminText('Refunded'));
      setRefundTarget(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const filtered = orders.filter(o => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (o.id || '').toLowerCase().includes(q) ||
      (o.buyer_name || '').toLowerCase().includes(q) ||
      (o.buyer_email || '').toLowerCase().includes(q) ||
      (o.book_title_ar || '').toLowerCase().includes(q) ||
      (o.book_title_en || '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.orders_refunds'))}</PageTitle>
          
        </div>
        <button onClick={load} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50 inline-flex items-center gap-1">
          <RefreshCw size={12} />{actionLabel(adminText(" Refresh "))}</button>
      </div>

      <div className="flex items-center gap-2 mb-4 border-b border-zinc-200">
        {[
          { id: 'orders', label: `Orders (${orders.length})` },
          { id: 'log',    label: `Refund log (${log.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${
              tab === t.id ? 'border-blue-600 text-blue-700' : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}>{actionLabel(adminText(t.label))}</button>
        ))}
      </div>

      {tab === 'orders' && (
        <>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={adminText("Search order id, buyer, book…")}
                className="pl-9 pr-3 py-2 border rounded-lg text-sm w-72" />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm">
              <option value="all">{adminText(t('admin.auto.all_statuses'))}</option>
              <option value="pending">{adminText(t('admin.auto.pending'))}</option>
              <option value="paid">{adminText(t('admin.auto.paid'))}</option>
              <option value="refunded">{adminText(t('admin.auto.refunded'))}</option>
              <option value="failed">{adminText(t('admin.auto.failed'))}</option>
              <option value="cancelled">{adminText(t('admin.auto.cancelled'))}</option>
            </select>
          </div>

          {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
           filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">{t('admin.auto.no_orders_match')}</div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200">
                  <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                    <th className="px-4 py-3">{t('admin.auto.order')}</th>
                    <th className="px-4 py-3">{t('admin.auto.book')}</th>
                    <th className="px-4 py-3">{t('admin.auto.buyer')}</th>
                    <th className="px-4 py-3 text-end">{t('admin.auto.amount')}</th>
                    <th className="px-4 py-3">{t('admin.auto.status')}</th>
                    <th className="px-4 py-3">{t('admin.auto.date')}</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filtered.map(o => (
                    <tr key={o.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3 font-mono text-xs text-zinc-500">{o.id.slice(0, 24)}</td>
                      <td className="px-4 py-3">
                        <Link to={`/marketplace/books/${o.book_id}/edit`} className="font-medium hover:text-blue-600">
                          {o.book_title_ar || o.book_title_en}
                        </Link>
                        <div className="text-xs text-zinc-400">{o.creator_name}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{o.buyer_name}</div>
                        <div className="text-xs text-zinc-400">{o.buyer_email}</div>
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums font-medium">{Number(o.amount).toLocaleString()} {o.currency}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border ${STATUS_BADGE[o.status] || STATUS_BADGE.pending}`}>{adminText(o.status)}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-500">{new Date(o.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-end">
                        {o.status === 'paid' && (
                          <button onClick={() => setRefundTarget(o)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 inline-flex items-center gap-1">
                            <Undo2 size={11} />{actionLabel(t('admin.auto.refund'))}</button>
                        )}
                        {o.status === 'refunded' && <span className="text-xs text-zinc-400">{t('admin.auto.refunded')}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {tab === 'log' && (
        <>
          {log.length === 0 ? (
            <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">{t('admin.auto.no_refunds_issued_yet')}</div>
          ) : (
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 border-b border-zinc-200">
                  <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                    <th className="px-4 py-3">{t('admin.auto.book')}</th>
                    <th className="px-4 py-3">{t('admin.auto.buyer')}</th>
                    <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                    <th className="px-4 py-3 text-end">{t('admin.auto.amount')}</th>
                    <th className="px-4 py-3">{t('admin.auto.reason')}</th>
                    <th className="px-4 py-3">{t('admin.auto.refunded_by')}</th>
                    <th className="px-4 py-3">{t('admin.auto.date')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {log.map(r => (
                    <tr key={r.id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3 font-medium">{r.book_title_ar || r.book_title_en}</td>
                      <td className="px-4 py-3 text-zinc-600">{r.buyer_name}</td>
                      <td className="px-4 py-3 text-zinc-600">{r.creator_name}</td>
                      <td className="px-4 py-3 text-end tabular-nums">{Number(r.amount).toLocaleString()} {r.currency}</td>
                      <td className="px-4 py-3 text-zinc-500 max-w-xs truncate">{r.reason || '—'}</td>
                      <td className="px-4 py-3 text-zinc-500">{r.refunded_by_name}</td>
                      <td className="px-4 py-3 text-xs text-zinc-500">{new Date(r.refunded_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {refundTarget && (
        <RefundModal
          order={refundTarget}
          onClose={() => setRefundTarget(null)}
          onConfirm={doRefund}
        />
      )}
    </div>
  );
}
