import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import { ArrowLeft, Eye, ShoppingBag, Star, Heart, DollarSign } from 'lucide-react';
import { getBookAnalytics } from '../../api/marketplace';
import { toast } from 'react-toastify';

const RANGE_OPTIONS = [
  { id: 7, label: '7 days' },
  { id: 30, label: '30 days' },
  { id: 90, label: '90 days' },
];

function StatCard({ icon: Icon, label, value, sub, color }) {
  useAdminText();

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={color.split(' ')[1]} />
        <div className="text-[11px] font-semibold tracking-wider uppercase text-zinc-500">{adminText(label)}</div>
      </div>
      <div className="text-2xl font-bold tracking-tight tabular-nums">{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-0.5">{adminText(sub)}</div>}
    </div>
  );
}

export default function BookAnalytics() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    setLoading(true);
    getBookAnalytics(id, days).then(setData).catch(() => { toast.error(adminText('Failed')); setData(null); }).finally(() => setLoading(false));
  }, [id, days]);

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!data) return (
    <div className="p-8">
      <Link to="/marketplace/analytics" className="text-sm text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"><ArrowLeft size={14}/>{adminText(" Analytics")}</Link>
      <div className="mt-6 text-rose-600">{t('admin.auto.book_not_found_or_not_yours')}</div>
    </div>
  );

  // Fill missing days
  const today = new Date();
  const byDate = Object.fromEntries((data.view_series || []).map(s => [String(s.day).slice(0, 10), s]));
  const salesByDate = Object.fromEntries((data.sales_series || []).map(s => [String(s.day).slice(0, 10), s]));
  const filled = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const v = byDate[key] || {};
    const s = salesByDate[key] || {};
    filled.push({
      day: key.slice(5),
      views: Number(v.views || 0),
      orders: Number(s.orders || 0),
      gross: Number(s.gross || 0),
    });
  }

  const rb = data.rating_breakdown || {};
  const ratingRows = [5,4,3,2,1].map(n => ({ stars: n + '★', count: Number(rb[n] || 0) }));

  return (
    <div>
      <Link to="/marketplace/analytics" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-4">
        <ArrowLeft size={14} />{adminText(" Analytics ")}</Link>

      <div className="flex items-start gap-4 mb-6">
        <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-emerald-50 to-sky-50 border border-zinc-200 flex items-center justify-center text-3xl shrink-0 overflow-hidden">
          {data.book.cover_url ? <img src={data.book.cover_url} alt="" className="w-full h-full object-cover" /> : '📚'}
        </div>
        <div className="min-w-0 flex-1">
          <PageTitle contextual as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(data.book.title_ar || data.book.title_en)}</PageTitle>
          {data.book.title_en && data.book.title_ar && <div className="text-zinc-500">{data.book.title_en}</div>}
          <div className="mt-2 flex items-center gap-3 text-xs">
            <span className={`inline-block px-2 py-0.5 rounded-full border ${
              data.book.status === 'published' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' :
              data.book.status === 'pending' ? 'border-amber-200 bg-amber-50 text-amber-900' :
              data.book.status === 'rejected' ? 'border-rose-200 bg-rose-50 text-rose-800' :
              'border-zinc-200 bg-zinc-50 text-zinc-600'
            }`}>{adminText(data.book.status)}</span>
            <span className="text-zinc-500">{data.book.is_free ? adminText('Free') : Number(data.book.price) <= 0 ? adminText('Pro-only') : `${Number(data.book.price).toLocaleString()} ${data.book.currency}`}</span>
          </div>
        </div>
        <Link to={`/marketplace/books/${id}/edit`} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{t('admin.auto.edit_book')}</Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        <StatCard icon={Eye} label={adminText(t('admin.auto.views'))} value={data.views_total} color="bg-violet-50 text-violet-600" />
        <StatCard icon={ShoppingBag} label={adminText(t('admin.auto.sales'))} value={data.purchase_count} color="bg-sky-50 text-sky-600" />
        <StatCard icon={DollarSign} label={adminText(t('admin.auto.net_earned'))} value={Number(data.earned.net).toLocaleString()} sub={adminText(`${Number(data.earned.gross).toLocaleString()} gross`)} color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={Star} label={adminText(t('admin.auto.rating'))} value={Number(data.rating_avg).toFixed(2)} sub={adminText(`${data.rating_count} reviews`)} color="bg-amber-50 text-amber-600" />
        <StatCard icon={Heart} label={adminText(t('admin.auto.wishlisted'))} value={data.wishlist_count} color="bg-rose-50 text-rose-600" />
      </div>

      {/* Range */}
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

      {/* Views chart */}
      <div className="bg-white rounded-xl border border-zinc-200 p-5 mb-6">
        <h3 className="font-semibold mb-4">{adminText("Views — last ")}{days}{adminText(" days")}</h3>
        {filled.every(d => d.views === 0) ? (
          <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_views_yet')}</div>
        ) : (
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={filled}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717a' }} />
                <YAxis tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Line type="monotone" dataKey="views" stroke="#8b5cf6" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Sales + rating breakdown side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="font-semibold mb-4">{adminText("Sales — last ")}{days}{adminText(" days")}</h3>
          {filled.every(d => d.orders === 0) ? (
            <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_sales_yet')}</div>
          ) : (
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={filled}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#71717a' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="orders" fill="#10b981" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="font-semibold mb-4">{t('admin.auto.rating_breakdown')}</h3>
          {data.rating_count === 0 ? (
            <div className="text-sm text-zinc-400 py-12 text-center">{t('admin.auto.no_ratings_yet')}</div>
          ) : (
            <div style={{ width: '100%', height: 200 }}>
              <ResponsiveContainer>
                <BarChart data={ratingRows} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#71717a' }} allowDecimals={false} />
                  <YAxis dataKey="stars" type="category" tick={{ fontSize: 11, fill: '#71717a' }} width={40} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
