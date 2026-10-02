import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function OrdersList() {
  const { t } = useLocale();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/payments/admin/orders', { params: { status, search } });
      setOrders(res.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [status, search]);

  const markPaid = async (id) => {
    if (!confirm('Mark this order as paid and grant access?')) return;
    try {
      await api.post(`/payments/admin/orders/${id}/mark-paid`);
      toast.success('Marked paid');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const refund = async (id) => {
    const reason = prompt('Reason for refund (optional):');
    if (reason === null) return;
    try {
      await api.post(`/payments/admin/orders/${id}/refund`, { reason });
      toast.success('Refunded');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const statusColor = {
    paid: 'bg-green-100 text-green-800',
    pending: 'bg-amber-100 text-amber-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-zinc-100 text-ink',
    cancelled: 'bg-zinc-100 text-slate',
  };

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/payments" className="hover:text-blue-600">{t('admin.auto.payments')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.orders')}</span>
      </div>

      <PageTitle as="h2" className="mb-6">{t('admin.auto.orders')}</PageTitle>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input placeholder="Search by user, email, order ID…"
          value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[240px] px-3 py-2 border rounded-lg" />
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="px-3 py-2 border rounded-lg">
          <option value="all">{t('admin.auto.all_statuses')}</option>
          <option value="paid">{t('admin.auto.paid')}</option>
          <option value="pending">{t('admin.auto.pending')}</option>
          <option value="failed">{t('admin.auto.failed')}</option>
          <option value="refunded">{t('admin.auto.refunded')}</option>
          <option value="cancelled">{t('admin.auto.cancelled')}</option>
        </select>
      </div>

      {loading ? <div>Loading…</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr>
                <th className="px-4 py-3">{t('admin.auto.order')}</th>
                <th className="px-4 py-3">{t('admin.auto.user')}</th>
                <th className="px-4 py-3">{t('admin.auto.course')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.amount')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3">{t('admin.auto.date')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map(o => (
                <tr key={o.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs">{o.id.slice(0, 18)}…</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{o.username}</div>
                    <div className="text-xs text-slate">{o.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="mr-1">{o.course_icon}</span>{o.course_name}
                  </td>
                  <td className="px-4 py-3 text-end font-semibold">
                    ${parseFloat(o.amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${statusColor[o.status]}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-end space-x-2 whitespace-nowrap">
                    {o.status === 'pending' && (
                      <button onClick={() => markPaid(o.id)}
                        className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700">{t('admin.auto.mark_paid')}</button>
                    )}
                    {o.status === 'paid' && (
                      <button onClick={() => refund(o.id)}
                        className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded hover:bg-red-100">{t('admin.auto.refund')}</button>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate">{t('admin.auto.no_orders_yet')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
