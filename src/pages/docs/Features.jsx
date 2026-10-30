import { Check, Clock, Circle } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';

const FEATURES = [
  {
    area: 'Internationalization (i18n)',
    items: [
      { name: 'Unified translation system',        status: 'shipped', notes: 'translations table + /api/i18n/translations/:lang — serves both apps' },
      { name: 'Student app UI — full Arabic',      status: 'shipped', notes: '~350+ keys across 60+ files' },
      { name: 'Admin panel UI — ~99% Arabic',      status: 'shipped', notes: '~2500 keys; docs pages intentionally English' },
      { name: 'Content localization',              status: 'shipped', notes: '*_ar columns on courses/units/lessons/stories via x-lang header' },
      { name: 'Course language + level localized', status: 'shipped', notes: 'language_ar, level_ar on courses' },
      { name: 'User preference persists',          status: 'shipped', notes: 'localStorage.lang (student), localStorage.admin_lang (admin)' },
      { name: 'RTL layout',                        status: 'shipped', notes: 'text-start/text-end + ms-/me- logical properties throughout' },
      { name: 'Translation Manager (admin)',       status: 'shipped', notes: '/i18n/translations — inline edit + bulk import' },
      { name: 'LanguageEditor (admin)',            status: 'shipped', notes: '/i18n/languages — add a locale with zero code changes' },
      { name: 'Kurdish (ku) — partial',            status: 'partial', notes: 'school_subjects + marketplace columns exist; UI falls back to English' },
      { name: 'AI auto-translate for UI',          status: 'planned', notes: 'AI assist exists for content; UI auto-translate is future' },
    ],
  },
  {
    area: 'Marketplace (teacher store)',
    items: [
      { name: 'Public storefront', status: 'shipped', notes: 'marketplace.erydu.com — teacher-authored books' },
      { name: 'Search + filters', status: 'shipped', notes: 'Grade, subject, price, sort, mobile bottom-sheet' },
      { name: 'Categories by grade', status: 'shipped', notes: 'Grade → subject → books' },
      { name: 'Featured + Trending', status: 'shipped', notes: 'Admin curator + last-7d views' },
      { name: 'Book preview', status: 'shipped', notes: 'Read first lesson free, no purchase' },
      { name: 'Reviews + ratings', status: 'shipped', notes: 'Only purchasers can review; cached avg' },
      { name: 'Wishlist', status: 'shipped', notes: 'Heart on every card + /wishlist' },
      { name: 'Reading progress', status: 'shipped', notes: 'Continue-reading on /library' },
      { name: 'Teacher profiles', status: 'shipped', notes: '/teachers + /teachers/:username' },
      { name: 'Teacher signup', status: 'shipped', notes: '/teach wizard → admin review' },
      { name: 'Coupons', status: 'shipped', notes: 'Percent/fixed, per-book or all, usage caps' },
      { name: 'Bundles', status: 'shipped', notes: 'Multi-book discount, auto-grants every book' },
      { name: 'Stripe Connect', status: 'shipped', notes: 'Express onboarding + destination charges' },
      { name: 'Notifications', status: 'shipped', notes: 'In-app + email — purchase, approval, sale, review, refund' },
      { name: 'Admin marketplace', status: 'shipped', notes: 'Overview, pending, applications, revenue, refunds, analytics' },
      { name: 'Storefront editor', status: 'shipped', notes: 'Custom hero headline/subtitle/CTA/banner' },
      { name: 'Media uploads', status: 'shipped', notes: 'Cover + avatar via /media/upload' },
      { name: 'Mobile + RTL Arabic', status: 'shipped', notes: 'Bottom nav, filter sheet, sticky buy bar, full RTL' },
    ],
  },

  {
    area: 'Lesson system',
    items: [
      { name: 'Block-based lessons',                status: 'shipped', notes: '16 block types, custom.writing added today' },
      { name: 'Custom HTML + CSS layouts',          status: 'shipped', notes: 'Sanitized with DOMPurify' },
      { name: 'Persistent lesson completions',      status: 'shipped', notes: 'school_lesson_completions table' },
      { name: 'Reward screen — score, next, retry, review', status: 'shipped', notes: '' },
      { name: 'Retry mode (only wrong blocks)',     status: 'shipped', notes: '?mode=retry' },
      { name: 'Mistake review page',                status: 'shipped', notes: '?mode=review' },
      { name: 'Summary quiz block',                 status: 'planned', notes: 'custom.summaryQuiz' },
      { name: 'Grade band config (strictness)',     status: 'planned', notes: 'table exists, not wired' },
    ],
  },
  {
    area: 'Notifications',
    items: [
      { name: 'In-app inbox (bell)',                status: 'shipped', notes: 'GET /api/notifications' },
      { name: 'Real-time socket push',              status: 'shipped', notes: 'Socket.IO notifications:new' },
      { name: 'FCM push delivery',                  status: 'shipped', notes: 'via pushService' },
      { name: 'Templates with i18n + URL vars',     status: 'shipped', notes: 'render() handles {var} in title/body/action_url' },
      { name: 'Trigger: missed questions',          status: 'shipped', notes: 'Fires when score < 70%' },
      { name: 'Trigger: unit complete',             status: 'shipped', notes: 'Celebration' },
      { name: 'Trigger: unfinished lessons',        status: 'defined', notes: 'template exists, cron not wired' },
      { name: 'Per-user preferences',               status: 'shipped', notes: 'notification_preferences table' },
    ],
  },
  {
    area: 'Dashboard (Today tab)',
    items: [
      { name: 'Streak / XP / gems / hearts strip',  status: 'shipped', notes: '' },
      { name: 'Today\'s goal counter',              status: 'shipped', notes: 'Counts course + school lessons' },
      { name: 'Continue where you left off (courses)', status: 'shipped', notes: '' },
      { name: 'Continue where you left off (school)', status: 'shipped', notes: 'Subject-tinted card' },
      { name: 'Recent activity feed',               status: 'shipped', notes: '' },
      { name: 'Recent chats',                       status: 'shipped', notes: '' },
    ],
  },
  {
    area: 'School (curriculum)',
    items: [
      { name: 'Grade → subject → unit → lesson tree', status: 'shipped', notes: '' },
      { name: 'Mock exams + history',                status: 'shipped', notes: '' },
      { name: 'Mastery dashboard + spaced repetition', status: 'shipped', notes: '' },
      { name: 'Real per-user progress in subject tree', status: 'shipped', notes: 'Reads completions table' },
      { name: 'Admin lesson studio',                 status: 'shipped', notes: '' },
      { name: 'ID collision safety net',             status: 'shipped', notes: 'Backend appends -2, -3 on duplicates' },
      { name: 'Custom-layout lessons render natively', status: 'shipped', notes: 'Layout builds on the phone from layout.html + layout.css; no React WebView, no token hand-off' },
      { name: 'Inline block rendering in layouts',   status: 'shipped', notes: 'Text, callouts, images, video, audio, quizzes and true/false render inside the lesson page' },
      { name: 'All 30+ block renderers in layouts',  status: 'shipped', notes: 'Games, matching and writing open the native Flutter renderer in a bottom sheet' },
      { name: 'Unified answer saves',                status: 'shipped', notes: 'Layout answers save through the same saveBlockAnswer path native lessons use' },
      { name: 'Offline-ready lessons',               status: 'shipped', notes: 'Shell runtime, styles and authored layout all come from the app bundle' },
      { name: 'Native lesson chrome',                status: 'shipped', notes: 'One AppBar with close, title, progress bar and counter — the same as every other lesson' },
    ],
  },
  {
    area: 'Adventure',
    items: [
      { name: 'Full-screen map (canvas)',            status: 'shipped', notes: 'Fullscreen on both desktop + mobile' },
      { name: 'Locations, quests, inventory',        status: 'shipped', notes: '' },
      { name: 'Avatar customization',                status: 'shipped', notes: '' },
      { name: 'Avatar shop manager (admin)',         status: 'shipped', notes: '/adventure/avatars/manage — create/edit/publish/delete bases + cosmetics' },
      { name: 'Avatar buy flow',                     status: 'shipped', notes: 'Both web + Flutter call /adventure/avatars/buy via Economy.spendGems/spendXP' },
      { name: 'Passport / world map',                status: 'shipped', notes: '' },
      { name: 'Simplified gate (remove 9 stacked animations)', status: 'planned', notes: 'Original ask — deferred' },
      { name: 'Per-subject themed map',              status: 'planned', notes: 'Uses school_subjects.color' },
    ],
  },
  {
    area: 'Economy & rewards (added 2026-09-21)',
    items: [
      { name: 'Unified economy service',        status: 'shipped', notes: 'services/economy/economyService.js — one write path for XP, gems, hearts' },
      { name: 'Unified ledger',                 status: 'shipped', notes: 'points_ledger logs every award/spend with type, currency, source, ref_id' },
      { name: 'Master rewards config',          status: 'shipped', notes: 'xp_rules table + RewardsConfig cache — 22 rules; admin edits apply in <1s' },
      { name: 'Public rewards endpoint',        status: 'shipped', notes: 'GET /api/rewards/config — user apps read master values, no hardcoded numbers' },
      { name: 'Master rewards admin panel',     status: 'shipped', notes: '/gamification/xp — inline edit, active toggle, grouped by area' },
      { name: 'Master-wins semantics',          status: 'shipped', notes: 'Per-item xp_reward columns act as fallback when master config is disabled' },
      { name: 'Web useRewards() hook',          status: 'shipped', notes: 'src/hooks/useRewards.js — one fetch per session, all previews read from it' },
      { name: 'Flutter RewardsService',         status: 'shipped', notes: 'lib/core/rewards/rewards_service.dart — warmed at boot, sync get() everywhere' },
      { name: 'Gem store',                      status: 'shipped', notes: 'GET /items + POST /purchase — Streak Freeze, Hearts, Double XP, Surprise Cosmetic' },
      { name: 'Avatar / cosmetic CRUD',         status: 'shipped', notes: '14 admin endpoints + /adventure/avatars/manage two-tab table with edit/publish/delete' },
      { name: 'Admin dashboard — School + Economy sections', status: 'shipped', notes: 'GET /admin/dashboard/school-overview + /admin/dashboard/economy' },
    ],
  },
  {
    area: 'Practice (language)',
    items: [
      { name: 'Mistakes queue (SRS)',                status: 'shipped', notes: '' },
      { name: 'Match madness game',                  status: 'shipped', notes: '' },
      { name: 'Speaking prompts',                    status: 'shipped', notes: '' },
      { name: 'Roleplay scenarios',                  status: 'shipped', notes: '' },
      { name: 'Radio episodes',                      status: 'shipped', notes: '' },
      { name: 'Side quests',                         status: 'shipped', notes: '' },
    ],
  },
  {
    area: 'Navigation & chrome',
    items: [
      { name: 'Desktop sidebar (6 groups)',          status: 'shipped', notes: 'Always visible' },
      { name: 'Mobile bottom nav (5 tabs)',          status: 'shipped', notes: 'Home/Learn/School/Chat/Profile' },
      { name: 'AppBar with search + bell + avatar',  status: 'shipped', notes: '' },
      { name: 'Search palette (⌘K)',                 status: 'shipped', notes: '35+ features indexed' },
      { name: 'Dark mode',                           status: 'shipped', notes: 'Custom palette overrides' },
      { name: 'Avatar upload',                       status: 'shipped', notes: 'Uses axios, no double /api' },
      { name: 'Fullscreen only for immersive screens', status: 'shipped', notes: 'Adventure, Match, Lesson viewer, Chat thread' },
    ],
  },
  {
    area: 'Docs (this panel)',
    items: [
      { name: 'Live docs in admin',                  status: 'shipped', notes: 'Overview + 6 pages' },
      { name: 'Auto-generated API reference',        status: 'planned', notes: 'Currently hand-curated' },
      { name: 'Auto-generated DB schema',            status: 'planned', notes: 'Currently hand-curated' },
    ],
  },
];

const STATUS = {
  shipped:  { Icon: Check,  cls: 'text-emerald-600 bg-emerald-50 border-emerald-200', label: 'Shipped' },
  partial:  { Icon: Clock, cls: 'text-sky-600 bg-sky-50 border-sky-200', label: 'Partial' },
  defined:  { Icon: Clock,  cls: 'text-amber-600 bg-amber-50 border-amber-200',       label: 'Defined' },
  planned:  { Icon: Circle, cls: 'text-zinc-500 bg-zinc-50 border-zinc-200',          label: 'Planned' },
};

export default function Features() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.features')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          What works today, what's defined but not wired, and what's on the roadmap.
        </p>
      </header>

      {FEATURES.map((area) => (
        <section key={area.area} className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{area.area}</h2>
          <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
            {area.items.map((f) => {
              const s = STATUS[f.status] || { Icon: Circle, cls: 'text-zinc-500 bg-zinc-50 border-zinc-200', label: 'Unknown' };
              const Icon = s.Icon;
              return (
                <div key={f.name} className="flex items-start gap-3 p-3.5">
                  <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${s.cls}`}>
                    <Icon size={10} />
                    {s.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-zinc-900">{f.name}</div>
                    {f.notes && <div className="text-xs text-zinc-500 mt-0.5">{f.notes}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
