import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import {
  Code2, Sparkles, Route as RouteIcon, Database,
  Compass, FileText, BookOpen, GraduationCap, MessageCircle,
  Trophy, Compass as CompassIcon, UserCircle,
} from 'lucide-react';

const DOC_PAGES = [
  { to: '/docs/api',       icon: Code2,      title: 'API Reference',   desc: 'Every backend endpoint with params, response shape, and auth' },
  { to: '/docs/blocks',    icon: Sparkles,   title: 'Block Types',     desc: 'custom.image, custom.quiz, custom.writing — schema + renderer' },
  { to: '/docs/routes',    icon: RouteIcon,  title: 'Frontend Routes', desc: 'Every URL in /app (student) and /admin (staff)' },
  { to: '/docs/database',  icon: Database,   title: 'Database',        desc: 'Tables, columns, indexes — grouped by domain' },
  { to: '/docs/features',  icon: Compass,    title: 'Features',        desc: 'What works today, what is planned, what is deferred' },
  { to: '/docs/changelog', icon: FileText,   title: 'Changelog',       desc: 'Session-by-session record of every shipped change' },
];

const SECTIONS = [
  { icon: BookOpen,      title: 'Language learning', desc: 'Courses, vocabulary, practice, roleplay, stories, radio' },
  { icon: GraduationCap, title: 'School',            desc: 'Grade → subject → unit → lesson, exams, mastery' },
  { icon: CompassIcon,   title: 'Adventure',         desc: 'The game map — locations, quests, avatars, inventory' },
  { icon: Trophy,        title: 'Gamification',      desc: 'XP, gems, streaks, leaderboard, quests, shop' },
  { icon: MessageCircle, title: 'Social',            desc: 'Chat, friends, activity feed, compare' },
  { icon: UserCircle,    title: 'Account',           desc: 'Profile, settings, security, notifications' },
];

export default function DocsOverview() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      {/* Hero */}
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">
          Documentation
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">
          Erydu Reference
        </h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Everything you need to work on the project — the shape of the API,
          the block types, the routes, the database, the current state of every
          feature, and a log of what has shipped.
        </p>
      </header>

      {/* Quick links grid */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          Browse
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DOC_PAGES.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.to}
                to={p.to}
                className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-emerald-500 hover:bg-emerald-50/30"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100">
                    <Icon size={18} />
                  </span>
                  <span className="font-semibold text-sm text-zinc-900">{p.title}</span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">{p.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* What is Erydu */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          What is Erydu
        </h2>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-3 text-sm text-zinc-700 leading-relaxed">
          <p>
            Erydu is a two-part product:
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>{t('admin.auto.student_app')}</strong> (<code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/app</code>) —
              a daily dashboard plus six sections for learning, school work, adventure game, social, gamification, and account.
            </li>
            <li>
              <strong>{t('admin.auto.admin_panel')}</strong> (<code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/admin</code>) —
              the CMS where you build curriculum, upload media, moderate chat, run ads, and manage users.
            </li>
          </ul>
          <p>
            Both talk to the same Node.js API at <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/api</code>.
            Everything is served from one cPanel account via Apache + a reverse-proxied Node process on port 8080.
          </p>
        </div>
      </section>

      {/* The six sections */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          Student sections
        </h2>
        <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="flex items-start gap-4 p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-zinc-900">{s.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{s.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stack */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          Stack
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StackCard
            label={t('admin.auto.student_app')}
            path="/path/to/local/workspace/daybook-web"
            lines={[
              'Vite + React 18',
              'Tailwind + lucide-react',
              'React Router 6',
              'axios + DOMPurify',
            ]}
          />
          <StackCard
            label={t('admin.auto.admin')}
            path="/path/to/local/workspace/daybook-admin"
            lines={[
              'Vite + React 18',
              'Tailwind + lucide-react',
              'Lesson Studio block editor',
            ]}
          />
          <StackCard
            label={t('admin.auto.backend')}
            path="/path/to/local/workspace/realtime.erydu.com/api"
            lines={[
              'Node.js + Express',
              'MySQL (mysql2)',
              'PM2 process manager',
            ]}
          />
        </div>
      </section>

      {/* Deploy */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">
          Deploy targets
        </h2>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm space-y-3">
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">{t('admin.auto.student_app')}</div>
            <code className="text-xs font-mono text-zinc-700 break-all">
              /path/to/local/workspace/realtime.erydu.com/app/
            </code>
            <div className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.served_at_https_realtime_erydu_com_app')}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">{t('admin.auto.admin')}</div>
            <code className="text-xs font-mono text-zinc-700 break-all">
              /path/to/local/workspace/realtime.erydu.com/admin/
            </code>
            <div className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.served_at_https_realtime_erydu_com_admin')}</div>
          </div>
          <div>
            <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">API</div>
            <code className="text-xs font-mono text-zinc-700 break-all">
              /path/to/local/workspace/realtime.erydu.com/api/
            </code>
            <div className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.proxied_to_node_on_port_8080_via_htaccess')}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

function StackCard({ label, path, lines }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="text-sm font-semibold text-zinc-900 mb-1">{label}</div>
      <div className="text-[11px] font-mono text-zinc-400 break-all mb-3">{path}</div>
      <ul className="space-y-1 text-xs text-zinc-600">
        {lines.map((l) => (
          <li key={l} className="flex items-center gap-2">
            <span className="h-1 w-1 rounded-full bg-emerald-500 shrink-0" />
            {l}
          </li>
        ))}
      </ul>
    </div>
  );
}
