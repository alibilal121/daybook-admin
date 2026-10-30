import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const input = 'block w-full px-3 py-2 border rounded-lg';

export default function AppleIap() {
  useAdminText();

  const [f, setF] = useState({ is_enabled: false, bundle_id: '', app_apple_id: '' });
  const [products, setProducts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [a, p] = await Promise.all([api.get('/subscriptions/admin/apple'), api.get('/subscriptions/admin/plans')]);
        const s = a.data.settings || {};
        setF({ is_enabled: !!s.is_enabled, bundle_id: s.bundle_id || '', app_apple_id: s.app_apple_id || '' });
        setProducts(a.data.products || []);
        setPlans(p.data || []);
      } catch { toast.error(adminText('Failed to load')); }
      finally { setLoading(false); }
    })();
  }, []);

  const save = async () => {
    try {
      await api.put('/subscriptions/admin/apple', { ...f, products });
      toast.success(adminText('Saved'));
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };
  const setProd = (i, k, v) => setProducts(products.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  if (loading) return <div>{adminText("Loading…")}</div>;
  return (
    <div className="max-w-2xl">
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(adminText("Apple in-app purchase"))}</PageTitle>
      <p className="text-sm text-slate mb-6">{adminText(" Lets iPhone users buy Erydu Pro with Apple. Apple keeps 15–30% of those sales; web and Iraqi-transfer sales are not affected. First create the product in App Store Connect, then enter its Product ID below and link it to a plan. ")}</p>
      <div className="bg-white rounded-2xl border border-line p-4 mb-6 space-y-3">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={f.is_enabled} onChange={(e) => setF({ ...f, is_enabled: e.target.checked })} />{adminText(" Apple purchases on ")}</label>
        <label className="text-sm font-bold">{adminText("App bundle id ")}<input className={input} placeholder={adminText("com.erydu.app")} value={f.bundle_id} onChange={(e) => setF({ ...f, bundle_id: e.target.value })} />
        </label>
        <label className="text-sm font-bold">{adminText("App Apple ID (number from App Store Connect → App Information) ")}<input className={input} placeholder="1234567890" value={f.app_apple_id} onChange={(e) => setF({ ...f, app_apple_id: e.target.value })} />
        </label>
        <p className="text-xs text-slate">{adminText("Without the App Apple ID only test (sandbox / TestFlight) purchases are accepted.")}</p>
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6">
        <div className="font-bold mb-3">{adminText("Products")}</div>
        {products.length === 0 && <p className="text-sm text-slate mb-3">{adminText("No product yet.")}</p>}
        {products.map((p, i) => (
          <div key={i} className="flex flex-wrap gap-2 mb-2">
            <input className={`${input} flex-1 min-w-[200px]`} placeholder={adminText("Product ID, e.g. erydu.pro.year")} value={p.product_id} onChange={(e) => setProd(i, 'product_id', e.target.value)} />
            <select className="px-3 py-2 border rounded-lg" value={p.plan_code} onChange={(e) => setProd(i, 'plan_code', e.target.value)}>
              <option value="">{adminText("Plan…")}</option>
              {plans.map((pl) => <option key={pl.code} value={pl.code}>{adminText(pl.name_en)}</option>)}
            </select>
            <button onClick={() => setProducts(products.filter((_, j) => j !== i))} className="px-3 py-2 border rounded-lg font-bold">{actionLabel(adminText("Remove"))}</button>
          </div>
        ))}
        <button onClick={() => setProducts([...products, { product_id: '', plan_code: '' }])} className="px-3 py-2 border rounded-lg font-bold">{actionLabel(adminText("Add product"))}</button>
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6 text-sm">
        <div className="font-bold mb-1">{adminText("Server notifications URL (App Store Connect → App Information)")}</div>
        <code className="break-all">https://realtime.erydu.com/api/subscriptions/apple/notifications</code>
        <p className="text-xs text-slate mt-2">{adminText("Use it for both Production and Sandbox, version 2. This is how Apple tells us about renewals, expiry and refunds.")}</p>
      </div>
      <button onClick={save} className="px-5 py-2 rounded-xl bg-black text-white font-bold">{actionLabel(adminText("Save"))}</button>
    </div>
  );
}
