import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

// One-click starting points. The owner only adds the account number and switches it on.
const TEMPLATES = [
  { code: 'zaincash', kind: 'wallet', name_en: 'ZainCash', name_ar: 'زين كاش',
    instructions_en: 'Open ZainCash, choose Send Money, send the exact amount to the number below, then enter the transfer number here.',
    instructions_ar: 'افتح زين كاش، اختر إرسال الأموال، أرسل المبلغ بالضبط إلى الرقم أدناه، ثم اكتب رقم الحوالة هنا.' },
  { code: 'asiahawala', kind: 'wallet', name_en: 'Asia Hawala', name_ar: 'آسيا حوالة',
    instructions_en: 'Send the exact amount to the number below with Asia Hawala, then enter the transfer number here.',
    instructions_ar: 'أرسل المبلغ بالضبط إلى الرقم أدناه عبر آسيا حوالة، ثم اكتب رقم الحوالة هنا.' },
  { code: 'asiapay', kind: 'wallet', name_en: 'AsiaPay / Asiacell', name_ar: 'آسيا باي / آسياسيل',
    instructions_en: 'Send the exact amount to the number below with AsiaPay, then enter the transfer number here.',
    instructions_ar: 'أرسل المبلغ بالضبط إلى الرقم أدناه عبر آسيا باي، ثم اكتب رقم العملية هنا.' },
  { code: 'qicard', kind: 'wallet', name_en: 'Qi Card / SuperQi', name_ar: 'كي كارد / سوبر كي',
    instructions_en: 'Transfer the exact amount to the card or account below with Qi Card or SuperQi, then enter the reference here.',
    instructions_ar: 'حوّل المبلغ بالضبط إلى البطاقة أو الحساب أدناه عبر كي كارد أو سوبر كي، ثم اكتب رقم المرجع هنا.' },
  { code: 'fastpay', kind: 'wallet', name_en: 'FastPay', name_ar: 'فاست باي',
    instructions_en: 'Send the exact amount to the FastPay account below, then enter the transaction number here.',
    instructions_ar: 'أرسل المبلغ بالضبط إلى حساب فاست باي أدناه، ثم اكتب رقم العملية هنا.' },
  { code: 'nass', kind: 'wallet', name_en: 'Nass Wallet', name_ar: 'محفظة ناس',
    instructions_en: 'Send the exact amount to the Nass wallet below, then enter the transaction number here.',
    instructions_ar: 'أرسل المبلغ بالضبط إلى محفظة ناس أدناه، ثم اكتب رقم العملية هنا.' },
  { code: 'bank', kind: 'bank', name_en: 'Bank transfer', name_ar: 'حوالة مصرفية',
    instructions_en: 'Transfer the exact amount to the bank account below and enter the transfer reference here.',
    instructions_ar: 'حوّل المبلغ بالضبط إلى الحساب المصرفي أدناه واكتب رقم الحوالة هنا.' },
  { code: 'cash', kind: 'cash', name_en: 'Cash agent', name_ar: 'وكيل نقدي',
    instructions_en: 'Pay the exact amount in cash to our agent, then enter the receipt number here.',
    instructions_ar: 'ادفع المبلغ بالضبط نقدًا لدى وكيلنا، ثم اكتب رقم الوصل هنا.' },
  { code: 'whatsapp', kind: 'whatsapp', name_en: 'Pay via WhatsApp', name_ar: 'الدفع عبر واتساب',
    instructions_en: 'Tap the WhatsApp button, send us the message with your order, and we will tell you how to pay and activate it right away.',
    instructions_ar: 'اضغط زر واتساب وأرسل لنا الرسالة المرفقة بطلبك، وسنرشدك للدفع ونفعّل طلبك فورًا.' },
];

const EMPTY = { code: '', kind: 'wallet', name_en: '', name_ar: '', account_number: '', account_name: '', whatsapp_number: '',
  instructions_en: '', instructions_ar: '', sort_order: 0, is_active: false };

export default function PayMethods() {
  useAdminText();

  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setRows((await api.get('/payment-methods/admin/methods')).data); }
    catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try {
      const { _existing, ...body } = form;
      await api.put(`/payment-methods/admin/methods/${encodeURIComponent(form.code)}`, body);
      toast.success(adminText('Saved')); setForm(null); load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to save')); }
    finally { setSaving(false); }
  };
  const remove = async (code) => {
    if (!confirm(adminText('Delete this method? Past payments keep their record.'))) return;
    try { await api.delete(`/payment-methods/admin/methods/${encodeURIComponent(code)}`); load(); }
    catch { toast.error(adminText('Failed')); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const input = 'w-full px-3 py-2 border rounded-lg';

  if (form) {
    return (
      <div>
        <PageTitle contextual as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(form._existing ? adminText('Edit payment method') : adminText('New payment method'))}</PageTitle>
        <div className="bg-white rounded-2xl border border-line p-6 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-bold">{adminText("Code ")}<input className={input} value={form.code} onChange={set('code')} disabled={form._existing} placeholder={adminText("zaincash")} />
          </label>
          <label className="text-sm font-bold">{adminText("Type ")}<select className={input} value={form.kind} onChange={set('kind')}>
              <option value="wallet">{adminText("Wallet (ZainCash, Asia, Qi, FastPay, Nass…)")}</option>
              <option value="bank">{adminText("Bank")}</option>
              <option value="whatsapp">{adminText("WhatsApp")}</option>
              <option value="cash">{adminText("Cash agent")}</option>
              <option value="other">{adminText("Other")}</option>
            </select>
          </label>
          <label className="text-sm font-bold">{adminText("Name (English) ")}<input className={input} value={form.name_en} onChange={set('name_en')} />
          </label>
          <label className="text-sm font-bold">{adminText("Name (Arabic) ")}<input className={input} dir="rtl" value={form.name_ar || ''} onChange={set('name_ar')} />
          </label>
          <label className="text-sm font-bold">{adminText("Account / wallet number ")}<input className={input} value={form.account_number || ''} onChange={set('account_number')} placeholder="07801234567" />
          </label>
          <label className="text-sm font-bold">{adminText("Account holder name ")}<input className={input} value={form.account_name || ''} onChange={set('account_name')} />
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("WhatsApp number (for this method, also used for direct talk) ")}<input className={input} value={form.whatsapp_number || ''} onChange={set('whatsapp_number')} placeholder={adminText("07701234567 or +964 770 123 4567")} />
            <span className="block text-xs font-normal text-slate mt-1">{adminText("Learners get a button that opens WhatsApp with their order details already typed.")}</span>
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("Instructions (English) ")}<textarea className={input} rows={3} value={form.instructions_en || ''} onChange={set('instructions_en')} />
          </label>
          <label className="text-sm font-bold md:col-span-2">{adminText("Instructions (Arabic) ")}<textarea className={input} dir="rtl" rows={3} value={form.instructions_ar || ''} onChange={set('instructions_ar')} />
          </label>
          <label className="text-sm font-bold">{adminText("Sort order ")}<input className={input} type="number" value={form.sort_order} onChange={set('sort_order')} />
          </label>
          <label className="text-sm font-bold flex items-center gap-2">
            <input type="checkbox" checked={!!form.is_active} onChange={set('is_active')} />{adminText(" Show to learners ")}</label>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={save} disabled={saving} className="px-4 py-2 rounded-xl bg-black text-white font-bold disabled:opacity-50">{actionLabel(saving ? adminText('Saving…') : adminText('Save'))}</button>
          <button onClick={() => setForm(null)} className="px-4 py-2 rounded-xl border border-line font-bold">{actionLabel(adminText("Cancel"))}</button>
        </div>
      </div>
    );
  }

  const used = new Set(rows.map((r) => r.code));
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h2  className="text-2xl font-extrabold tracking-tight">{headingLabel(adminText("Pay methods (Iraq, WhatsApp)"))}</h2>
        <button onClick={() => setForm({ ...EMPTY })} className="px-4 py-2 rounded-xl bg-black text-white font-bold">{actionLabel(adminText("New method"))}</button>
      </div>
      <p className="text-sm text-slate mb-4">{adminText(" Learners choose one of these when buying a course, a book or Pro. They send the money, enter the transfer number, and you approve it under \"Payments to review\". Add your account number to a template, then switch it on. ")}</p>

      <div className="flex flex-wrap gap-2 mb-6">
        {TEMPLATES.filter((tpl) => !used.has(tpl.code)).map((tpl) => (
          <button key={tpl.code} onClick={() => setForm({ ...EMPTY, ...tpl, sort_order: rows.length + 1 })}
            className="px-3 py-1.5 rounded-full border border-line text-sm font-bold hover:bg-zinc-50">+ {actionLabel(tpl.name_en)}</button>
        ))}
      </div>

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr><th className="px-4 py-3">{adminText("Method")}</th><th className="px-4 py-3">{adminText("Account")}</th><th className="px-4 py-3">{adminText("WhatsApp")}</th><th className="px-4 py-3">{adminText("Visible")}</th><th /></tr>
            </thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-6 text-slate">{adminText("No methods yet. Pick a template above.")}</td></tr>}
              {rows.map((m) => (
                <tr key={m.code} className="border-t border-line">
                  <td className="px-4 py-3 font-bold">{m.name_en} <span className="text-slate font-normal">({m.kind})</span></td>
                  <td className="px-4 py-3">{m.account_number || '-'}</td>
                  <td className="px-4 py-3">{m.whatsapp_digits ? `+${m.whatsapp_digits}` : '-'}</td>
                  <td className="px-4 py-3">{m.is_active ? adminText('Yes') : adminText('No')}</td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <button onClick={() => setForm({ ...EMPTY, ...m, is_active: !!m.is_active, _existing: true })} className="font-bold underline me-3">{actionLabel(adminText("Edit"))}</button>
                    <button onClick={() => remove(m.code)} className="font-bold underline text-rose-700">{actionLabel(adminText("Delete"))}</button>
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
