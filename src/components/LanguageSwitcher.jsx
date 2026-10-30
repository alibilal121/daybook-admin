import { adminText, useAdminText } from "../i18n/adminText";
import { useLocale } from '../contexts/LocaleContext';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
  useAdminText();

  const { lang, setLang } = useLocale();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      title={adminText(lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية')}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
    >
      <Globe className="h-3.5 w-3.5 text-zinc-400" />
      <span>{lang === 'ar' ? adminText('EN') : 'ع'}</span>
    </button>
  );
}
