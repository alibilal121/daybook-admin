import { Activity, BookOpen, BookText, BookUser, Bot, Clapperboard, Compass, CreditCard, GraduationCap, LayoutDashboard, Library, LifeBuoy, MessagesSquare, Plug, Settings, ShoppingBag, Trophy, Users } from 'lucide-react';
export const NAV_GROUPS = [{
  "id": "home",
  "modules": [{
    "id": "dashboard",
    "label": "Dashboard",
    "labelKey": "admin.nav.dashboard",
    "icon": LayoutDashboard,
    "to": "/",
    "feature": null,
    "landingLabel": "Dashboard",
    "landingKey": "admin.nav.dashboard"
  }, {
    "id": "my-content",
    "label": "My Content",
    "labelKey": "admin.nav.myContent",
    "icon": BookOpen,
    "to": "/my-content",
    "feature": null,
    "roles": ["teacher"],
    "landingLabel": "My Content",
    "landingKey": "admin.nav.myContent"
  }]
}, {
  "id": "people",
  "label": "People",
  "labelKey": "admin.nav.v2.people",
  "modules": [{
    "id": "users",
    "label": "Users",
    "labelKey": "admin.nav.users",
    "icon": Users,
    "to": "/users",
    "feature": "users",
    "landingLabel": "Users",
    "landingKey": "admin.nav.users"
  }, {
    "id": "learners",
    "label": "Learners",
    "labelKey": "admin.nav.v2.learners",
    "icon": BookUser,
    "to": "/learning/learners",
    "feature": "learners",
    "landingLabel": "All learners",
    "landingKey": "admin.nav.allLearners"
  }]
}, {
  "id": "content",
  "label": "Content",
  "labelKey": "admin.nav.v2.content",
  "modules": [{
    "id": "learning",
    "label": "Language courses",
    "labelKey": "admin.nav.v2.language_courses",
    "icon": GraduationCap,
    "to": "/learning",
    "feature": "learning",
    "items": [{
      "label": "Studio",
      "labelKey": "admin.nav.studio",
      "feature": "learning",
      "to": "/learning/studio",
      "id": "learning-studio"
    }, {
      "label": "Hear it clips",
      "labelKey": "admin.nav.hearItClips",
      "feature": "learning",
      "to": "/learning/clips",
      "alsoActive": ["/learning/clip-pipeline"],
      "id": "learning-clips"
    }, {
      "label": "DuoRadio",
      "labelKey": "admin.nav.duoRadio",
      "feature": "content-studio",
      "to": "/content/radio",
      "id": "content-radio"
    }, {
      "label": "Speaking review",
      "labelKey": "admin.nav.speakingQueue",
      "feature": "learning",
      "to": "/learning/speaking",
      "alsoActive": ["/speaking-queue"],
      "id": "learning-speaking"
    }, {
      "label": "AI roleplay",
      "feature": "content-studio",
      "to": "/roleplay-config",
      "labelKey": "admin.nav.v2.ai_roleplay",
      "id": "roleplay-config"
    }, {
      "label": "Analytics",
      "feature": "learning",
      "to": "/learning/analytics",
      "labelKey": "admin.nav.analytics",
      "id": "learning-analytics"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }, {
    "id": "curriculum",
    "label": "School curriculum",
    "labelKey": "admin.nav.v2.school_curriculum",
    "icon": Library,
    "to": "/curriculum",
    "feature": "curriculum",
    "items": [{
      "id": "curriculum-reviews",
      "to": "/curriculum/written-reviews",
      "label": "Reviews",
      "labelKey": "admin.nav.v2.reviews",
      "tabs": [{
        "label": "Lesson answers",
        "feature": "curriculum",
        "to": "/curriculum/written-reviews",
        "labelKey": "admin.nav.v2.lesson_answers"
      }, {
        "label": "Workflow",
        "labelKey": "admin.nav.workflow",
        "feature": "curriculum",
        "to": "/curriculum/workflow"
      }],
      "feature": "curriculum"
    }, {
      "id": "curriculum-structure",
      "to": "/curriculum/stages",
      "label": "Structure",
      "labelKey": "admin.nav.v2.structure",
      "tabs": [{
        "label": "Stages",
        "labelKey": "admin.nav.stages",
        "feature": "curriculum",
        "to": "/curriculum/stages"
      }, {
        "label": "Grades",
        "labelKey": "admin.nav.grades",
        "feature": "curriculum",
        "to": "/curriculum/grades"
      }, {
        "label": "Branches",
        "labelKey": "admin.nav.branches",
        "feature": "curriculum",
        "to": "/curriculum/branches"
      }, {
        "label": "Subjects",
        "labelKey": "admin.nav.subjects",
        "feature": "curriculum",
        "to": "/curriculum/subjects"
      }, {
        "label": "Terms",
        "labelKey": "admin.nav.terms",
        "feature": "curriculum",
        "to": "/curriculum/terms"
      }, {
        "label": "Units",
        "labelKey": "admin.nav.units",
        "feature": "curriculum",
        "to": "/curriculum/units"
      }],
      "feature": "curriculum"
    }, {
      "label": "Lesson studio",
      "labelKey": "admin.nav.lessonStudio",
      "feature": "curriculum",
      "to": "/curriculum/studio",
      "id": "curriculum-studio"
    }, {
      "id": "curriculum-library",
      "to": "/curriculum/lessons",
      "label": "Content library",
      "labelKey": "admin.nav.v2.content_library",
      "tabs": [{
        "label": "Lessons list",
        "labelKey": "admin.nav.lessonsList",
        "feature": "curriculum",
        "to": "/curriculum/lessons"
      }, {
        "label": "Item bank",
        "labelKey": "admin.nav.itemBank",
        "feature": "curriculum",
        "to": "/curriculum/items"
      }, {
        "label": "Skills",
        "labelKey": "admin.nav.skills",
        "feature": "curriculum",
        "to": "/curriculum/skills"
      }, {
        "label": "Mock exams",
        "labelKey": "admin.nav.mockExams",
        "feature": "curriculum",
        "to": "/curriculum/assessments"
      }],
      "feature": "curriculum"
    }, {
      "id": "curriculum-schools",
      "to": "/curriculum/schools",
      "label": "Schools & teachers",
      "labelKey": "admin.nav.v2.schools_teachers",
      "tabs": [{
        "label": "Schools",
        "labelKey": "admin.nav.schools",
        "feature": "curriculum",
        "to": "/curriculum/schools"
      }, {
        "label": "Teacher dashboard",
        "feature": "curriculum",
        "to": "/teacher",
        "labelKey": "admin.nav.v2.teacher_dashboard"
      }],
      "feature": "curriculum"
    }],
    "browseTree": true,
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }, {
    "id": "content-studio",
    "label": "App content",
    "labelKey": "admin.nav.v2.app_content",
    "icon": Clapperboard,
    "to": "/content/pages",
    "feature": "content-studio",
    "tabs": [{
      "label": "Content pages",
      "labelKey": "admin.nav.contentPages",
      "feature": "content-studio",
      "to": "/content/pages"
    }, {
      "label": "Push notifications",
      "labelKey": "admin.nav.pushNotifications",
      "feature": "content-studio",
      "to": "/notifications"
    }, {
      "label": "Translations",
      "labelKey": "admin.nav.i18n",
      "feature": "content-studio",
      "to": "/i18n"
    }],
    "landingLabel": "Content pages",
    "landingKey": "admin.nav.contentPages"
  }]
}, {
  "id": "engagement",
  "label": "Engagement",
  "labelKey": "admin.nav.v2.engagement",
  "modules": [{
    "id": "economy-game",
    "label": "Economy & game",
    "labelKey": "admin.nav.v2.economy_game",
    "icon": Trophy,
    "to": "/gamification",
    "feature": "gamification",
    "items": [{
      "id": "economy",
      "to": "/gamification/xp",
      "label": "Economy",
      "labelKey": "admin.nav.v2.economy",
      "tabs": [{
        "label": "Rewards (master)",
        "labelKey": "admin.nav.rewardsMaster",
        "feature": "gamification",
        "to": "/gamification/xp"
      }, {
        "label": "Gems",
        "labelKey": "admin.nav.gems",
        "feature": "gamification",
        "to": "/gamification/gems"
      }, {
        "label": "Streaks",
        "labelKey": "admin.nav.streaks",
        "feature": "gamification",
        "to": "/gamification/streaks"
      }, {
        "label": "Hearts & life",
        "labelKey": "admin.nav.heartsLife",
        "feature": "gamification",
        "to": "/settings/game"
      }],
      "feature": "gamification"
    }, {
      "id": "competition",
      "to": "/gamification/quests",
      "label": "Competition",
      "labelKey": "admin.nav.v2.competition",
      "tabs": [{
        "label": "Daily quests",
        "labelKey": "admin.nav.dailyQuests",
        "feature": "gamification",
        "to": "/gamification/quests"
      }, {
        "label": "Leaderboard",
        "labelKey": "admin.nav.leaderboard",
        "feature": "gamification",
        "to": "/gamification/leaderboard"
      }, {
        "label": "Achievements",
        "labelKey": "admin.nav.achievements",
        "feature": "gamification",
        "to": "/gamification/achievements"
      }],
      "feature": "gamification"
    }, {
      "label": "Game settings",
      "labelKey": "admin.nav.gameSettings",
      "feature": "gamification",
      "to": "/settings/gamification",
      "id": "settings-gamification"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }, {
    "id": "adventure",
    "label": "Adventure",
    "labelKey": "admin.nav.v2.adventure",
    "icon": Compass,
    "to": "/adventure",
    "feature": "adventure",
    "tabs": [{
      "label": "Locations",
      "feature": "adventure",
      "to": "/adventure",
      "labelKey": "admin.nav.v2.locations"
    }, {
      "label": "Quests",
      "labelKey": "admin.nav.quests",
      "feature": "adventure",
      "to": "/adventure/quests"
    }, {
      "label": "Avatars & cosmetics",
      "labelKey": "admin.nav.avatarsCosmetics",
      "feature": "adventure",
      "to": "/adventure/avatars"
    }, {
      "label": "Shop pricing",
      "labelKey": "admin.nav.avatarShop",
      "feature": "adventure",
      "to": "/adventure/avatars/manage"
    }, {
      "label": "Analytics",
      "labelKey": "admin.nav.analytics",
      "feature": "adventure",
      "to": "/adventure/analytics"
    }],
    "landingLabel": "Locations",
    "landingKey": null
  }]
}, {
  "id": "commerce",
  "label": "Commerce",
  "labelKey": "admin.nav.v2.commerce",
  "modules": [{
    "id": "payments",
    "label": "Payments",
    "labelKey": "admin.nav.v2.payments",
    "icon": CreditCard,
    "to": "/payments",
    "feature": "payments",
    "items": [{
      "label": "Payments to review",
      "feature": "payments",
      "to": "/payments/manual",
      "labelKey": "admin.nav.v2.payments_to_review",
      "id": "payments-manual"
    }, {
      "id": "payments-orders",
      "to": "/payments/orders",
      "label": "Orders & refunds",
      "labelKey": "admin.nav.ordersRefunds",
      "tabs": [{
        "label": "Orders",
        "labelKey": "admin.nav.orders",
        "feature": "payments",
        "to": "/payments/orders"
      }, {
        "label": "Pro refunds",
        "feature": "payments",
        "to": "/payments/refunds",
        "labelKey": "admin.nav.v2.pro_refunds"
      }, {
        "label": "Apple purchases",
        "feature": "payments",
        "to": "/payments/apple",
        "labelKey": "admin.nav.v2.apple_purchases"
      }],
      "feature": "payments"
    }, {
      "id": "payments-subscriptions",
      "to": "/payments/subscribers",
      "label": "Subscriptions",
      "labelKey": "admin.nav.v2.subscriptions",
      "tabs": [{
        "label": "Subscribers",
        "feature": "payments",
        "to": "/payments/subscribers",
        "labelKey": "admin.nav.v2.subscribers"
      }, {
        "label": "Pro plans",
        "feature": "payments",
        "to": "/payments/plans",
        "labelKey": "admin.nav.v2.pro_plans"
      }, {
        "label": "Access",
        "labelKey": "admin.nav.access",
        "feature": "payments",
        "to": "/payments/access"
      }],
      "feature": "payments"
    }, {
      "id": "payments-settings",
      "to": "/payments/methods",
      "label": "Payment settings",
      "labelKey": "admin.nav.v2.payment_settings",
      "tabs": [{
        "label": "Pay methods",
        "feature": "payments",
        "to": "/payments/methods",
        "labelKey": "admin.nav.v2.pay_methods"
      }, {
        "label": "Settings",
        "labelKey": "admin.nav.settings",
        "feature": "payments",
        "to": "/payments/settings"
      }],
      "feature": "payments"
    }],
    "landingLabel": "Revenue",
    "landingKey": "admin.nav.revenue"
  }, {
    "id": "marketplace",
    "label": "Marketplace",
    "labelKey": "admin.nav.v2.marketplace",
    "icon": ShoppingBag,
    "to": "/marketplace",
    "feature": "marketplace",
    "items": [{
      "id": "market-approvals",
      "to": "/marketplace/pending",
      "label": "Approvals",
      "labelKey": "admin.nav.v2.approvals",
      "tabs": [{
        "label": "Pending review",
        "labelKey": "admin.nav.pendingReview",
        "feature": "marketplace",
        "to": "/marketplace/pending"
      }, {
        "label": "Teacher applications",
        "labelKey": "admin.nav.teacherApplications",
        "feature": "marketplace",
        "to": "/marketplace/applications"
      }],
      "feature": "marketplace"
    }, {
      "id": "market-catalogue",
      "to": "/marketplace/books",
      "label": "Catalogue",
      "labelKey": "admin.nav.v2.catalogue",
      "tabs": [{
        "label": "All books",
        "labelKey": "admin.nav.allBooks",
        "feature": "marketplace",
        "to": "/marketplace/books"
      }, {
        "label": "Featured",
        "labelKey": "admin.nav.featured",
        "feature": "marketplace",
        "to": "/marketplace/featured"
      }, {
        "label": "Bundles",
        "labelKey": "admin.nav.bundles",
        "feature": "marketplace",
        "to": "/marketplace/bundles"
      }, {
        "label": "Coupons",
        "labelKey": "admin.nav.coupons",
        "feature": "marketplace",
        "to": "/marketplace/coupons"
      }, {
        "label": "Storefront",
        "labelKey": "admin.nav.storefront",
        "feature": "marketplace",
        "to": "/marketplace/storefront"
      }],
      "feature": "marketplace"
    }, {
      "id": "market-sales",
      "to": "/marketplace/revenue",
      "label": "Sales",
      "labelKey": "admin.nav.v2.sales",
      "tabs": [{
        "label": "Revenue",
        "labelKey": "admin.nav.revenue",
        "feature": "marketplace",
        "to": "/marketplace/revenue"
      }, {
        "label": "Orders & refunds",
        "labelKey": "admin.nav.ordersRefunds",
        "feature": "marketplace",
        "to": "/marketplace/refunds"
      }, {
        "label": "Analytics",
        "labelKey": "admin.nav.analytics",
        "feature": "marketplace",
        "to": "/marketplace/analytics"
      }],
      "feature": "marketplace"
    }, {
      "id": "market-creators",
      "to": "/marketplace/creators",
      "label": "Creators",
      "labelKey": "admin.nav.creators",
      "tabs": [{
        "label": "Creators",
        "labelKey": "admin.nav.creators",
        "feature": "marketplace",
        "to": "/marketplace/creators"
      }, {
        "label": "Earnings",
        "labelKey": "admin.nav.earnings",
        "feature": "marketplace",
        "to": "/marketplace/earnings"
      }, {
        "label": "My profile",
        "labelKey": "admin.nav.myProfile",
        "feature": "marketplace",
        "to": "/marketplace/profile"
      }],
      "feature": "marketplace"
    }, {
      "label": "Marketplace settings",
      "labelKey": "admin.nav.v2.marketplace_settings",
      "feature": "marketplace",
      "to": "/marketplace/settings",
      "id": "marketplace-settings"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }]
}, {
  "id": "community",
  "label": "Community",
  "labelKey": "admin.nav.v2.community",
  "modules": [{
    "id": "support",
    "label": "Support",
    "labelKey": "admin.nav.v2.support",
    "icon": LifeBuoy,
    "to": "/support",
    "feature": "chat",
    "tabs": [{
      "label": "Inbox",
      "feature": "chat",
      "to": "/support",
      "labelKey": "admin.nav.v2.inbox"
    }, {
      "label": "Contributions & gifts",
      "feature": "chat",
      "to": "/support/contributions",
      "labelKey": "admin.nav.v2.contributions_gifts"
    }, {
      "label": "Settings",
      "feature": "chat",
      "to": "/support/settings",
      "labelKey": "admin.nav.settings"
    }],
    "landingLabel": "Inbox",
    "landingKey": null
  }, {
    "id": "chat",
    "label": "Chat",
    "labelKey": "admin.nav.v2.chat",
    "icon": MessagesSquare,
    "to": "/chat",
    "feature": "chat",
    "tabs": [{
      "label": "Overview",
      "labelKey": "admin.nav.overview",
      "feature": "chat",
      "to": "/chat"
    }, {
      "label": "Reports",
      "labelKey": "admin.nav.reports",
      "feature": "chat",
      "to": "/chat/reports"
    }, {
      "label": "Conversations",
      "labelKey": "admin.nav.conversations",
      "feature": "chat",
      "to": "/chat/conversations"
    }, {
      "label": "Search messages",
      "labelKey": "admin.nav.searchMessages",
      "feature": "chat",
      "to": "/chat/messages"
    }, {
      "label": "Bans",
      "labelKey": "admin.nav.bans",
      "feature": "chat",
      "to": "/chat/bans"
    }, {
      "label": "User blocks",
      "feature": "chat",
      "to": "/chat/blocks",
      "labelKey": "admin.nav.v2.user_blocks"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }]
}, {
  "id": "platform",
  "label": "Platform",
  "labelKey": "admin.nav.v2.platform",
  "modules": [{
    "id": "integrations",
    "label": "Integrations",
    "labelKey": "admin.nav.v2.integrations",
    "icon": Plug,
    "to": "/integrations",
    "feature": "third-party",
    "tabs": [{
      "label": "Overview",
      "labelKey": "admin.nav.overview",
      "feature": "third-party",
      "to": "/integrations"
    }, {
      "label": "Email",
      "labelKey": "admin.nav.email",
      "feature": "third-party",
      "to": "/settings/email"
    }, {
      "label": "SMS",
      "labelKey": "admin.nav.sms",
      "feature": "third-party",
      "to": "/integrations/sms"
    }, {
      "label": "Google Sign-In",
      "labelKey": "admin.nav.googleSignIn",
      "feature": "third-party",
      "to": "/integrations/google"
    }, {
      "label": "Apple Sign-In",
      "labelKey": "admin.nav.appleSignIn",
      "feature": "third-party",
      "to": "/integrations/apple"
    }, {
      "label": "reCAPTCHA",
      "feature": "third-party",
      "to": "/integrations/recaptcha",
      "labelKey": "admin.nav.v2.recaptcha"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }, {
    "id": "system",
    "label": "Settings",
    "labelKey": "admin.nav.settings",
    "icon": Settings,
    "to": "/settings/ai",
    "feature": "system",
    "landingLabel": "AI providers",
    "landingKey": "admin.nav.v2.ai_providers",
    "roles": ["admin", "developer"]
  }, {
    "id": "monitoring",
    "label": "Monitoring",
    "labelKey": "admin.nav.v2.monitoring",
    "icon": Activity,
    "to": "/health",
    "feature": "system",
    "tabs": [{
      "label": "System health",
      "labelKey": "admin.nav.systemHealth",
      "feature": "system",
      "to": "/health"
    }, {
      "label": "User activity",
      "labelKey": "admin.nav.userActivity",
      "feature": "system",
      "to": "/activity"
    }, {
      "label": "Admin activity",
      "labelKey": "admin.nav.adminActivity",
      "feature": "system",
      "to": "/admin-activity"
    }],
    "landingLabel": "System health",
    "landingKey": "admin.nav.systemHealth"
  }, {
    "id": "agents",
    "label": "Agents",
    "labelKey": "admin.nav.v2.agents",
    "icon": Bot,
    "to": "/agents/office",
    "feature": "system",
    "roles": ["admin", "developer"],
    "landingLabel": "Agents",
    "landingKey": null
  }, {
    "id": "docs",
    "label": "Docs",
    "labelKey": "admin.nav.v2.docs",
    "icon": BookText,
    "to": "/docs",
    "feature": "docs",
    "tabs": [{
      "label": "Overview",
      "labelKey": "admin.nav.overview",
      "feature": "docs",
      "to": "/docs"
    }, {
      "label": "API Reference",
      "labelKey": "admin.nav.apiReference",
      "feature": "docs",
      "to": "/docs/api"
    }, {
      "label": "Block Types",
      "labelKey": "admin.nav.blockTypes",
      "feature": "docs",
      "to": "/docs/blocks"
    }, {
      "label": "Frontend Routes",
      "labelKey": "admin.nav.frontendRoutes",
      "feature": "docs",
      "to": "/docs/routes"
    }, {
      "label": "Database",
      "labelKey": "admin.nav.database",
      "feature": "docs",
      "to": "/docs/database"
    }, {
      "label": "Features",
      "labelKey": "admin.nav.features",
      "feature": "docs",
      "to": "/docs/features"
    }, {
      "label": "Changelog",
      "labelKey": "admin.nav.changelog",
      "feature": "docs",
      "to": "/docs/changelog"
    }],
    "landingLabel": "Overview",
    "landingKey": "admin.nav.overview"
  }]
}];
export const NAV_SECTIONS = NAV_GROUPS.flatMap(g => g.modules);
export function navLabel(entry, t) {
  return entry.labelKey ? t(entry.labelKey) : entry.label || '';
}
function allowed(entry, {
  features = null,
  role
} = {}) {
  return (!entry.roles || !role || entry.roles.includes(role)) && (!entry.feature || features === 'all' || Array.isArray(features) && features.includes(entry.feature));
}
export function canSee(entry, ctx = {}) {
  if (entry.roles && ctx.role && !entry.roles.includes(ctx.role)) return false;
  if (entry.tabs) return entry.tabs.some(t => canSee({
    ...t,
    feature: t.feature || entry.feature,
    roles: t.roles || entry.roles
  }, ctx));
  if (entry.items) return allowed(entry, ctx) || entry.items.some(r => canSee({
    ...r,
    feature: r.feature || entry.feature,
    roles: r.roles || entry.roles
  }, ctx));
  return allowed(entry, ctx);
}
export function firstVisible(entry, ctx) {
  if (entry.tabs) return entry.tabs.find(t => canSee({
    ...t,
    feature: t.feature || entry.feature,
    roles: t.roles || entry.roles
  }, ctx))?.to;
  return allowed(entry, ctx) ? entry.to : null;
}
const links = [];
function index(section, item, tab, tabs) {
  const target = tab || item;
  const entry = {
    ...target,
    feature: target.feature || item.feature || section.feature,
    roles: target.roles || item.roles || section.roles
  };
  const link = {
    section,
    item,
    tab,
    tabs,
    entry,
    to: target.to
  };
  links.push(link);
  for (const alias of target.alsoActive || []) links.push({
    ...link,
    to: alias,
    alias: true
  });
}
for (const section of NAV_SECTIONS) {
  if (section.tabs) for (const tab of section.tabs) index(section, section, tab, section.tabs);else {
    index(section, section, null, null);
    for (const item of section.items || []) if (item.tabs) for (const tab of item.tabs) index(section, item, tab, item.tabs);else index(section, item, null, null);
  }
}
export const NAV_LINKS = links;
const clean = p => p.split('?')[0].replace(/\/$/, '') || '/';
export function findActiveNav(pathname) {
  const path = clean(pathname);
  let match = null;
  for (const link of NAV_LINKS) {
    const hit = link.to === '/' ? path === '/' : path === link.to || path.startsWith(link.to + '/');
    if (hit && (!match || link.to.length > match.to.length)) match = link;
  }
  return match;
}
export function searchNav(query, ctx = {}) {
  if (ctx === null || ctx === 'all' || Array.isArray(ctx)) ctx = {
    features: ctx
  };
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  const text = e => [e.label, ctx.t ? navLabel(e, ctx.t) : ''].filter(Boolean).map(v => String(v).toLocaleLowerCase());
  return NAV_LINKS.filter(l => !l.alias && canSee(l.entry, ctx)).map(l => {
    const own = text(l.tab || l.item),
      parent = [...text(l.item), ...text(l.section)];
    const rank = own.some(v => v.startsWith(q)) ? 0 : own.some(v => v.includes(q)) ? 1 : parent.some(v => v.includes(q)) ? 2 : l.to.toLowerCase().includes(q) ? 3 : -1;
    return {
      ...l,
      item: l.entry,
      row: l.item,
      rank
    };
  }).filter(l => l.rank >= 0).sort((a, b) => a.rank - b.rank || a.item.label.localeCompare(b.item.label));
}
