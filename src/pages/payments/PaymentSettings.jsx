import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

const API_BASE = 'https://realtime.erydu.com/api/payments';
const WEBHOOKS = [
  {
    title: 'Main payments webhook',
    url: `${API_BASE}/webhook/stripe`,
    events: [
      'checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed',
      'checkout.session.expired', 'charge.refunded',
      'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted',
    ],
  },
  {
    title: 'Seller payouts (Connect) webhook',
    url: `${API_BASE}/webhook/connect`,
    events: ['account.updated'],
  },
];

const copy = (text) => {
  try { navigator.clipboard.writeText(text); toast.success(adminText('Copied')); } catch { toast.info(adminText(text)); }
};

export default function PaymentSettings() {
  useAdminText();

  const { t } = useLocale();
  const [settings, setSettings] = useState({
    provider: 'disabled',
    publishable_key: '',
    secret_key: '',
    webhook_secret: '',
    connect_webhook_secret: '',
    success_url: 'https://erydu.com/learn?paid=1',
    cancel_url: 'https://erydu.com/learn',
    is_live_mode: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState(null);

  const load = () => api.get('/payments/admin/settings').then(res => {
    const d = res.data;
    setSettings(s => ({
      ...s,
      provider: d.provider || 'disabled',
      publishable_key: d.stripe_publishable_key || '',
      secret_key: '',
      webhook_secret: '',
      connect_webhook_secret: '',
      success_url: d.success_url || s.success_url,
      cancel_url: d.cancel_url || s.cancel_url,
      is_live_mode: !!d.is_live_mode,
      secret_key_length: d.secret_key_length,
      webhook_length: d.webhook_length,
      connect_webhook_length: d.connect_webhook_length,
    }));
  });

  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  const keyLooksLive = settings.secret_key.includes('_live_');
  const keyLooksTest = settings.secret_key.includes('_test_');
  const mismatch = (settings.secret_key && ((keyLooksLive && !settings.is_live_mode) || (keyLooksTest && settings.is_live_mode)));

  const save = async () => {
    setSaving(true);
    try {
      const { secret_key_length, webhook_length, connect_webhook_length, ...body } = settings;
      await api.put('/payments/admin/settings', body);
      toast.success(adminText('Saved'));
      setTest(null);
      await load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to save')); }
    finally { setSaving(false); }
  };

  const runTest = async () => {
    setTesting(true); setTest(null);
    try { setTest((await api.post('/payments/admin/settings/test')).data); }
    catch (e) { setTest({ ok: false, error: e.response?.data?.error || 'Test failed' }); }
    finally { setTesting(false); }
  };

  if (loading) return <div>{adminText("Loading…")}</div>;

  const input = 'w-full px-3 py-2 border rounded-lg font-mono text-sm';

  return (
    <div>
      

      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(t('admin.auto.stripe_settings'))}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.without_stripe_keys_orders_can_be_created_in_manual_mode_and')}</p>

      <div className="bg-white rounded-2xl border border-line p-6 max-w-2xl space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">{t('admin.auto.provider')}</label>
          <select value={settings.provider}
            onChange={e => setSettings({ ...settings, provider: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg">
            <option value="disabled">{adminText(t('admin.auto.disabled_manual_mode'))}</option>
            <option value="stripe">{adminText("Stripe")}</option>
          </select>
        </div>

        {settings.provider === 'stripe' && (
          <>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">{adminText(" Start with ")}<b>{adminText("test keys")}</b>{adminText(" (they begin with ")}<code>pk_test_</code> / <code>sk_test_</code>{adminText(") and leave \"Live mode\" off. Try a test purchase, then switch to live keys and tick \"Live mode\". ")}</div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.publishable_key')}</label>
              <input value={settings.publishable_key}
                onChange={e => setSettings({ ...settings, publishable_key: e.target.value })}
                placeholder={adminText("pk_test_... or pk_live_...")} className={input} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{adminText(" Secret key ")}{settings.secret_key_length ? adminText('(saved, leave blank to keep)') : ''}
              </label>
              <input type="password" value={settings.secret_key} autoComplete="off"
                onChange={e => setSettings({ ...settings, secret_key: e.target.value })}
                placeholder={adminText("sk_test_... or sk_live_...")} className={input} />
            </div>

            <label className="flex items-center gap-3">
              <input type="checkbox" checked={settings.is_live_mode}
                onChange={e => setSettings({ ...settings, is_live_mode: e.target.checked })}
                className="w-4 h-4" />
              <span className="text-sm">{t('admin.auto.live_mode_uncheck_for_test')}</span>
            </label>
            {mismatch && (
              <p className="text-sm text-rose-700 font-bold" role="alert">{adminText(" The key is a ")}{keyLooksLive ? adminText('LIVE') : adminText('TEST')}{adminText(" key but the Live mode box is ")}{settings.is_live_mode ? adminText('ticked') : adminText('not ticked')}{adminText(". Fix one of them before saving. ")}</p>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">{adminText(" Main webhook secret ")}{settings.webhook_length ? adminText('(saved, leave blank to keep)') : ''}
              </label>
              <input type="password" value={settings.webhook_secret} autoComplete="off"
                onChange={e => setSettings({ ...settings, webhook_secret: e.target.value })}
                placeholder={adminText("whsec_...")} className={input} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{adminText(" Seller payouts (Connect) webhook secret ")}{settings.connect_webhook_length ? adminText('(saved, leave blank to keep)') : adminText('(optional: uses the main one if empty)')}
              </label>
              <input type="password" value={settings.connect_webhook_secret} autoComplete="off"
                onChange={e => setSettings({ ...settings, connect_webhook_secret: e.target.value })}
                placeholder={adminText("whsec_...")} className={input} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.success_url')}{adminText(" (course purchases)")}</label>
              <input value={settings.success_url}
                onChange={e => setSettings({ ...settings, success_url: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-xs" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.cancel_url')}{adminText(" (course purchases)")}</label>
              <input value={settings.cancel_url}
                onChange={e => setSettings({ ...settings, cancel_url: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-xs" />
              <p className="text-xs text-slate mt-1">{adminText("Pro subscriptions always return to erydu.com/pro.")}</p>
            </div>
          </>
        )}

        <div className="flex flex-wrap gap-3">
          <button onClick={save} disabled={saving || mismatch}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save Settings'))}
          </button>
          {settings.provider === 'stripe' && settings.secret_key_length > 0 && (
            <button onClick={runTest} disabled={testing}
              className="px-6 py-2 rounded-lg border border-line font-bold disabled:opacity-50">
              {actionLabel(testing ? adminText('Testing…') : adminText('Test connection'))}
            </button>
          )}
        </div>

        {test && (
          <div className={`rounded-xl border p-3 text-sm ${test.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`} role="status">
            {test.ok ? (
              <>
                <b>{adminText("Stripe accepted the key.")}</b>{adminText(" Mode: ")}<b>{test.livemode ? adminText('LIVE (real money)') : adminText('TEST')}</b>
                {test.country ? `${adminText(" · country ")}${test.country}` : ''}
                {!test.matches_switch && <div className="font-bold text-rose-700 mt-1">{adminText("The \"Live mode\" box does not match this key. Fix it and save.")}</div>}
                <div className="mt-1">{adminText("Main webhook secret: ")}{test.has_webhook_secret ? adminText('saved') : <b>{adminText("missing")}</b>}{adminText(" · Connect webhook secret: ")}{test.has_connect_webhook_secret ? adminText('saved') : adminText('not set (main one is used)')}</div>
              </>
            ) : <><b>{adminText("Stripe refused it:")}</b> {test.error}</>}
          </div>
        )}
      </div>

      {settings.provider === 'stripe' && (
        <div className="bg-white rounded-2xl border border-line p-6 max-w-2xl mt-6 space-y-5">
          <h3 className="font-extrabold">{adminText("Set up the webhooks in Stripe")}</h3>
          <p className="text-sm text-slate">{adminText(" In the Stripe dashboard open Developers → Webhooks → Add endpoint. Paste the address, tick the events, then copy the signing secret (starts with ")}<code>whsec_</code>{adminText(") into the matching box above. ")}</p>
          {WEBHOOKS.map(w => (
            <div key={w.url} className="rounded-xl border border-line p-3">
              <div className="font-bold text-sm mb-1">{w.title}</div>
              <div className="flex items-center gap-2 mb-2">
                <code className="bg-zinc-100 px-2 py-1 rounded text-xs break-all flex-1">{w.url}</code>
                <button onClick={() => copy(w.url)} className="text-xs font-bold underline">{actionLabel(adminText("Copy"))}</button>
              </div>
              <div className="text-xs text-slate mb-1">{adminText("Events to tick:")}</div>
              <ul className="text-xs font-mono space-y-0.5">
                {w.events.map(ev => <li key={ev}>{ev}</li>)}
              </ul>
              <button onClick={() => copy(w.events.join(','))} className="text-xs font-bold underline mt-2">{actionLabel(adminText("Copy all events"))}</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
