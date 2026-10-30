import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { IntegrationHeader, SettingsSection, Field, Input, StatusPill } from '../../components/integrations/IntegrationCard';

export default function RecaptchaPage() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [secretKey, setSecretKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/integrations/recaptcha')
      .then(r => setS(r.data))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s };
      if (secretKey) payload.secretKey = secretKey;
      else delete payload.secretKey;
      const r = await api.put('/admin/integrations/recaptcha', payload);
      setS(r.data.settings);
      setSecretKey('');
      toast.success(adminText('Saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !s) return <div className="p-12 text-center text-sm text-zinc-400">{adminText("Loading…")}</div>;

  const configured = !!s.siteKey && s.secretKeySet;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-4">
        <StatusPill enabled={s.enabled} configured={configured} />
      </div>

      <IntegrationHeader
        title={adminText("reCAPTCHA v3")}
        description={adminText("Protect registration and login from bots using Google reCAPTCHA v3.")}
        enabled={s.enabled}
        onToggle={(v) => update({ enabled: v })}
        onSave={save}
        saving={saving}
      />

      <SettingsSection title={adminText(t('admin.auto.google_recaptcha_keys'))}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={adminText(t('admin.auto.site_key'))} hint={adminText("public")}>
            <Input value={s.siteKey || ''} onChange={(e) => update({ siteKey: e.target.value })} placeholder={adminText("6Lxxxxxxxxxxxxxxxxxx")} />
          </Field>
          <Field label={adminText(t('admin.auto.secret_key'))} hint={adminText(s.secretKeySet ? 'already set' : 'private')}>
            <Input
              type="password"
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              placeholder={adminText(s.secretKeySet ? 'Leave blank to keep current' : '6Lxxxxxxxxxxxxxxxxxx')}
            />
          </Field>
          <Field label={adminText("Minimum score (0–1)")} hint={adminText("higher = stricter")}>
            <Input
              type="number"
              step="0.1"
              min="0"
              max="1"
              value={s.minScore || 0.5}
              onChange={(e) => update({ minScore: parseFloat(e.target.value) || 0.5 })}
            />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title={adminText(t('admin.auto.where_to_apply'))}>
        <div className="space-y-2">
          {[
            { key: 'protectRegister', label: 'Registration', desc: 'Add captcha to /users/register' },
            { key: 'protectLogin', label: 'Login', desc: 'Add captcha to /users/login' },
          ].map((t) => (
            <label
              key={t.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50"
            >
              <div>
                <div className="text-sm font-medium text-zinc-900">{adminText(t.label)}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{adminText(t.desc)}</div>
              </div>
              <input
                type="checkbox"
                checked={!!s[t.key]}
                onChange={(e) => update({ [t.key]: e.target.checked })}
                className="h-5 w-5 cursor-pointer accent-emerald-600"
              />
            </label>
          ))}
        </div>
      </SettingsSection>

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600">
        <strong className="text-zinc-800">{t('admin.auto.get_keys')}</strong>{' '}
        <a href="https://www.google.com/recaptcha/admin/create" target="_blank" rel="noreferrer" className="font-medium text-emerald-700 hover:underline">{adminText(" google.com/recaptcha/admin ")}</a>
        {' '}{adminText("→ type ")}<strong>v3</strong>{adminText(" → add domain ")}<code className="rounded bg-white px-1.5 py-0.5 text-[11px]">realtime.erydu.com</code>
      </div>
    </div>
  );
}
