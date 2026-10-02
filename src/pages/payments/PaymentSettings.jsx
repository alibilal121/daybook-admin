import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function PaymentSettings() {
  const { t } = useLocale();
  const [settings, setSettings] = useState({
    provider: 'disabled',
    publishable_key: '',
    secret_key: '',
    webhook_secret: '',
    success_url: 'https://erydu.com/#/learning?paid=1',
    cancel_url: 'https://erydu.com/#/learning?cancelled=1',
    is_live_mode: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/payments/admin/settings').then(res => {
      const d = res.data;
      setSettings({
        provider: d.provider || 'disabled',
        publishable_key: d.stripe_publishable_key || '',
        secret_key: '',
        webhook_secret: '',
        success_url: d.success_url || 'https://erydu.com/#/learning?paid=1',
        cancel_url: d.cancel_url || 'https://erydu.com/#/learning?cancelled=1',
        is_live_mode: !!d.is_live_mode,
        secret_key_length: d.secret_key_length,
        webhook_length: d.webhook_length,
      });
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/payments/admin/settings', settings);
      toast.success('Saved');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div>Loading…</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/payments" className="hover:text-blue-600">{t('admin.auto.payments')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.settings')}</span>
      </div>

      <PageTitle as="h2" className="mb-2">{t('admin.auto.stripe_settings')}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.without_stripe_keys_orders_can_be_created_in_manual_mode_and')}</p>

      <div className="bg-white rounded-2xl border border-line p-6 max-w-2xl space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">{t('admin.auto.provider')}</label>
          <select value={settings.provider}
            onChange={e => setSettings({ ...settings, provider: e.target.value })}
            className="w-full px-3 py-2 border rounded-lg">
            <option value="disabled">{t('admin.auto.disabled_manual_mode')}</option>
            <option value="stripe">Stripe</option>
          </select>
        </div>

        {settings.provider === 'stripe' && (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.publishable_key')}</label>
              <input value={settings.publishable_key}
                onChange={e => setSettings({ ...settings, publishable_key: e.target.value })}
                placeholder="pk_test_... or pk_live_..."
                className="w-full px-3 py-2 border rounded-lg font-mono text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Secret key {settings.secret_key_length ? '(saved, leave blank to keep)' : ''}
              </label>
              <input type="password" value={settings.secret_key}
                onChange={e => setSettings({ ...settings, secret_key: e.target.value })}
                placeholder="sk_test_... or sk_live_..."
                className="w-full px-3 py-2 border rounded-lg font-mono text-sm" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Webhook secret {settings.webhook_length ? '(saved)' : ''}
              </label>
              <input type="password" value={settings.webhook_secret}
                onChange={e => setSettings({ ...settings, webhook_secret: e.target.value })}
                placeholder="whsec_..."
                className="w-full px-3 py-2 border rounded-lg font-mono text-sm" />
              <p className="text-xs text-slate mt-1">{t('admin.auto.webhook_url')}<code className="bg-zinc-100 px-1">https://realtime.erydu.com/api/payments/webhook/stripe</code>
              </p>
            </div>

            <label className="flex items-center gap-3">
              <input type="checkbox" checked={settings.is_live_mode}
                onChange={e => setSettings({ ...settings, is_live_mode: e.target.checked })}
                className="w-4 h-4" />
              <span className="text-sm">{t('admin.auto.live_mode_uncheck_for_test')}</span>
            </label>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.success_url')}</label>
              <input value={settings.success_url}
                onChange={e => setSettings({ ...settings, success_url: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-xs" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.cancel_url')}</label>
              <input value={settings.cancel_url}
                onChange={e => setSettings({ ...settings, cancel_url: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-xs" />
            </div>
          </>
        )}

        <button onClick={save} disabled={saving}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
