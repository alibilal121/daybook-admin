import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { DollarSign, TrendingUp, CheckCircle2, Package, KeyRound, Settings } from 'lucide-react';

export default function RevenueDashboard() {
  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments/admin/revenue')
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading…</div>;

  const maxRev = Math.max(...(stats?.daily || []).map(d => parseFloat(d.revenue)), 1);

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2">{t('admin.auto.revenue')}</PageTitle>
        <p className="text-sm text-slate">{t('admin.auto.track_sales_refunds_and_top_courses')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <KPI label={t('admin.auto.total_revenue')} value={`$${stats.total_revenue.toFixed(2)}`} icon={DollarSign} color="bg-green-50 text-green-700" />
        <KPI label={t('admin.auto.net_revenue')} value={`$${stats.net_revenue.toFixed(2)}`} icon={TrendingUp} color="bg-blue-50 text-blue-700" />
        <KPI label={t('admin.auto.paid_orders')} value={stats.paid_orders} icon={CheckCircle2} color="bg-purple-50 text-purple-700" />
        <KPI label={t('admin.auto.pending')} value={stats.pending_orders} icon="⏳" color="bg-amber-50 text-amber-700" />
      </div>

      {stats.daily.length > 0 && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-8">
          <h3 className="font-semibold mb-4">{t('admin.auto.revenue_last_30_days')}</h3>
          <div className="flex items-end gap-1 h-40">
            {stats.daily.map((d, i) => {
              const h = (parseFloat(d.revenue) / maxRev) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center">
                  <div className="w-full bg-green-500 rounded-t"
                    style={{ height: `${Math.max(h, 2)}%` }}
                    title={`${d.date}: $${d.revenue}`} />
                  <div className="text-[8px] text-zinc-400 mt-1 truncate w-full text-center">
                    {d.date?.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Link to="/payments/orders" className="card p-5 hover:shadow-md transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"><Package size={20} /></div>
          <div className="font-semibold">{t('admin.auto.orders')}</div>
          <div className="text-xs text-slate">{t('admin.auto.view_all_orders_and_refunds')}</div>
        </Link>
        <Link to="/payments/access" className="card p-5 hover:shadow-md transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><KeyRound size={20} /></div>
          <div className="font-semibold">{t('admin.auto.access_grants')}</div>
          <div className="text-xs text-slate">{t('admin.auto.who_has_access_to_what')}</div>
        </Link>
        <Link to="/payments/settings" className="card p-5 hover:shadow-md transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700"><Settings size={20} /></div>
          <div className="font-semibold">{t('admin.auto.stripe_settings')}</div>
          <div className="text-xs text-slate">{t('admin.auto.api_keys_and_urls')}</div>
        </Link>
      </div>

      {stats.top_courses.length > 0 && (
        <div className="bg-white rounded-2xl border border-line p-6 mt-8">
          <h3 className="font-semibold mb-4">{t('admin.auto.top_selling_courses')}</h3>
          <div className="space-y-3">
            {stats.top_courses.map(c => (
              <div key={c.id} className="flex items-center gap-4">
                <div className="text-3xl">{c.icon}</div>
                <div className="flex-1">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-slate">${c.price} · {c.sales} sales</div>
                </div>
                <div className="font-semibold text-green-600">
                  ${parseFloat(c.revenue).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function KPI({ label, value, icon: Icon, color }) {
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="text-2xl mb-1"><Icon size={18} strokeWidth={2} /></div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs opacity-80">{label}</div>
    </div>
  );
}
