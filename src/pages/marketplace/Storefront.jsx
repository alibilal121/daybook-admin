import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Save, Loader2, Sparkles, ImageIcon, X } from 'lucide-react';
import { getStorefrontSettings, updateStorefrontSettings, mediaUrl } from '../../api/marketplace';
import ImageUploader from '../../components/ImageUploader';
import { toast } from 'react-toastify';

export default function Storefront() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStorefrontSettings().then(setS).catch(() => toast.error(adminText('Failed to load'))).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const payload = {};
      for (const k of [
        'hero_headline_ar','hero_headline_en',
        'hero_subtitle_ar','hero_subtitle_en',
        'hero_cta_label_ar','hero_cta_label_en',
        'hero_cta_url','hero_cover_url',
      ]) payload[k] = s[k] ?? '';
      await updateStorefrontSettings(payload);
      toast.success(adminText('Storefront saved'));
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setSaving(false); }
  };

  const clearCover = () => setS(prev => ({ ...prev, hero_cover_url: '' }));

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!s) return <div className="p-8 text-rose-600">{t('admin.auto.couldn_t_load_settings')}</div>;

  const Field = ({ label, hint, children }) => (
    (useAdminText(), <div className="mb-5">
      <label className="block text-sm font-medium text-zinc-800 mb-1">{adminText(label)}</label>
      {children}
      {hint && <p className="text-xs text-zinc-500 mt-1">{adminText(hint)}</p>}
    </div>)
  );

  const Preview = () => {
  useAdminText();

    const useCover = !!s.hero_cover_url;
    return (
      <div className="mt-8 border-t border-zinc-100 pt-6">
        <h3 className="font-semibold mb-3 inline-flex items-center gap-2"><Sparkles size={16} className="text-emerald-600" />{t('admin.auto.live_preview')}</h3>
        <div
          className={'rounded-xl overflow-hidden relative ' + (useCover ? 'text-white' : 'bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 text-white')}
          style={useCover ? { backgroundImage: 'url(' + mediaUrl(s.hero_cover_url) + ')', backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
        >
          {useCover && <div className="absolute inset-0 bg-black/40" />}
          <div className="relative px-6 py-10">
            <PageTitle contextual as="h2" className="text-2xl md:text-3xl font-extrabold tracking-tight max-w-lg leading-tight">
              {headingLabel(s.hero_headline_ar || s.hero_headline_en || adminText('Headline appears here'))}
            </PageTitle>
            <p className="opacity-90 mt-3 max-w-md text-sm">
              {s.hero_subtitle_ar || s.hero_subtitle_en || adminText('Subtitle appears here')}
            </p>
            {s.hero_cta_url && (s.hero_cta_label_ar || s.hero_cta_label_en) && (
              <div className="mt-5 inline-block px-5 py-2.5 rounded-lg bg-white text-emerald-700 font-semibold text-sm">
                {s.hero_cta_label_ar || s.hero_cta_label_en}
              </div>
            )}
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-2">{t('admin.auto.live_on_marketplace_erydu_com_hard_refresh_to_see_changes')}</p>
      </div>
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2  className="text-2xl font-extrabold tracking-tight inline-flex items-center gap-2">
            <Sparkles size={22} className="text-emerald-600" />{headingLabel(t('admin.auto.storefront'))}</h2>
          <p className="text-sm text-zinc-500 mt-1">{t('admin.auto.customize_the_marketplace_home_page_hero')}</p>
        </div>
        <button onClick={save} disabled={saving}
          className="px-5 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2">
          {actionLabel(saving ? <><Loader2 size={16} className="animate-spin" />{adminText(" Saving…")}</> : <><Save size={16} />{t('admin.auto.save_changes')}</>)}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h3 className="font-semibold mb-4 pb-3 border-b border-zinc-100">{t('admin.auto.hero_banner')}</h3>

        <Field label={adminText(t('admin.auto.headline_arabic'))} hint={adminText("Main title on the hero. Line breaks are supported.")}>
          <textarea value={s.hero_headline_ar || ''} onChange={e => setS({ ...s, hero_headline_ar: e.target.value })}
            rows={2} className="w-full border rounded-lg p-2.5 text-sm" dir="rtl" />
        </Field>

        <Field label={adminText(t('admin.auto.headline_english'))}>
          <textarea value={s.hero_headline_en || ''} onChange={e => setS({ ...s, hero_headline_en: e.target.value })}
            rows={2} className="w-full border rounded-lg p-2.5 text-sm" />
        </Field>

        <Field label={adminText(t('admin.auto.subtitle_arabic'))}>
          <textarea value={s.hero_subtitle_ar || ''} onChange={e => setS({ ...s, hero_subtitle_ar: e.target.value })}
            rows={2} className="w-full border rounded-lg p-2.5 text-sm" dir="rtl" />
        </Field>

        <Field label={adminText(t('admin.auto.subtitle_english'))}>
          <textarea value={s.hero_subtitle_en || ''} onChange={e => setS({ ...s, hero_subtitle_en: e.target.value })}
            rows={2} className="w-full border rounded-lg p-2.5 text-sm" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label={adminText(t('admin.auto.cta_button_label_arabic'))} hint={adminText("Leave empty to hide button.")}>
            <input value={s.hero_cta_label_ar || ''} onChange={e => setS({ ...s, hero_cta_label_ar: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm" dir="rtl" />
          </Field>
          <Field label={adminText(t('admin.auto.cta_button_label_english'))}>
            <input value={s.hero_cta_label_en || ''} onChange={e => setS({ ...s, hero_cta_label_en: e.target.value })}
              className="w-full border rounded-lg p-2.5 text-sm" />
          </Field>
        </div>

        <Field label={adminText(t('admin.auto.cta_destination_url'))} hint={adminText("e.g. /categories or https://marketplace.erydu.com/teach")}>
          <input value={s.hero_cta_url || ''} onChange={e => setS({ ...s, hero_cta_url: e.target.value })}
            placeholder={adminText("/categories")} className="w-full border rounded-lg p-2.5 text-sm font-mono" />
        </Field>

        <Field label={adminText(t('admin.auto.hero_background_image'))} hint={adminText("Optional. When set, overrides the green gradient.")}>
          {s.hero_cover_url ? (
            <div className="relative w-full max-w-md aspect-[16/6] rounded-lg overflow-hidden border border-zinc-200">
              <img src={mediaUrl(s.hero_cover_url)} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={clearCover}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:bg-white">
                <X size={14} />
              </button>
            </div>
          ) : (
            <ImageUploader
              value={null}
              onChange={url => setS({ ...s, hero_cover_url: url })}
              variant="banner"
            />
          )}
        </Field>

        <Preview />
      </div>
    </div>
  );
}
