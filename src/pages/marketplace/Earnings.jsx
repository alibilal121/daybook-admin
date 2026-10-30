import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { getEarnings, markPaid } from '../../api/marketplace';
import { DollarSign, Check } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Earnings() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set());
  const [ref, setRef] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    getEarnings().then(setRows).catch(() => toast.error(adminText('Failed'))).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const toggle = (id) => {
    const s = new Set(selected);
    s.has(id) ? s.delete(id) : s.add(id);
    setSelected(s);
  };

  const selectAllUnpaid = () => {
    const unpaid = rows.filter(r => !r.paid_at).map(r => r.id);
    setSelected(new Set(unpaid));
  };

  const doMarkPaid = async () => {
    if (selected.size === 0) return toast.error(adminText('Select earnings first'));
    if (!confirm(adminText(`Mark ${selected.size} entries as paid?`))) return;
    setBusy(true);
    try {
      await markPaid([...selected], ref || null);
      toast.success(adminText(`Marked ${selected.size} paid`));
      setSelected(new Set()); setRef(''); load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const totalNet = [...selected].reduce((s, id) => s + Number(rows.find(r => r.id === id)?.net || 0), 0);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.earnings'))}</PageTitle>
          
        </div>
        <div className="flex gap-2">
          <button onClick={selectAllUnpaid} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{actionLabel(t('admin.auto.select_unpaid'))}</button>
          <button onClick={load} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{actionLabel(t('admin.auto.refresh'))}</button>
        </div>
      </div>

      {selected.size > 0 && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-4">
          <DollarSign size={20} className="text-blue-600" />
          <div className="text-sm">
            <div className="font-medium text-blue-900">{selected.size}{adminText(" selected · net ")}{totalNet.toLocaleString()}</div>
          </div>
          <input value={ref} onChange={e => setRef(e.target.value)} placeholder={adminText(t('admin.auto.reference_optional'))}
            className="ml-auto px-3 py-1.5 border rounded-lg text-sm w-56" />
          <button onClick={doMarkPaid} disabled={busy}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1">
            <Check size={14} />{actionLabel(t('admin.auto.mark_paid'))}</button>
        </div>
      )}

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       rows.length === 0 ? <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">{t('admin.auto.no_earnings_yet')}</div> : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3 w-8"></th>
                <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                <th className="px-4 py-3">{t('admin.auto.book')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.gross')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.commission')}</th>
                <th className="px-4 py-3 text-end">{adminText("Net")}</th>
                <th className="px-4 py-3">{t('admin.auto.paid')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map(r => (
                <tr key={r.id} className={`hover:bg-zinc-50 ${r.paid_at ? 'opacity-60' : ''}`}>
                  <td className="px-4 py-3">
                    {!r.paid_at && <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggle(r.id)} />}
                  </td>
                  <td className="px-4 py-3 font-medium">{r.creator_name}</td>
                  <td className="px-4 py-3 text-zinc-600">{r.book_title_ar || r.book_title_en}</td>
                  <td className="px-4 py-3 text-end tabular-nums">{Number(r.gross).toLocaleString()}</td>
                  <td className="px-4 py-3 text-end tabular-nums text-zinc-500">{Number(r.commission).toLocaleString()}</td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium">{Number(r.net).toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs">
                    {r.paid_at ? <span className="text-emerald-600">{new Date(r.paid_at).toLocaleDateString()}</span> : <span className="text-amber-600">{t('admin.auto.unpaid')}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
