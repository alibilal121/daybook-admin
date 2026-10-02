import {
  BookOpen, BookUser, Clapperboard, CreditCard, GraduationCap, LayoutDashboard,
  Bot, Library, MessagesSquare, Plug, Settings, ShoppingBag, Sparkles, Trophy, Users,
} from 'lucide-react';

/**
 * Single source of truth for admin navigation.
 * Full tool registry. Workspace definitions below organize these tools;
 * sidebar shortcuts, workspace pages, breadcrumbs and search share access filtering.
 *
 * Layout rule: sidebar section -> screen, nothing deeper. Sub-headings (`group`)
 * only organise a long section; anything more detailed lives as tabs on the screen.
 * Inside a section the order is always: Overview, work screens, settings last.
 *
 * Section types:
 *   (default)          plain links with icons
 *   collapsible: true  expandable group; child links show no icons
 *   divided: true      plain links below a hairline divider
 *
 * Access: `feature` on an ITEM must match featureForPath(item.to) in
 * config/routeFeatures.js, otherwise a user would see a link that bounces them
 * back to the dashboard. Sections need no feature; a section with no visible
 * items is hidden automatically.
 *
 * Labels: `labelKey` strings come from the translation service and show the raw
 * key when missing, so only keys that already exist are used. New labels have
 * no key and show in English until a key is added (see docs/NAV-RESTRUCTURE.md).
 */
const TOOL_SECTIONS = [
  {
    id: 'main',
    items: [
      { to: '/my-content', label: 'My Content', labelKey: 'admin.nav.myContent', icon: BookOpen, roles: ['teacher'] },
      { to: '/', label: 'Dashboard', labelKey: 'admin.nav.dashboard', icon: LayoutDashboard },
      { to: '/users', label: 'Users', labelKey: 'admin.nav.users', icon: Users, feature: 'users' },
    ],
  },

  // ── Agents: the AI team, next to the dashboard ───────────────────────────
  {
    id: 'agents',
    items: [
      { to: '/agents/office', label: 'Agents', icon: Bot, roles: ['admin', 'developer'], feature: 'system' },
    ],
  },

  // ── Learners: who is learning and how they are doing ─────────────────────
  {
    id: 'learners',
    label: 'Learners',
    icon: BookUser,
    collapsible: true,
    items: [
      { to: '/learning/learners',      label: 'All learners',      labelKey: 'admin.nav.allLearners',   feature: 'learners' },
      { to: '/learning/speaking',      label: 'Speaking queue',    labelKey: 'admin.nav.speakingQueue', feature: 'learners' },
      { to: '/learning/achievements',  label: 'Achievements',      labelKey: 'admin.nav.achievements',  feature: 'learners' },
      { to: '/learning/analytics',     label: 'Learning analytics',                                    feature: 'learning' },
    ],
  },

  // ── Language courses: build and manage what learners study ───────────────
  {
    id: 'learning',
    label: 'Language courses', labelKey: 'admin.nav.learning',
    icon: GraduationCap,
    collapsible: true,
    items: [
      { to: '/learning',               label: 'Overview',          labelKey: 'admin.nav.overview',    feature: 'learning' },
      { to: '/learning/studio',        label: 'Studio',            labelKey: 'admin.nav.studio',      feature: 'learning' },
      { to: '/learning/courses',       label: 'Courses',                                               feature: 'learning' },
      { to: '/learning/media',         label: 'Media library',                                         feature: 'learning' },
      { to: '/learning/clips',         label: 'Hear it clips',     labelKey: 'admin.nav.hearItClips', feature: 'learning' },
      { to: '/learning/clip-pipeline', label: 'Clip Pipeline',     roles: ['admin', 'developer'],      feature: 'learning' },
      { to: '/content/radio',          label: 'DuoRadio',          labelKey: 'admin.nav.duoRadio',    feature: 'content-studio' },
      { to: '/learning/import-course', label: 'Bulk import',                                           feature: 'learning' },
    ],
  },

  // ── AI: generators and settings in one place ─────────────────────────────
  {
    id: 'ai',
    label: 'AI tools',
    icon: Sparkles,
    collapsible: true,
    items: [
      { to: '/ai',                 label: 'Overview',            labelKey: 'admin.nav.overview',      feature: 'ai' },
      { to: '/ai/vocabulary',      label: 'Generate vocabulary',                                     feature: 'ai' },
      { to: '/ai/exercises',       label: 'Generate exercises',                                      feature: 'ai' },
      { to: '/ai/story',           label: 'Generate story',                                          feature: 'ai' },
      { to: '/roleplay-config',    label: 'AI roleplay',         labelKey: 'admin.nav.aiRoleplay',    feature: 'content-studio' },
      { to: '/ai/history',         label: 'History',                                                 feature: 'ai' },
      { to: '/ai/settings',        label: 'AI settings',                                             feature: 'ai' },
    ],
  },

  // ── School curriculum ────────────────────────────────────────────────────
  {
    id: 'curriculum',
    label: 'School Curriculum', labelKey: 'admin.nav.schoolCurriculum',
    icon: Library,
    collapsible: true,
    dynamicTree: true,
    items: [
      { to: '/curriculum',             label: 'Overview',      labelKey: 'admin.nav.overview',     feature: 'curriculum' },

      { to: '/curriculum/stages',      label: 'Stages',        labelKey: 'admin.nav.stages',       feature: 'curriculum', group: 'Structure' },
      { to: '/curriculum/grades',      label: 'Grades',        labelKey: 'admin.nav.grades',       feature: 'curriculum', group: 'Structure' },
      { to: '/curriculum/branches',    label: 'Branches',      labelKey: 'admin.nav.branches',     feature: 'curriculum', group: 'Structure' },
      { to: '/curriculum/subjects',    label: 'Subjects',      labelKey: 'admin.nav.subjects',     feature: 'curriculum', group: 'Structure' },
      { to: '/curriculum/terms',       label: 'Terms',         labelKey: 'admin.nav.terms',        feature: 'curriculum', group: 'Structure' },
      { to: '/curriculum/units',       label: 'Units',         labelKey: 'admin.nav.units',        feature: 'curriculum', group: 'Structure' },

      { to: '/curriculum/studio',      label: 'Lesson studio', labelKey: 'admin.nav.lessonStudio', feature: 'curriculum', group: 'Lessons & exams' },
      { to: '/curriculum/lessons',     label: 'Lessons list',  labelKey: 'admin.nav.lessonsList',  feature: 'curriculum', group: 'Lessons & exams' },
      { to: '/curriculum/skills',      label: 'Skills',        labelKey: 'admin.nav.skills',       feature: 'curriculum', group: 'Lessons & exams' },
      { to: '/curriculum/items',       label: 'Item bank',     labelKey: 'admin.nav.itemBank',     feature: 'curriculum', group: 'Lessons & exams' },
      { to: '/curriculum/assessments', label: 'Mock exams',    labelKey: 'admin.nav.mockExams',    feature: 'curriculum', group: 'Lessons & exams' },

      { to: '/curriculum/workflow',    label: 'Workflow',      labelKey: 'admin.nav.workflow',     feature: 'curriculum', group: 'Schools & review' },
      { to: '/curriculum/schools',     label: 'Schools',       labelKey: 'admin.nav.schools',      feature: 'curriculum', group: 'Schools & review' },
      { to: '/teacher',                label: 'Teacher dashboard',                                feature: 'curriculum', group: 'Schools & review' },
    ],
  },

  // ── Engagement & game: rewards, quests, adventure ────────────────────────
  {
    id: 'economy-game',
    label: 'Economy & Game', labelKey: 'admin.nav.economyGame',
    icon: Trophy,
    collapsible: true,
    items: [
      { to: '/gamification',             label: 'Overview',     labelKey: 'admin.nav.overview',      feature: 'gamification' },

      { to: '/gamification/xp',          label: 'Rewards (master)', labelKey: 'admin.nav.rewardsMaster', feature: 'gamification', group: 'Economy' },
      { to: '/gamification/gems',        label: 'Gems',         labelKey: 'admin.nav.gems',          feature: 'gamification', group: 'Economy' },
      { to: '/gamification/streaks',     label: 'Streaks',      labelKey: 'admin.nav.streaks',       feature: 'gamification', group: 'Economy' },
      { to: '/settings/game',            label: 'Hearts & life', labelKey: 'admin.nav.heartsLife',   feature: 'gamification', group: 'Economy' },
      { to: '/adventure/avatars/manage', label: 'Shop pricing', labelKey: 'admin.nav.avatarShop',    feature: 'adventure',    group: 'Economy' },

      { to: '/gamification/quests',      label: 'Daily quests', labelKey: 'admin.nav.dailyQuests',   feature: 'gamification', group: 'Competition' },
      { to: '/gamification/leaderboard', label: 'Leaderboard',  labelKey: 'admin.nav.leaderboard',   feature: 'gamification', group: 'Competition' },

      { to: '/adventure',                label: 'Locations',                                        feature: 'adventure',    group: 'Adventure' },
      { to: '/adventure/quests',         label: 'Quests',       labelKey: 'admin.nav.quests',        feature: 'adventure',    group: 'Adventure' },
      { to: '/adventure/avatars',        label: 'Avatars & cosmetics', labelKey: 'admin.nav.avatarsCosmetics', feature: 'adventure', group: 'Adventure' },
      { to: '/adventure/analytics',      label: 'Analytics',    labelKey: 'admin.nav.analytics',     feature: 'adventure',    group: 'Adventure' },

      { to: '/settings/gamification',    label: 'Game settings', labelKey: 'admin.nav.gameSettings', feature: 'gamification' },
    ],
  },

  // ── Marketplace: review, catalogue, sales ────────────────────────────────
  {
    id: 'marketplace',
    label: 'Marketplace', labelKey: 'admin.nav.marketplace',
    icon: ShoppingBag,
    collapsible: true,
    items: [
      { to: '/marketplace',              label: 'Overview',     labelKey: 'admin.nav.overview',            feature: 'marketplace' },

      { to: '/marketplace/pending',      label: 'Pending review', labelKey: 'admin.nav.pendingReview',     feature: 'marketplace', group: 'Review' },
      { to: '/marketplace/applications', label: 'Teacher applications', labelKey: 'admin.nav.teacherApplications', feature: 'marketplace', group: 'Review' },

      { to: '/marketplace/books',        label: 'All books',    labelKey: 'admin.nav.allBooks',            feature: 'marketplace', group: 'Catalogue' },
      { to: '/marketplace/featured',     label: 'Featured',     labelKey: 'admin.nav.featured',            feature: 'marketplace', group: 'Catalogue' },
      { to: '/marketplace/bundles',      label: 'Bundles',      labelKey: 'admin.nav.bundles',             feature: 'marketplace', group: 'Catalogue' },
      { to: '/marketplace/coupons',      label: 'Coupons',      labelKey: 'admin.nav.coupons',             feature: 'marketplace', group: 'Catalogue' },
      { to: '/marketplace/storefront',   label: 'Storefront',   labelKey: 'admin.nav.storefront',          feature: 'marketplace', group: 'Catalogue' },

      { to: '/marketplace/analytics',    label: 'Analytics',    labelKey: 'admin.nav.analytics',           feature: 'marketplace', group: 'Sales' },
      { to: '/marketplace/revenue',      label: 'Revenue',      labelKey: 'admin.nav.revenue',             feature: 'marketplace', group: 'Sales' },
      { to: '/marketplace/refunds',      label: 'Orders & refunds', labelKey: 'admin.nav.ordersRefunds',   feature: 'marketplace', group: 'Sales' },

      { to: '/marketplace/creators',     label: 'Creators',     labelKey: 'admin.nav.creators',            feature: 'marketplace', group: 'Creators' },
      { to: '/marketplace/earnings',     label: 'Earnings',     labelKey: 'admin.nav.earnings',            feature: 'marketplace', group: 'Creators' },
      { to: '/marketplace/profile',      label: 'My profile',   labelKey: 'admin.nav.myProfile',           feature: 'marketplace', group: 'Creators' },

      { to: '/marketplace/settings',     label: 'Settings',     labelKey: 'admin.nav.settings',            feature: 'marketplace' },
    ],
  },

  // ── Payments ─────────────────────────────────────────────────────────────
  {
    id: 'payments',
    label: 'Payments', labelKey: 'admin.nav.payments',
    icon: CreditCard,
    collapsible: true,
    items: [
      { to: '/payments',          label: 'Revenue',  labelKey: 'admin.nav.revenue',  feature: 'payments' },
      { to: '/payments/orders',   label: 'Orders',   labelKey: 'admin.nav.orders',   feature: 'payments' },
      { to: '/payments/access',   label: 'Access',   labelKey: 'admin.nav.access',   feature: 'payments' },
      { to: '/payments/settings', label: 'Settings', labelKey: 'admin.nav.settings', feature: 'payments' },
    ],
  },

  // ── Chat & moderation ────────────────────────────────────────────────────
  {
    id: 'chat',
    label: 'Chat', labelKey: 'admin.nav.chat',
    icon: MessagesSquare,
    collapsible: true,
    items: [
      { to: '/chat',               label: 'Overview',        labelKey: 'admin.nav.overview',       feature: 'chat' },
      { to: '/chat/conversations', label: 'Conversations',   labelKey: 'admin.nav.conversations',  feature: 'chat' },
      { to: '/chat/messages',      label: 'Search messages', labelKey: 'admin.nav.searchMessages', feature: 'chat' },
      { to: '/chat/reports',       label: 'Reports',         labelKey: 'admin.nav.reports',        feature: 'chat' },
      { to: '/chat/bans',          label: 'Bans',            labelKey: 'admin.nav.bans',           feature: 'chat' },
      { to: '/chat/blocks',        label: 'User blocks',                                          feature: 'chat' },
    ],
  },

  // ── Pages, guides, notifications, translations ───────────────────────────
  {
    id: 'content-studio',
    label: 'Pages & Content', labelKey: 'admin.nav.pagesContent',
    icon: Clapperboard,
    collapsible: true,
    items: [
      { to: '/content/pages',      label: 'Content pages',      labelKey: 'admin.nav.contentPages',      feature: 'content-studio' },
      { to: '/content/guidebooks', label: 'Guidebooks',                                                 feature: 'content-studio' },
      { to: '/notifications',      label: 'Push notifications', labelKey: 'admin.nav.pushNotifications', feature: 'content-studio' },
      { to: '/i18n',               label: 'Translations',       labelKey: 'admin.nav.i18n',              feature: 'content-studio' },
    ],
  },

  // ── Integrations: third-party services ───────────────────────────────────
  {
    id: 'integrations',
    label: 'Integrations',
    icon: Plug,
    collapsible: true,
    items: [
      { to: '/integrations',           label: 'Overview',       labelKey: 'admin.nav.overview',        feature: 'third-party' },
      { to: '/settings/email',         label: 'Email',          labelKey: 'admin.nav.email',           feature: 'third-party' },
      { to: '/integrations/recaptcha', label: 'reCAPTCHA',                                            feature: 'third-party' },
      { to: '/integrations/google',    label: 'Google Sign-In', labelKey: 'admin.nav.googleSignIn',    feature: 'third-party' },
      { to: '/integrations/apple',     label: 'Apple Sign-In',  labelKey: 'admin.nav.appleSignIn',     feature: 'third-party' },
      { to: '/integrations/sms',       label: 'SMS',            labelKey: 'admin.nav.sms',             feature: 'third-party' },
    ],
  },

  // ── System: settings, security, monitoring ─────────────────
  {
    id: 'system',
    label: 'Settings', labelKey: 'admin.nav.settingsGroup',
    icon: Settings,
    collapsible: true,
    divided: true,
    items: [
      { to: '/settings',        label: 'General',  labelKey: 'admin.nav.general',  feature: 'system' },
      { to: '/security',        label: 'Security', labelKey: 'admin.nav.security', feature: 'system' },

      { to: '/health',          label: 'System health',  labelKey: 'admin.nav.systemHealth',  feature: 'system', group: 'Monitoring' },
      { to: '/activity',        label: 'User activity',  labelKey: 'admin.nav.userActivity',  feature: 'system', group: 'Monitoring' },
      { to: '/admin-activity',  label: 'Admin activity', labelKey: 'admin.nav.adminActivity', feature: 'system', group: 'Monitoring' },
    ],
  },

  // ── Docs ─────────────────────────────────────────────────────────────────
  {
    id: 'docs',
    label: 'Docs', labelKey: 'admin.nav.docs',
    icon: BookOpen,
    collapsible: true,
    divided: true,
    items: [
      { to: '/docs',           label: 'Overview',        labelKey: 'admin.nav.overview',       feature: 'docs' },
      { to: '/docs/api',       label: 'API Reference',   labelKey: 'admin.nav.apiReference',   feature: 'docs' },
      { to: '/docs/blocks',    label: 'Block Types',     labelKey: 'admin.nav.blockTypes',     feature: 'docs' },
      { to: '/docs/routes',    label: 'Frontend Routes', labelKey: 'admin.nav.frontendRoutes', feature: 'docs' },
      { to: '/docs/database',  label: 'Database',        labelKey: 'admin.nav.database',       feature: 'docs' },
      { to: '/docs/features',  label: 'Features',        labelKey: 'admin.nav.features',       feature: 'docs' },
      { to: '/docs/changelog', label: 'Changelog',       labelKey: 'admin.nav.changelog',      feature: 'docs' },
    ],
  },
];


const WORKSPACES = [
  { id: 'overview', name: 'overview', icon: LayoutDashboard, sources: ['main'], primary: ['/'] },
  { id: 'learning', name: 'learning', icon: GraduationCap, sources: ['learning', 'curriculum', 'ai'],
    primary: ['/learning/studio', '/curriculum/studio', '/curriculum/workflow'] },
  { id: 'people', name: 'people', icon: Users, sources: ['learners', 'chat'],
    primary: ['/users', '/learning/learners', '/chat/reports'] },
  { id: 'commerce', name: 'commerce', icon: ShoppingBag, sources: ['marketplace', 'payments'],
    primary: ['/marketplace/books', '/marketplace/pending', '/payments/orders'] },
  { id: 'engagement', name: 'engagement', icon: Trophy, sources: ['economy-game', 'content-studio'],
    primary: ['/gamification', '/adventure', '/notifications'] },
  { id: 'system', name: 'system', icon: Settings, sources: ['agents', 'integrations', 'system', 'docs'],
    primary: ['/agents/office', '/settings', '/health'] },
];
const TOOL_GROUPS = {
  main: 'overview', learning: 'languageCourses', curriculum: 'schoolCurriculum', ai: 'aiTools',
  learners: 'learnerTools', chat: 'chatTools', marketplace: 'marketplace', payments: 'payments',
  'economy-game': 'gameTools', 'content-studio': 'contentTools', agents: 'agents',
  integrations: 'integrations', system: 'monitoring', docs: 'docs',
};
export const NAV_SECTIONS = WORKSPACES.map(workspace => ({
  id: workspace.id, label: workspace.name, labelKey: `admin.redesign.${workspace.name}`,
  descriptionKey: `admin.redesign.${workspace.name}Description`, icon: workspace.icon,
  collapsible: workspace.id !== 'overview',
  items: TOOL_SECTIONS.flatMap(section => {
    const sourceItems = section.id === 'main'
      ? section.items.filter(item => workspace.id === 'people' ? item.to === '/users' : item.to !== '/users')
      : section.items;
    if (!workspace.sources.includes(section.id) && !(workspace.id === 'people' && section.id === 'main')) return [];
    return sourceItems
      // Courses is an existing redirect to Studio. Keep the URL, remove the duplicate menu entry.
      .filter(item => item.to !== '/learning/courses')
      .map(item => ({ ...item, toolGroup: TOOL_GROUPS[section.id], group: undefined,
        primary: !workspace.id || workspace.id === 'overview' || workspace.primary.includes(item.to),
        ...(item.to === '/learning/studio' ? { aliases: ['/learning/courses'], labelKey: 'admin.redesign.studio' } : {}),
      }));
  }),
}));
export function navLabel(entry, translate = key => key) {
  const value = entry.labelKey ? translate(entry.labelKey) : null;
  return value && value !== entry.labelKey ? value : entry.label;
}
export function canAccessNav(item, features, role) {
  if (item.roles && !item.roles.includes(role)) return false;
  return !item.feature || features === 'all' || (Array.isArray(features) && features.includes(item.feature));
}
export function getVisibleNav(features = null, role) {
  return NAV_SECTIONS.map(section => ({
    ...section, items: section.items.filter(item => canAccessNav(item, features, role)),
  })).filter(section => section.items.length > 0);
}
export function workspaceLink(section) {
  return { to: `/workspace/${section.id}`, label: 'All tools', labelKey: 'admin.redesign.allTools', primary: true };
}
export function findActiveNav(pathname) {
  let match = null;
  for (const section of NAV_SECTIONS) {
    if (pathname === `/workspace/${section.id}` && section.collapsible) return { section, item: workspaceLink(section) };
    for (const item of section.items) {
      for (const path of [item.to, ...(item.aliases || [])]) {
        const hit = path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`);
        if (hit && (!match || path.length > match.length)) match = { section, item, length: path.length };
      }
    }
  }
  return match;
}
export function getSidebarNav(features, role, pathname) {
  const active = findActiveNav(pathname);
  return getVisibleNav(features, role).map(section => ({
    ...section,
    items: [
      ...(section.collapsible ? [workspaceLink(section)] : []),
      ...section.items.filter(item => item.primary || active?.item.to === item.to),
    ],
  }));
}
export function matchesNavQuery(item, section, query, translate = key => key) {
  const needle = query.trim().toLocaleLowerCase();
  return !needle || [navLabel(item, translate), item.label, navLabel(section, translate), item.to,
    translate(`admin.redesign.${item.toolGroup}`)]
    .some(value => value?.toLocaleLowerCase().includes(needle));
}
export function searchNav(query, features = null, role, translate = key => key) {
  if (!query.trim()) return [];
  const needle = query.trim().toLocaleLowerCase();
  return getVisibleNav(features, role).flatMap(section =>
    section.items.filter(item => matchesNavQuery(item, section, query, translate)).map(item => ({
      section, item, rank: navLabel(item, translate).toLocaleLowerCase().startsWith(needle) ? 0 : 1,
    }))
  ).sort((a, b) => a.rank - b.rank);
}
