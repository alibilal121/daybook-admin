import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import {
  Ticket, Plus, Trash2, Power, Search, X, Tag, Calendar, Loader2,
  Copy, Check,
} from 'lucide-react';
import { getMyCoupons, createCoupon, updateCoupon, deleteCoupon, getMyBooks } from '../../api/marketplace';
import { toast } from 'react-toastify';

export default function Coupons() {
  useAdminText();

  const { t } = useLocale();
  const [coupons, setCoupons] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(null);
  const [form, setForm] = useState({
    code: '',
    book_id: '',
    discount_type: 'percent',
    discount_value: 20,
    max_uses: '',
    min_purchase: '',
    expires_at: '',
  });

  const load = () => {
    setLoading(true);
    Promise.all([
      getMyCoupons().catch(() => []),
      getMyBooks().catch(() => []),
    ]).then(([c, b]) => { setCoupons(c); setBooks(b.filter(x => x.status === 'published')); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    if (!form.code.trim()) return toast.error(adminText('Code required'));
    const v = Number(form.discount_value);
    if (!v || v <= 0) return toast.error(adminText('Discount must be > 0'));
    if (form.discount_type === 'percent' && v > 100) return toast.error(adminText('Percent cannot exceed 100'));

    setBusy(true);
    try {
      await createCoupon({
        code: form.code.trim().toUpperCase(),
        book_id: form.book_id || null,
        discount_type: form.discount_type,
        discount_value: v,
        max_uses: form.max_uses || null,
        min_purchase: form.min_purchase || null,
        expires_at: form.expires_at || null,
      });
      toast.success(adminText('Coupon created'));
      setShowNew(false);
      setForm({ code: '', book_id: '', discount_type: 'percent', discount_value: 20, max_uses: '', min_purchase: '', expires_at: '' });
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const toggle = async (c) => {
    try {
      await updateCoupon(c.id, { is_active: !c.is_active });
      toast.success(adminText(c.is_active ? 'Deactivated' : 'Activated'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const remove = async (c) => {
    if (!confirm(adminText(`Delete coupon "${c.code}"? This cannot be undone.`))) return;
    try { await deleteCoupon(c.id); toast.success(adminText('Deleted')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(code);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  const now = new Date();
  const status = (c) => {
    if (!c.is_active) return { label: 'inactive', color: 'bg-zinc-100 text-zinc-600' };
    if (c.expires_at && new Date(c.expires_at) < now) return { label: 'expired', color: 'bg-rose-100 text-rose-700' };
    if (c.max_uses && c.uses_count >= c.max_uses) return { label: 'used up', color: 'bg-amber-100 text-amber-700' };
    return { label: 'active', color: 'bg-emerald-100 text-emerald-700' };
  };

  const filtered = coupons.filter(c =>
    !search || c.code.toLowerCase().includes(search.toLowerCase()) || (c.book_title_ar || '').includes(search)
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight inline-flex items-center gap-2">
            <Ticket size={22} className="text-blue-600" />{headingLabel(t('admin.auto.coupons'))}</PageTitle>
          
        </div>
        <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
          <Plus size={16} />{actionLabel(adminText(" New coupon "))}</button>
      </div>

      {coupons.length > 0 && (
        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={adminText("Search codes…")}
              className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      )}

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       coupons.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <Ticket size={40} className="mx-auto text-zinc-300 mb-4" />
          <div className="text-zinc-500 font-medium mb-1">{t('admin.auto.no_coupons_yet')}</div>
          <div className="text-sm text-zinc-400 mb-5">{t('admin.auto.create_a_promo_code_to_offer_students_a_discount_on_your_boo')}</div>
          <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-2">
            <Plus size={16} />{actionLabel(t('admin.auto.create_your_first_coupon'))}</button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.code')}</th>
                <th className="px-4 py-3">{t('admin.auto.discount')}</th>
                <th className="px-4 py-3">{t('admin.auto.applies_to')}</th>
                <th className="px-4 py-3">{t('admin.auto.uses')}</th>
                <th className="px-4 py-3">{t('admin.auto.expires')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map(c => {
                const s = status(c);
                return (
                  <tr key={c.id} className="hover:bg-zinc-50">
                    <td className="px-4 py-3">
                      <button onClick={() => copyCode(c.code)} className="inline-flex items-center gap-2 font-mono font-semibold text-zinc-900 hover:text-blue-700 group">
                        {actionLabel(c.code)}
                        {actionLabel(copied === c.code
                          ? <Check size={12} className="text-emerald-600" />
                          : <Copy size={12} className="text-zinc-300 group-hover:text-blue-600" />)}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-medium text-blue-700">
                        {c.discount_type === 'percent' ? `${Number(c.discount_value)}%` : `${Number(c.discount_value).toLocaleString()}${adminText(" IQD")}`}
                      </span>
                      {c.min_purchase && <div className="text-xs text-zinc-400">{adminText("min ")}{Number(c.min_purchase).toLocaleString()}</div>}
                    </td>
                    <td className="px-4 py-3 text-zinc-600">
                      {c.book_id ? (c.book_title_ar || c.book_title_en || adminText('Book')).slice(0, 30) : <span className="text-zinc-400 italic">{t('admin.auto.all_my_books')}</span>}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-zinc-600">
                      {c.uses_count}{c.max_uses ? ` / ${c.max_uses}` : ''}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">
                      {c.expires_at ? new Date(c.expires_at).toLocaleDateString() : adminText('Never')}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-medium ${s.color}`}>{adminText(s.label)}</span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex gap-1">
                        <button onClick={() => toggle(c)} title={adminText(c.is_active ? 'Deactivate' : 'Activate')}
                          className="p-1.5 rounded border hover:bg-zinc-100">
                          <Power size={12} className={c.is_active ? 'text-emerald-600' : 'text-zinc-400'} />
                        </button>
                        <button onClick={() => remove(c)} className="p-1.5 rounded border hover:bg-rose-50 text-rose-600">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNew(false)}>
          <form onSubmit={create} className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg">{t('admin.auto.new_coupon')}</h3>
              <button type="button" onClick={() => setShowNew(false)} className="w-8 h-8 rounded hover:bg-zinc-100 flex items-center justify-center">
                <X size={16} />
              </button>
            </div>

            <label className="block text-xs font-medium text-zinc-700 mb-1">{adminText("Code *")}</label>
            <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder={adminText("SUMMER20")}
              className="w-full border rounded-lg p-2.5 text-sm font-mono mb-1" required />
            <p className="text-xs text-zinc-400 mb-4">{adminText("3–50 chars · A-Z, 0-9, _, -")}</p>

            <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.applies_to')}</label>
            <select value={form.book_id} onChange={e => setForm({ ...form, book_id: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm mb-4">
              <option value="">{adminText(t('admin.auto.all_my_books'))}</option>
              {books.map(b => <option key={b.id} value={b.id}>{adminText(b.title_ar || b.title_en)}</option>)}
            </select>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{adminText("Type *")}</label>
                <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value })}
                  className="w-full border rounded-lg p-2.5 text-sm">
                  <option value="percent">{adminText(t('admin.auto.percent_off'))}</option>
                  <option value="fixed">{adminText(t('admin.auto.fixed_amount'))}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{adminText("Value *")}</label>
                <input type="number" value={form.discount_value} onChange={e => setForm({ ...form, discount_value: e.target.value })}
                  min="0.01" step="0.01" className="w-full border rounded-lg p-2.5 text-sm" required />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.max_uses')}</label>
                <input type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })}
                  min="1" placeholder={adminText(t('admin.auto.unlimited'))} className="w-full border rounded-lg p-2.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.min_purchase')}</label>
                <input type="number" value={form.min_purchase} onChange={e => setForm({ ...form, min_purchase: e.target.value })}
                  min="0" step="0.01" placeholder={adminText(t('admin.auto.no_minimum'))} className="w-full border rounded-lg p-2.5 text-sm" />
              </div>
            </div>

            <label className="block text-xs font-medium text-zinc-700 mb-1">{t('admin.auto.expires_at')}</label>
            <input type="date" value={form.expires_at} onChange={e => setForm({ ...form, expires_at: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm mb-6" />

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowNew(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
              <button type="submit" disabled={busy}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 text-sm inline-flex items-center gap-2">
                {actionLabel(busy ? <><Loader2 size={14} className="animate-spin" />{adminText(" Creating…")}</> : adminText('Create coupon'))}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
