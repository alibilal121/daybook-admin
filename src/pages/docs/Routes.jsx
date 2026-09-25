import { useLocale } from '../../contexts/LocaleContext';
const STUDENT = [
  { to: '/',                       comp: 'Home → TodayTab',       notes: 'Daily dashboard' },
  { to: '/body',                   comp: 'Home → BodyTab',        notes: 'Health / habits' },
  { to: '/ledger',                 comp: 'Home → LedgerTab',      notes: 'Money tracking' },
  { to: '/work',                   comp: 'Home → WorkTab',        notes: 'Tasks / projects' },
  { to: '/widgets',                comp: 'Home → WidgetsTab',     notes: 'Dashboard widgets' },
  { to: '/learn',                  comp: 'Courses',               notes: 'Course catalog' },
  { to: '/learn/:courseId',        comp: 'CourseDetail',          notes: 'Units + lessons' },
  { to: '/learn/vocabulary',       comp: 'Vocabulary',            notes: 'Saved words' },
  { to: '/learn/stories',          comp: 'Stories',               notes: 'Reading list' },
  { to: '/learn/stories/:storyId', comp: 'StoryReader',           notes: 'Reader (fullscreen)' },
  { to: '/learn/achievements',     comp: 'Achievements',          notes: 'Badges' },
  { to: '/learn/guidebook/:unitId', comp: 'Guidebook',            notes: 'Unit cheat sheet' },
  { to: '/lesson/:lessonId',       comp: 'Lesson',                notes: 'Course lesson viewer' },
  { to: '/practice',               comp: 'PracticeHub',           notes: 'Practice landing' },
  { to: '/practice/mistakes',      comp: 'Mistakes',              notes: 'Personal mistakes (SRS)' },
  { to: '/practice/match',         comp: 'MatchMadness',          notes: 'Vocab match game (fullscreen mobile)' },
  { to: '/practice/speaking',      comp: 'SpeakingList',          notes: 'Speaking prompts' },
  { to: '/practice/roleplay',      comp: 'RoleplayList',          notes: 'Roleplay scenarios' },
  { to: '/practice/radio',         comp: 'Radio',                 notes: 'Radio episodes' },
  { to: '/practice/quests',        comp: 'SideQuests',            notes: 'Side quests' },
  { to: '/school',                 comp: 'SchoolHome',            notes: 'Grade picker / subjects' },
  { to: '/school/subjects/:gradeId/:subjectId', comp: 'SubjectHome', notes: 'Terms → units → lessons' },
  { to: '/school/lessons/:lessonId', comp: 'Lesson (school)',     notes: 'School lesson viewer (fullscreen)' },
  { to: '/school/review',          comp: 'ReviewQueue',           notes: 'Spaced repetition' },
  { to: '/school/mock-exams',      comp: 'MockExamList',          notes: 'Exam list' },
  { to: '/school/mock-exams/:id/runner', comp: 'MockExamRunner',  notes: 'Exam (fullscreen)' },
  { to: '/school/mock-exams/:id/result', comp: 'MockExamResult',  notes: 'Result screen' },
  { to: '/school/exam-history',    comp: 'AssessmentHistory',     notes: 'Past attempts' },
  { to: '/school/mastery',         comp: 'MasteryDashboard',      notes: 'Skill mastery' },
  { to: '/school/skills/:skillId', comp: 'SkillDetail',           notes: 'Single skill' },
  { to: '/adventure',              comp: 'AdventureWorld',        notes: 'Game map (fullscreen)' },
  { to: '/adventure/quests',       comp: 'QuestLog',              notes: 'Quest log' },
  { to: '/adventure/inventory',    comp: 'Inventory',             notes: 'Items' },
  { to: '/adventure/passport',     comp: 'Passport',              notes: 'World map / progress' },
  { to: '/adventure/avatar',       comp: 'AvatarCustomize',       notes: 'Character customize' },
  { to: '/adventure/location/:id', comp: 'LocationDetail',        notes: 'Single location' },
  { to: '/chat',                   comp: 'ChatList',              notes: 'Conversations list' },
  { to: '/chat/:id',               comp: 'ChatThread',            notes: 'Thread (fullscreen, no shell)' },
  { to: '/chat/new',               comp: 'NewChat',               notes: 'Start chat' },
  { to: '/chat/search',            comp: 'ChatSearch',            notes: 'Message search' },
  { to: '/chat/starred',           comp: 'StarredMessages',       notes: 'Saved messages' },
  { to: '/social',                 comp: 'SocialHome',            notes: 'Friends hub' },
  { to: '/social/friends',         comp: 'Friends',               notes: 'Friend list' },
  { to: '/social/feed',            comp: 'Feed',                  notes: 'Activity feed' },
  { to: '/social/compare/:userId', comp: 'Compare',               notes: 'Compare progress' },
  { to: '/gamification/leaderboard', comp: 'Leaderboard',         notes: 'Ranking' },
  { to: '/gamification/quests',    comp: 'QuestsPage',            notes: 'Daily quests' },
  { to: '/gamification/shop',      comp: 'ShopPage',              notes: 'Buy rewards' },
  { to: '/profile',                comp: 'Profile',               notes: 'Profile page' },
  { to: '/profile/security',       comp: 'Security2FA',           notes: 'Two-factor auth' },
  { to: '/profile/phone',          comp: 'PhoneVerify',           notes: 'Phone number' },
  { to: '/settings',               comp: 'Settings',              notes: 'Preferences' },
  { to: '/settings/blocked',       comp: 'BlockedUsers',          notes: 'Block list' },
];


const MARKETPLACE_STOREFRONT = [
  // ── Storefront (marketplace.erydu.com) ──
  { to: '/',                    comp: 'Home',              notes: 'Hero + featured + trending + teachers' },
  { to: '/categories',          comp: 'Categories',        notes: 'Grade → subject grid' },
  { to: '/search',              comp: 'Search',            notes: 'q + grade + subject + sort + price' },
  { to: '/books/:id',           comp: 'BookDetail',        notes: 'Preview + coupon + buy' },
  { to: '/teachers',            comp: 'Teachers',          notes: 'All approved creators' },
  { to: '/teachers/:username',  comp: 'TeacherProfile',    notes: 'Bio + books + stats' },
  { to: '/bundles',             comp: 'Bundles',           notes: 'Multi-book bundles' },
  { to: '/bundles/:id',         comp: 'BundleDetail',      notes: 'Savings + books included' },
  { to: '/teach',               comp: 'Teach',             notes: 'Teacher application + wizard' },
  { to: '/wishlist',            comp: 'Wishlist',          notes: 'Saved books' },
  { to: '/library',             comp: 'Library',           notes: 'Owned books + continue reading' },
  { to: '/login',               comp: 'Login',             notes: 'Same account as erydu.com' },
];

const ADMIN = [
  { to: '/i18n/translations', comp: 'TranslationManager', notes: 'Edit every UI string — both apps share this DB' },
  { to: '/i18n/languages',    comp: 'LanguageEditor',      notes: 'Add or edit locales (ar / en / ku)' },
  { to: '/i18n/contexts',     comp: 'TranslationManager',  notes: 'Filter keys by context namespace' },
  { to: '/',                                       comp: 'Dashboard',           notes: 'Overview' },
  { to: '/widgets',                                comp: 'Widgets',             notes: 'Dashboard widgets editor' },
  { to: '/submissions',                            comp: 'Submissions',         notes: 'User submissions' },
  { to: '/users',                                  comp: 'Users',               notes: 'User management' },
  { to: '/users/:userId',                          comp: 'UserDetail',          notes: 'Single user' },
  { to: '/activity',                               comp: 'ActivityLog',         notes: 'Global activity' },
  { to: '/admin-activity',                         comp: 'AdminActivity',       notes: 'Admin actions' },
  { to: '/analytics',                              comp: 'Analytics',           notes: 'Metrics' },
  { to: '/content',                                comp: 'ContentManager',      notes: 'Pages / legal' },
  { to: '/health',                                 comp: 'SystemHealth',        notes: 'Server status' },
  { to: '/learning',                               comp: 'LearningManager',     notes: 'Course overview' },
  { to: '/learning/courses',                       comp: 'CoursesList',         notes: 'Course list' },
  { to: '/learning/courses/:courseId',             comp: 'CourseDetail',        notes: 'Course builder' },
  { to: '/learning/courses/:courseId/preview',     comp: 'CoursePreview',       notes: 'Preview course' },
  { to: '/learning/courses/:courseId/vocabulary',  comp: 'VocabularyManager',   notes: 'Vocab editor' },
  { to: '/learning/courses/:courseId/stories',     comp: 'StoryEditor',         notes: 'Story editor' },
  { to: '/learning/units/:unitId',                 comp: 'UnitDetail',          notes: 'Unit detail' },
  { to: '/learning/lessons/:lessonId',             comp: 'LessonDetail',        notes: 'Lesson detail' },
  { to: '/curriculum/lessons/:id/content',         comp: 'LessonStudioIndex',   notes: 'Lesson Studio (block editor)' },
  { to: '/docs',                                   comp: 'DocsOverview',        notes: 'This section' },
  // ── Marketplace admin (added 2026-09-18) ──
  { to: '/marketplace',                       comp: 'MarketplaceOverview',  notes: 'Stats + pending + payouts' },
  { to: '/marketplace/pending',               comp: 'PendingBooks',         notes: 'Book approval queue' },
  { to: '/marketplace/applications',          comp: 'Applications',         notes: 'Teacher applications' },
  { to: '/marketplace/analytics',             comp: 'Analytics',            notes: 'Teacher analytics (self)' },
  { to: '/marketplace/analytics/books/:id',   comp: 'BookAnalytics',        notes: 'Per-book drill-down' },
  { to: '/marketplace/featured',              comp: 'FeaturedBooks',        notes: 'Curate + reorder' },
  { to: '/marketplace/revenue',               comp: 'RevenueReport',        notes: 'Platform-wide charts' },
  { to: '/marketplace/refunds',               comp: 'Refunds',              notes: 'Orders + refund flow' },
  { to: '/marketplace/books',                 comp: 'PendingBooks',         notes: 'All books (admin filter)' },
  { to: '/marketplace/books/:id/edit',        comp: 'BookEditor',           notes: 'Cover + units + lessons' },
  { to: '/marketplace/lessons/:id/content',   comp: 'LessonStudio',         notes: 'Block editor (target=marketplace)' },
  { to: '/marketplace/coupons',               comp: 'Coupons',              notes: 'Coupon CRUD' },
  { to: '/marketplace/bundles',               comp: 'Bundles',              notes: 'Bundle CRUD' },
  { to: '/marketplace/storefront',            comp: 'Storefront',           notes: 'Hero editor' },
  { to: '/marketplace/creators',              comp: 'Creators',             notes: 'Verify + suspend' },
  { to: '/marketplace/earnings',              comp: 'Earnings',             notes: 'Mark paid batches' },
  { to: '/marketplace/profile',               comp: 'TeacherProfile',       notes: 'Avatar + Stripe + bio' },
  { to: '/marketplace/review/:id',            comp: 'BookReview',           notes: 'Approve / reject' },
  { to: '/marketplace/settings',              comp: 'MarketplaceSettings',  notes: 'Commission + prices' },
];

function RouteTable({ title, rows }) {
  return (
    <section className="mb-10">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{title}</h2>
      <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
        {rows.map((r) => (
          <div key={r.to} className="flex items-start gap-3 p-3.5">
            <code className="shrink-0 text-xs font-mono text-emerald-700 min-w-[200px] break-all">{r.to}</code>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-zinc-900">{r.comp}</div>
              <div className="text-xs text-zinc-500 mt-0.5">{r.notes}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Routes() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.frontend_routes')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Every URL in the student app (<code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/app</code>) and the
          admin panel (<code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/admin</code>).
        </p>
      </header>

      <RouteTable title="Student app — /app/*" rows={STUDENT} />
      <RouteTable title="Admin panel — /admin/*" rows={ADMIN} />
      <RouteTable title={t('admin.auto.marketplace_storefront_marketplace_erydu_com')} rows={MARKETPLACE_STOREFRONT} />
    </div>
  );
}
