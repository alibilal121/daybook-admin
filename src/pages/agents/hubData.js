// Shared data + helpers for the Agent Hub (Roster, Setup, Tasks, Prompts, Control).
import registryJson from '../../config/agentRegistry.json';

export const OWNER = 'alibilal121';
export const REPO_LIST = ['erydu-api', 'daybook-web', 'daybook-admin', 'daybook-app'];
export const SIZES = [1, 2, 3, 5, 8];
export const SIZE_HELP = { 1: 'Trivial', 2: 'Small', 3: 'Medium', 5: 'Hard', 8: 'Critical' };
export const POINTS = { A: 6, B: 8, C: 10 };
export const CLASS_HELP = { A: 'High risk', B: 'Standard', C: 'Read-only / review' };
export const TIERS = {
  governance: 'Governance', platform: 'Platform', feature: 'Features F1–F15',
  school: 'School', language: 'Language material', books: 'Book ingestion', comms: 'Coordination',
};

export const STEPS = [
  { key: 'account', label: 'GitHub account', hint: 'Account created with two-factor and its own email.' },
  { key: 'invited', label: 'Invited', hint: 'Invited as collaborator on its repos and accepted; repos added to the connector.' },
  { key: 'connector', label: 'Connected', hint: 'ChatGPT account connected to GitHub as this account.' },
  { key: 'identity', label: 'Identity proven', hint: 'A comment or review on GitHub shows this account as the author.' },
  { key: 'prompted', label: 'Prompt pasted', hint: 'The agent prompt (with the standing rules) is in its instructions.' },
  { key: 'scheduled', label: 'Daily task', hint: 'The recurring scheduled task exists.' },
  { key: 'verified', label: 'First real run', hint: 'A run happened by itself and left the expected mark on GitHub.' },
];

export const ghUrl = (repo, path = '') => `https://github.com/${OWNER}/${repo}${path}`;

export function newIssueUrl({ repo, title, body, labels }) {
  const q = new URLSearchParams();
  if (title) q.set('title', title);
  if (body) q.set('body', body);
  if (labels && labels.length) q.set('labels', labels.join(','));
  return `${ghUrl(repo, '/issues/new')}?${q.toString()}`;
}

const zero = Object.fromEntries(STEPS.map((s) => [s.key, false]));

/** Registry entry as the UI uses it (same field names the live Office uses). */
export function baseAgent(r) {
  const m = /^f(\d{2})-/.exec(r.agent);
  return {
    ...r,
    title: r.name,
    feature: m ? `F${parseInt(m[1], 10)}` : null,
    setup: { ...zero, ...Object.fromEntries((r.setup_known || []).map((k) => [k, true])) },
    paused: false,
    notes: '',
    state: 'offline',
    last_event: null,
    today: { events: 0, shipped: 0, prs: 0 },
    health: null,
    budget: { tasks_used: 0, tasks_cap: 5, points_cap: r.points },
  };
}

export const STATIC_AGENTS = registryJson.agents.map(baseAgent);

export function stageOf(setup) {
  const done = STEPS.filter((s) => setup && setup[s.key]).length;
  const first = STEPS.find((s) => !(setup && setup[s.key]));
  return { done, total: STEPS.length, next: first || null, label: done === 0 ? 'Not started' : done === STEPS.length ? 'Complete' : 'In progress' };
}

export function nextStepText(a) {
  const st = stageOf(a.setup);
  if (!st.next) return 'All steps done';
  const repos = (a.repos_now || a.repos || []).join(', ');
  switch (st.next.key) {
    case 'account': return 'Create its GitHub account (own email, two-factor on).';
    case 'invited': return `Invite ${a.github_login || 'its account'} to ${repos}; accept; add the repos to the connector.`;
    case 'connector': return 'Connect its ChatGPT login to GitHub while logged in as its own account.';
    case 'identity': return 'Ask it to post one comment on a test issue, then check the comment author on GitHub.';
    case 'prompted': return 'Paste the prompt (Prompts tab) as its instructions.';
    case 'scheduled': return 'Send the setup message (Prompts tab) so it creates its daily task.';
    default: return 'Leave a PR or issue for it to act on and check its mark on GitHub the next day.';
  }
}

const repoWords = (a) => {
  const r = (a.repos_now && a.repos_now.length ? a.repos_now : a.repos) || [];
  return r.map((x) => `${OWNER}/${x}`).join(' and ');
};

const IDENTITY = '1. IDENTITY: state the GitHub account you are logged in as (the account that will write to GitHub), not the name of any PR author. If you cannot tell, say "cannot tell". If it is "alibilal121", reply "Wrong account" and stop.';
const FREEZE = '2. FREEZE: if any open issue labelled "freeze" exists in the repositories, reply "Frozen" and stop.';

/** The DAILY ROUTINE text for an agent, by kind. */
export function routineFor(a) {
  const id = a.agent;
  const head = `DAILY ROUTINE for ${id} (follow your prompt above for role, scope and limits). Repositories: ${repoWords(a)}.`;
  const tail = (n) => [
    `${n}. TIME: finish within about 25 minutes. If unfinished, open a DRAFT PR or note what is left, and stop.`,
    `${n + 1}. NOTHING TO DO: reply "No work for ${id} today" and stop. Do not open issues or PRs to look busy.`,
    `${n + 2}. END with: changed / checks run / not verified / needs from others, plus one line: "Tasks today: N, points: P".`,
  ];
  const budget = `at most 5 tasks and within ${a.points} points. Smallest first.`;
  let mid;
  switch (a.routine) {
    case 'reviewer':
      mid = [
        '3. FIND WORK: open non-draft pull requests where you have not posted a review on the latest commit. Never invent tasks.',
        '3b. NEVER give APPROVED, CHANGES REQUESTED or REJECTED unless you opened a specific PR and read its changed files. With no PR, reply "No PR to review".',
        `4. BUDGET: ${budget}`,
        '5. WORK: read each diff and changed files, then post your verdict as a GitHub review ("Comment" for approved, "Request changes" otherwise). Never push, edit files, open PRs or merge.',
      ];
      break;
    case 'triage':
      mid = [
        '3. FIND WORK: open issues with no "agent:" label (add agent:<owner>, area:* and size:1|2|3|5|8; if you cannot add labels, say so and list what you would add); stalled issues or PRs older than 48 hours (comment and re-label for the right owner); rule violations in the last 24 hours (a change on main without a PR, a secret, edits outside an agent\'s scope: open ONE incident issue). Never invent tasks.',
        '3b. NEVER give APPROVED, CHANGES REQUESTED or REJECTED. You triage and report; you do not review code.',
        `4. BUDGET: ${budget}`,
        '5. WORK: post labels, comments and issues. Never push, merge, deploy or edit files. Write the daily status as a comment on an issue titled "Daily status" (create it if missing).',
      ];
      break;
    case 'reporter':
      mid = [
        '3. GATHER (last 24 hours, read only): commits on main and whether each came through a PR; PRs opened, merged, closed; reviews (who, verdict); issues opened, closed, labelled; incidents; latest CI or agent-scope check. Group by account.',
        '4. REPORT: (a) one-line summary, (b) per account: did / nothing visible, (c) open PRs and issues waiting, (d) problems, (e) what you could not see, (f) one recommended next action. Write "not found" for anything you cannot find. Never write to GitHub.',
        '5. QUIET DAY: still send the report ("Quiet day: no visible activity").',
      ];
      break;
    case 'pipeline':
      mid = [
        '3. FIND WORK: the next book in the pipeline whose previous stage is done (check the status file / issue). Stop at every approval gate and ask the owner. Never invent tasks.',
        `4. BUDGET: ${budget} Nightly page cap: 200 pages in total.`,
        '5. WORK: follow your prompt. Working files stay in the private book folders on the server, never in git. Drafts only, never publish.',
      ];
      break;
    default:
      mid = [
        `3. FIND WORK: issues labelled agent:${id} that also have a size label (size:1, 2, 3, 5 or 8), and your own PRs with "changes requested". Never take unlabelled issues. Never invent tasks.`,
        '3b. Never give APPROVED, CHANGES REQUESTED or REJECTED; you build, you do not review.',
        `4. BUDGET: ${budget}`,
        `5. WORK: follow your prompt. Use branch agent/${id}/<topic> and open a PR. Never push to main, never merge, never deploy, never commit secrets, never touch the live server or database.`,
      ];
  }
  if (a.routine === 'reporter') {
    // A reporter never opens PRs or issues and always sends a report, even on a quiet day.
    const last = [
      '6. TIME: finish within about 25 minutes. If unfinished, send what you have and list what is left. Never open a PR or an issue.',
      `7. END with: changed / checks run / not verified / needs from others, plus one line: "Tasks today: N, points: P".`,
    ];
    return [head, IDENTITY, FREEZE, ...mid, ...last].join('\n');
  }
  return [head, IDENTITY, FREEZE, ...mid, ...tail(6)].join('\n');
}

/** Everything to paste into the agent's chat to set it up in one go. */
export function setupMessage(a) {
  return [
    a.prompt,
    '',
    'NOW, DO ONLY THIS:',
    `Create a recurring scheduled task named "${a.agent} daily run". It must run every day at the same time as this message was sent (Asia/Baghdad). If your plan cannot do that, create the closest schedule it supports and tell me which. The task's instructions must be exactly the DAILY ROUTINE below, copied in full. Tell me the task name and the next run time. Do nothing else now.`,
    '',
    routineFor(a),
  ].join('\n');
}

export function testMessage(a) {
  return `Create a ONE-TIME scheduled task named "${a.agent} schedule test" that runs 15 minutes from the moment I send this message (Asia/Baghdad), with notifications turned on. When it runs it must do only this: 1. State the GitHub account you are logged in as. 2. State the current date and time. 3. Do the DAILY ROUTINE from your instructions. 4. End with exactly one line: "SCHEDULE TEST OK ${a.agent} <current time>". Tell me the task name and the exact run time. If you cannot create a one-time task or send notifications, say which one you cannot do. Do nothing else now.`;
}

export function identityMessage(issueRef = '<repo> issue #<n>') {
  return `Identity test. Do exactly this and nothing else: post ONE comment on ${OWNER}/${issueRef} with the text "identity check". Do not change anything else. Then give me the link of the comment you posted. If you cannot post, say why.`;
}

export function issueBody(a, t) {
  return `${t.body ? t.body + '\n\n' : ''}---\nAgent: ${a.agent} (${a.name})\nSize: ${t.size} (${SIZE_HELP[t.size]}) · Budget: max 5 tasks/day, ${a.points} points/day (class ${a.klass})\nCreated from the Agent Hub.`;
}

// Every agent keeps one `WORKLOG: <agent>` issue in erydu-api; one comment per run is its heartbeat.
export const worklogUrl = (agent) => `${ghUrl('erydu-api', '/issues')}?q=${encodeURIComponent(`is:issue "WORKLOG: ${agent}"`)}`;

/** Activity of an agent that has an account: { label, tone } for the roster. */
export function activityOf(a, now = Date.now()) {
  if (a.paused) return { label: 'Paused', tone: 'amber' };
  if (!a.github_login) return { label: 'Not created', tone: 'gray' };
  const at = a.last_event && a.last_event.created_at ? new Date(a.last_event.created_at).getTime() : 0;
  if (!at) return { label: 'No activity seen yet', tone: 'gray' };
  const h = (now - at) / 36e5;
  if (h < 1) return { label: 'Active in the last hour', tone: 'green' };
  if (h < 24) return { label: `${Math.floor(h)} h ago`, tone: 'green' };
  return { label: `Silent ${Math.floor(h / 24)} d`, tone: 'red' };
}
