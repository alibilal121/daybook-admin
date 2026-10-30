import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import {
  ShieldCheck, ShieldOff, Check, Copy, KeyRound, AlertTriangle, Loader2,
} from 'lucide-react';
import api from '../../api/client';

export default function SecurityPage({mandatory=false,onReady}) {
  useAdminText();

  const { t } = useLocale();
  const [status, setStatus] = useState({ enabled: false });
  const [setup, setSetup] = useState(null);
  const [currentPassword,setCurrentPassword]=useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [enabling, setEnabling] = useState(false);
  const [backupCodes, setBackupCodes] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/2fa/status');
      setStatus(res.data);
    } catch {
      toast.error(adminText('Failed to load 2FA status'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSetup = async () => {
    try {
      const res = await api.post('/admin/2fa/setup',{currentPassword});
      setSetup(res.data);setCurrentPassword('');
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to start setup'));
    }
  };

  const handleEnable = async (e) => {
    e.preventDefault();
    if (!code || code.length < 6) return toast.error(adminText('Enter the 6-digit code'));
    setEnabling(true);
    try {
      const res = await api.post('/admin/2fa/enable', { code });
      setBackupCodes(res.data.backupCodes);
      if(res.data.token)localStorage.setItem('admin_token',res.data.token);
      setStatus({ enabled: true });
      setSetup(null);
      setCode('');
      toast.success(adminText('2FA enabled'));
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Invalid code'));
    } finally {
      setEnabling(false);
    }
  };

  const handleDisable = async () => {
    const code = window.prompt(adminText('To turn off 2FA, enter the 6-digit code from your authenticator app (or a backup code):'));
    if (!code || !code.trim()) return;
    try {
      await api.post('/admin/2fa/disable', { code: code.trim() });
      setStatus({ enabled: false });
      setBackupCodes(null);
      toast.success(adminText('2FA disabled'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to disable'));
    }
  };

  const copyAll = () => {
    if (!backupCodes) return;
    navigator.clipboard.writeText(backupCodes.join('\n'));
    toast.success(adminText('Backup codes copied'));
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center text-sm text-zinc-400">{adminText(" Loading… ")}</div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      {/* Header */}
      <div className="mb-6">
        <PageTitle as="h1" className="text-2xl font-semibold tracking-tight text-zinc-900">{headingLabel(t('admin.auto.security'))}</PageTitle>
        
      </div>

      {/* Status card */}
      <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-lg ${
                status.enabled ? 'bg-emerald-50' : 'bg-amber-50'
              }`}
            >
              {status.enabled ? (
                <ShieldCheck className="h-5 w-5 text-emerald-700" strokeWidth={2} />
              ) : (
                <ShieldOff className="h-5 w-5 text-amber-700" strokeWidth={2} />
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900">{t('admin.auto.two_factor_authentication')}</div>
              <div className="mt-0.5 text-xs text-zinc-500">
                {status.enabled
                  ? adminText('Enabled — your account is protected.')
                  : adminText('Not enabled — add an extra layer of security.')}
              </div>
            </div>
          </div>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              status.enabled
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-amber-50 text-amber-700 ring-amber-200'
            }`}
          >
            {status.enabled ? adminText('ACTIVE') : adminText('OFF')}
          </span>
        </div>
      </div>

      {/* Setup flow — start */}
      {!status.enabled && !setup && (
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.enable_2fa'))}</h2>
          <ol className="mt-3 space-y-1.5 text-xs text-zinc-600">
            <li>{adminText("1. Install Google Authenticator, Authy, or 1Password on your phone.")}</li>
            <li>{adminText("2. Click \"Start setup\" below to get a QR code.")}</li>
            <li>{adminText("3. Scan the QR with your app.")}</li>
            <li>{adminText("4. Enter the 6-digit code to confirm.")}</li>
          </ol>
          <label className="mt-4 block text-sm font-medium">{adminText("Current password ")}<input type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} className="mt-2 w-full rounded-lg border p-3" />
          </label>
          <button
            onClick={handleSetup}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <KeyRound className="h-4 w-4" />{actionLabel(t('admin.auto.start_setup'))}</button>
        </div>
      )}

      {/* Setup flow — QR + verify */}
      {setup && !status.enabled && (
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.scan_this_qr_code'))}</h2>

          <div className="mt-4 flex flex-col gap-6 md:flex-row">
            <div className="rounded-lg border border-zinc-200 bg-white p-3">
              <img src={setup.qrDataUrl} alt={adminText("2FA QR")} className="h-56 w-56" />
            </div>

            <div className="flex-1">
              <p className="text-xs text-zinc-500">{t('admin.auto.can_t_scan_enter_this_secret_manually')}</p>
              <code className="mt-2 block break-all rounded-lg bg-zinc-50 p-3 text-xs font-mono text-zinc-700">
                {setup.secret}
              </code>

              <form onSubmit={handleEnable} className="mt-5 space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.enter_6_digit_code_from_your_app')}</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="000000"
                    maxLength={6}
                    autoFocus
                    className="w-40 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-center text-2xl font-mono tracking-widest text-zinc-900 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSetup(null)}
                    className="cursor-pointer rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                  >{actionLabel(adminText(" Cancel "))}</button>
                  <button
                    type="submit"
                    disabled={enabling || code.length !== 6}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {actionLabel(enabling ? (
                      <><Loader2 className="h-4 w-4 animate-spin" />{adminText(" Verifying…")}</>
                    ) : (
                      <><Check className="h-4 w-4" />{t('admin.auto.confirm_enable')}</>
                    ))}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Backup codes */}
      {backupCodes && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-amber-900">{headingLabel(t('admin.auto.save_your_backup_codes'))}</h2>
              <p className="mt-1 text-xs text-amber-800">{adminText(" These are shown only once. Store them somewhere safe. Each code can be used once if you lose access to your authenticator app. ")}</p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {backupCodes.map((c, i) => (
                  <code
                    key={i}
                    className="rounded border border-amber-300 bg-white px-3 py-2 text-center font-mono text-sm text-zinc-800"
                  >
                    {c}
                  </code>
                ))}
              </div>

              <button
                onClick={copyAll}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
              >
                <Copy className="h-4 w-4" />{actionLabel(t('admin.auto.copy_all'))}</button>
            </div>
          </div>
        </div>
      )}

      {mandatory && backupCodes && <button className="mt-6 rounded-xl bg-emerald-700 p-4 text-white font-bold" onClick={onReady}>{actionLabel(adminText("I saved my recovery codes — continue"))}</button>}
      {/* Disable */}
      {status.enabled && !mandatory && (
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.disable_2fa'))}</h2>
          <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.only_do_this_if_you_ve_lost_access_to_your_authenticator')}</p>
          <button
            onClick={handleDisable}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700"
          >
            <ShieldOff className="h-4 w-4" />{actionLabel(adminText(" Disable 2FA "))}</button>
        </div>
      )}
    </div>
  );
}
