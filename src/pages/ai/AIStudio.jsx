import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import { BookOpen, Target, GraduationCap, Settings, History } from 'lucide-react';

export default function AIStudio() {
  useAdminText();

  const { t } = useLocale();
  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.ai_content_assist'))}</PageTitle>
        
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card to="/ai/vocabulary" icon={BookOpen} title={adminText(t('admin.auto.generate_vocabulary'))}
          desc={adminText("Create word lists for any topic and language.")} color="bg-blue-50" />
        <Card to="/ai/exercises" icon={Target} title={adminText(t('admin.auto.generate_exercises'))}
          desc={adminText("Auto-create multiple choice, fill-blank, and true/false.")} color="bg-purple-50" />
        <Card to="/ai/story" icon={GraduationCap} title={adminText(t('admin.auto.generate_story'))}
          desc={adminText("Dialogue-based learning content.")} color="bg-pink-50" />
        <Card to="/ai/settings" icon={Settings} title={adminText(t('admin.auto.ai_settings'))}
          desc={adminText("Configure provider, API key, and model.")} color="bg-zinc-50" />
        <Card to="/ai/history" icon={History} title={adminText(t('admin.auto.history'))}
          desc={adminText("See what has been generated so far.")} color="bg-amber-50" />
      </div>
    </div>
  );
}

function Card({ to, icon: Icon, title, desc, color }) {
  useAdminText();

  return (
    <Link to={to} className={`${color} rounded-lg p-5 hover:opacity-90 transition`}>
      <div className="text-3xl mb-2"><Icon size={18} strokeWidth={2} /></div>
      <div className="font-semibold">{title}</div>
      <div className="text-sm opacity-80 mt-1">{desc}</div>
    </Link>
  );
}
