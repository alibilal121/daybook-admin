import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar,
} from 'recharts';
import { DollarSign, TrendingUp, Users, ShoppingBag } from 'lucide-react';
import { getRevenueReport, getTopCreators } from '../../api/marketplace';
import { toast } from 'react-toastify';

const GROUPS = [
  { id: 'day', label: 'Daily' },
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
];

const RANGES = [
  { id: 7, label: 'Last 7 days' },
  { id: 30, label: 'Last 30 days' },
  { id: 90, label: 'Last 90 days' },
  { id: 365, label: 'Last year' },
];

function StatCard({ icon: Icon, label, value, sub, color }) {
  useAdminText();

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}><Icon size={20} /></div>
        <div className="text-xs font-semibold tracking-wider uppercase text-zinc-500">{adminText(label)}</div>
      </div>
      <div className="text-3xl font-bold tracking-tight tabular-nums">{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-1">{adminText(sub)}</div>}
    </div>
  );
}

export default function Revenue() {
  useAdminText();

  const { t } = useLocale();
  const [report, setReport] = useState(null);
  const [creators, setCreators] = useState([]);
  const [days, setDays] = useState(30);
  const [group, setGroup] = useState('day');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const from = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
    const to = new Date().toISOString().slice(0, 10);
    Promise.all([
      getRevenueReport({ from, to, group }).catch(() => null),
      getTopCreators({ days, limit: 10 }).catch(() => []),
    ]).then(([r, c]) => {
      setReport(r);
      setCreators(c);
    }).catch(() => toast.error(adminText('Failed')))
      .finally(() => setLoading(false));
  }, [days, group]);

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!report) return <div className="p-8 text-rose-600">{t('admin.auto.couldn_t_load_revenue')}</div>;

  const totals = report.totals || {};
  const series = (report.series || []).map(s => ({
    bucket: s.bucket,
    gross: Number(s.gross || 0),
    net: Number(s.net || 0),
    commission: Number(s.commission || 0),
    orders: Number(s.orders || 0),
  }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.revenue_report'))}</PageTitle>
          
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={DollarSign} label={adminText(t('admin.auto.gross'))} value={Number(totals.gross || 0).toLocaleString()} sub={adminText(`${totals.orders || 0} orders`)} color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={TrendingUp} label={adminText(t('admin.auto.commission'))} value={Number(totals.commission || 0).toLocaleString()} sub={adminText("platform cut")} color="bg-violet-50 text-violet-600" />
        <StatCard icon={Users} label={adminText(t('admin.auto.creator_net'))} value={Number(totals.net || 0).toLocaleString()} sub={adminText("payouts owed")} color="bg-sky-50 text-sky-600" />
        <StatCard icon={ShoppingBag} label={adminText(t('admin.auto.orders'))} value={totals.orders || 0} sub={adminText("in range")} color="bg-amber-50 text-amber-600" />
      </div>

      {/* Range + group pickers */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {RANGES.map(r => (
          <button key={r.id} onClick={() => setDays(r.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition ${
              days === r.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-zinc-200 hover:border-zinc-300'
            }`}>{actionLabel(adminText(r.label))}</button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-zinc-500">{t('admin.auto.group_by')}</span>
          {GROUPS.map(g => (
            <button key={g.id} onClick={() => setGroup(g.id)}
              className={`px-3 py-1.5 rounded-lg text-sm border transition ${
                group === g.id ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white border-zinc-200 hover:border-zinc-300'
              }`}>{actionLabel(adminText(g.label))}</button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">{t('admin.auto.revenue_over_time')}</h3>
        {series.length === 0 ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_revenue_in_this_range')}</div>
        ) : (
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="gross" name="Gross" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="commission" name="Commission" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="net" name="Net" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Orders chart */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">{t('admin.auto.orders_over_time')}</h3>
        {series.length === 0 ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_orders_in_this_range')}</div>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="orders" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Top creators */}
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-100">
          <h3 className="font-semibold">{adminText("Top creators — last ")}{days}{adminText(" days")}</h3>
        </div>
        {creators.length === 0 ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_creator_sales_in_this_range')}</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-zinc-50">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.books')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.orders')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.gross')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.commission')}</th>
                <th className="px-4 py-3 text-end">{adminText("Net")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {creators.map((c, i) => (
                <tr key={c.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 tabular-nums text-zinc-500">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{c.username}</div>
                    <div className="text-xs text-zinc-400">{c.email}</div>
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">{c.book_count}</td>
                  <td className="px-4 py-3 text-end tabular-nums">{c.orders}</td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium">{Number(c.gross).toLocaleString()}</td>
                  <td className="px-4 py-3 text-end tabular-nums text-zinc-500">{Number(c.commission).toLocaleString()}</td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium text-emerald-700">{Number(c.net).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
