import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';

const SESSIONS = [
  {
    date: '2026-09-19',
    title: 'Full Arabic i18n across both apps + content localization',
    summary: 'Brought the student app to 100% Arabic UI and admin to ~99%, with one unified translation system serving both. Course/unit/lesson/story content now localizes via *_ar database columns through an x-lang header — no rebuild needed for translation edits.',
    highlights: [
      'Student app: 10 waves × ~60 files — every UI string wrapped in t() with keys in the translations table',
      'Admin app: LocaleContext + LanguageSwitcher added — top-bar EN/ع toggle, key in localStorage.admin_lang',
      'Shared system: one translations table, one /api/i18n/translations/:lang endpoint, one t() pattern across both apps',
      'Content pipeline: *_ar columns on courses / units / lessons / stories + helpers/i18nContent.js',
      'Axios interceptor sends x-lang header on every request from both apps (auto-detects localStorage.lang)',
      'Admin docs auto-swept: 231 additional keys, 94 files patched in one script pass',
      'RTL audit: text-left → text-start (59 files), text-right → text-end (143 hits)',
      'Course language + level now localize (language_ar, level_ar on courses)',
      'Fixed: import path depth bugs, hook collisions with local t, dropped quotes in tr() aliasing',
      'Fixed: nested components missing their own useLocale() hook (CourseCard, AddWorkerModal, Stat, KPI)',
      'Fixed: t is not defined crashes on first render after route change',
      'Fixed: ReferenceError in AppBar when destructuring locale from context that only exposed lang',
      'Populated Arabic: 6 courses, 4 units, 24 lessons, 3 stories',
    ],
    files: {
      api: [
        'migrations: ALTER TABLE courses/units/lessons/stories ADD *_ar columns',
        'helpers/i18nContent.js — pickLang, localizeRow, localizeRows, getLang',
        'routes/learningRoutes.js — 6 endpoints wrapped with localizeRows/localizeRow',
        'translate-admin.js + patch-admin-i18n.js — auto sweep scripts',
      ],
      web: [
        'src/contexts/LocaleContext.jsx — full system with t() + lang alias',
        'src/contexts/PageTitleContext.jsx — extended with subtitle + rightAction',
        'src/api/client.js — x-lang interceptor',
        'src/components/AppBar.jsx — lang-aware date formatting',
        'src/pages/learning/Courses.jsx — full i18n refactor, no local header',
        'src/components/dashboard/{TodayTab,Sidebar,MobileNav,BottomNav}.jsx',
        'src/components/chat/{ChatThread,ChatList,ChatSearch,MessageBubble}.jsx',
        'src/pages/chat/*, src/pages/auth/*, src/pages/profile/*',
        'src/pages/school/*, src/pages/adventure/*, src/pages/social/*',
        'src/components/lesson-renderer/* — lesson game blocks',
      ],
      admin: [
        'src/contexts/LocaleContext.jsx — new (was missing)',
        'src/components/LanguageSwitcher.jsx — new',
        'src/components/{Header,Sidebar,Layout}.jsx — useLocale() integrated',
        'src/components/navConfig.js — labelKey on every nav item (108 total)',
        'src/api/client.js — x-lang interceptor',
        '~253 files — auto-swept with t("admin.auto.*")',
        'docs pages: Overview, Features, Database, Routes, ApiReference, Changelog (this entry)',
      ],
    },
  },
  {
    date: '2026-09-18',
    title: 'Marketplace v1 — teacher store, end-to-end',
    summary: 'Built a complete teacher-authored book marketplace: public storefront on marketplace.erydu.com, teacher signup + admin approval, books with authoring via Lesson Studio, coupons, bundles, Stripe Connect onboarding, reviews, wishlist, reading progress, notifications (in-app + email), and a full admin panel. 40+ tables/routes/pages shipped across backend, storefront, and admin.',
    highlights: [
      'Storefront — marketplace.erydu.com, RTL Arabic default, mobile bottom-nav, search + filters, categories, featured, trending, teacher profiles',
      'Book + bundle checkout — coupon codes, per-book or bundle purchases, auto-grants every book on the bundle',
      'Teacher signup — /teach wizard → admin queue → auto-promote to role=teacher on approval',
      'Book authoring — full Lesson Studio reuse (target=marketplace), cover + avatar upload',
      'Coupons — percent/fixed, per-book or all-books, usage caps, min purchase, expiry',
      'Bundles — 2+ books at a discount, savings % badge, detail page shows included books',
      'Stripe Connect — Express onboarding, destination charges with application_fee_amount, webhook syncs account.updated',
      'Reviews + ratings — purchasers only, cached rating_avg on books, helpful voting',
      'Wishlist — heart on every card, /wishlist page',
      'Reading progress — record lesson progress, continue-reading on /library',
      'Notifications — 10 email templates (receipt, sale, approval, rejection, review, refund, application, teacher-approval, admin-alert); in-app bell + push + admin alerts',
      'Admin — Overview, Pending, Applications, Analytics, Featured, Revenue, Orders & refunds, Creators (verify/suspend), Earnings (mark-paid), Coupons, Bundles, Storefront hero editor, Settings',
      'Teacher analytics — overview, timeseries, per-book drill-down with charts',
      'Purchase gate — server-side check, only owners can open paid lesson content',
      'RTL utilities — logical ml/mr/pl/pr/tailwind swaps so layout mirrors correctly in Arabic',
      'Media URL resolver — /media/* paths proxy to the realtime docroot correctly across both domains',
    ],
    files: {
      api: [
        'migrations/2026-09-18-marketplace.sql (20+ tables, see Database doc)',
        'services/marketplaceService.js (60+ methods)',
        'services/connectService.js',
        'services/paymentService.js (createBookCheckout, createBundleCheckout)',
        'services/mailService.js (10 marketplace email senders)',
        'services/school/studentService.js (purchase-gated getLesson)',
        'routes/marketplaceRoutes.js',
        'routes/admin/marketplaceAdminRoutes.js',
        'routes/admin/marketplaceLessonRoutes.js',
        'routes/paymentRoutes.js (webhook/connect)',
        'routes/school/curriculumPublicRoutes.js (purchase gate)',
        'middleware/creator.js',
        'middleware/adminOnly.js',
        'server.js (webhook/connect raw body)',
      ],
      web: [
        'src/pages/school/SchoolHome.jsx (My Books section)',
        'src/pages/school/PurchasedBookHome.jsx',
        'src/App.jsx (school/books/:bookId route)',
        'src/api/school.js (unchanged)',
        'src/api/client.js (unchanged)',
      ],
      storefront: [
        'src/App.jsx',
        'src/api/client.js',
        'src/contexts/AuthContext.jsx',
        'src/contexts/LocaleContext.jsx',
        'src/lib/translations.js (~140 keys AR/EN)',
        'src/components/Header.jsx',
        'src/components/BottomNav.jsx',
        'src/components/BookCard.jsx',
        'src/components/BundleCard.jsx',
        'src/components/Stars.jsx',
        'src/components/ReviewSection.jsx',
        'src/components/PreviewModal.jsx',
        'src/components/BlockPreview.jsx',
        'src/pages/Home.jsx (hero reads marketplace_settings)',
        'src/pages/Categories.jsx',
        'src/pages/Search.jsx (mobile filter sheet)',
        'src/pages/BookDetail.jsx (coupon + preview + sticky mobile bar)',
        'src/pages/Bundles.jsx',
        'src/pages/BundleDetail.jsx',
        'src/pages/Teachers.jsx',
        'src/pages/TeacherProfile.jsx',
        'src/pages/Wishlist.jsx',
        'src/pages/Library.jsx (continue reading)',
        'src/pages/Login.jsx',
        'src/pages/Teach.jsx',
      ],
      admin: [
        'src/api/marketplace.js',
        'src/App.jsx (19 marketplace routes)',
        'src/components/navConfig.js (Marketplace group)',
        'src/components/ImageUploader.jsx',
        'src/components/NotificationBell.jsx',
        'src/components/StripeConnectCard.jsx',
        'src/api/notifications.js',
        'src/pages/marketplace/MarketplaceOverview.jsx',
        'src/pages/marketplace/PendingBooks.jsx',
        'src/pages/marketplace/BookReview.jsx',
        'src/pages/marketplace/Creators.jsx',
        'src/pages/marketplace/Earnings.jsx',
        'src/pages/marketplace/MarketplaceSettings.jsx',
        'src/pages/marketplace/TeacherProfile.jsx',
        'src/pages/marketplace/BookEditor.jsx',
        'src/pages/marketplace/Analytics.jsx',
        'src/pages/marketplace/BookAnalytics.jsx',
        'src/pages/marketplace/Applications.jsx',
        'src/pages/marketplace/FeaturedBooks.jsx',
        'src/pages/marketplace/Revenue.jsx',
        'src/pages/marketplace/Refunds.jsx',
        'src/pages/marketplace/Coupons.jsx',
        'src/pages/marketplace/Bundles.jsx',
        'src/pages/marketplace/Storefront.jsx',
      ],
    },
  },

  {
    date: '2026-09-14',
    title: 'Lesson system, writing block, notifications, navigation, docs',
    summary: 'Massive session — 70+ patches across 3 repos. Shipped persistent lesson completions, a new writing block, dashboard integration, 3 school notification templates, a sidebar + mobile nav redesign, a command palette, dark-mode fixes for custom colors, and the docs panel you are reading now.',
    highlights: [
      'Lesson completion — new school_lesson_completions table, persistent "done" state, next-lesson + unit-summary from finish API',
      'Reward screen — score line, next lesson button, retry missed, review answers, unit complete celebration',
      'Retry mode ( ?mode=retry ) — filters lesson to only wrong blocks',
      'Review mode ( ?mode=review ) — card-by-card breakdown of every interactive block',
      'custom.writing block — full stack: backend validator, admin editor form, admin preview, student renderer, interactive UI',
      'Notifications — 3 school templates, missed-questions + unit-complete triggers, action_url now runs through render()',
      'Dashboard — school continue card on Today, goal counts school lessons, streak bumps on finish, activity_logs entry',
      'Navigation — sidebar restructured to 6 groups, mobile reduced to 5 tabs, AppBar with chat icon + search + avatar menu',
      'Search palette — Ctrl+K / ⌘K opens a full-feature command palette',
      'Dark mode — added overrides for the custom Tailwind palette (surface, ink, slate, line, paper)',
      'Avatar upload — fixed double /api/api URL, now uses the axios client',
      'Chrome policy — desktop sidebar always visible; fullscreen only for immersive screens',
      'Docs panel — this panel in the admin',
    ],
    files: {
      api: [
        'migrations/2026-09-14-school-lesson-completions.sql',
        'routes/school/curriculumPublicRoutes.js',
        'services/school/curriculumService.js',
        'services/school/studentService.js',
        'services/notificationService.js',
      ],
      web: [
        'src/pages/school/Lesson.jsx',
        'src/pages/school/SubjectHome.jsx',
        'src/pages/practice/MatchMadness.jsx',
        'src/pages/practice/Mistakes.jsx',
        'src/components/dashboard/Sidebar.jsx',
        'src/components/dashboard/MobileNav.jsx',
        'src/components/dashboard/TodayTab.jsx',
        'src/components/AppBar.jsx',
        'src/components/AppShell.jsx',
        'src/components/lesson-renderer/LessonLayoutRenderer.jsx',
        'src/components/lesson-renderer/BlockRenderer.jsx',
        'src/components/lesson-renderer/InteractiveBlocks.jsx',
        'src/components/search/SearchPalette.jsx',
        'src/components/search/searchIndex.js',
        'src/index.css',
      ],
      admin: [
        'src/components/navConfig.js',
        'src/components/lesson-studio/blockTypes.js',
        'src/components/lesson-studio/BlockEditor.jsx',
        'src/components/lesson-studio/JsonPasteModal.jsx',
        'src/components/lesson-studio/LessonLayoutRenderer.jsx',
        'src/components/lesson-studio/NewLessonModal.jsx',
        'src/pages/curriculum/lessons/LessonStudio.jsx',
        'src/pages/docs/Overview.jsx',
        'src/pages/docs/ApiReference.jsx',
        'src/pages/docs/BlockTypes.jsx',
        'src/pages/docs/Routes.jsx',
        'src/pages/docs/Database.jsx',
        'src/pages/docs/Features.jsx',
        'src/pages/docs/Changelog.jsx',
      ],
    },
  },
  {
    date: '2026-09-12',
    title: 'Initial curriculum foundation',
    summary: 'Earlier session — curriculum scaffolding, school subjects/terms/units, first block editor.',
    highlights: [],
    files: { api: [], web: [], admin: [] },
  },
];

export default function Changelog() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.changelog')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Session-by-session log of what shipped. Full markdown logs live in{' '}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">api/docs/SESSION-YYYY-MM-DD.md</code>.
        </p>
      </header>

      {SESSIONS.map((s) => (
        <section key={s.date} className="mb-10">
          <div className="flex items-baseline gap-3 mb-3">
            <code className="text-sm font-mono text-emerald-700">{s.date}</code>
            <span className="h-px flex-1 bg-zinc-200" />
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-2">{s.title}</h2>
            <p className="text-sm text-zinc-600 leading-relaxed mb-4">{s.summary}</p>

            {s.highlights.length > 0 && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">{t('admin.auto.highlights')}</div>
                <ul className="space-y-1.5 mb-4">
                  {s.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-zinc-700">
                      <span className="h-1 w-1 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {(s.files.api.length + s.files.web.length + s.files.admin.length) > 0 && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">{t('admin.auto.files_touched')}</div>
                <div className="space-y-3 text-xs">
                  {['api', 'web', 'admin'].map((repo) => s.files[repo].length > 0 && (
                    <div key={repo}>
                      <div className="font-semibold text-zinc-600 mb-1 uppercase text-[10px] tracking-wider">{repo}</div>
                      <ul className="space-y-0.5">
                        {s.files[repo].map((f, i) => (
                          <li key={i}>
                            <code className="font-mono text-[11px] text-zinc-500">{f}</code>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
