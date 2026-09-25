import { useLocale } from '../../contexts/LocaleContext';
const GROUPS = [
  {
    name: 'Economy & rewards (added 2026-09-21)',
    endpoints: [
      { method: 'GET',    path: '/api/rewards/config',                                       desc: 'Public — flat { action_type: xp_value } map. Flutter + web read this on boot to show correct previews' },
      { method: 'GET',    path: '/api/admin/dashboard/school-overview',                      desc: 'Admin — school counts, 30-day trend, top schools, top lessons, recent completions' },
      { method: 'GET',    path: '/api/admin/dashboard/economy',                              desc: 'Admin — circulating XP/gems, by-source breakdown, top earners/spenders, recent transactions' },
      { method: 'GET',    path: '/api/admin/gamification/xp-rules',                          desc: 'Admin — list all 22 reward rules grouped by category' },
      { method: 'PUT',    path: '/api/admin/gamification/xp-rules/:id',                      desc: 'Admin — update xp_value or is_active; RewardsConfig cache invalidates automatically' },
      { method: 'POST',   path: '/api/admin/gamification/xp-rules',                          desc: 'Admin — create a new rule' },
      { method: 'DELETE', path: '/api/admin/gamification/xp-rules/:id',                      desc: 'Admin — delete a rule' },
      { method: 'GET',    path: '/api/learning/gem-store/items',                             desc: 'Public catalog — Streak Freeze, Refill Hearts, Double XP, Surprise Cosmetic' },
      { method: 'POST',   path: '/api/learning/gem-store/purchase',                          desc: 'Buy an item — debits via Economy.spendGems, logs gamification.purchase to points_ledger, applies effect' },
      { method: 'GET',    path: '/api/adventure/avatars/bases',                              desc: 'Public avatar bases (published only, sorted)' },
      { method: 'GET',    path: '/api/adventure/avatars/cosmetics',                          desc: 'Public cosmetics (published, seasonal filter applied)' },
      { method: 'GET',    path: '/api/adventure/avatars/me',                                 desc: 'Current user avatar — base + equipped + owned cosmetic ids' },
      { method: 'POST',   path: '/api/adventure/avatars/buy',                                desc: 'Buy a cosmetic — auto-selects XP or gem price, debits via Economy, logs adventure.cosmetic.purchase' },
      { method: 'PUT',    path: '/api/adventure/avatars/equip',                              desc: 'Equip cosmetic layer (hair / top / bottom / accessory)' },
      { method: 'GET',    path: '/api/admin/adventure/avatar-bases',                         desc: 'Admin — list all bases including unpublished' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-bases',                         desc: 'Admin — create base' },
      { method: 'PUT',    path: '/api/admin/adventure/avatar-bases/:id',                     desc: 'Admin — update base' },
      { method: 'DELETE', path: '/api/admin/adventure/avatar-bases/:id',                     desc: 'Admin — delete base' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-bases/:id/toggle-publish',      desc: 'Admin — flip is_published' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-bases/reorder',                 desc: 'Admin — bulk update sort_order from array of { id, sort_order }' },
      { method: 'GET',    path: '/api/admin/adventure/avatar-cosmetics',                     desc: 'Admin — list all cosmetics including unpublished' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-cosmetics',                     desc: 'Admin — create cosmetic' },
      { method: 'PUT',    path: '/api/admin/adventure/avatar-cosmetics/:id',                 desc: 'Admin — update cosmetic' },
      { method: 'DELETE', path: '/api/admin/adventure/avatar-cosmetics/:id',                 desc: 'Admin — delete cosmetic' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-cosmetics/:id/toggle-publish',  desc: 'Admin — flip is_published' },
      { method: 'POST',   path: '/api/admin/adventure/avatar-cosmetics/reorder',             desc: 'Admin — bulk update sort_order' },
    ],
    notes: 'Every XP and gem write anywhere in the codebase goes through services/economy/economyService.js and writes a row to points_ledger. The 22 rules in xp_rules are the single source of truth — user apps read GET /api/rewards/config for previews, backend routes read RewardsConfig for actual awards. Master-wins: per-item xp_reward columns act as fallback only when the master rule is disabled.',
  },
  {
    name: 'i18n (added 2026-09-19)',
    endpoints: [
      { method: 'GET',    path: '/api/i18n/translations/:lang',          desc: 'Flat { key: value } map of every UI string for ar / en / ku — serves both apps' },
      { method: 'GET',    path: '/api/i18n/languages',                    desc: 'List of available languages with is_default and dir flags' },
      { method: 'POST',   path: '/api/admin/i18n/translations',           desc: 'Create a translation key (admin only)' },
      { method: 'PUT',    path: '/api/admin/i18n/translations/:id',       desc: 'Update a translation value (admin only)' },
      { method: 'DELETE', path: '/api/admin/i18n/translations/:id',       desc: 'Delete a translation (admin only)' },
      { method: 'POST',   path: '/api/admin/i18n/translations/bulk',      desc: 'Bulk upsert from CSV or JSON (admin only)' },
      { method: 'GET',    path: '/api/admin/i18n/languages',              desc: 'List languages for admin editor' },
      { method: 'POST',   path: '/api/admin/i18n/languages',              desc: 'Create a new locale (admin only)' },
    ],
    notes: 'Content localization (courses, units, lessons, stories) uses the same x-lang header pattern but separate *_ar database columns — see helpers/i18nContent.js.',
  },
  {
    name: 'Marketplace (added 2026-09-18)',
    endpoints: [
      { method: 'GET',  path: '/api/marketplace/books',                            desc: 'Public catalog — q, gradeId, subjectId, sort, minPrice, maxPrice, freeOnly' },
      { method: 'GET',  path: '/api/marketplace/categories',                       desc: 'Grade → subject with book counts' },
      { method: 'GET',  path: '/api/marketplace/books/featured',                   desc: 'Admin-curated' },
      { method: 'GET',  path: '/api/marketplace/books/trending',                   desc: 'Top 7-day views' },
      { method: 'GET',  path: '/api/marketplace/books/:id',                        desc: 'Detail + wishlisted flag' },
      { method: 'GET',  path: '/api/marketplace/books/:id/preview',                desc: 'First published lesson (public)' },
      { method: 'POST', path: '/api/marketplace/books/:id/view',                   desc: 'Anonymous view ping' },
      { method: 'GET',  path: '/api/marketplace/books/:id/reviews',                desc: 'List reviews' },
      { method: 'POST', path: '/api/marketplace/books/:id/reviews',                desc: 'Create/update (purchaser only)' },
      { method: 'POST', path: '/api/marketplace/reviews/:id/helpful',              desc: 'Toggle helpful vote' },
      { method: 'DELETE', path: '/api/marketplace/reviews/:id',                    desc: 'Delete own review' },
      { method: 'GET',  path: '/api/marketplace/wishlist',                         desc: 'My wishlist' },
      { method: 'POST', path: '/api/marketplace/books/:id/wishlist',               desc: 'Add to wishlist' },
      { method: 'DELETE', path: '/api/marketplace/books/:id/wishlist',             desc: 'Remove from wishlist' },
      { method: 'GET',  path: '/api/marketplace/in-progress',                      desc: 'Books being read' },
      { method: 'GET',  path: '/api/marketplace/books/:id/progress',               desc: 'Progress for one book' },
      { method: 'POST', path: '/api/marketplace/books/:id/progress',               desc: 'Record lesson progress' },
      { method: 'POST', path: '/api/marketplace/books/:id/checkout',               desc: 'Buy a book — coupon_code optional' },
      { method: 'POST', path: '/api/marketplace/bundles/:id/checkout',             desc: 'Buy a bundle' },
      { method: 'GET',  path: '/api/marketplace/bundles',                          desc: 'Published bundles' },
      { method: 'GET',  path: '/api/marketplace/bundles/:id',                      desc: 'Bundle + included books + savings' },
      { method: 'POST', path: '/api/marketplace/coupons/validate',                 desc: 'Validate code, return discounted total' },
      { method: 'GET',  path: '/api/marketplace/teachers',                         desc: 'Top teachers' },
      { method: 'GET',  path: '/api/marketplace/teachers/:username',               desc: 'Public profile + books' },
      { method: 'GET',  path: '/api/marketplace/my-purchases',                     desc: 'Owned books' },
      { method: 'GET',  path: '/api/marketplace/settings/public',                  desc: 'Hero overrides + currency' },
      { method: 'POST', path: '/api/marketplace/teacher/apply',                    desc: 'Submit teacher application' },
      { method: 'GET',  path: '/api/marketplace/teacher/application',              desc: 'My application status' },
      { method: 'GET',  path: '/api/marketplace/creator/profile',                  desc: 'My creator profile' },
      { method: 'PUT',  path: '/api/marketplace/creator/profile',                  desc: 'Update bio / payout / avatar' },
      { method: 'POST', path: '/api/marketplace/creator/avatar',                   desc: 'Set avatar URL' },
      { method: 'GET',  path: '/api/marketplace/creator/books',                    desc: 'My books' },
      { method: 'POST', path: '/api/marketplace/creator/books',                    desc: 'Create draft' },
      { method: 'PUT',  path: '/api/marketplace/creator/books/:id',                desc: 'Update my book' },
      { method: 'POST', path: '/api/marketplace/creator/books/:id/submit',         desc: 'Submit for admin review' },
      { method: 'GET',  path: '/api/marketplace/creator/coupons',                  desc: 'My coupons' },
      { method: 'POST', path: '/api/marketplace/creator/coupons',                  desc: 'Create coupon' },
      { method: 'PUT',  path: '/api/marketplace/creator/coupons/:id',              desc: 'Update coupon' },
      { method: 'DELETE', path: '/api/marketplace/creator/coupons/:id',            desc: 'Delete coupon' },
      { method: 'GET',  path: '/api/marketplace/creator/bundles',                  desc: 'My bundles' },
      { method: 'POST', path: '/api/marketplace/creator/bundles',                  desc: 'Create bundle (needs 2+ books)' },
      { method: 'PUT',  path: '/api/marketplace/creator/bundles/:id',              desc: 'Update bundle' },
      { method: 'DELETE', path: '/api/marketplace/creator/bundles/:id',            desc: 'Delete bundle' },
      { method: 'GET',  path: '/api/marketplace/creator/earnings',                 desc: 'My earnings' },
      { method: 'GET',  path: '/api/marketplace/creator/analytics/overview',       desc: 'Totals: books, sales, revenue, views, ratings' },
      { method: 'GET',  path: '/api/marketplace/creator/analytics/timeseries',     desc: 'Daily totals over N days' },
      { method: 'GET',  path: '/api/marketplace/creator/analytics/books',          desc: 'Per-book totals' },
      { method: 'GET',  path: '/api/marketplace/creator/analytics/books/:id',      desc: 'One book deep-dive' },
      { method: 'GET',  path: '/api/marketplace/creator/stripe/status',            desc: 'Connect account state' },
      { method: 'POST', path: '/api/marketplace/creator/stripe/onboard',           desc: 'Get Express onboarding URL' },
      { method: 'POST', path: '/api/marketplace/creator/stripe/dashboard-link',    desc: 'Get Stripe dashboard login URL' },

      { method: 'GET',  path: '/api/admin/marketplace/pending',                    desc: 'Books in pending status' },
      { method: 'GET',  path: '/api/admin/marketplace/books',                      desc: 'All books (filter by status)' },
      { method: 'GET',  path: '/api/admin/marketplace/books/:id/full',             desc: 'Full book + units + lessons' },
      { method: 'GET',  path: '/api/admin/marketplace/books/:id/verify',           desc: 'Pre-approval verification' },
      { method: 'POST', path: '/api/admin/marketplace/books/:id/approve',          desc: 'Publish book + flip lessons' },
      { method: 'POST', path: '/api/admin/marketplace/books/:id/reject',           desc: 'Reject with reason' },
      { method: 'POST', path: '/api/admin/marketplace/books/:id/feature',          desc: 'Toggle featured' },
      { method: 'GET',  path: '/api/admin/marketplace/featured',                   desc: 'Featured list' },
      { method: 'POST', path: '/api/admin/marketplace/featured/reorder',           desc: 'Reorder featured' },
      { method: 'GET',  path: '/api/admin/marketplace/creators',                   desc: 'All creators + suspended' },
      { method: 'POST', path: '/api/admin/marketplace/creators/:id/verify',        desc: 'Verify creator' },
      { method: 'POST', path: '/api/admin/marketplace/creators/:id/suspend',       desc: 'Suspend + archive books' },
      { method: 'POST', path: '/api/admin/marketplace/creators/:id/unsuspend',     desc: 'Unsuspend' },
      { method: 'GET',  path: '/api/admin/marketplace/earnings',                   desc: 'All creator earnings' },
      { method: 'POST', path: '/api/admin/marketplace/payouts/mark-paid',          desc: 'Mark earnings as paid' },
      { method: 'GET',  path: '/api/admin/marketplace/orders',                     desc: 'Marketplace orders' },
      { method: 'POST', path: '/api/admin/marketplace/orders/:orderId/refund',     desc: 'Refund order + revoke access' },
      { method: 'GET',  path: '/api/admin/marketplace/refunds',                    desc: 'Refund audit log' },
      { method: 'GET',  path: '/api/admin/marketplace/reports/revenue',            desc: 'Time-series + totals' },
      { method: 'GET',  path: '/api/admin/marketplace/reports/top-creators',       desc: 'Leaderboard' },
      { method: 'GET',  path: '/api/admin/marketplace/applications',               desc: 'Teacher applications' },
      { method: 'GET',  path: '/api/admin/marketplace/applications/:id',           desc: 'One application' },
      { method: 'POST', path: '/api/admin/marketplace/applications/:id/approve',   desc: 'Approve → role=teacher' },
      { method: 'POST', path: '/api/admin/marketplace/applications/:id/reject',    desc: 'Reject with reason' },
      { method: 'GET',  path: '/api/admin/marketplace/applications/stats',         desc: 'Counts by status' },
      { method: 'GET',  path: '/api/admin/marketplace/settings',                   desc: 'Commission + prices' },
      { method: 'PUT',  path: '/api/admin/marketplace/settings',                   desc: 'Update settings' },
      { method: 'GET',  path: '/api/admin/marketplace/settings/storefront',        desc: 'Hero editor read' },
      { method: 'PUT',  path: '/api/admin/marketplace/settings/storefront',        desc: 'Hero editor write' },
      { method: 'POST', path: '/api/admin/marketplace/units',                      desc: 'Create unit' },
      { method: 'PUT',  path: '/api/admin/marketplace/units/:id',                  desc: 'Update unit' },
      { method: 'DELETE', path: '/api/admin/marketplace/units/:id',                desc: 'Delete unit' },
      { method: 'GET',  path: '/api/admin/marketplace/books/:bookId/units',        desc: 'Units in book' },
      { method: 'POST', path: '/api/admin/marketplace/lessons',                    desc: 'Create lesson' },
      { method: 'PUT',  path: '/api/admin/marketplace/lessons/:id',                desc: 'Update lesson meta' },
      { method: 'GET',  path: '/api/admin/marketplace/lessons/:id',                desc: 'One lesson' },
      { method: 'DELETE', path: '/api/admin/marketplace/lessons/:id',              desc: 'Delete lesson' },
      { method: 'GET',  path: '/api/admin/marketplace/lessons/:id/content',        desc: 'Lesson Studio content' },
      { method: 'PUT',  path: '/api/admin/marketplace/lessons/:id/content',        desc: 'Save content blocks' },
      { method: 'POST', path: '/api/admin/marketplace/lessons/:id/publish',        desc: 'Publish a lesson' },
      { method: 'POST', path: '/api/admin/marketplace/lessons/:id/unpublish',      desc: 'Unpublish' },
      { method: 'POST', path: '/api/admin/marketplace/lessons/:id/schedule',       desc: 'Schedule publish' },
      { method: 'GET',  path: '/api/admin/marketplace/lessons/:id/path',           desc: 'Unit context' },
      { method: 'GET',  path: '/api/admin/marketplace/my-books',                   desc: 'Creator scope (teacher)' },
      { method: 'POST', path: '/api/admin/marketplace/books',                      desc: 'Creator scope create' },
      { method: 'PUT',  path: '/api/admin/marketplace/books/:id',                  desc: 'Creator scope update' },
      { method: 'POST', path: '/api/admin/marketplace/books/:id/submit',           desc: 'Submit for review (creator scope)' },
    ],
  },

  {
    name: 'Authentication',
    endpoints: [
      { method: 'POST', path: '/api/auth/login',      desc: 'Email + password → JWT + refresh token' },
      { method: 'POST', path: '/api/auth/register',   desc: 'Create account' },
      { method: 'POST', path: '/api/auth/refresh',    desc: 'Exchange refresh token for new access token' },
      { method: 'POST', path: '/api/auth/logout',     desc: 'Invalidate refresh token' },
      { method: 'POST', path: '/api/auth/2fa/verify', desc: 'Submit TOTP code for two-factor' },
    ],
  },
  {
    name: 'Dashboard (home summary)',
    endpoints: [
      { method: 'GET',  path: '/api/home-summary',    desc: 'Single call powering the Today tab — progress, goal, feed, chats' },
    ],
  },
  {
    name: 'Learning (courses)',
    endpoints: [
      { method: 'GET',  path: '/api/learning/courses',                desc: 'List published courses' },
      { method: 'GET',  path: '/api/learning/courses/:id',            desc: 'Course detail + units + lessons' },
      { method: 'POST', path: '/api/learning/lessons/:id/complete',   desc: 'Mark a course lesson done' },
      { method: 'GET',  path: '/api/learning/practice/mistakes',      desc: 'Personal mistake queue (SRS)' },
      { method: 'GET',  path: '/api/learning/match-madness/pairs',    desc: 'Random vocab pairs for the match game' },
      { method: 'POST', path: '/api/learning/match-madness/score',    desc: 'Submit a completed match round' },
    ],
  },
  {
    name: 'School (curriculum) — student',
    endpoints: [
      { method: 'GET',  path: '/api/school/me/curriculum',             desc: 'Which grade the student is enrolled in' },
      { method: 'POST', path: '/api/school/me/enroll',                 desc: 'Pick a grade' },
      { method: 'GET',  path: '/api/school/subjects/:gradeId',         desc: 'Subjects for a grade' },
      { method: 'GET',  path: '/api/school/subjects/:gradeId/:subjectId/tree', desc: 'Term → unit → lesson tree with progress' },
      { method: 'GET',  path: '/api/school/lessons/:lessonId',         desc: 'Lesson + content_json_published + unit context' },
      { method: 'POST', path: '/api/school/lessons/:lessonId/finish',  desc: 'Complete a lesson — awards XP, writes completions, fires notifications' },
      { method: 'POST', path: '/api/school/lessons/:lessonId/blocks/:blockId/answer', desc: 'Save an interactive block answer' },
      { method: 'GET',  path: '/api/school/lessons/:lessonId/blocks/answered', desc: 'Reload prior answers for a lesson' },
      { method: 'GET',  path: '/api/school/continue-lesson',           desc: 'Next lesson for the Today dashboard' },
      { method: 'GET',  path: '/api/school/review/due',                desc: 'Spaced-repetition due items' },
      { method: 'GET',  path: '/api/school/review/count',              desc: 'Badge count for review queue' },
    ],
  },
  {
    name: 'School (curriculum) — admin',
    endpoints: [
      { method: 'GET',    path: '/api/admin/curriculum/stages',                desc: 'List stages (KG, Primary, …)' },
      { method: 'GET',    path: '/api/admin/curriculum/grades',                desc: 'List grades' },
      { method: 'GET',    path: '/api/admin/curriculum/subjects',              desc: 'List subjects' },
      { method: 'GET',    path: '/api/admin/curriculum/terms',                 desc: 'List terms' },
      { method: 'GET',    path: '/api/admin/curriculum/units',                 desc: 'List units' },
      { method: 'GET',    path: '/api/admin/curriculum/lessons',               desc: 'List / search lessons' },
      { method: 'POST',   path: '/api/admin/curriculum/lessons',               desc: 'Create lesson (with collision-safe ID)' },
      { method: 'PUT',    path: '/api/admin/curriculum/lessons/:id',           desc: 'Update lesson metadata' },
      { method: 'GET',    path: '/api/admin/curriculum/lessons/:id/content',   desc: 'Read lesson content' },
      { method: 'PUT',    path: '/api/admin/curriculum/lessons/:id/content',   desc: 'Save lesson content (validated)' },
      { method: 'POST',   path: '/api/admin/curriculum/lessons/:id/publish',   desc: 'Publish lesson' },
      { method: 'POST',   path: '/api/admin/curriculum/lessons/:id/unpublish', desc: 'Unpublish lesson' },
      { method: 'GET',    path: '/api/admin/curriculum/grades/:gradeId/tree',  desc: 'Full nested tree for a grade' },
    ],
  },
  {
    name: 'Notifications',
    endpoints: [
      { method: 'GET',    path: '/api/notifications',                 desc: 'Paginated list of my notifications' },
      { method: 'GET',    path: '/api/notifications/unread-count',    desc: 'Unread count for the bell badge' },
      { method: 'POST',   path: '/api/notifications/:id/read',        desc: 'Mark one read' },
      { method: 'POST',   path: '/api/notifications/mark-all-read',   desc: 'Mark all read' },
      { method: 'DELETE', path: '/api/notifications/:id',             desc: 'Dismiss one' },
    ],
  },
  {
    name: 'Chat',
    endpoints: [
      { method: 'GET',  path: '/api/chat/conversations',           desc: 'My conversations' },
      { method: 'GET',  path: '/api/chat/conversations/:id/messages', desc: 'Messages in a thread' },
      { method: 'POST', path: '/api/chat/conversations/:id/messages', desc: 'Send a message' },
      { method: 'GET',  path: '/api/chat/unread-count',            desc: 'Unread total' },
    ],
  },
  {
    name: 'Users & profile',
    endpoints: [
      { method: 'GET', path: '/api/users/me',    desc: 'My profile' },
      { method: 'PUT', path: '/api/users/me',    desc: 'Update profile (name, avatar, language)' },
      { method: 'POST', path: '/api/media/upload', desc: 'Upload an image — returns { url }' },
    ],
  },
  {
    name: 'Adventure',
    endpoints: [
      { method: 'GET',  path: '/api/adventure/world',       desc: 'Locations + map data' },
      { method: 'POST', path: '/api/adventure/advance',     desc: 'Advance one step on the map' },
      { method: 'GET',  path: '/api/adventure/inventory',   desc: 'My items' },
      { method: 'GET',  path: '/api/adventure/quests',      desc: 'Quest log' },
    ],
  },
];

const METHOD_COLORS = {
  GET:    'bg-sky-50 text-sky-700 border-sky-200',
  POST:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  PUT:    'bg-amber-50 text-amber-700 border-amber-200',
  PATCH:  'bg-violet-50 text-violet-700 border-violet-200',
  DELETE: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function ApiReference() {
  const { t } = useLocale();
  return (
    <div className="max-w-5xl mx-auto p-6 sm:p-8">
      <header className="mb-8">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2">{t('admin.auto.docs')}</div>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{t('admin.auto.api_reference')}</h1>
        <p className="mt-2 text-base text-zinc-600 max-w-2xl">
          Every backend endpoint. All under <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/api</code>.
          Auth is JWT bearer (except <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs font-mono">/api/auth/*</code>).
        </p>
      </header>

      {GROUPS.map((g) => (
        <section key={g.name} className="mb-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-3">{g.name}</h2>
          <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
            {g.endpoints.map((e) => (
              <div key={e.method + e.path} className="flex items-start gap-3 p-3.5">
                <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold border ${METHOD_COLORS[e.method]}`}>
                  {e.method}
                </span>
                <div className="min-w-0 flex-1">
                  <code className="text-xs font-mono text-zinc-900 break-all">{e.path}</code>
                  <div className="text-xs text-zinc-500 mt-0.5">{e.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
