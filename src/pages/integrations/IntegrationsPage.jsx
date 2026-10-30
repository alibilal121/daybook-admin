import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import {
  Mail, ShieldAlert, Globe, Smartphone, ArrowRight, Check, X, AlertTriangle, Loader2,
} from 'lucide-react';
import api from '../../api/client';

const CARD_META = {
  email:     { title: 'Email',            desc: 'SMTP config, templates, and delivery log.',        icon: Mail,        to: '/settings/email' },
  recaptcha: { title: 'reCAPTCHA v3',     desc: 'Bot protection for register and login.',           icon: ShieldAlert, to: '/integrations/recaptcha' },
  google:    { title: 'Google Sign-In',   desc: 'Let users sign in with their Google account.',     icon: Globe,       to: '/integrations/google' },
  apple:     { title: 'Apple Sign-In',    desc: 'Sign in with Apple ID (needs Developer account).', icon: Smartphone,  to: '/integrations/apple' },
  sms:       { title: 'SMS (Twilio)',     desc: 'OTP codes and SMS notifications.',                  icon: Smartphone,  to: '/integrations/sms' },
};

export default function IntegrationsPage() {
  useAdminText();

  const { t } = useLocale();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/integrations/status').catch(() => ({ data: {} })),
      api.get('/admin/email/settings').catch(() => ({ data: {} })),
    ]).then(([sRes, eRes]) => {
      setStatus({
        ...sRes.data,
        email: {
          enabled: !!eRes.data?.enabled,
          configured: !!eRes.data?.smtpHost && !!eRes.data?.smtpUser && !!eRes.data?.smtpPassSet,
        },
      });
    }).finally(() => setLoading(false));
  }, []);

  const activeCount = status
    ? Object.values(status).filter((s) => s?.enabled && s?.configured).length
    : 0;
  const total = 5;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      {/* Header */}
      <div className="mb-8">
        <PageTitle as="h1" className="text-2xl font-semibold tracking-tight text-zinc-900">{headingLabel(t('admin.auto.integrations'))}</PageTitle>
        
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm">
            <span className="font-medium text-zinc-900">{activeCount}</span>
            <span className="text-zinc-500">{adminText("of ")}{total}{adminText(" active")}</span>
          </div>
          {loading && <Loader2 strokeWidth={1.75} className="h-4 w-4 animate-spin text-zinc-400" />}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Object.entries(CARD_META).map(([key, meta]) => {
          const st = status?.[key] || {};
          const Icon = meta.icon;

          let tone = 'not_configured';
          if (st.configured && st.enabled) tone = 'active';
          else if (st.configured && !st.enabled) tone = 'disabled';
          else if (!st.configured && st.enabled) tone = 'incomplete';

          return (
            <Link
              key={key}
              to={meta.to}
              className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                    tone === 'active' ? 'bg-emerald-50' : 'bg-zinc-100'
                  }`}>
                    <Icon className={`h-5 w-5 ${
                      tone === 'active' ? 'text-emerald-700' : 'text-zinc-500'
                    }`} strokeWidth={2} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-zinc-900">{meta.title}</div>
                    <div className="mt-0.5 text-xs text-zinc-500">{adminText(meta.desc)}</div>
                  </div>
                </div>
                <ArrowRight strokeWidth={1.75} className="h-4 w-4 shrink-0 text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </div>

              <div className="mt-4 flex items-center gap-2">
                {tone === 'active' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                    <Check strokeWidth={1.75} className="h-3 w-3" />{adminText(" Active ")}</span>
                )}
                {tone === 'disabled' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200">
                    <X strokeWidth={1.75} className="h-3 w-3" />{t('admin.auto.disabled')}</span>
                )}
                {tone === 'incomplete' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                    <AlertTriangle strokeWidth={1.75} className="h-3 w-3" />{t('admin.auto.incomplete')}</span>
                )}
                {tone === 'not_configured' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                    <AlertTriangle strokeWidth={1.75} className="h-3 w-3" />{t('admin.auto.not_configured')}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Help footer */}
      <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-xs text-zinc-600">
        <div className="font-medium text-zinc-800">{t('admin.auto.need_credentials')}</div>
        <p className="mt-1 leading-relaxed">{adminText(" Each integration page has step-by-step instructions with the exact URLs and domains to paste into the provider dashboard. All credentials are stored securely in the database and encrypted at rest. ")}</p>
      </div>
    </div>
  );
}
