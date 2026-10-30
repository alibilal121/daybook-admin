import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';
import { DollarSign, Eye, Star, ShoppingBag, Heart, TrendingUp, BookOpen } from 'lucide-react';
import { getAnalyticsOverview, getAnalyticsTimeseries, getAnalyticsBooks } from '../../api/marketplace';
import { toast } from 'react-toastify';

const RANGE_OPTIONS = [
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
];

function StatCard({ icon: Icon, label, value, sub, color }) {
  useAdminText();

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={20} />
        </div>
        <div className="text-xs font-semibold tracking-wider uppercase text-zinc-500">{adminText(label)}</div>
      </div>
      <div className="text-3xl font-bold tracking-tight tabular-nums">{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-1">{adminText(sub)}</div>}
    </div>
  );
}

export default function Analytics() {
  useAdminText();

  const { t } = useLocale();
  const [overview, setOverview] = useState(null);
  const [series, setSeries] = useState([]);
  const [books, setBooks] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getAnalyticsOverview().catch(() => null),
      getAnalyticsBooks().catch(() => []),
    ]).then(([ov, bs]) => {
      setOverview(ov);
      setBooks(bs);
    }).catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    getAnalyticsTimeseries(days).then(setSeries).catch(() => setSeries([]));
  }, [days]);

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading analytics…")}</div>;
  if (!overview) return <div className="p-8 text-rose-600">{t('admin.auto.couldn_t_load_analytics')}</div>;

  // Fill missing days with 0 for a smooth chart
  const today = new Date();
  const filled = [];
  const byDate = Object.fromEntries(series.map(s => [String(s.day).slice(0, 10), s]));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = byDate[key] || {};
    filled.push({
      day: key.slice(5),  // MM-DD
      gross: Number(row.gross || 0),
      net: Number(row.net || 0),
      orders: Number(row.orders || 0),
    });
  }

  const earn = overview.earnings || {};

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.my_analytics'))}</PageTitle>
          
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon={DollarSign} label={adminText(t('admin.auto.total_net'))} value={Number(earn.net || 0).toLocaleString()} sub={adminText(`${Number(earn.commission || 0).toLocaleString()} commission`)} color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={ShoppingBag} label={adminText(t('admin.auto.sales'))} value={overview.purchase_count} sub={adminText("all-time purchases")} color="bg-sky-50 text-sky-600" />
        <StatCard icon={Eye} label={adminText(t('admin.auto.views'))} value={overview.views} sub={adminText("across all books")} color="bg-violet-50 text-violet-600" />
        <StatCard icon={Star} label={adminText(t('admin.auto.rating'))} value={Number(overview.avg_rating).toFixed(2)} sub={adminText(`${overview.rating_count} reviews`)} color="bg-amber-50 text-amber-600" />
        <StatCard icon={Heart} label={adminText(t('admin.auto.wishlisted'))} value={overview.wishlist_count} sub={adminText("saved by students")} color="bg-rose-50 text-rose-600" />
      </div>

      {/* Range picker */}
      <div className="flex items-center gap-2 mb-4">
        {RANGE_OPTIONS.map(r => (
          <button key={r.id} onClick={() => setDays(r.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition ${
              days === r.id ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-zinc-200 hover:border-zinc-300'
            }`}>
            {actionLabel(adminText(r.label))}
          </button>
        ))}
      </div>

      {/* Revenue chart */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <h3 className="font-semibold mb-4 inline-flex items-center gap-2"><TrendingUp size={16} className="text-emerald-600" />{adminText(" Revenue — last ")}{days}{adminText(" days")}</h3>
        {filled.every(d => d.gross === 0) ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_sales_in_this_period_yet')}</div>
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={filled}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="gross" name="Gross" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="net" name="Net" stroke="#10b981" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Orders chart */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">{adminText("Orders — last ")}{days}{adminText(" days")}</h3>
        {filled.every(d => d.orders === 0) ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_orders_in_this_period_yet')}</div>
        ) : (
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={filled}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="orders" name="Orders" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Books table */}
      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-100">
          <h3 className="font-semibold inline-flex items-center gap-2"><BookOpen size={16} />{t('admin.auto.book_performance')}</h3>
          <p className="text-xs text-zinc-500 mt-0.5">{books.length}{adminText(" book")}{books.length === 1 ? '' : 's'}</p>
        </div>
        {books.length === 0 ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_books_yet')}</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-zinc-50">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.book')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.views')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.sales')}</th>
                <th className="px-4 py-3 text-end">{adminText("Net")}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.rating')}</th>
                <th className="px-4 py-3 text-end"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {books.map(b => (
                <tr key={b.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{b.title_ar || b.title_en}</div>
                    {b.title_en && b.title_ar && <div className="text-xs text-zinc-400">{b.title_en}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border ${
                      b.status === 'published' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' :
                      b.status === 'pending'   ? 'border-amber-200 bg-amber-50 text-amber-900' :
                      b.status === 'rejected'  ? 'border-rose-200 bg-rose-50 text-rose-800' :
                      'border-zinc-200 bg-zinc-50 text-zinc-600'
                    }`}>{adminText(b.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">{b.view_count}</td>
                  <td className="px-4 py-3 text-end tabular-nums">{b.purchase_count}</td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium">{Number(b.net_earned).toLocaleString()}</td>
                  <td className="px-4 py-3 text-end">
                    {Number(b.rating_count) > 0
                      ? <span className="tabular-nums">{Number(b.rating_avg).toFixed(1)} <span className="text-amber-500">★</span> <span className="text-zinc-400 text-xs">({b.rating_count})</span></span>
                      : <span className="text-xs text-zinc-400 italic">—</span>}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <Link to={`/marketplace/analytics/books/${b.id}`} className="text-xs text-blue-600 hover:underline font-medium">{adminText("Details →")}</Link>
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
