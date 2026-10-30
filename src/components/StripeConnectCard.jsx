import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { useSearchParams } from 'react-router-dom';
import {
  CreditCard, CheckCircle, AlertTriangle, Loader2, ExternalLink,
  DollarSign, ArrowRight, Clock,
} from 'lucide-react';
import { getConnectStatus, startConnect, getConnectDashLink } from '../api/marketplace';
import { toast } from 'react-toastify';

export default function StripeConnectCard() {
  useAdminText();

  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    getConnectStatus().then(setStatus).catch(() => setStatus(null)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  // Handle return from Stripe onboarding
  useEffect(() => {
    const stripeParam = params.get('stripe');
    if (stripeParam === 'done') {
      toast.info(adminText('Verifying your Stripe onboarding…'));
      setTimeout(load, 1500);
      const next = new URLSearchParams(params);
      next.delete('stripe');
      setParams(next, { replace: true });
    } else if (stripeParam === 'refresh') {
      toast.warn(adminText('Onboarding session expired — start again'));
      const next = new URLSearchParams(params);
      next.delete('stripe');
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  const onboard = async () => {
    setBusy(true);
    try {
      const r = await startConnect('IQ');
      if (r.url) window.location.href = r.url;
      else toast.error(adminText('No onboarding URL returned'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to start onboarding'));
    } finally { setBusy(false); }
  };

  const openDashboard = async () => {
    setBusy(true);
    try {
      const r = await getConnectDashLink();
      if (r.url) window.open(r.url, '_blank', 'noopener,noreferrer');
      else toast.error(adminText('No dashboard link'));
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  if (loading) return (
    <div className="bg-white rounded-xl border border-zinc-200 p-6 mb-6 flex items-center gap-3 text-zinc-400 text-sm">
      <Loader2 size={16} className="animate-spin" />{adminText(" Checking Stripe status… ")}</div>
  );

  // Not connected — show CTA
  if (!status || !status.connected) {
    return (
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-xl border border-violet-200 p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center text-violet-600 shrink-0">
            <CreditCard size={24} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold">{t('admin.auto.get_paid_automatically_with_stripe')}</h3>
            <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">{adminText(" Connect a Stripe account to receive your earnings directly. Payouts land in your bank automatically — no waiting for manual transfers. ")}</p>
            <div className="mt-3 text-xs text-zinc-500 space-y-1">
              <div>{adminText("· Takes 3–5 minutes to set up")}</div>
              <div>{adminText("· Stripe handles secure KYC + bank details")}</div>
              <div>{adminText("· You'll get paid on the 1st of every month")}</div>
            </div>
            <button onClick={onboard} disabled={busy}
              className="mt-4 px-5 py-2.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-50 inline-flex items-center gap-2">
              {busy ? <><Loader2 size={16} className="animate-spin" />{adminText(" Opening…")}</> : <>{adminText("Connect with Stripe ")}<ArrowRight size={16} /></>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Connected but not yet fully onboarded
  const ready = status.ready;
  const inProgress = status.connected && !ready && !status.details_submitted;

  return (
    <div className={`rounded-xl border p-6 mb-6 ${ready ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl bg-white flex items-center justify-center shrink-0 ${ready ? 'text-emerald-600' : 'text-amber-600'}`}>
          {ready ? <CheckCircle size={24} /> : (inProgress ? <Loader2 size={24} className="animate-spin" /> : <AlertTriangle size={24} />)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold flex items-center gap-2 flex-wrap">
            {ready ? adminText('Stripe connected') : (inProgress ? adminText('Onboarding in progress') : adminText('Complete your setup'))}
            {status.country && <span className="text-xs font-normal text-zinc-500">· {status.country}</span>}
          </h3>
          <p className="text-sm text-zinc-700 mt-1.5 leading-relaxed">
            {ready && adminText('Automatic payouts are active. Every sale transfers to your Stripe account within 24–48 hours.')}
            {inProgress && adminText('Stripe is still reviewing your information. Usually takes a few hours to a day.')}
            {!ready && !inProgress && adminText('Some information is still missing. Finish onboarding to enable payouts.')}
          </p>

          <div className="grid grid-cols-3 gap-4 mt-4 text-xs">
            <div>
              <div className="text-zinc-500">{t('admin.auto.account_id')}</div>
              <div className="font-mono text-zinc-800 truncate">{status.account_id?.slice(0, 20)}…</div>
            </div>
            <div>
              <div className="text-zinc-500">{t('admin.auto.payouts')}</div>
              <div className={status.payouts_enabled ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                {status.payouts_enabled ? adminText('Enabled') : adminText('Pending')}
              </div>
            </div>
            <div>
              <div className="text-zinc-500">{t('admin.auto.charges')}</div>
              <div className={status.charges_enabled ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                {status.charges_enabled ? adminText('Enabled') : adminText('Pending')}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {ready ? (
              <button onClick={openDashboard} disabled={busy}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2">
                <ExternalLink size={14} />{t('admin.auto.open_stripe_dashboard')}</button>
            ) : (
              <button onClick={onboard} disabled={busy}
                className="px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-50 inline-flex items-center gap-2">
                {busy ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}{adminText(" Continue onboarding ")}</button>
            )}
            <button onClick={load} disabled={busy} className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-medium hover:bg-zinc-50">{t('admin.auto.refresh_status')}</button>
          </div>

          {status.onboarded_at && (
            <div className="text-[11px] text-zinc-500 mt-3 inline-flex items-center gap-1">
              <Clock size={11} />{adminText(" Onboarded ")}{new Date(status.onboarded_at).toLocaleDateString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
