import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { IntegrationHeader, SettingsSection, Field, Input, StatusPill } from '../../components/integrations/IntegrationCard';

export default function ApplePage() {
  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [privateKey, setPrivateKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/integrations/apple')
      .then(r => setS(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s };
      if (privateKey) payload.privateKey = privateKey;
      else delete payload.privateKey;
      const r = await api.put('/admin/integrations/apple', payload);
      setS(r.data.settings);
      setPrivateKey('');
      toast.success('Saved');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !s) return <div className="p-12 text-center text-sm text-zinc-400">Loading…</div>;

  const configured = !!s.serviceId && s.privateKeySet;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-4">
        <StatusPill enabled={s.enabled} configured={configured} />
      </div>

      <IntegrationHeader
        title={t('admin.auto.sign_in_with_apple')}
        description="Let users sign in with their Apple ID. Requires Apple Developer Program."
        enabled={s.enabled}
        onToggle={(v) => update({ enabled: v })}
        onSave={save}
        saving={saving}
      />

      <SettingsSection title={t('admin.auto.apple_credentials')}>
        <div className="grid grid-cols-1 gap-4">
          <Field label={t('admin.auto.service_id')} hint="e.g. com.erydu.daybook.web">
            <Input value={s.serviceId || ''} onChange={(e) => update({ serviceId: e.target.value })} placeholder="com.example.app.web" />
          </Field>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={t('admin.auto.team_id')}>
              <Input value={s.teamId || ''} onChange={(e) => update({ teamId: e.target.value })} placeholder="ABCDE12345" />
            </Field>
            <Field label={t('admin.auto.key_id')}>
              <Input value={s.keyId || ''} onChange={(e) => update({ keyId: e.target.value })} placeholder="XYZ1234567" />
            </Field>
          </div>
          <Field label={t('admin.auto.private_key_p8_contents')} hint={s.privateKeySet ? 'already set' : 'paste full contents'}>
            <textarea
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder={s.privateKeySet ? 'Leave blank to keep current' : '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----'}
              rows={6}
              className="w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </Field>
          <Field label={t('admin.auto.return_url')} hint="must match Apple config">
            <Input value={s.redirectUri || ''} onChange={(e) => update({ redirectUri: e.target.value })} placeholder="https://realtime.erydu.com/api/auth/apple/callback" />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title={t('admin.auto.options')}>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50">
          <div>
            <div className="text-sm font-medium text-zinc-900">{t('admin.auto.auto_create_accounts')}</div>
            <div className="mt-0.5 text-xs text-zinc-500">
              Apple may hide the user's email. If hidden and auto-create is off, sign-in will fail.
            </div>
          </div>
          <input
            type="checkbox"
            checked={!!s.autoCreateUsers}
            onChange={(e) => update({ autoCreateUsers: e.target.checked })}
            className="h-5 w-5 cursor-pointer accent-emerald-600"
          />
        </label>
      </SettingsSection>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <strong>{t('admin.auto.requires_apple_developer_program')}</strong> ($99/year) —{' '}
        <a href="https://developer.apple.com/programs/" target="_blank" rel="noreferrer" className="font-medium underline">
          developer.apple.com/programs
        </a>
        <p className="mt-2 text-amber-800">
          Setup: Certificates, Identifiers & Profiles → Identifiers → Service IDs → create → enable Sign in with Apple → add Return URL.
        </p>
      </div>
    </div>
  );
}
