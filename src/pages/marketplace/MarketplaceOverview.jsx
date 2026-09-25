import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Clock, CheckCircle, DollarSign, Plus, FileText, Send } from 'lucide-react';
import { getPending, getBooks, getEarnings, getCreators, getMyBooks, createMyBook } from '../../api/marketplace';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';

const STATUS_BADGE = {
  draft: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  pending: 'border-amber-200 bg-amber-50 text-amber-900',
  published: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  rejected: 'border-rose-200 bg-rose-50 text-rose-900',
  archived: 'border-zinc-200 bg-white text-zinc-500',
};

export default function MarketplaceOverview() {
  const { user } = useAuth();
  const nav = useNavigate();
  const isTeacher = user && user.role === 'teacher';

  if (isTeacher) return <TeacherDashboard />;

  return <AdminOverview />;
}

/* ═══════════════════════════════════════════════════════════════════
 *  ADMIN — full overview
 * ═══════════════════════════════════════════════════════════════════ */
function AdminOverview() {
  const { t } = useLocale();
  const [pending, setPending] = useState([]);
  const [published, setPublished] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getPending().catch(() => []),
      getBooks({ status: 'published' }).catch(() => []),
      getEarnings().catch(() => []),
      getCreators().catch(() => []),
    ]).then(([p, pub, e, c]) => {
      setPending(p); setPublished(pub); setEarnings(e); setCreators(c);
    }).catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const totalGross = earnings.reduce((s, r) => s + Number(r.gross || 0), 0);
  const totalNet = earnings.reduce((s, r) => s + Number(r.net || 0), 0);
  const totalCommission = earnings.reduce((s, r) => s + Number(r.commission || 0), 0);
  const unpaidNet = earnings.filter(r => !r.paid_at).reduce((s, r) => s + Number(r.net || 0), 0);

  const StatCard = ({ icon: Icon, label, value, sub, color }) => (
    <div className="bg-white rounded-xl border border-zinc-200 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={20} />
        </div>
        <div className="text-xs font-semibold tracking-wider uppercase text-zinc-500">{label}</div>
      </div>
      <div className="text-3xl font-bold tracking-tight tabular-nums">{value}</div>
      {sub && <div className="text-xs text-zinc-500 mt-1">{sub}</div>}
    </div>
  );

  if (loading) return <div className="p-8 text-zinc-400">Loading…</div>;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight">{t('admin.auto.marketplace')}</h2>
        <p className="text-sm text-zinc-500 mt-1">{t('admin.auto.teacher_authored_books_sold_to_students')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Clock} label={t('admin.auto.pending')} value={pending.length} sub="awaiting review" color="bg-amber-50 text-amber-600" />
        <StatCard icon={CheckCircle} label={t('admin.auto.published')} value={published.length} sub="live in store" color="bg-emerald-50 text-emerald-600" />
        <StatCard icon={ShoppingBag} label={t('admin.auto.creators')} value={creators.length} sub="teachers + devs" color="bg-sky-50 text-sky-600" />
        <StatCard icon={DollarSign} label={t('admin.auto.revenue')} value={totalGross.toLocaleString()} sub={`commission ${totalCommission.toLocaleString()}`} color="bg-violet-50 text-violet-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('admin.auto.pending_review')}</h3>
            <Link to="/marketplace/pending" className="text-xs text-blue-600 hover:underline">View all →</Link>
          </div>
          {pending.length === 0 ? (
            <div className="text-sm text-zinc-400 py-6 text-center">{t('admin.auto.no_pending_submissions')}</div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {pending.slice(0, 5).map(b => (
                <li key={b.id} className="py-2">
                  <Link to={`/marketplace/review/${b.id}`} className="flex items-center justify-between hover:bg-zinc-50 -mx-2 px-2 py-1 rounded">
                    <div>
                      <div className="text-sm font-medium">{b.title_ar}</div>
                      <div className="text-xs text-zinc-500">by {b.creator_name} · {b.grade_name || 'no grade'}</div>
                    </div>
                    <span className="text-xs text-amber-600 font-medium">Review →</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('admin.auto.payout_summary')}</h3>
            <Link to="/marketplace/earnings" className="text-xs text-blue-600 hover:underline">View all →</Link>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.gross')}</span><span className="font-medium tabular-nums">{totalGross.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.commission')}</span><span className="font-medium tabular-nums">{totalCommission.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.creator_net')}</span><span className="font-medium tabular-nums">{totalNet.toLocaleString()}</span></div>
            <div className="flex justify-between border-t border-zinc-100 pt-3"><span className="text-amber-600 font-medium">{t('admin.auto.unpaid')}</span><span className="font-semibold text-amber-600 tabular-nums">{unpaidNet.toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
 *  TEACHER — my books
 * ═══════════════════════════════════════════════════════════════════ */
function TeacherDashboard() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title_ar: '', title_en: '', description_ar: '', price: 0, is_free: 1, currency: 'IQD' });

  const load = () => {
    setLoading(true);
    getMyBooks().then(setBooks).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title_ar.trim()) return toast.error('Arabic title required');
    setBusy(true);
    try {
      const r = await createMyBook(form);
      toast.success('Book created');
      setShowNew(false);
      setForm({ title_ar: '', title_en: '', description_ar: '', price: 0, is_free: 1, currency: 'IQD' });
      nav(`/marketplace/books/${r.id}/edit`);
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">{t('admin.auto.my_books')}</h2>
          <p className="text-sm text-zinc-500 mt-1">{t('admin.auto.create_and_manage_the_books_you_sell_on_the_marketplace')}</p>
        </div>
        <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
          <Plus size={16} /> New book
        </button>
      </div>

      {loading ? <div className="p-8 text-zinc-400">Loading…</div> :
       books.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <FileText size={40} className="mx-auto text-zinc-300 mb-4" />
          <div className="text-zinc-500 font-medium mb-1">{t('admin.auto.you_haven_t_created_any_books_yet')}</div>
          <div className="text-sm text-zinc-400 mb-5">{t('admin.auto.start_with_a_title_and_a_price_add_lessons_next')}</div>
          <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
            <Plus size={16} />{t('admin.auto.create_your_first_book')}</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.title')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3">{t('admin.auto.price')}</th>
                <th className="px-4 py-3">{t('admin.auto.units')}</th>
                <th className="px-4 py-3">{t('admin.auto.lessons')}</th>
                <th className="px-4 py-3 text-end"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {books.map(b => (
                <tr key={b.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{b.title_ar}</div>
                    {b.title_en && <div className="text-xs text-zinc-400">{b.title_en}</div>}
                    {b.rejection_reason && b.status === 'rejected' && (
                      <div className="text-xs text-rose-600 mt-1">✗ {b.rejection_reason}</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block text-xs px-2 py-0.5 rounded-full border ${STATUS_BADGE[b.status] || STATUS_BADGE.draft}`}>{b.status}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{b.is_free ? <span className="text-emerald-600 font-medium">{t('admin.auto.free')}</span> : `${Number(b.price).toLocaleString()} ${b.currency}`}</td>
                  <td className="px-4 py-3 tabular-nums">{b.unit_count ?? 0}</td>
                  <td className="px-4 py-3 tabular-nums">{b.published_lesson_count ?? 0} / {b.lesson_count ?? 0}</td>
                  <td className="px-4 py-3 text-end">
                    <Link to={`/marketplace/books/${b.id}/edit`} className="text-blue-600 text-xs font-medium hover:underline">
                      {b.status === 'draft' ? 'Edit →' : 'View →'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <form onSubmit={submit} className="bg-white rounded-xl max-w-lg w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-4">{t('admin.auto.new_book')}</h3>

            <label className="block text-xs font-medium text-zinc-600 mb-1">Arabic title *</label>
            <input value={form.title_ar} onChange={e => setForm({...form, title_ar: e.target.value})}
              className="w-full border rounded-lg p-2 text-sm mb-3" required />

            <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.english_title')}</label>
            <input value={form.title_en} onChange={e => setForm({...form, title_en: e.target.value})}
              className="w-full border rounded-lg p-2 text-sm mb-3" />

            <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.description')}</label>
            <textarea value={form.description_ar} onChange={e => setForm({...form, description_ar: e.target.value})}
              rows={3} className="w-full border rounded-lg p-2 text-sm mb-3" />

            <div className="flex items-center gap-3 mb-3">
              <input type="checkbox" id="is_free" checked={!!form.is_free}
                onChange={e => setForm({...form, is_free: e.target.checked ? 1 : 0})} />
              <label htmlFor="is_free" className="text-sm">{t('admin.auto.free_book')}</label>
            </div>

            {!form.is_free && (
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.price')}</label>
                  <input type="number" value={form.price}
                    onChange={e => setForm({...form, price: Number(e.target.value) || 0})}
                    className="w-full border rounded-lg p-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.currency')}</label>
                  <input value={form.currency} onChange={e => setForm({...form, currency: e.target.value})}
                    className="w-full border rounded-lg p-2 text-sm" />
                </div>
              </div>
            )}

            <div className="flex gap-2 justify-end mt-5">
              <button type="button" onClick={() => setShowNew(false)} className="px-4 py-2 rounded-lg border text-sm">{t('admin.auto.cancel')}</button>
              <button type="submit" disabled={busy} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50">
                {busy ? 'Creating…' : 'Create book'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
