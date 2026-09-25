import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import { Send, Loader2, RefreshCw } from 'lucide-react';
import api from '../../api/client';
import { IntegrationHeader, SettingsSection, Field, Input, StatusPill } from '../../components/integrations/IntegrationCard';

export default function SmsPage() {
  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [authToken, setAuthToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [testing, setTesting] = useState(false);
  const [log, setLog] = useState([]);
  const [loadingLog, setLoadingLog] = useState(false);

  const load = async () => {
    try {
      const r = await api.get('/admin/integrations/sms');
      setS(r.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const loadLog = async () => {
    setLoadingLog(true);
    try {
      const r = await api.get('/admin/integrations/sms/log?limit=50');
      setLog(Array.isArray(r.data) ? r.data : []);
    } catch { toast.error('Failed to load log'); }
    finally { setLoadingLog(false); }
  };

  useEffect(() => { load(); loadLog(); }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s };
      if (authToken) payload.authToken = authToken;
      else delete payload.authToken;
      const r = await api.put('/admin/integrations/sms', payload);
      setS(r.data.settings);
      setAuthToken('');
      toast.success('Saved');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Save failed');
    } finally { setSaving(false); }
  };

  const sendTest = async () => {
    if (!testPhone) return toast.error('Enter a phone number');
    setTesting(true);
    try {
      const r = await api.post('/admin/integrations/sms/test', { phone: testPhone });
      if (r.data?.sent) toast.success(`Sent to ${testPhone}`);
      else if (r.data?.skipped) toast.warn(`Skipped: ${r.data.reason || 'unknown'}`);
      else toast.error(r.data?.error || 'Failed');
      loadLog();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    } finally { setTesting(false); }
  };

  if (loading || !s) return <div className="p-12 text-center text-sm text-zinc-400">Loading…</div>;

  const configured = !!s.accountSid && s.authTokenSet;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-4">
        <StatusPill enabled={s.enabled} configured={configured} />
      </div>

      <IntegrationHeader
        title="SMS"
        description="Send OTP codes and notifications via SMS (Twilio)."
        enabled={s.enabled}
        onToggle={(v) => update({ enabled: v })}
        onSave={save}
        saving={saving}
      />

      <SettingsSection title={t('admin.auto.twilio_credentials')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={t('admin.auto.provider')}>
            <select
              value={s.provider || 'twilio'}
              onChange={(e) => update({ provider: e.target.value })}
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm"
            >
              <option value="twilio">Twilio</option>
            </select>
          </Field>
          <Field label={t('admin.auto.from_number')} hint="E.164, e.g. +1234567890">
            <Input value={s.fromNumber || ''} onChange={(e) => update({ fromNumber: e.target.value })} placeholder="+1234567890" />
          </Field>
          <Field label={t('admin.auto.account_sid')}>
            <Input value={s.accountSid || ''} onChange={(e) => update({ accountSid: e.target.value })} placeholder="ACxxxxxxxxxxxxxxxx" />
          </Field>
          <Field label={t('admin.auto.auth_token')} hint={s.authTokenSet ? 'already set' : 'private'}>
            <Input
              type="password"
              value={authToken}
              onChange={(e) => setAuthToken(e.target.value)}
              placeholder={s.authTokenSet ? 'Leave blank to keep current' : 'your auth token'}
            />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title={t('admin.auto.otp_settings')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={t('admin.auto.otp_length')}>
            <Input type="number" min="4" max="8" value={s.otpLength || 6} onChange={(e) => update({ otpLength: parseInt(e.target.value, 10) || 6 })} />
          </Field>
          <Field label={t('admin.auto.ttl_minutes')}>
            <Input type="number" min="1" value={s.otpTtlMinutes || 10} onChange={(e) => update({ otpTtlMinutes: parseInt(e.target.value, 10) || 10 })} />
          </Field>
        </div>
        <div className="mt-4 space-y-2">
          {[
            { key: 'otpEnabled', label: 'Enable OTP sending', desc: 'Allow /sms/send-otp' },
            { key: 'verifyOnSignup', label: 'Verify phone on signup', desc: 'Require phone verification for new accounts' },
          ].map((t) => (
            <label key={t.key} className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50">
              <div>
                <div className="text-sm font-medium text-zinc-900">{t.label}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{t.desc}</div>
              </div>
              <input type="checkbox" checked={!!s[t.key]} onChange={(e) => update({ [t.key]: e.target.checked })} className="h-5 w-5 cursor-pointer accent-emerald-600" />
            </label>
          ))}
        </div>
      </SettingsSection>

      <SettingsSection title={t('admin.auto.send_test_sms')}>
        <div className="flex flex-wrap gap-2">
          <Input
            value={testPhone}
            onChange={(e) => setTestPhone(e.target.value)}
            placeholder="+964xxxxxxxxxx"
            className="!w-auto min-w-[220px] flex-1"
          />
          <button
            onClick={sendTest}
            disabled={testing}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
          >
            {testing ? <Loader2 strokeWidth={1.75} className="h-4 w-4 animate-spin" /> : <Send strokeWidth={1.75} className="h-4 w-4" />}
            Send test
          </button>
        </div>
      </SettingsSection>

      <div className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">{t('admin.auto.recent_sms')}</h2>
          <button onClick={loadLog} disabled={loadingLog} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50">
            <RefreshCw strokeWidth={1.75} className={`h-3.5 w-3.5 ${loadingLog ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        {log.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-zinc-400">{t('admin.auto.no_sms_sent_yet')}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">{t('admin.auto.status')}</th>
                  <th className="px-4 py-2.5">{t('admin.auto.phone')}</th>
                  <th className="px-4 py-2.5">{t('admin.auto.purpose')}</th>
                  <th className="px-4 py-2.5 text-end">{t('admin.auto.sent')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {log.map((row) => (
                  <tr key={row.id} className="hover:bg-zinc-50/60">
                    <td className="px-4 py-2.5 text-xs">{row.status}</td>
                    <td className="px-4 py-2.5 text-xs text-zinc-700">{row.phone}</td>
                    <td className="px-4 py-2.5 text-xs text-zinc-500">{row.purpose}</td>
                    <td className="px-4 py-2.5 text-end text-xs text-zinc-400">{new Date(row.sent_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
