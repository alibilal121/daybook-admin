import { useEffect, useState } from 'react';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function SupportSettings() {
  const [f, setF] = useState(null);
  const [supportUser, setSupportUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [log, setLog] = useState([]);

  const load = () => api.get('/support/admin/settings').then((r) => {
    const s = r.data.settings || {};
    setSupportUser(r.data.support_user);
    setF({
      is_enabled: !!s.is_enabled, email: s.email || 'support@erydu.com', phone: s.phone || '',
      whatsapp_number: s.whatsapp_number || '', hours_en: s.hours_en || '', hours_ar: s.hours_ar || '',
      welcome_en: s.welcome_en || '', welcome_ar: s.welcome_ar || '', notify_email: s.notify_email !== 0,
      support_user_email: '',
      screen: {
        app_name: 'Erydu', tagline_en: '', tagline_ar: '', logo_url: '', website_url: '', telegram_url: '', instagram_url: '',
        facebook_url: '', address_en: '', address_ar: '', bot_enabled: false, bot_name: 'Erydu Assistant', bot_instructions: '',
        bot_daily_limit: 20, ...(r.data.screen || {}), bot_enabled: !!(r.data.screen || {}).bot_enabled,
        faq: (() => { try { return JSON.parse((r.data.screen || {}).faq_json || '[]'); } catch { return []; } })(),
      },
    });
  }).catch(() => toast.error('Failed to load. Apply the support database update first.'));
  useEffect(() => { load(); api.get('/support/admin/bot-log?limit=30').then((r) => setLog(r.data)).catch(() => {}); }, []);

  const save = async () => {
    setSaving(true);
    try { await api.put('/support/admin/settings', f); toast.success('Saved'); await load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed to save'); }
    finally { setSaving(false); }
  };

  if (!f) return <div>Loading…</div>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const input = 'w-full px-3 py-2 border rounded-lg';
  const sc = (k) => (e) => setF({ ...f, screen: { ...f.screen, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } });
  const setFaq = (i, k, v) => setF({ ...f, screen: { ...f.screen, faq: f.screen.faq.map((x, j) => (j === i ? { ...x, [k]: v } : x)) } });
  const addFaq = () => setF({ ...f, screen: { ...f.screen, faq: [...f.screen.faq, { q_en: '', a_en: '', q_ar: '', a_ar: '' }] } });
  const delFaq = (i) => setF({ ...f, screen: { ...f.screen, faq: f.screen.faq.filter((_, j) => j !== i) } });

  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-extrabold tracking-tight mb-2">Support settings</h2>
      <p className="text-sm text-slate mb-6">
        Learners see a Support button in the web app and the mobile app. They can write to you in the app chat, or use the email and WhatsApp below.
        You answer from Support → Inbox.
      </p>
      <div className="bg-white rounded-2xl border border-line p-6 grid gap-4">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={f.is_enabled} onChange={set('is_enabled')} /> Show the Support button to learners
        </label>

        <label className="text-sm font-bold">Support email shown to learners
          <input className={input} value={f.email} onChange={set('email')} placeholder="support@erydu.com" />
          <span className="block text-xs font-normal text-slate mt-1">New messages are also sent to this address (at most once every 30 minutes per learner).</span>
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" checked={f.notify_email} onChange={set('notify_email')} /> Email me when a learner writes
        </label>

        <label className="text-sm font-bold">Account that answers in the chat (its email)
          <input className={input} value={f.support_user_email} onChange={set('support_user_email')}
            placeholder={supportUser ? `Now: ${supportUser.username} (${supportUser.email})` : 'support@erydu.com'} />
          <span className="block text-xs font-normal text-slate mt-1">
            Register a normal account named "Erydu Support" (for example with support@erydu.com) and enter its email here.
            Learners see its name and photo. Any admin can reply as this account from the Inbox. Leave empty to keep the current one.
          </span>
        </label>

        <label className="text-sm font-bold">WhatsApp number
          <input className={input} value={f.whatsapp_number} onChange={set('whatsapp_number')} placeholder="07701234567 or +964 770 123 4567" />
        </label>
        <label className="text-sm font-bold">Phone (optional)
          <input className={input} value={f.phone} onChange={set('phone')} />
        </label>
        <label className="text-sm font-bold">Working hours (English)
          <input className={input} value={f.hours_en} onChange={set('hours_en')} />
        </label>
        <label className="text-sm font-bold">Working hours (Arabic)
          <input className={input} dir="rtl" value={f.hours_ar} onChange={set('hours_ar')} />
        </label>
        <label className="text-sm font-bold">First message learners get (English)
          <textarea className={input} rows={2} value={f.welcome_en} onChange={set('welcome_en')} />
        </label>
        <label className="text-sm font-bold">First message learners get (Arabic)
          <textarea className={input} dir="rtl" rows={2} value={f.welcome_ar} onChange={set('welcome_ar')} />
        </label>
      </div>

      <h3 className="text-xl font-extrabold tracking-tight mt-10 mb-2">Support screen</h3>
      <p className="text-sm text-slate mb-4">What learners see when they open Support: the logo, your name, links and common answers.</p>
      <div className="bg-white rounded-2xl border border-line p-6 grid gap-4">
        <label className="text-sm font-bold">App name
          <input className={input} value={f.screen.app_name} onChange={sc('app_name')} />
        </label>
        <label className="text-sm font-bold">Logo link (https://…)
          <input className={input} value={f.screen.logo_url} onChange={sc('logo_url')} placeholder="https://erydu.com/icons/icon-512.png" />
          <span className="block text-xs font-normal text-slate mt-1">Leave empty to show the app icon.</span>
        </label>
        {f.screen.logo_url && <img src={f.screen.logo_url} alt="" className="h-16 w-16 rounded-2xl border border-line object-cover" />}
        <label className="text-sm font-bold">Short line (English)
          <input className={input} value={f.screen.tagline_en} onChange={sc('tagline_en')} />
        </label>
        <label className="text-sm font-bold">Short line (Arabic)
          <input className={input} dir="rtl" value={f.screen.tagline_ar} onChange={sc('tagline_ar')} />
        </label>
        <label className="text-sm font-bold">Website
          <input className={input} value={f.screen.website_url} onChange={sc('website_url')} placeholder="https://erydu.com" />
        </label>
        <label className="text-sm font-bold">Telegram link
          <input className={input} value={f.screen.telegram_url} onChange={sc('telegram_url')} placeholder="https://t.me/…" />
        </label>
        <label className="text-sm font-bold">Instagram link
          <input className={input} value={f.screen.instagram_url} onChange={sc('instagram_url')} placeholder="https://instagram.com/…" />
        </label>
        <label className="text-sm font-bold">Facebook link
          <input className={input} value={f.screen.facebook_url} onChange={sc('facebook_url')} placeholder="https://facebook.com/…" />
        </label>
        <label className="text-sm font-bold">Address (English)
          <input className={input} value={f.screen.address_en} onChange={sc('address_en')} />
        </label>
        <label className="text-sm font-bold">Address (Arabic)
          <input className={input} dir="rtl" value={f.screen.address_ar} onChange={sc('address_ar')} />
        </label>
        <p className="text-xs text-slate">Phone, WhatsApp, email and hours come from the fields above.</p>
      </div>

      <h3 className="text-xl font-extrabold tracking-tight mt-10 mb-2">Common questions</h3>
      <p className="text-sm text-slate mb-4">Shown on the Support screen. The assistant also uses them, and answers from them if the AI is unavailable.</p>
      <div className="grid gap-3">
        {f.screen.faq.map((q, i) => (
          <div key={i} className="bg-white rounded-2xl border border-line p-4 grid gap-2">
            <input className={input} placeholder="Question (English)" value={q.q_en || ''} onChange={(e) => setFaq(i, 'q_en', e.target.value)} />
            <textarea className={input} rows={2} placeholder="Answer (English)" value={q.a_en || ''} onChange={(e) => setFaq(i, 'a_en', e.target.value)} />
            <input className={input} dir="rtl" placeholder="السؤال (عربي)" value={q.q_ar || ''} onChange={(e) => setFaq(i, 'q_ar', e.target.value)} />
            <textarea className={input} dir="rtl" rows={2} placeholder="الجواب (عربي)" value={q.a_ar || ''} onChange={(e) => setFaq(i, 'a_ar', e.target.value)} />
            <button type="button" onClick={() => delFaq(i)} className="justify-self-start text-sm font-bold text-rose-700">Remove</button>
          </div>
        ))}
        <button type="button" onClick={addFaq} className="justify-self-start px-4 py-2 rounded-xl border-2 border-line font-bold">+ Add a question</button>
      </div>

      <h3 className="text-xl font-extrabold tracking-tight mt-10 mb-2">AI assistant</h3>
      <p className="text-sm text-slate mb-4">Answers learners' quick questions before they write to the team. It uses the AI key you set in AI → Settings.</p>
      <div className="bg-white rounded-2xl border border-line p-6 grid gap-4">
        <label className="flex items-center gap-2 font-bold">
          <input type="checkbox" checked={f.screen.bot_enabled} onChange={sc('bot_enabled')} /> Turn the assistant on
        </label>
        <label className="text-sm font-bold">Assistant name
          <input className={input} value={f.screen.bot_name} onChange={sc('bot_name')} />
        </label>
        <label className="text-sm font-bold">Questions each learner can ask per day
          <input type="number" min="1" max="200" className={input} value={f.screen.bot_daily_limit} onChange={sc('bot_daily_limit')} />
        </label>
        <label className="text-sm font-bold">Instructions for the assistant
          <textarea className={input} rows={5} value={f.screen.bot_instructions} onChange={sc('bot_instructions')} />
          <span className="block text-xs font-normal text-slate mt-1">Tell it what to say about prices, payment, refunds, and when to send people to the team.</span>
        </label>
      </div>
      {log.length > 0 && (
        <>
          <h3 className="text-xl font-extrabold tracking-tight mt-10 mb-2">Recent assistant questions</h3>
          <div className="bg-white rounded-2xl border border-line divide-y divide-line">
            {log.map((l) => (
              <div key={l.id} className="p-3 text-sm">
                <div className="font-bold">{l.username || 'User'}: {l.question}</div>
                <div className="text-slate mt-1">{l.answer} <span className="text-xs">({l.source})</span></div>
              </div>
            ))}
          </div>
        </>
      )}
      <button onClick={save} disabled={saving} className="mt-4 px-5 py-2 rounded-xl bg-black text-white font-bold disabled:opacity-50">
        {saving ? 'Saving…' : 'Save'}
      </button>
    </div>
  );
}
