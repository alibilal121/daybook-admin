import { HeroCard, SmallCard, QuickLink } from '../../components/ui/DashboardCards';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { DollarSign, TrendingUp, CheckCircle2, Package, KeyRound, Settings, Clock3, RotateCcw } from 'lucide-react';

export default function RevenueDashboard() {
  useAdminText();

  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/payments/admin/revenue')
      .then(res => setStats(res.data))
      .catch(e => { const message=e.response?.data?.error || 'Could not load payment data. Please retry.'; setError(adminText(message)); toast.error(adminText(message)); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>{adminText("Loading…")}</div>;

  if (error || !stats) return <div role="alert" className="rounded-xl border border-line bg-white p-6"><p>{error || adminText('Payment data is unavailable.')}</p><button className="mt-4 font-bold underline" onClick={()=>window.location.reload()}>{actionLabel(adminText("Retry"))}</button></div>;

  const maxRev = Math.max(...(stats?.daily || []).map(d => parseFloat(d.revenue)), 1);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.revenue'))}</PageTitle>
        
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 auto-rows-fr gap-3 mb-8">
        <HeroCard to="/payments/orders" icon={DollarSign} label={t('admin.auto.total_revenue')} value={'$' + Number(stats.total_revenue || 0).toFixed(2)} />
        <SmallCard icon={TrendingUp} label={t('admin.auto.net_revenue')} value={'$' + Number(stats.net_revenue || 0).toFixed(2)} />
        <SmallCard to="/payments/orders" icon={CheckCircle2} label={t('admin.auto.paid_orders')} value={stats.paid_orders} />
        <SmallCard to="/payments/orders" icon={Clock3} label={t('admin.auto.pending')} value={stats.pending_orders} />
        <SmallCard to="/payments/refunds" icon={RotateCcw} label={adminText('Refunded')} value={'$' + Number(stats.total_refunded || 0).toFixed(2)} />
      </div>

      {stats.daily.length > 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-8">
          <h3 className="text-sm font-semibold text-zinc-800 mb-4">{t('admin.auto.revenue_last_30_days')}</h3>
          <div className="flex items-end gap-1 h-40">
            {stats.daily.map((d, i) => {
              const h = (parseFloat(d.revenue) / maxRev) * 100;
              return (
                <div key={i} className="h-full min-w-0 flex-1 flex flex-col items-center justify-end">
                  <div className="w-full bg-emerald-600 rounded-t"
                    style={{ height: `${Math.max(h, 2)}%` }}
                    title={adminText(`${d.date}: $${d.revenue}`)} />
                  <div className="text-[8px] text-zinc-400 mt-1 truncate w-full text-center">
                    {d.date?.slice(5)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <QuickLink to="/payments/orders" icon={Package} label={t('admin.auto.orders')} />
        <QuickLink to="/payments/access" icon={KeyRound} label={t('admin.auto.access_grants')} />
        <QuickLink to="/payments/settings" icon={Settings} label={t('admin.auto.stripe_settings')} />
      </div>

      {stats.top_courses.length > 0 && (
        <div className="bg-white rounded-xl border border-zinc-200 p-5 mt-8">
          <h3 className="text-sm font-semibold text-zinc-800 mb-4">{t('admin.auto.top_selling_courses')}</h3>
          <div className="space-y-3">
            {stats.top_courses.map(c => (
              <div key={c.id} className="flex items-center gap-4">
                <div className="text-3xl">{c.icon}</div>
                <div className="flex-1">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-slate">${c.price} · {c.sales}{adminText(" sales")}</div>
                </div>
                <div className="font-semibold text-emerald-700">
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
