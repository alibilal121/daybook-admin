import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const EMPTY = {
  code: '', name_en: '', name_ar: '', description_en: '', description_ar: '',
  billing_interval: 'month', price: '', currency: 'USD', stripe_price_id: '',
  features: '', sort_order: 0, is_active: false,
};

// Ideas the owner can tick or edit; stored as plain text keys the apps can read.
const FEATURE_HINTS = [
  'unlimited_lessons', 'unlimited_hearts', 'roleplay_unlimited', 'offline_lessons',
  'advanced_reports', 'no_ads', 'priority_support',
];

export default function ProPlans() {
  useAdminText();

  const [plans, setPlans] = useState([]);
  const [form, setForm] = useState(null); // null = list, object = editing
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setPlans((await api.get('/subscriptions/admin/plans')).data); }
    catch { toast.error(adminText('Failed to load plans')); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const edit = (p) => setForm({
    ...EMPTY, ...p, price: String(p.price ?? ''), features: (p.features || []).join(', '),
    is_active: !!p.is_active, _existing: true,
  });

  const save = async () => {
    setSaving(true);
    try {
      const body = {
        ...form, price: Number(form.price),
        features: form.features.split(',').map((x) => x.trim()).filter(Boolean),
      };
      delete body._existing;
      await api.put(`/subscriptions/admin/plans/${encodeURIComponent(form.code)}`, body);
      toast.success(adminText('Plan saved'));
      setForm(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to save')); }
    finally { setSaving(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const input = 'w-full px-3 py-2 border rounded-lg';

  if (form) {
    return (
      <div>
        <PageTitle contextual as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(form._existing ? adminText('Edit plan') : adminText('New plan'))}</PageTitle>
        <div className="bg-white rounded-2xl border border-line p-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-bold">{adminText("Code (letters, digits, - or _) ")}<input className={input} value={form.code} onChange={set('code')} disabled={form._existing} placeholder={adminText("pro-month")} />
          </label>
          <label className="text-sm font-bold">{adminText("Billing ")}<select className={input} value={form.billing_interval} onChange={set('billing_interval')}>
              <option value="month">{adminText("Monthly")}</option>
              <option value="year">{adminText("Yearly")}</option>
            </select>
          </label>
          <label className="text-sm font-bold">{adminText("Name (English) ")}<input className={input} value={form.name_en} onChange={set('name_en')} />
          </label>
          <label className="text-sm font-bold">{adminText("Name (Arabic) ")}<input className={input} dir="rtl" value={form.name_ar || ''} onChange={set('name_ar')} />
          </label>
          <label className="text-sm font-bold">{adminText("Price ")}<input className={input} type="number" min="0" step="0.01" value={form.price} onChange={set('price')} />
          </label>
          <label className="text-sm font-bold">{adminText("Currency (3 letters) ")}<input className={input} maxLength={3} value={form.currency} onChange={set('currency')} />
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("Description (English) ")}<input className={input} value={form.description_en || ''} onChange={set('description_en')} />
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("Description (Arabic) ")}<input className={input} dir="rtl" value={form.description_ar || ''} onChange={set('description_ar')} />
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("Features (comma separated) ")}<input className={input} value={form.features} onChange={set('features')} />
            <span className="block text-xs font-normal text-slate mt-1">{adminText("Ideas: ")}{FEATURE_HINTS.join(', ')}</span>
          </label>
          <label className="text-sm font-bold">{adminText("Stripe price id (optional) ")}<input className={input} value={form.stripe_price_id || ''} onChange={set('stripe_price_id')} placeholder={adminText("leave empty: price above is used")} />
          </label>
          <label className="text-sm font-bold">{adminText("Sort order ")}<input className={input} type="number" value={form.sort_order} onChange={set('sort_order')} />
          </label>
          <label className="text-sm font-bold flex items-center gap-2 md:col-span-2">
            <input type="checkbox" checked={form.is_active} onChange={set('is_active')} />{adminText(" Show this plan to learners (turn on only when Stripe is set up and tested) ")}</label>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={save} disabled={saving} className="px-4 py-2 rounded-xl bg-black text-white font-bold disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save plan'))}
          </button>
          <button onClick={() => setForm(null)} className="px-4 py-2 rounded-xl border border-line font-bold">{actionLabel(adminText("Cancel"))}</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2  className="text-2xl font-extrabold tracking-tight">{headingLabel(adminText("Pro plans"))}</h2>
        <button onClick={() => setForm({ ...EMPTY })} className="px-4 py-2 rounded-xl bg-black text-white font-bold">{actionLabel(adminText("New plan"))}</button>
      </div>
      <p className="text-sm text-slate mb-4">{adminText(" Pro is one account-wide entitlement: unlimited School and language lessons, no lost hearts, offline School lessons, roleplay without daily session limits, and access to Pro-only Marketplace books. Plan feature text is descriptive; actual permissions follow verified subscription status. The Free daily allowance is controlled in Settings → Hearts & life. ")}</p>
      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr><th className="px-4 py-3">{adminText("Plan")}</th><th className="px-4 py-3">{adminText("Price")}</th><th className="px-4 py-3">{adminText("Billing")}</th><th className="px-4 py-3">{adminText("Visible")}</th><th /></tr>
            </thead>
            <tbody>
              {plans.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-slate">{adminText("No plans yet.")}</td></tr>}
              {plans.map((p) => (
                <tr key={p.code} className="border-t border-line">
                  <td className="px-4 py-3 font-bold">{p.name_en} <span className="text-slate font-normal">({p.code})</span></td>
                  <td className="px-4 py-3">{Number(p.price).toFixed(2)} {p.currency}</td>
                  <td className="px-4 py-3">{p.billing_interval === 'year' ? adminText('Yearly') : adminText('Monthly')}</td>
                  <td className="px-4 py-3">{p.is_active ? adminText('Yes') : adminText('No')}</td>
                  <td className="px-4 py-3 text-end"><button onClick={() => edit(p)} className="font-bold underline">{actionLabel(adminText("Edit"))}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
