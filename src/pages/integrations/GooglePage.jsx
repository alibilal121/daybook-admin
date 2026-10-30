import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';
import QrLoginSettings from './QrLoginSettings';
import { IntegrationHeader, SettingsSection, Field, Input, StatusPill } from '../../components/integrations/IntegrationCard';

export default function GooglePage() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/integrations/google')
      .then(r => setS(r.data))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s };
      if (clientSecret) payload.clientSecret = clientSecret;
      else delete payload.clientSecret;
      const r = await api.put('/admin/integrations/google', payload);
      setS(r.data.settings);
      setClientSecret('');
      toast.success(adminText('Saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !s) return <div className="p-12 text-center text-sm text-zinc-400">{adminText("Loading…")}</div>;

  const configured = !!s.clientId;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-4">
        <StatusPill enabled={s.enabled} configured={configured} />
      </div>

      <IntegrationHeader
        title={adminText(t('admin.auto.google_sign_in'))}
        description={adminText("Let users sign in with their Google account.")}
        enabled={s.enabled}
        onToggle={(v) => update({ enabled: v })}
        onSave={save}
        saving={saving}
      />

      <QrLoginSettings />
      <SettingsSection title={adminText(t('admin.auto.oauth_credentials'))}>
        <div className="grid grid-cols-1 gap-4">
          <Field label={adminText(t('admin.auto.client_id'))} hint={adminText("public")}>
            <Input
              value={s.clientId || ''}
              onChange={(e) => update({ clientId: e.target.value })}
              placeholder={adminText("xxxxxxxx.apps.googleusercontent.com")}
            />
          </Field>
          <Field label={adminText(t('admin.auto.client_secret'))} hint={adminText(s.clientSecretSet ? 'already set' : 'private')}>
            <Input
              type="password"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder={adminText(s.clientSecretSet ? 'Leave blank to keep current' : 'GOCSPX-xxxxxxxx')}
            />
          </Field>
          <Field label={adminText(t('admin.auto.authorized_redirect_uri'))} hint={adminText("must match Google Cloud")}>
            <Input
              value={s.redirectUri || ''}
              onChange={(e) => update({ redirectUri: e.target.value })}
              placeholder={adminText("https://realtime.erydu.com/api/auth/google/callback")}
            />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title={adminText(t('admin.auto.options'))}>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50">
          <div>
            <div className="text-sm font-medium text-zinc-900">{t('admin.auto.auto_create_accounts')}</div>
            <div className="mt-0.5 text-xs text-zinc-500">{adminText(" If a user signs in with Google and has no account, create one automatically. If off, they'll get an error and must sign up first. ")}</div>
          </div>
          <input
            type="checkbox"
            checked={!!s.autoCreateUsers}
            onChange={(e) => update({ autoCreateUsers: e.target.checked })}
            className="h-5 w-5 cursor-pointer accent-emerald-600"
          />
        </label>
      </SettingsSection>

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600">
        <strong className="text-zinc-800">{t('admin.auto.get_credentials')}</strong>{' '}
        <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 hover:underline">{adminText(" console.cloud.google.com ")}</a>
        {' '}{adminText("→ Create OAuth Client ID → Web application ")}<div className="mt-2">
          <div className="text-zinc-500">{t('admin.auto.authorized_origins')}</div>
          <code className="mt-1 block rounded bg-white p-2 text-[11px]">https://realtime.erydu.com</code>
        </div>
        <div className="mt-2">
          <div className="text-zinc-500">{t('admin.auto.authorized_redirect_uris')}</div>
          <code className="mt-1 block rounded bg-white p-2 text-[11px]">https://realtime.erydu.com/api/auth/google/callback</code>
        </div>
      </div>
    </div>
  );
}
