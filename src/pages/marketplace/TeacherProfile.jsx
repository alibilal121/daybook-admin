import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { getMyProfile, updateMyProfile, mediaUrl } from '../../api/marketplace';
import ImageUploader from '../../components/ImageUploader';
import StripeConnectCard from '../../components/StripeConnectCard';
import { UserCircle, Save, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';

const Field = ({ label, hint, children }) => (
    (useAdminText(), <div className="mb-5">
      <label className="block text-sm font-medium mb-1">{adminText(label)}</label>
      {children}
      {hint && <div className="text-xs text-zinc-500 mt-1">{adminText(hint)}</div>}
    </div>)
  );

export default function TeacherProfile() {
  useAdminText();

  const { t } = useLocale();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    setError(adminText(''));
    try {
      const profile = await getMyProfile();
      if (!profile || typeof profile !== 'object' || Array.isArray(profile)) throw new Error('Invalid profile response');
      setP(profile);
    } catch {
      setP(null);
      setError(adminText('Could not load your creator profile. Please try again.'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleAvatarChange = async (url) => {
    try {
      await updateMyProfile({ ...p, avatar_url: url });
      setP(prev => ({ ...prev, avatar_url: url }));
      toast.success(adminText(url ? 'Avatar saved' : 'Avatar removed'));
    } catch (e) { toast.error(adminText('Failed')); }
  };

  const save = async () => {
    setSaving(true);
    try { await updateMyProfile(p); toast.success(adminText('Profile saved')); }
    catch { toast.error(adminText('Failed')); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!p) return (
    <div className="p-8" role="alert">
      <p className="text-rose-600">{error}</p>
      <button type="button" onClick={load} className="mt-3 rounded-lg border px-4 py-2">{actionLabel(adminText("Try again"))}</button>
    </div>
  );



  return (
    <div className="max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <UserCircle size={32} className="text-blue-600" />
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.creator_profile'))}</PageTitle>
          
        </div>
      </div>

      {p.verified ? (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle size={20} className="text-emerald-600" />
          <div className="text-sm text-emerald-900">{t('admin.auto.verified_creator_you_can_submit_books_for_review')}</div>
        </div>
      ) : (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">{t('admin.auto.awaiting_verification_an_admin_will_verify_your_profile_befo')}</div>
      )}

      {/* Stripe payouts */}
      <StripeConnectCard />

      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <div className="mb-6 pb-6 border-b border-zinc-100">
          <label className="block text-sm font-medium mb-3">{t('admin.auto.avatar')}</label>
          <ImageUploader
            value={mediaUrl(p.avatar_url)}
            onChange={handleAvatarChange}
            variant="avatar"
          />
          <p className="text-xs text-zinc-500 mt-2">{t('admin.auto.appears_on_your_public_teacher_profile')}</p>
        </div>

        <Field label={adminText(t('admin.auto.bio_arabic'))} hint={adminText("A short paragraph about your background. Shows on book pages.")}>
          <textarea value={p.bio_ar || ''} onChange={e => setP({ ...p, bio_ar: e.target.value })}
            rows={3} className="w-full border rounded-lg p-3 text-sm" />
        </Field>

        <Field label={adminText(t('admin.auto.bio_english'))}>
          <textarea value={p.bio_en || ''} onChange={e => setP({ ...p, bio_en: e.target.value })}
            rows={3} className="w-full border rounded-lg p-3 text-sm" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={adminText(t('admin.auto.payout_method'))} hint={adminText("Where we'll send your earnings.")}>
            <select value={p.payout_method || ''} onChange={e => setP({ ...p, payout_method: e.target.value })}
              className="w-full border rounded-lg p-2 text-sm">
              <option value="">{adminText("— Select —")}</option>
              <option value="bank">{adminText(t('admin.auto.bank_transfer'))}</option>
              <option value="zaincash">{adminText("ZainCash")}</option>
              <option value="fastpay">{adminText("FastPay")}</option>
              <option value="paypal">{adminText("PayPal")}</option>
              <option value="other">{adminText(t('admin.auto.other'))}</option>
            </select>
          </Field>

          <Field label={adminText(t('admin.auto.tax_id_national_id'))}>
            <input value={p.tax_id || ''} onChange={e => setP({ ...p, tax_id: e.target.value })}
              className="w-full border rounded-lg p-2 text-sm" />
          </Field>
        </div>

        <Field label={adminText(t('admin.auto.payout_details'))} hint={adminText("Account number, phone, or email — depends on method.")}>
          <textarea value={p.payout_details || ''} onChange={e => setP({ ...p, payout_details: e.target.value })}
            rows={2} className="w-full border rounded-lg p-3 text-sm" />
        </Field>

        <button onClick={save} disabled={saving}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-2">
          <Save size={16} /> {actionLabel(saving ? adminText('Saving…') : adminText('Save profile'))}
        </button>
      </div>
    </div>
  );
}
