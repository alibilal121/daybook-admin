import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import {
  Package, Plus, X, Trash2, Edit3, Loader2, Check, BookOpen, AlertTriangle,
} from 'lucide-react';
import { getMyBundles, createBundle, updateBundle, deleteBundle, getMyBooks, mediaUrl } from '../../api/marketplace';
import { toast } from 'react-toastify';

const EMPTY_FORM = {
  title_ar: '', title_en: '', description_ar: '', description_en: '',
  price: 0, currency: 'IQD', book_ids: [],
};

export default function Bundles() {
  useAdminText();

  const { t } = useLocale();
  const [bundles, setBundles] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = () => {
    setLoading(true);
    Promise.all([
      getMyBundles().catch(() => []),
      getMyBooks().catch(() => []),
    ]).then(([b, bk]) => {
      setBundles(b);
      setBooks(bk.filter(x => x.status === 'published'));
    }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const startNew = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = async (b) => {
    try {
      const full = await (await import('../../api/marketplace')).getBundleFull(b.id);
      setForm({
        title_ar: full.title_ar || '',
        title_en: full.title_en || '',
        description_ar: full.description_ar || '',
        description_en: full.description_en || '',
        price: Number(full.price) || 0,
        currency: full.currency || 'IQD',
        book_ids: (full.books || []).map(x => x.id),
      });
      setEditingId(b.id);
      setShowForm(true);
    } catch { toast.error(adminText('Failed to load')); }
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title_ar.trim()) return toast.error(adminText('Arabic title required'));
    if (form.book_ids.length < 2) return toast.error(adminText('Select at least 2 books'));
    setBusy(true);
    try {
      if (editingId) {
        await updateBundle(editingId, form);
        toast.success(adminText('Bundle updated'));
      } else {
        await createBundle(form);
        toast.success(adminText('Bundle created'));
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const remove = async (b) => {
    if (!confirm(adminText(`Delete bundle "${b.title_ar}"?`))) return;
    try { await deleteBundle(b.id); toast.success(adminText('Deleted')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  const togglePublish = async (b) => {
    try {
      await updateBundle(b.id, { status: b.status === 'published' ? 'draft' : 'published' });
      toast.success(adminText(b.status === 'published' ? 'Unpublished' : 'Published'));
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const toggleBook = (id) => {
    setForm(f => {
      const has = f.book_ids.includes(id);
      return { ...f, book_ids: has ? f.book_ids.filter(x => x !== id) : [...f.book_ids, id] };
    });
  };

  const originalTotal = books.filter(b => form.book_ids.includes(b.id)).reduce((s, b) => s + Number(b.price || 0), 0);
  const savings = Math.max(0, +(originalTotal - Number(form.price || 0)).toFixed(2));
  const savingsPct = originalTotal > 0 ? Math.round((savings / originalTotal) * 100) : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight inline-flex items-center gap-2">
            <Package size={22} className="text-blue-600" />{headingLabel(t('admin.auto.bundles'))}</PageTitle>
          
        </div>
        <button onClick={startNew} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2" disabled={books.length < 2}>
          <Plus size={16} />{actionLabel(t('admin.auto.new_bundle'))}</button>
      </div>

      {books.length < 2 && !loading && (
        <div className="mb-5 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-sm text-amber-900">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <div>
            <strong>{t('admin.auto.you_need_at_least_2_published_books')}</strong>{adminText(" to create a bundle. You currently have ")}{books.length}{adminText(" published. ")}</div>
        </div>
      )}

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       bundles.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <Package size={40} className="mx-auto text-zinc-300 mb-4" />
          <div className="text-zinc-500 font-medium mb-1">{t('admin.auto.no_bundles_yet')}</div>
          <div className="text-sm text-zinc-400 mb-5">{t('admin.auto.bundle_your_books_together_and_offer_students_a_discount')}</div>
          <button onClick={startNew} disabled={books.length < 2}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2">
            <Plus size={16} />{actionLabel(t('admin.auto.create_your_first_bundle'))}</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {bundles.map(b => (
            <div key={b.id} className="bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-md transition">
              <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-emerald-50 flex items-center justify-center overflow-hidden">
                {b.cover_url
                  ? <img src={mediaUrl(b.cover_url)} alt="" className="w-full h-full object-cover" />
                  : <Package size={48} className="text-zinc-300" />}
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    b.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-100 text-zinc-600'
                  }`}>{adminText(b.status)}</span>
                  <span className="text-xs text-zinc-500">{b.total_books}{adminText(" books")}</span>
                </div>
                <div className="font-semibold">{b.title_ar}</div>
                {b.title_en && <div className="text-xs text-zinc-500 mt-0.5">{b.title_en}</div>}
                <div className="mt-3 flex items-center justify-between pt-3 border-t border-zinc-100">
                  <span className="font-bold text-emerald-700">{Number(b.price).toLocaleString()} {b.currency}</span>
                  <span className="text-xs text-zinc-500">{b.sales_count || 0}{adminText(" sales")}</span>
                </div>
                <div className="flex items-center gap-1 mt-3">
                  <button onClick={() => startEdit(b)} className="flex-1 text-xs px-3 py-1.5 rounded-lg border hover:bg-zinc-50 inline-flex items-center justify-center gap-1">
                    <Edit3 size={11} />{actionLabel(adminText(" Edit "))}</button>
                  <button onClick={() => togglePublish(b)} className="flex-1 text-xs px-3 py-1.5 rounded-lg border hover:bg-zinc-50">
                    {actionLabel(b.status === 'published' ? adminText('Unpublish') : adminText('Publish'))}
                  </button>
                  <button onClick={() => remove(b)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50">
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <form onSubmit={save} className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">{editingId ? adminText('Edit bundle') : adminText('New bundle')}</h3>
              <button type="button" onClick={() => setShowForm(false)} className="w-8 h-8 rounded hover:bg-zinc-100 flex items-center justify-center">
                <X size={16} />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-700 mb-1">{adminText("Arabic title *")}</label>
            <input value={form.title_ar} onChange={e => setForm({ ...form, title_ar: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm mb-4" required />

            <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.english_title')}</label>
            <input value={form.title_en} onChange={e => setForm({ ...form, title_en: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm mb-4" />

            <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.description')}</label>
            <textarea value={form.description_ar} onChange={e => setForm({ ...form, description_ar: e.target.value })}
              rows={2} className="w-full border rounded-lg p-2.5 text-sm mb-4" />

            <div className="border-t border-zinc-100 pt-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-zinc-700">{adminText("Select books (")}{form.book_ids.length}{adminText(" selected)")}</label>
                <span className="text-xs text-zinc-500">{adminText("Original total: ")}{originalTotal.toLocaleString()}{adminText(" IQD")}</span>
              </div>
              <div className="max-h-64 overflow-y-auto border rounded-lg p-2 space-y-1.5">
                {books.length === 0 ? (
                  <div className="text-xs text-zinc-400 text-center py-4">{t('admin.auto.no_published_books_yet')}</div>
                ) : books.map(b => {
                  const checked = form.book_ids.includes(b.id);
                  return (
                    <button key={b.id} type="button" onClick={() => toggleBook(b.id)}
                      className={`w-full flex items-center gap-3 p-2 rounded-lg border text-start transition ${
                        checked ? 'border-blue-400 bg-blue-50' : 'border-zinc-200 hover:border-zinc-300'
                      }`}>
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                        checked ? 'bg-blue-600 border-blue-600 text-white' : 'border-zinc-300'
                      }`}>
                        {checked && <Check size={12} />}
                      </div>
                      <div className="w-8 h-10 rounded bg-zinc-100 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                        {b.cover_url ? <img src={mediaUrl(b.cover_url)} alt="" className="w-full h-full object-cover" /> : '📚'}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">{b.title_ar}</div>
                        {b.title_en && <div className="text-xs text-zinc-500 truncate">{b.title_en}</div>}
                      </div>
                      <div className="text-sm font-medium text-zinc-700 tabular-nums shrink-0">
                        {b.is_free ? adminText('Free') : Number(b.price) <= 0 ? adminText('Pro-only') : `${Number(b.price).toLocaleString()} ${b.currency}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{adminText("Bundle price *")}</label>
                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                  min="0" step="0.01" className="w-full border rounded-lg p-2.5 text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.currency')}</label>
                <input value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}
                  className="w-full border rounded-lg p-2.5 text-sm" />
              </div>
            </div>

            {savings > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-emerald-900 mb-4">
                <strong>{adminText("Students save ")}{savings.toLocaleString()} {form.currency}</strong> ({savingsPct}{adminText("% off) ")}</div>
            )}

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
              <button type="submit" disabled={busy || form.book_ids.length < 2}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 text-sm inline-flex items-center gap-2">
                {actionLabel(busy ? <><Loader2 size={14} className="animate-spin" />{adminText(" Saving…")}</> : (editingId ? adminText('Save changes') : adminText('Create bundle')))}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
