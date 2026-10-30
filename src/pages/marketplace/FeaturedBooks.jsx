import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { Star, ArrowUp, ArrowDown, Trash2, Plus, Search } from 'lucide-react';
import { getAdminFeatured, getBooks, featureBook, reorderFeatured } from '../../api/marketplace';
import { toast } from 'react-toastify';

export default function FeaturedBooks() {
  useAdminText();

  const { t } = useLocale();
  const [featured, setFeatured] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      getAdminFeatured().catch(() => []),
      getBooks({ status: 'published' }).catch(() => []),
    ]).then(([f, b]) => {
      setFeatured(f);
      setAllBooks(b);
    }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const move = async (idx, dir) => {
    const next = [...featured];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFeatured(next);
    try {
      await reorderFeatured(next.map(b => b.id));
    } catch { toast.error(adminText('Reorder failed')); load(); }
  };

  const add = async (book) => {
    try {
      await featureBook(book.id, { is_featured: true, featured_rank: featured.length + 1 });
      toast.success(adminText('Added to featured'));
      setShowPicker(false);
      setSearch('');
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const remove = async (book) => {
    if (!confirm(adminText(`Remove "${book.title_ar}" from featured?`))) return;
    try {
      await featureBook(book.id, { is_featured: false });
      toast.success(adminText('Removed'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const featuredIds = new Set(featured.map(b => b.id));
  const candidates = allBooks
    .filter(b => !featuredIds.has(b.id))
    .filter(b => !search || (b.title_ar || b.title_en || '').toLowerCase().includes(search.toLowerCase()))
    .slice(0, 30);

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.featured_books'))}</PageTitle>
          
        </div>
        <button onClick={() => setShowPicker(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
          <Plus size={16} />{actionLabel(t('admin.auto.add_book'))}</button>
      </div>

      {featured.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <Star size={40} className="mx-auto text-zinc-300 mb-4" />
          <div className="text-zinc-500 font-medium mb-1">{t('admin.auto.no_featured_books_yet')}</div>
          <div className="text-sm text-zinc-400 mb-5">{adminText("Pick 3–6 books to highlight on the storefront home page.")}</div>
          <button onClick={() => setShowPicker(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
            <Plus size={16} />{actionLabel(t('admin.auto.pick_your_first_book'))}</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3 w-16">{t('admin.auto.rank')}</th>
                <th className="px-4 py-3">{t('admin.auto.book')}</th>
                <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.reorder')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {featured.map((b, i) => (
                <tr key={b.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 tabular-nums font-medium text-zinc-500">#{b.featured_rank || (i + 1)}</td>
                  <td className="px-4 py-3">
                    <Link to={`/marketplace/books/${b.id}/edit`} className="font-medium hover:text-blue-600">
                      {b.title_ar || b.title_en}
                    </Link>
                    {b.title_en && b.title_ar && <div className="text-xs text-zinc-400">{b.title_en}</div>}
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{b.creator_name}</td>
                  <td className="px-4 py-3 text-end">
                    <div className="inline-flex gap-1">
                      <button onClick={() => move(i, -1)} disabled={i === 0} className="p-1.5 rounded border hover:bg-zinc-100 disabled:opacity-30" aria-label={adminText(t('admin.auto.move_up'))}>
                        <ArrowUp size={14} />
                      </button>
                      <button onClick={() => move(i, 1)} disabled={i === featured.length - 1} className="p-1.5 rounded border hover:bg-zinc-100 disabled:opacity-30" aria-label={adminText(t('admin.auto.move_down'))}>
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button onClick={() => remove(b)} className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 text-xs">
                      <Trash2 size={12} />{actionLabel(adminText(" Remove "))}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowPicker(false)}>
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-lg mb-4">{t('admin.auto.add_a_book_to_featured')}</h3>
            <div className="relative mb-4">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={adminText("Search published books…")} autoFocus
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {candidates.length === 0 ? (
                <div className="text-sm text-zinc-400 py-6 text-center">{t('admin.auto.no_matching_published_books')}</div>
              ) : candidates.map(b => (
                <button key={b.id} onClick={() => add(b)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg border border-zinc-200 hover:border-blue-300 hover:bg-blue-50/40 text-start">
                  <div className="w-10 h-14 rounded bg-gradient-to-br from-emerald-50 to-sky-50 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                    {b.cover_url ? <img src={b.cover_url} alt="" className="w-full h-full object-cover" /> : '📚'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{b.title_ar || b.title_en}</div>
                    <div className="text-xs text-zinc-500 truncate">{b.creator_name}</div>
                  </div>
                  <Plus size={16} className="text-blue-600 shrink-0" />
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-4">
              <button onClick={() => setShowPicker(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.close'))}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
