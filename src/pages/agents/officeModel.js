// Agent Office model: roster, state rules (same as the API's
// services/agentOfficeService.js stateFrom), replay, demo day, summaries.
import roster from '../../config/agentOfficeRoster.json';
import { STATIC_AGENTS } from './hubData';

const READ_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS', 'NotebookRead', 'WebFetch', 'WebSearch']);
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const IDLE_MS = 2 * 60 * 1000;

export function stateFrom(last, now = Date.now()) {
  if (!last) return 'offline';
  const age = now - new Date(last.created_at).getTime();
  switch (last.kind) {
    case 'session_end': return 'offline';
    case 'pr_merged': return age < 30 * 60 * 1000 ? 'shipped' : 'idle';
    case 'pr_opened': return 'review';
    case 'notification': return 'waiting';
    case 'blocked': return 'blocked';
    case 'subagent_start': return 'helper';
    case 'review_posted': case 'comment_posted': case 'issue_labeled': case 'issue_opened':
    case 'commit_pushed': case 'branch_created':
      return age < 15 * 60 * 1000 ? 'typing' : (age > 8 * 60 * 60 * 1000 ? 'offline' : 'idle');
    default: break;
  }
  if (age > 8 * 60 * 60 * 1000) return 'offline';
  if (age > IDLE_MS || last.kind === 'stop' || last.kind === 'session_start') return 'idle';
  if (last.tool && EDIT_TOOLS.has(last.tool)) return 'typing';
  if (last.tool === 'Bash') return 'running';
  if (last.tool && READ_TOOLS.has(last.tool)) return 'reading';
  return 'idle';
}

/** The state an agent is shown in: paused agents are drawn (and counted) offline. `state` itself is untouched. */
export function effectiveState(a) {
  return a && a.paused ? 'offline' : a.state;
}

export const STATES = {
  offline: { label: 'Offline', color: '#9ca3af' },
  idle:    { label: 'Idle',    color: '#a3a3a3' },
  reading: { label: 'Reading', color: '#3b82f6' },
  typing:  { label: 'Typing',  color: '#10b981' },
  running: { label: 'Running', color: '#f59e0b' },
  waiting: { label: 'Waiting for you', color: '#eab308' },
  blocked: { label: 'Blocked', color: '#ef4444' },
  helper:  { label: 'With a helper', color: '#8b5cf6' },
  review:  { label: 'In review', color: '#06b6d4' },
  shipped: { label: 'Shipped', color: '#22c55e' },
};

const FEATURE_OF = Object.fromEntries(roster.feature_agents.map((a) => [a.agent, a]));

/** All 63 registry agents in the same shape GET /state returns (demo and offline fallback). */
export function rosterAgents() {
  return STATIC_AGENTS.map((a) => ({ ...a }));
}

/**
 * Registry agents (hub, with owner edits) overlaid with what the live state knows
 * (health, last event, budget). Agents the live API returns that are not in the
 * registry are kept at the end, so nothing disappears.
 */
export function mergeBase(registry, live) {
  const by = new Map((live || []).map((l) => [l.agent, l]));
  const merged = registry.map((r) => {
    const l = by.get(r.agent);
    if (!l) return r;
    by.delete(r.agent);
    return { ...r, health: l.health || r.health, last_event: l.last_event || r.last_event, budget: l.budget || r.budget };
  });
  return [...merged, ...withRoster([...by.values()])];
}

/** Fill missing presentation fields (color/feature) from the roster. */
export function withRoster(agents) {
  return agents.map((a) => {
    const f = FEATURE_OF[a.agent];
    return { ...a, feature: a.feature || (f && f.id) || null, color: a.color || (f && f.color) || '#2B6E63' };
  });
}

export function roomsOf(agents) {
  const order = [];
  const by = new Map();
  for (const a of agents) {
    if (!by.has(a.room)) { by.set(a.room, []); order.push(a.room); }
    by.get(a.room).push(a);
  }
  return order.map((name) => ({ name, agents: by.get(name) }));
}

/**
 * Agents as they were at time `t` (ms). `events` are sorted oldest first.
 * `fallbackLast` (agent → event) covers agents with no event in the window.
 */
export function deriveAgents(base, events, t, fallbackLast = {}) {
  const last = {};
  const today = {};
  for (const e of events) {
    if (new Date(e.created_at).getTime() > t) break;
    last[e.agent] = e;
    const c = today[e.agent] || (today[e.agent] = { events: 0, shipped: 0, prs: 0 });
    c.events += 1;
    if (e.kind === 'pr_merged') c.shipped += 1;
    if (e.kind === 'pr_opened') c.prs += 1;
  }
  return base.map((a) => {
    const l = last[a.agent] || fallbackLast[a.agent] || null;
    return {
      ...a,
      last_event: l,
      state: stateFrom(l, t),
      today: today[a.agent] || { events: 0, shipped: 0, prs: 0 },
    };
  });
}

export function describe(e) {
  if (!e) return '—';
  const on = e.target ? ` ${e.target}` : '';
  switch (e.kind) {
    case 'session_start': return 'started a session';
    case 'session_end': return 'went home';
    case 'pre_tool': return `${verb(e.tool)}${on}`;
    case 'post_tool': return `finished ${e.tool || 'a step'}${on}`;
    case 'notification': return 'is waiting for you';
    case 'stop': return 'finished a turn';
    case 'subagent_start': return 'called a helper';
    case 'subagent_stop': return 'helper is done';
    case 'blocked': return 'is blocked';
    case 'pr_opened': return `opened PR #${e.pr_number || '?'}`;
    case 'pr_merged': return `shipped PR #${e.pr_number || '?'}`;
    case 'pr_closed': return `closed PR #${e.pr_number || '?'}`;
    case 'issue_opened': return `got issue #${e.pr_number || '?'}`;
    case 'issue_closed': return `closed issue #${e.pr_number || '?'}`;
    case 'issue_labeled': return `labelled issue #${e.pr_number || '?'}`;
    case 'comment_posted': return `commented on #${e.pr_number || '?'}`;
    case 'review_posted': return `reviewed PR #${e.pr_number || '?'}`;
    case 'commit_pushed': return `pushed${e.branch ? ` to ${e.branch}` : ''}`;
    case 'branch_created': return `started branch ${e.branch || ''}`.trim();
    default: return e.kind;
  }
}

function verb(tool) {
  if (EDIT_TOOLS.has(tool)) return 'editing';
  if (READ_TOOLS.has(tool)) return 'reading';
  if (tool === 'Bash') return 'running a command';
  return `using ${tool || 'a tool'}`;
}

export function ago(iso, now = Date.now()) {
  if (!iso) return '';
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function startOfDay(t = Date.now()) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** End-of-day numbers for the events in [from, to]. */
export function summarize(events, agents, from, to) {
  const inDay = events.filter((e) => { const t = new Date(e.created_at).getTime(); return t >= from && t <= to; });
  const per = {};
  const files = new Set();
  for (const e of inDay) {
    per[e.agent] = (per[e.agent] || 0) + 1;
    if (e.target && ['Edit', 'Write', 'MultiEdit'].includes(e.tool)) files.add(`${e.repo || ''}/${e.target}`);
  }
  const byName = Object.fromEntries(agents.map((a) => [a.agent, a]));
  const top = Object.entries(per).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([agent, n]) => ({ agent: byName[agent] || { agent, title: agent, emoji: '🤖' }, n }));
  const count = (k) => inDay.filter((e) => e.kind === k).length;
  return {
    events: inDay.length,
    active: Object.keys(per).length,
    prsOpened: count('pr_opened'),
    shipped: count('pr_merged'),
    blocked: count('blocked'),
    waits: count('notification'),
    helpers: count('subagent_start'),
    files: files.size,
    top,
    shippedList: inDay.filter((e) => e.kind === 'pr_merged'),
    blockedAgents: [...new Set(inDay.filter((e) => e.kind === 'blocked').map((e) => e.agent))].map((a) => byName[a] || { agent: a, title: a, emoji: '🤖' }),
  };
}

// ---------------------------------------------------------------- demo day

const DEMO_FILES = {
  F1: ['authController.js', 'tokenGuard.js', 'Login.jsx', 'two_factor_screen.dart'],
  F2: ['learningRoutes.js', 'Lesson.jsx', 'exercise_screen.dart'],
  F3: ['LessonStudio.jsx', 'quickChecks.jsx', 'aiRoutes.js'],
  F4: ['srsService.js', 'Review.jsx', 'review_screen.dart'],
  F5: ['practiceRoutes.js', 'speakingRoutes.js', 'Practice.jsx'],
  F6: ['economyService.js', 'xpService.js', 'heartsService.js'],
  F7: ['assessmentService.js', 'MockExam.jsx', 'curriculumRoutes.js'],
  F8: ['adventureRoutes.js', 'AdventureMap.jsx', 'adventure_screen.dart'],
  F9: ['paymentService.js', 'marketplaceRoutes.js', 'Checkout.jsx'],
  F10: ['chatSocket.js', 'ChatWindow.jsx', 'chat_provider.dart'],
  F11: ['notificationScheduler.js', 'fcmService.js', 'Notifications.jsx'],
  F12: ['en.json', 'ar.json', 'theme.css'],
  F13: ['clipRoutes.js', 'HearIt.jsx', 'hear_it_screen.dart'],
  F14: ['daybookRoutes.js', 'Journal.jsx', 'habits_screen.dart'],
  F15: ['SystemHealth.jsx', 'adminRoutes.js', 'migrate.js'],
};
const OWNER_FILES = ['server.js', 'App.jsx', 'main.dart', 'package.json', 'deploy.yml'];
const REPO_OF = { 'owner-api': 'erydu-api', 'owner-web': 'daybook-web', 'owner-admin': 'daybook-admin', 'owner-app': 'daybook-app' };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function demoHealth(agents) {
  return Object.fromEntries(agents.filter((a) => a.feature).map((a) => {
    const r = Math.random();
    return [a.agent, { red: r < 0.15 ? 1 : 0, orange: r < 0.4 ? Math.ceil(Math.random() * 3) : 0, yellow: Math.floor(Math.random() * 5) }];
  }));
}

export function createDemo(agents) {
  let id = 0;
  let pr = 40;
  const phase = {}; // agent → steps left in the current session
  // Not all 63 work at once: the first 10 plus a random third of the rest.
  const pool = agents.filter((a) => a.pilot || Math.random() < 0.3);
  const active = pool.length ? pool : agents;

  function step(a, t) {
    const files = (a.feature && DEMO_FILES[a.feature]) || OWNER_FILES;
    const base = {
      id: ++id, agent: a.agent, repo: a.repo || REPO_OF[a.agent] || pick(a.repos && a.repos.length ? a.repos : ['erydu-api', 'daybook-web', 'daybook-admin', 'daybook-app']),
      branch: `agent/${a.agent}/demo`, created_at: new Date(t).toISOString(),
      tool: null, target: null, pr_number: null,
    };
    if (!phase[a.agent]) {
      phase[a.agent] = 6 + Math.floor(Math.random() * 14);
      return { ...base, kind: 'session_start' };
    }
    phase[a.agent] -= 1;
    if (phase[a.agent] === 0) {
      if (Math.random() < 0.35) return { ...base, kind: 'pr_merged', pr_number: pr - 3 };
      return { ...base, kind: Math.random() < 0.5 ? 'session_end' : 'stop' };
    }
    const r = Math.random();
    if (r < 0.04) return { ...base, kind: 'blocked' };
    if (r < 0.1) return { ...base, kind: 'notification' };
    if (r < 0.15) return { ...base, kind: 'subagent_start', tool: 'Task' };
    if (r < 0.19) return { ...base, kind: 'pr_opened', pr_number: ++pr };
    if (r < 0.45) return { ...base, kind: 'pre_tool', tool: pick(['Read', 'Grep', 'Glob']), target: pick(files) };
    if (r < 0.8) return { ...base, kind: 'post_tool', tool: pick(['Edit', 'Edit', 'Write']), target: pick(files) };
    return { ...base, kind: 'pre_tool', tool: 'Bash', target: null };
  }

  return {
    /** A day so far: events from 08:00 (or 4h ago) until now. */
    seed(now = Date.now()) {
      const from = Math.min(now - 4 * 3600e3, startOfDay(now) + 8 * 3600e3);
      const out = [];
      const workers = active.filter(() => Math.random() < 0.8);
      for (let t = from; t < now - 60e3; t += 20e3 + Math.random() * 70e3) {
        out.push(step(pick(workers.length ? workers : active), t));
      }
      return out;
    },
    next(now = Date.now()) {
      return step(pick(active), now);
    },
  };
}
