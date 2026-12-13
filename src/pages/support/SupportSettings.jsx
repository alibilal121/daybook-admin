import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function SupportSettings() {
  useAdminText();

  const [f, setF] = useState(null);
  const [supportUser, setSupportUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error,setError]=useState('');

  const load = () => { setError(adminText('')); return api.get('/support/admin/settings').then((r) => {
    const s = r.data.settings || {};
    setSupportUser(r.data.support_user);
    setF({
      is_enabled: !!s.is_enabled, email: s.email || '', phone: s.phone || '',
      whatsapp_number: s.whatsapp_number || '', hours_en: s.hours_en || '', hours_ar: s.hours_ar || '',
      welcome_en: s.welcome_en || '', welcome_ar: s.welcome_ar || '', notify_email: s.notify_email !== 0,
      support_user_email: '',
    });
  }).catch(e => {const message=e.response?.data?.error || 'Could not load support settings. Please retry.';setError(adminText(message));toast.error(adminText(message));}); };
  useEffect(() => { load(); }, []);

  const save = async () => {
    setSaving(true);
    try { await api.put('/support/admin/settings', f); toast.success(adminText('Saved')); await load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to save')); }
    finally { setSaving(false); }
  };

  if (error) return <div role="alert" className="rounded-xl border border-line bg-white p-6"><p>{error}</p><button onClick={load} className="mt-4 font-bold underline">{actionLabel(adminText("Retry"))}</button></div>;
  if (!f) return <div>{adminText("Loading…")}</div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const input = 'w-full px-3 py-2 border rounded-lg';

  return (
    <div className="max-w-2xl">
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(adminText("Support settings"))}</PageTitle>
      
      <div className="bg-white rounded-2xl border border-line p-6 grid gap-4">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={f.is_enabled} onChange={set('is_enabled')} />{adminText(" Show the Support button to learners ")}</label>

        <label className="text-sm font-bold">{adminText("Support email shown to learners ")}<input className={input} value={f.email} onChange={set('email')} placeholder={adminText("support@example.invalid")} />
          <span className="block text-xs font-normal text-slate mt-1">{adminText("New messages are also sent to this address (at most once every 30 minutes per learner).")}</span>
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={f.notify_email} onChange={set('notify_email')} />{adminText(" Email me when a learner writes ")}</label>

        <label className="text-sm font-bold">{adminText("Account that answers in the chat (its email) ")}<input className={input} value={f.support_user_email} onChange={set('support_user_email')}
            placeholder={adminText(supportUser ? `Now: ${supportUser.username} (${supportUser.email})` : 'support@example.invalid')} />
          <span className="block text-xs font-normal text-slate mt-1">{adminText(" Register a normal account named \"Erydu Support\" (for example with support@example.invalid) and enter its email here. Learners see its name and photo. Any admin can reply as this account from the Inbox. Leave empty to keep the current one. ")}</span>
        </label>

        <label className="text-sm font-bold">{adminText("WhatsApp number ")}<input className={input} value={f.whatsapp_number} onChange={set('whatsapp_number')} placeholder={adminText("07701234567 or +964 770 123 4567")} />
        </label>
        <label className="text-sm font-bold">{adminText("Phone (optional) ")}<input className={input} value={f.phone} onChange={set('phone')} />
        </label>
        <label className="text-sm font-bold">{adminText("Working hours (English) ")}<input className={input} value={f.hours_en} onChange={set('hours_en')} />
        </label>
        <label className="text-sm font-bold">{adminText("Working hours (Arabic) ")}<input className={input} dir="rtl" value={f.hours_ar} onChange={set('hours_ar')} />
        </label>
        <label className="text-sm font-bold">{adminText("First message learners get (English) ")}<textarea className={input} rows={2} value={f.welcome_en} onChange={set('welcome_en')} />
        </label>
        <label className="text-sm font-bold">{adminText("First message learners get (Arabic) ")}<textarea className={input} dir="rtl" rows={2} value={f.welcome_ar} onChange={set('welcome_ar')} />
        </label>
      </div>
      <button onClick={save} disabled={saving} className="mt-4 px-5 py-2 rounded-xl bg-emerald-800 text-white font-bold disabled:opacity-50">
        {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
      </button>
    </div>
  );
}
