import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';

const SESSIONS = [
  {
    date: '2026-09-24',
    title: 'Full i18n completion + privacy system + rich user profiles + merged search — Flutter & React',
    summary: 'Both student apps (Flutter mobile + React web) now speak Arabic and English completely — zero missing translation keys verified by script. Shipped a user-facing privacy system with real backend enforcement (who can message me, who can find me, show me in search, who can see my stats). Built rich public user profiles (banner, streak heatmap, school, activity, achievements) in both apps. Merged search now shows People + Messages + Navigation in one palette with Recent-user history persisted per device. Added a Recent Wins card on both own-profiles. Fixed two classes of bugs along the way: a bottom-nav-bar-routing bug in Flutter, and a set of `rewards is not defined` scope bugs in seven React files.',
    highlights: [
      'Privacy system live in both apps — Settings → Privacy section, 4 settings: who_can_message, who_can_search, show_in_search, who_can_see_stats',
      'Backend enforcement of all 4 privacy settings — search filters results, direct-chat blocks, stats hide, all server-side',
      'Rich public user profile — GET /api/social/user/:id returns banner, avatar, streak calendar (30d), school progress, language stats, activity counts, recent achievements',
      'User profile screens on both platforms render the same data — "Stats are private" card when statsVisible=false',
      'Merged search: static nav + user search + message search in one palette, debounced 350ms, grouped by section',
      'Recent users section — persisted to device (Flutter: SharedPreferences, React: localStorage), max 10, dedup by id, clear button',
      'Recent Wins card — on own-profile in both apps, reads GET /wins, shows 5 most recent',
      'Flutter i18n: 1,014 keys referenced in code, 0 missing from DB',
      'React i18n: 728 keys referenced in code, 0 missing from DB',
      'Bumped Flutter LocaleProvider cache prefix v1 → v6 to force fresh translation fetch on next launch',
      'Fixed Flutter: bottom nav bar disappeared when tapping quick-link tiles — routes were pushed full-screen instead of swapped in the shell',
      'Fixed React: "rewards is not defined" bug in 7 files — child components used useRewards() value without their own hook call',
      'Fixed React: duplicate const { t } = useLocale() in DeleteAccountBanner.jsx',
      'Fixed React: chat error toasts now show the server-specific message ("This user does not accept direct messages") instead of the generic fallback',
      'Fixed React: removed hardcoded dir="ltr" on search result rows that broke RTL layout',
      'Search index rewritten to use translation keys — every nav entry and section header localizes via t()',
      'React user profile uses useSetPageTitle so it lands in the global app bar with the back arrow — no local header',
      'Friends list FriendRow now clickable to open the profile at /u/:id',
      'Compare page gained a "View profile" button',
      'Wins card on React own-profile reads GET /wins like the Flutter one',
    ],
    files: {
      api: [
        'routes/socialRoutes.js — GET /social/user/:id (rich profile + statsVisible enforcement)',
        'routes/socialRoutes.js — GET /social/search (privacy filter, joins user_settings)',
        'routes/chatRoutes.js — POST /conversations (privacy gate on direct chats)',
        'translations table: ~90 new keys (privacy, search, profile, auth-cta, delete-account)',
      ],
      web: [
        'src/pages/profile/Settings.jsx — Privacy section (4 rows, auto-save)',
        'src/pages/profile/UserProfile.jsx — new (rich public profile, 350 lines)',
        'src/pages/profile/Profile.jsx — Recent Wins card',
        'src/pages/social/Friends.jsx — FriendRow opens profile',
        'src/pages/social/Compare.jsx — View profile button',
        'src/components/search/SearchPalette.jsx — full rewrite (merged search + recents + RTL)',
        'src/components/search/searchIndex.js — translation keys',
        'src/App.jsx — /u/:userId route',
        'src/pages/learning/{CourseDetail,Stories,StoryReader,CourseView}.jsx — useRewards() scoped',
        'src/pages/practice/{RoleplayList,SideQuests}.jsx — useRewards() scoped',
        'src/pages/school/Lesson.jsx — useRewards() scoped',
        'src/pages/profile/{PhoneVerify,Security2FA}.jsx — i18n',
        'src/components/lesson-renderer/{LayoutErrorBoundary,languageGames}.jsx — i18n',
        'src/components/chat/EmojiPicker.jsx — i18n',
        'src/components/account/DeleteAccountBanner.jsx — i18n + dedup hook',
      ],
      app: [
        'lib/screens/settings/settings_screen.dart — Privacy section',
        'lib/screens/profile/user_profile_screen.dart — new (rich public profile)',
        'lib/screens/profile/profile_screen.dart — streak card + activity card + wins card + reordered quick links',
        'lib/screens/search/search_palette_screen.dart — merged search + recents',
        'lib/screens/dashboard/dashboard_screen.dart — nav shell refactor (const → context.t), bottom-nav routing fix',
        'lib/providers/locale_provider.dart — cache prefix v1 → v6',
        'lib/providers/chat_provider.dart — createDirectWithReason (surface privacy errors)',
        'lib/providers/profile_provider.dart — wins fetch + rich sections',
        'lib/providers/social_provider.dart — loadUserProfile',
        'lib/models/social.dart — UserProfile, SchoolInfo, LanguageInfo, ActivityInfo, StreakDay, RecentAchievement models',
        '146 files i18n-touched across passes 1-4 (see SESSION-2026-09-24-i18n-privacy.md for full list)',
      ],
      admin: [
        'src/pages/docs/Changelog.jsx — this entry',
      ],
    },
  },
  {
    date: '2026-09-22',
    title: 'Custom-layout lessons now render natively — no more React WebView',
    summary: 'Custom-layout lessons used to open the entire React website inside an in-app WebView. Every lesson now builds its page on the phone from layout.html + layout.css the app already downloads. There is no React boot, no token hand-off, no /welcome redirect and no website chrome — the lesson opens inside the app bar, progress bar and finish button every other lesson uses. Text, callouts, images, video, audio, quizzes and true/false render inline in the page; every other block type (games, matching, writing, exercises) opens the existing native Flutter renderer in a bottom sheet, so all 30+ renderers work inside layout lessons without new code.',
    highlights: [
      'LessonScreen is now the single entry point for every lesson — it picks the renderer itself (layout, block list, or legacy item list)',
      'The page is built locally from layout.html + layout.css the API already returns — no network round-trip when opening a lesson',
      'No React, no token injection into localStorage, no /welcome redirect — the entire class of bugs around auth hand-off is gone',
      'Flutter AppBar, progress bar, close button and finish bar are the same native chrome every other lesson uses',
      'Inline rendering for: paragraph, heading, divider, callout (colored by the kind field), image, audio, video, quiz, true/false',
      'YouTube video blocks show a poster and play through the OS player — they no longer spin forever',
      'Every other block type shows a card that opens the native Flutter renderer in a bottom sheet — all 30+ renderers work inside layout lessons',
      'Answers from both paths (inline and bottom sheet) save through the same saveBlockAnswer call the native lessons use',
      'Offline-capable: layout, shell runtime and styles ship inside the app bundle',
      'Open time drops from 2–4 s (React boot) to a few hundred milliseconds',
      'Fixed: four entry points were opening layout lessons without their layout — subject screen continue card, Today tab card, reward screen Next lesson, and /adventure/gate',
      'Fixed: retry mode now lets students actually retry missed questions; it was locking them before',
      'Fixed: a failed answer save now shows a "Save again" action instead of silently losing the answer',
      'Fixed: a failed lesson load shows a Try again button instead of "Lesson not found"',
      'Fixed: callouts read the kind field the editor writes — they were all rendered blue before',
      'Fixed: the callout accent bar moves to the right side in Arabic',
    ],
    files: {
      api: [],
      web: [],
      admin: [
        'src/pages/docs/Changelog.jsx — this entry',
        'src/pages/docs/Features.jsx — School section updated for the native lesson pipeline',
      ],
      app: [
        'lib/features/school/screens/lesson_screen.dart — replaced (single entry point)',
        'lib/features/school/screens/lesson_webview_screen.dart — replaced (now a small shim)',
        'lib/features/school/models/school_models.dart — replaced (adds LessonLayout parsing)',
        'lib/features/school/widgets/lesson_layout/lesson_document.dart — new (builds the page)',
        'lib/features/school/widgets/lesson_layout/lesson_layout_view.dart — new (WebView wrapper + bottom sheet)',
        'lib/features/school/widgets/renderers/media/callout_block.dart — replaced (kind field, RTL accent)',
        'lib/features/school/widgets/renderers/media/video_block.dart — replaced (YouTube poster + open)',
        'assets/lesson_shell/lesson_shell.js — new (page runtime)',
        'assets/lesson_shell/lesson_shell.css — new (shell design tokens)',
        'pubspec.yaml — assets/lesson_shell/ registered',
      ],
    },
  },
  {
    date: '2026-09-21',
    title: 'Unified economy + master rewards system + admin dashboard sections',
    summary: 'One economy service now rules every XP, gem, and heart write across the whole project — language, school, adventure, side quests, roleplay, radio, speaking, achievements, and the gem store. Every award and spend writes to a single points_ledger table. The 22 reward values live in xp_rules and are edited from one admin panel; changes propagate to Flutter, web, and all backend award paths within a second, with no redeploy. Admin dashboard also gained live School and Economy sections, and avatars/cosmetics got full CRUD.',
    highlights: [
      'Economy service — services/economy/economyService.js: awardXP, spendXP, awardGems, spendGems, awardHearts, spendHearts, getWallet',
      'Every wallet write in the codebase goes through Economy — no direct UPDATE learning_progress / UPDATE users SET gems anywhere',
      'RewardsConfig — services/economy/rewardsConfig.js caches xp_rules, invalidates on admin save, 60s fallback TTL',
      'Master-wins semantics — per-item xp_reward columns now act as fallback only when the master config is disabled',
      'xp_rules table extended: 22 rules across lesson, exercise, bonus, streak, school, adventure, social categories',
      'Public endpoint: GET /api/rewards/config — served to Flutter + web on boot',
      'Admin: /gamification/xp is now the "Rewards (master)" panel — inline edit, active toggle, grouped by area',
      'Web: src/hooks/useRewards.js — every preview reads master values; 9 display files patched',
      'Flutter: lib/core/rewards/rewards_service.dart — warmed at boot; 8 display sites patched',
      'Gem store built: GET /learning/gem-store/items + POST /purchase — Streak Freeze, Hearts, Double XP, Surprise Cosmetic',
      'Every gem store purchase debits through Economy.spendGems and logs to points_ledger with source=gem_store',
      'Avatar / cosmetic CRUD — 14 admin endpoints; new /adventure/avatars/manage two-tab table with edit/publish/delete + reorder',
      'Admin nav merged: Gamification + Adventure → one "Economy & Game" section',
      'Admin dashboard: GET /admin/dashboard/school-overview + /admin/dashboard/economy — real counts, 30-day trend, top earners/spenders, recent transactions',
      'LocaleContext rewritten — axios instead of raw fetch, logs load count, silent errors fixed',
      '48 backend .bak-* files deleted; 23 admin .bak files deleted; 6 web .bak files deleted',
      'Flutter restyle finished — 6 paused screens migrated to Db* design system',
      'Real bug fixed in Flutter story reader: "Next" was reading the wrong line index',
      'Real bug fixed in Flutter avatar customize: "None" tile now correctly unequips instead of no-op',
      'points_ledger extended: type, currency, source, ref_id, meta columns; old (user_id,date) unique key dropped so every transaction logs',
    ],
    files: {
      api: [
        'services/economy/economyService.js — new (single write path)',
        'services/economy/rewardsConfig.js — new (cached xp_rules reader)',
        'services/heartsService.js — addHearts added',
        'routes/rewardsRoutes.js — new (public GET /config)',
        'routes/gemStoreRoutes.js — new (items + purchase)',
        'routes/learningRoutes.js — reads master via RewardsConfig; lesson + unit bonus',
        'routes/school/curriculumPublicRoutes.js — school formula reads all 5 master values',
        'routes/sideQuestRoutes.js — base + perfect bonus read master',
        'routes/speakingRoutes.js + adminSpeakingRoutes.js — base reads master',
        'routes/radioRoutes.js — episode + preview read master',
        'routes/roleplayRoutes.js — session base reads master',
        'services/adventure/adventureService.js — grantReward + buyCosmetic now via Economy',
        'services/adventure/questService.js — quest rewards via Economy',
        'services/xpService.js — awardXP + quest rewards via Economy',
        'routes/userGamificationRoutes.js — 3 spend sites via Economy',
        'routes/gamificationRoutes.js — admin gems set converted to diff award/spend + RewardsConfig.reload() on rule change',
        'routes/adminSpeakingRoutes.js — award via Economy with conn passthrough',
        'routes/dashboardRoutes.js — school-overview + economy endpoints',
        'routes/adventure/adventureAdminRoutes.js — 14 avatar/cosmetic CRUD routes',
        'routes/index.js — /rewards mounted early (before catch-alls)',
        'migrations: points_ledger new columns; avatar_bases + avatar_cosmetics admin columns; xp_rules category ENUM expanded',
      ],
      web: [
        'src/hooks/useRewards.js — new',
        'src/pages/learning/{Lesson,CourseDetail,CourseView,Stories,StoryReader}.jsx — master reads',
        'src/pages/practice/{SideQuests,RoleplayList}.jsx — master reads',
        'src/pages/adventure/LocationDetail.jsx — master read',
        'src/pages/school/Lesson.jsx — master read',
        'src/pages/gamification/Shop.jsx — gem store live + purchase flow',
      ],
      admin: [
        'src/components/navConfig.js — Gamification + Adventure merged → "Economy & Game"',
        'src/contexts/LocaleContext.jsx — axios + error logging',
        'src/pages/Dashboard.jsx — School + Economy sections',
        'src/pages/adventure/AvatarManage.jsx — new',
        'src/pages/adventure/AvatarsList.jsx — "+ Manage" link',
        'src/pages/gamification/XPRulesEditor.jsx — rewritten as master panel',
        'src/api/adventure.js — 14 CRUD methods',
        'i18n: admin.nav.economyGame, rewardsMaster, avatarShop, heartsLife added for en/ar/fr',
        'docs: Features, Changelog, ApiReference updated (this entry)',
      ],
    },
  },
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
