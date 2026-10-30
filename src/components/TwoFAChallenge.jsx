import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useState, useRef } from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../api/client';

export default function TwoFAChallenge() {
  useAdminText();

  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setCode('');
      setTimeout(() => inputRef.current?.focus(), 100);
    };
    window.addEventListener('admin:requires-2fa', handler);
    return () => window.removeEventListener('admin:requires-2fa', handler);
  }, []);

  const submit = async (e) => {
    e?.preventDefault?.();
    if (!code || code.length < 6) {
      return toast.error(adminText('Enter the 6-digit code'));
    }
    setSubmitting(true);
    try {
      const res = await api.post('/admin/2fa/verify', { code });
      if (res.data?.token) {
        localStorage.setItem('admin_token', res.data.token);
        toast.success(adminText('Verified'));
        setOpen(false);
        setCode('');
        // Reload so all queries retry with the new token
        setTimeout(() => window.location.reload(), 300);
      } else {
        toast.error(adminText('Verification failed'));
      }
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Invalid code'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
        <div className="text-center mb-5">
          <div className="text-4xl mb-2">🔐</div>
          <h2 className="text-lg font-extrabold text-slate-800">{t('admin.auto.two_factor_verification')}</h2>
          <p className="text-xs text-slate-500 mt-1">{t('admin.auto.enter_the_6_digit_code_from_your_authenticator_app')}</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="w-full text-center text-2xl font-mono tracking-widest
                       px-3 py-3 border-2 border-slate-200 rounded-xl
                       focus:border-emerald-500 focus:outline-none"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-emerald-600 text-white font-bold
                       hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {submitting ? adminText('Verifying…') : adminText('Verify')}
          </button>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('admin_token');
              window.location.href = `${import.meta.env.BASE_URL}#/login`;
            }}
            className="w-full text-xs text-slate-500 hover:text-slate-800"
          >{t('admin.auto.sign_out')}</button>
        </form>

        <p className="text-[11px] text-slate-400 text-center mt-4">{t('admin.auto.you_ll_stay_verified_for_12_hours_on_this_device')}</p>
      </div>
    </div>
  );
}
