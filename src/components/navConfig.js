import {
  Activity, Blocks, BookUser, Clapperboard, BookOpen,
  CreditCard, GraduationCap, HeartPulse, Inbox, Map as MapIcon,
  LayoutDashboard, MessagesSquare, PlayCircle, ScrollText, Settings,
  ShieldCheck, Sparkles, Trophy, Users, Bot,
  Mail, ShieldAlert, Smartphone, Globe, Ban, ShoppingBag } from 'lucide-react';

/**
 * Single source of truth for admin navigation.
 * Sidebar renders it, Header uses it for the breadcrumb.
 *
 * Section types:
 *   (default)          plain links with icons
 *   collapsible: true  expandable group; child links show no icons
 *   divided: true      plain links below a hairline divider
 */
export const NAV_SECTIONS = [
  {
    id: 'main',
    items: [
      { to: '/my-content', label: 'My Content', labelKey: 'admin.nav.myContent', icon: BookOpen, roles: ['teacher'] },
      { to: '/', label: 'Dashboard', labelKey: 'admin.nav.dashboard', icon: LayoutDashboard },
      { to: '/users', label: 'Users', labelKey: 'admin.nav.users', icon: Users, feature: 'users' },
    ],
  },
  {
    id: 'learning',
    feature: 'learning',
    label: 'Learning', labelKey: 'admin.nav.learning',
    icon: GraduationCap,
    collapsible: true,
    items: [
      { to: '/learning', label: 'Dashboard', labelKey: 'admin.nav.dashboard' },
      { to: '/learning/studio', label: 'Studio', labelKey: 'admin.nav.studio' },
      { to: '/learning/learners', label: 'All learners', labelKey: 'admin.nav.allLearners' },
      { to: '/learning/achievements', label: 'Achievements', labelKey: 'admin.nav.achievements' },
      { to: '/learning/speaking', label: 'Speaking queue', labelKey: 'admin.nav.speakingQueue' },
      { to: '/learning/clips', label: 'Hear it clips', labelKey: 'admin.nav.hearItClips' },
      { to: '/learning/clip-pipeline', label: 'Clip Pipeline', icon: PlayCircle, roles: ['admin', 'developer'] },
      { to: '/content/radio', label: 'DuoRadio', labelKey: 'admin.nav.duoRadio' },
      { to: '/roleplay-config', label: 'AI roleplay', labelKey: 'admin.nav.aiRoleplay' },
      { to: '/ai', label: 'AI Content', labelKey: 'admin.nav.aiContent' },
    ],
  },
  {
    feature: 'gamification',
    id: 'economy-game',
    label: 'Economy & Game', labelKey: 'admin.nav.economyGame',
    icon: Trophy,
    collapsible: true,
    items: [
      { to: '/gamification/xp',           label: 'Rewards (master)',      labelKey: 'admin.nav.rewardsMaster', group: 'Economy' },
      { to: '/gamification/gems',         label: 'Gems',                  labelKey: 'admin.nav.gems',          group: 'Economy' },
      { to: '/settings/game',             label: 'Hearts & life',         labelKey: 'admin.nav.heartsLife',    group: 'Economy', icon: HeartPulse },
      { to: '/gamification/streaks',      label: 'Streaks',               labelKey: 'admin.nav.streaks',       group: 'Economy' },
      { to: '/adventure/avatars/manage',  label: 'Shop pricing',          labelKey: 'admin.nav.avatarShop',    group: 'Economy' },

      { to: '/adventure',                 label: 'Adventure — locations', labelKey: 'admin.nav.locations',        group: 'Content' },
      { to: '/adventure/quests',          label: 'Adventure — quests',    labelKey: 'admin.nav.quests',           group: 'Content' },
      { to: '/gamification/quests',       label: 'Daily quests',          labelKey: 'admin.nav.dailyQuests',      group: 'Content' },
      { to: '/adventure/avatars',         label: 'Avatars & cosmetics',   labelKey: 'admin.nav.avatarsCosmetics', group: 'Content' },

      { to: '/gamification',              label: 'Overview',              labelKey: 'admin.nav.overview',         group: 'Players' },
      { to: '/gamification/leaderboard',  label: 'Leaderboard',           labelKey: 'admin.nav.leaderboard',      group: 'Players' },
      { to: '/adventure/analytics',       label: 'Adventure — analytics', labelKey: 'admin.nav.analytics',        group: 'Players' },

      { to: '/settings/gamification',     label: 'Game settings',         labelKey: 'admin.nav.gameSettings',     group: 'Settings' },
    ],
  },
  {
    id: 'marketplace',
    feature: 'marketplace',
    label: 'Marketplace', labelKey: 'admin.nav.marketplace',
    icon: ShoppingBag,
    collapsible: true,
    items: [
      { to: '/marketplace', label: 'Overview', labelKey: 'admin.nav.overview' },
      { to: '/marketplace/pending', label: 'Pending review', labelKey: 'admin.nav.pendingReview' },
      { to: '/marketplace/applications', label: 'Teacher applications', labelKey: 'admin.nav.teacherApplications' },
      { to: '/marketplace/analytics', label: 'Analytics', labelKey: 'admin.nav.analytics' },
      { to: '/marketplace/featured', label: 'Featured', labelKey: 'admin.nav.featured' },
      { to: '/marketplace/revenue', label: 'Revenue', labelKey: 'admin.nav.revenue' },
      { to: '/marketplace/refunds', label: 'Orders & refunds', labelKey: 'admin.nav.ordersRefunds' },
      { to: '/marketplace/books', label: 'All books', labelKey: 'admin.nav.allBooks' },
      { to: '/marketplace/coupons', label: 'Coupons', labelKey: 'admin.nav.coupons' },
      { to: '/marketplace/bundles', label: 'Bundles', labelKey: 'admin.nav.bundles' },
      { to: '/marketplace/storefront', label: 'Storefront', labelKey: 'admin.nav.storefront' },
      { to: '/marketplace/creators', label: 'Creators', labelKey: 'admin.nav.creators' },
      { to: '/marketplace/earnings', label: 'Earnings', labelKey: 'admin.nav.earnings' },
      { to: '/marketplace/profile', label: 'My profile', labelKey: 'admin.nav.myProfile' },
      { to: '/marketplace/settings', label: 'Settings', labelKey: 'admin.nav.settings' },
    ],
  },
  {
    feature: 'payments',
    id: 'payments',
    label: 'Payments', labelKey: 'admin.nav.payments',
    icon: CreditCard,
    collapsible: true,
    items: [
      { to: '/payments', label: 'Revenue', labelKey: 'admin.nav.revenue' },
      { to: '/payments/orders', label: 'Orders', labelKey: 'admin.nav.orders' },
      { to: '/payments/access', label: 'Access', labelKey: 'admin.nav.access' },
      { to: '/payments/settings', label: 'Settings', labelKey: 'admin.nav.settings' },
    ],
  },
  {
    feature: 'chat',
    id: 'chat',
    label: 'Chat', labelKey: 'admin.nav.chat',
    icon: MessagesSquare,
    collapsible: true,
    items: [
      { to: '/chat', label: 'Overview', labelKey: 'admin.nav.overview' },
      { to: '/chat/conversations', label: 'Conversations', labelKey: 'admin.nav.conversations' },
      { to: '/chat/messages', label: 'Search messages', labelKey: 'admin.nav.searchMessages' },
      { to: '/chat/reports', label: 'Reports', labelKey: 'admin.nav.reports' },
      { to: '/chat/bans', label: 'Bans', labelKey: 'admin.nav.bans' },
    ],
  },
  {
    id: 'content-studio',
    feature: 'content-studio',
    label: 'Pages & Content', labelKey: 'admin.nav.pagesContent',
    icon: Clapperboard,
    collapsible: true,
    items: [
      { to: '/content/pages',      label: 'Content pages', labelKey: 'admin.nav.contentPages' },
      { to: '/notifications', label: 'Push notifications', labelKey: 'admin.nav.pushNotifications' },
      { to: '/i18n', label: 'Translations', labelKey: 'admin.nav.i18n' },
    ],
  },
  {
    feature: 'third-party',
    id: 'third-party',
    label: 'Third-party', labelKey: 'admin.nav.thirdParty',
    collapsible: true,
    icon: Blocks,
    divided: true,
    items: [
      { to: '/integrations', label: 'Overview', labelKey: 'admin.nav.overview', icon: Blocks },
      { to: '/settings/email', label: 'Email', labelKey: 'admin.nav.email', icon: Mail },
      { to: '/integrations/recaptcha', label: 'reCAPTCHA', icon: ShieldAlert },
      { to: '/integrations/google', label: 'Google Sign-In', labelKey: 'admin.nav.googleSignIn', icon: Globe },
      { to: '/integrations/apple', label: 'Apple Sign-In', labelKey: 'admin.nav.appleSignIn', icon: Smartphone },
      { to: '/integrations/sms', label: 'SMS', labelKey: 'admin.nav.sms', icon: Smartphone },
    ],
  },
  {
    id: 'curriculum',
    feature: 'curriculum',
    label: 'School Curriculum', labelKey: 'admin.nav.schoolCurriculum',
    icon: GraduationCap,
    collapsible: true,
    divided: true,
    dynamicTree: true,
    items: [
      { to: '/curriculum',           label: 'Overview', labelKey: 'admin.nav.overview' },
      { to: '/curriculum/stages',    label: 'Stages', labelKey: 'admin.nav.stages' },
      { to: '/curriculum/grades',    label: 'Grades', labelKey: 'admin.nav.grades' },
      { to: '/curriculum/branches',  label: 'Branches', labelKey: 'admin.nav.branches' },
      { to: '/curriculum/subjects',  label: 'Subjects', labelKey: 'admin.nav.subjects' },
      { to: '/curriculum/terms',     label: 'Terms', labelKey: 'admin.nav.terms' },
      { to: '/curriculum/units',     label: 'Units', labelKey: 'admin.nav.units' },
      { to: '/curriculum/studio',   label: 'Lesson studio', labelKey: 'admin.nav.lessonStudio' },
      { to: '/curriculum/lessons',   label: 'Lessons list', labelKey: 'admin.nav.lessonsList' },
      { to: '/curriculum/skills',    label: 'Skills', labelKey: 'admin.nav.skills' },
      { to: '/curriculum/items',     label: 'Item bank', labelKey: 'admin.nav.itemBank' },
      { to: '/curriculum/assessments',  label: 'Mock exams', labelKey: 'admin.nav.mockExams' },
      { to: '/curriculum/workflow',     label: 'Workflow', labelKey: 'admin.nav.workflow' },
      { to: '/curriculum/schools',      label: 'Schools', labelKey: 'admin.nav.schools' },
    ],
  },
  {
    feature: 'system',
    id: 'system',
    label: 'Settings', labelKey: 'admin.nav.settingsGroup',
    icon: Settings,
    collapsible: true,
    items: [
      { to: '/settings', label: 'General', labelKey: 'admin.nav.general', icon: Settings },
      { to: '/security', label: 'Security', labelKey: 'admin.nav.security', icon: ShieldCheck },
      { to: '/health', label: 'System health', labelKey: 'admin.nav.systemHealth', icon: HeartPulse },
      { to: '/activity', label: 'User activity', labelKey: 'admin.nav.userActivity', icon: Activity },
      { to: '/admin-activity', label: 'Admin activity', labelKey: 'admin.nav.adminActivity', icon: ScrollText },
    ],
  },
  {
    feature: 'system',
    id: 'agents',
    label: 'Agents',
    icon: Bot,
    collapsible: true,
    items: [
      { to: '/agents/office', label: 'Office', icon: Bot },
    ],
  },
  {
    id: 'docs',
    feature: 'docs',
    label: 'Docs', labelKey: 'admin.nav.docs',
    icon: BookOpen,
    collapsible: true,
    divided: true,
    items: [
      { to: '/docs',          label: 'Overview', labelKey: 'admin.nav.overview' },
      { to: '/docs/api',      label: 'API Reference', labelKey: 'admin.nav.apiReference' },
      { to: '/docs/blocks',   label: 'Block Types', labelKey: 'admin.nav.blockTypes' },
      { to: '/docs/routes',   label: 'Frontend Routes', labelKey: 'admin.nav.frontendRoutes' },
      { to: '/docs/database', label: 'Database', labelKey: 'admin.nav.database' },
      { to: '/docs/features', label: 'Features', labelKey: 'admin.nav.features' },
      { to: '/docs/changelog', label: 'Changelog', labelKey: 'admin.nav.changelog' },
    ],
  },

];

/**
 * The nav entry for a pathname, using the longest matching route.
 * "/settings/gamification" resolves to Gamification › Settings, not System › Settings,
 * and "/learning/courses/42/edit" still highlights Courses.
 */
export function findActiveNav(pathname) {
  let match = null;

  for (const section of NAV_SECTIONS) {
    for (const item of section.items) {
      const hit =
        item.to === '/'
          ? pathname === '/'
          : pathname === item.to || pathname.startsWith(`${item.to}/`);

      if (hit && (!match || item.to.length > match.item.to.length)) {
        match = { section, item };
      }
    }
  }

  return match;
}

/** Pages matching a query, best matches first (label prefix, label, section, then path). */
export function searchNav(query, features = null) {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const canSee = (obj) => {
    if (!obj.feature) return true;
    if (features === null) return false;
    if (features === 'all') return true;
    return Array.isArray(features) && features.includes(obj.feature);
  };
  const results = [];

  for (const section of NAV_SECTIONS) {
    if (!canSee(section)) continue;
    for (const item of section.items) {
      if (!canSee(item)) continue;
      const label = item.label.toLowerCase();
      let rank = -1;

      if (label.startsWith(q)) rank = 0;
      else if (label.includes(q)) rank = 1;
      else if (section.label?.toLowerCase().includes(q)) rank = 2;
      else if (item.to.toLowerCase().includes(q)) rank = 3;

      if (rank >= 0) results.push({ section, item, rank });
    }
  }

  return results.sort((a, b) => a.rank - b.rank);
}