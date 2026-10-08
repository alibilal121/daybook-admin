import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

const input = 'block w-full px-3 py-2 border rounded-lg';

export default function AppleIap() {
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
      } catch { toast.error('Failed to load'); }
      finally { setLoading(false); }
    })();
  }, []);

  const save = async () => {
    try {
      await api.put('/subscriptions/admin/apple', { ...f, products });
      toast.success('Saved');
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };
  const setProd = (i, k, v) => setProducts(products.map((p, j) => (j === i ? { ...p, [k]: v } : p)));

  if (loading) return <div>Loading…</div>;
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-extrabold tracking-tight mb-2">Apple in-app purchase</h2>
      <p className="text-sm text-slate mb-6">
        Lets iPhone users buy Erydu Pro with Apple. Apple keeps 15–30% of those sales; web and Iraqi-transfer sales are not affected.
        First create the product in App Store Connect, then enter its Product ID below and link it to a plan.
      </p>
      <div className="bg-white rounded-2xl border border-line p-4 mb-6 space-y-3">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={f.is_enabled} onChange={(e) => setF({ ...f, is_enabled: e.target.checked })} /> Apple purchases on
        </label>
        <label className="text-sm font-bold">App bundle id
          <input className={input} placeholder="com.erydu.app" value={f.bundle_id} onChange={(e) => setF({ ...f, bundle_id: e.target.value })} />
        </label>
        <label className="text-sm font-bold">App Apple ID (number from App Store Connect → App Information)
          <input className={input} placeholder="1234567890" value={f.app_apple_id} onChange={(e) => setF({ ...f, app_apple_id: e.target.value })} />
        </label>
        <p className="text-xs text-slate">Without the App Apple ID only test (sandbox / TestFlight) purchases are accepted.</p>
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6">
        <div className="font-bold mb-3">Products</div>
        {products.length === 0 && <p className="text-sm text-slate mb-3">No product yet.</p>}
        {products.map((p, i) => (
          <div key={i} className="flex flex-wrap gap-2 mb-2">
            <input className={`${input} flex-1 min-w-[200px]`} placeholder="Product ID, e.g. erydu.pro.year" value={p.product_id} onChange={(e) => setProd(i, 'product_id', e.target.value)} />
            <select className="px-3 py-2 border rounded-lg" value={p.plan_code} onChange={(e) => setProd(i, 'plan_code', e.target.value)}>
              <option value="">Plan…</option>
              {plans.map((pl) => <option key={pl.code} value={pl.code}>{pl.name_en}</option>)}
            </select>
            <button onClick={() => setProducts(products.filter((_, j) => j !== i))} className="px-3 py-2 border rounded-lg font-bold">Remove</button>
          </div>
        ))}
        <button onClick={() => setProducts([...products, { product_id: '', plan_code: '' }])} className="px-3 py-2 border rounded-lg font-bold">Add product</button>
      </div>

      <div className="bg-white rounded-2xl border border-line p-4 mb-6 text-sm">
        <div className="font-bold mb-1">Server notifications URL (App Store Connect → App Information)</div>
        <code className="break-all">https://realtime.erydu.com/api/subscriptions/apple/notifications</code>
        <p className="text-xs text-slate mt-2">Use it for both Production and Sandbox, version 2. This is how Apple tells us about renewals, expiry and refunds.</p>
      </div>
      <button onClick={save} className="px-5 py-2 rounded-xl bg-black text-white font-bold">Save</button>
    </div>
  );
}
