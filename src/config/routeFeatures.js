// routeFeatures.js — single source of truth: URL path prefix → feature ID.
// Layout.jsx checks this on every navigation and redirects unauthorized users to /.
// Longest prefix wins (sorted below), so /learning/learners beats /learning.

export const ROUTE_FEATURES = [
  // Core admin pages
  { prefix: '/users',                  feature: 'users' },
  { prefix: '/widgets',                feature: 'widgets' },
  { prefix: '/submissions',            feature: 'submissions' },

  // Learning — order matters, more-specific prefixes first
  { prefix: '/learning/learners',      feature: 'learners' },
  { prefix: '/learning/achievements',  feature: 'learners' },
  { prefix: '/learning/speaking',      feature: 'learners' },
  { prefix: '/learners',               feature: 'learners' },
  { prefix: '/learning',               feature: 'learning' },

  // Gamification
  { prefix: '/gamification',           feature: 'gamification' },
  { prefix: '/settings/gamification',  feature: 'gamification' },
  { prefix: '/settings/game',          feature: 'gamification' },

  // AI content
  { prefix: '/ai',                     feature: 'ai' },

  // Payments
  { prefix: '/payments',               feature: 'payments' },

  // Marketplace
  { prefix: '/marketplace',           feature: 'marketplace' },

  // Chat
  { prefix: '/chat',                   feature: 'chat' },

  // Content studio
  { prefix: '/content',                feature: 'content-studio' },
  { prefix: '/notifications',          feature: 'content-studio' },
  { prefix: '/speaking-queue',         feature: 'content-studio' },
  { prefix: '/roleplay-config',        feature: 'content-studio' },
  { prefix: '/i18n',                   feature: 'content-studio' },

  // Third-party
  { prefix: '/integrations',           feature: 'third-party' },
  { prefix: '/settings/email',         feature: 'third-party' },

  // Curriculum
  { prefix: '/curriculum',             feature: 'curriculum' },
  { prefix: '/teacher',                feature: 'curriculum' },

  // Adventure
  { prefix: '/adventure',              feature: 'adventure' },

  // System — admin only
  { prefix: '/activity',               feature: 'system' },
  { prefix: '/admin-activity',         feature: 'system' },
  { prefix: '/health',                 feature: 'system' },
  { prefix: '/agents',                 feature: 'system' },
  { prefix: '/security',               feature: 'system' },
  { prefix: '/settings',               feature: 'system' },

  // Docs
  { prefix: '/docs',                   feature: 'docs' },
]

// Sorted longest-first so specific prefixes win over general ones
const SORTED = [...ROUTE_FEATURES].sort((a, b) => b.prefix.length - a.prefix.length)

export function featureForPath(pathname) {
  for (const { prefix, feature } of SORTED) {
    if (pathname === prefix || pathname.startsWith(prefix + '/')) {
      return feature
    }
  }
  return null // no gate — visible to any authenticated user
}
