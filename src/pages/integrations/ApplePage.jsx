import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { IntegrationHeader, SettingsSection, Field, Input, StatusPill } from '../../components/integrations/IntegrationCard';

export default function ApplePage() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [privateKey, setPrivateKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/integrations/apple')
      .then(r => setS({ ...r.data, redirectUri: r.data.redirectUri || 'https://erydu.com/login' }))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    if (s.enabled && (!s.serviceId?.trim() || !s.redirectUri?.startsWith('https://'))) {
      toast.error(adminText('أكمل Services ID ورابط العودة HTTPS قبل التفعيل.'));
      return;
    }
    setSaving(true);
    try {
      const payload = { ...s };
      if (privateKey) payload.privateKey = privateKey;
      else delete payload.privateKey;
      const r = await api.put('/admin/integrations/apple', payload);
      setS(r.data.settings);
      setPrivateKey('');
      toast.success(adminText('Saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !s) return <div className="p-12 text-center text-sm text-zinc-400">{adminText("Loading…")}</div>;

  const configured = !!s.serviceId && !!s.redirectUri;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-4">
        <StatusPill enabled={s.enabled} configured={configured} />
      </div>

      <IntegrationHeader
        title={adminText(t('admin.auto.sign_in_with_apple'))}
        description={adminText("Let users sign in with their Apple ID. Requires Apple Developer Program.")}
        enabled={s.enabled}
        onToggle={(v) => update({ enabled: v })}
        onSave={save}
        saving={saving}
      />

      <SettingsSection title="خطوات الإكمال بعد تفعيل عضوية Apple">
        <ol dir="rtl" className="list-inside list-decimal space-y-3 text-sm leading-7 text-zinc-700">
          <li>فعّل Sign in with Apple لمعرّف تطبيق اريدو الأساسي، واجعله Primary App ID.</li>
          <li>أنشئ Services ID للويب واربطه بمعرّف التطبيق الأساسي. اقتراح غير محجوز بعد: <code dir="ltr">com.erydu.book.web</code>.</li>
          <li>في إعداد الويب، أضف النطاق <code dir="ltr">erydu.com</code> ورابط العودة <code dir="ltr">https://erydu.com/login</code> حرفيًا.</li>
          <li>لتطبيق Flutter على Android، أضف أيضًا رابط العودة <code dir="ltr">https://realtime.erydu.com/api/auth/apple/mobile-callback</code> إلى Services ID نفسه. وعلى iOS فعّل capability الخاصة بـ Sign in with Apple للتطبيق <code dir="ltr">com.erydu.book</code> وملف التوقيع بعد تفعيل العضوية.</li>
          <li>انسخ Services ID الفعلي إلى الحقل أدناه. رابط العودة هنا لتدفق نافذة Apple المنبثقة؛ لا يحتاج مسار API callback.</li>
          <li>احفظ الإعدادات ثم فعّل الخدمة واختبر حسابًا جديدًا وحسابًا قائمًا وإلغاء النافذة وإخفاء البريد والتحقق بخطوتين.</li>
        </ol>
        <p dir="rtl" className="mt-4 text-xs leading-6 text-zinc-500">التدفق الحالي يتحقق من identity token بمفاتيح Apple العامة. حقول Team ID وKey ID ومفتاح p8 اختيارية لهذا التدفق، ولا تُستخدم حاليًا لتبادل authorization code أو إلغاء التفويض. لا تضع مفتاحًا خاصًا في المتصفح أو المحادثة.</p>
      </SettingsSection>

      <SettingsSection title={adminText(t('admin.auto.apple_credentials'))}>
        <div className="grid grid-cols-1 gap-4">
          <Field label={adminText(t('admin.auto.service_id'))} hint={adminText("اقتراح للحجز لاحقًا: com.erydu.book.web")}>
            <Input value={s.serviceId || ''} onChange={(e) => update({ serviceId: e.target.value })} placeholder={adminText("com.erydu.book.web")} />
          </Field>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label={adminText(t('admin.auto.team_id'))}>
              <Input value={s.teamId || ''} onChange={(e) => update({ teamId: e.target.value })} placeholder={adminText("ABCDE12345")} />
            </Field>
            <Field label={adminText(t('admin.auto.key_id'))}>
              <Input value={s.keyId || ''} onChange={(e) => update({ keyId: e.target.value })} placeholder={adminText("XYZ1234567")} />
            </Field>
          </div>
          <Field label={adminText(t('admin.auto.private_key_p8_contents'))} hint={adminText(s.privateKeySet ? 'already set' : 'paste full contents')}>
            <textarea
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder={adminText(s.privateKeySet ? 'Leave blank to keep current' : '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----')}
              rows={6}
              className="w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </Field>
          <Field label={adminText(t('admin.auto.return_url'))} hint={adminText("must match Apple config")}>
            <Input value={s.redirectUri || ''} onChange={(e) => update({ redirectUri: e.target.value })} placeholder={adminText("https://erydu.com/login")} />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection title={adminText(t('admin.auto.options'))}>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50">
          <div>
            <div className="text-sm font-medium text-zinc-900">{t('admin.auto.auto_create_accounts')}</div>
            <div className="mt-0.5 text-xs text-zinc-500">{adminText(" Apple may hide the user's email. If hidden and auto-create is off, sign-in will fail. ")}</div>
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
        <strong>{t('admin.auto.requires_apple_developer_program')}</strong>{adminText(" ($99/year) —")}{' '}
        <a href="https://developer.apple.com/programs/" target="_blank" rel="noreferrer" className="font-medium underline">{adminText(" developer.apple.com/programs ")}</a>
        <p className="mt-2 text-amber-800">{adminText(" Setup: Certificates, Identifiers & Profiles → Identifiers → Service IDs → create → enable Sign in with Apple → add Return URL. ")}</p>
      </div>
    </div>
  );
}
