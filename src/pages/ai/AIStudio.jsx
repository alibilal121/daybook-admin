import { PageTitle } from '../../components/ui';
import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import { BookOpen, Target, GraduationCap, Settings, History } from 'lucide-react';

export default function AIStudio() {
  const { t } = useLocale();
  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2">{t('admin.auto.ai_content_assist')}</PageTitle>
        <p className="text-sm text-slate">{t('admin.auto.generate_vocabulary_exercises_and_stories_with_ai_works_offl')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card to="/ai/vocabulary" icon={BookOpen} title={t('admin.auto.generate_vocabulary')}
          desc="Create word lists for any topic and language." color="bg-blue-50" />
        <Card to="/ai/exercises" icon={Target} title={t('admin.auto.generate_exercises')}
          desc="Auto-create multiple choice, fill-blank, and true/false." color="bg-purple-50" />
        <Card to="/ai/story" icon={GraduationCap} title={t('admin.auto.generate_story')}
          desc="Dialogue-based learning content." color="bg-pink-50" />
        <Card to="/ai/settings" icon={Settings} title={t('admin.auto.ai_settings')}
          desc="Configure provider, API key, and model." color="bg-zinc-50" />
        <Card to="/ai/history" icon={History} title={t('admin.auto.history')}
          desc="See what has been generated so far." color="bg-amber-50" />
      </div>
    </div>
  );
}

function Card({ to, icon: Icon, title, desc, color }) {
  return (
    <Link to={to} className={`${color} rounded-lg p-5 hover:opacity-90 transition`}>
      <div className="text-3xl mb-2"><Icon size={18} strokeWidth={2} /></div>
      <div className="font-semibold">{title}</div>
      <div className="text-sm opacity-80 mt-1">{desc}</div>
    </Link>
  );
}
