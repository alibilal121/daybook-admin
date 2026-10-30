import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useId, useMemo, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { REPO_LIST, SIZES, SIZE_HELP, newIssueUrl, issueBody, ghUrl } from './hubData';
import { Chip, Empty } from './ui';

const STATUS_TONE = { draft: 'gray', issue_created: 'blue', done: 'green', cancelled: 'red' };
// Same rule as the API (erydu-api agentOfficeService.updateTask). Returns the cleaned link or '' when invalid.
const ISSUE_LINK_RE = /^https:\/\/github\.com\/alibilal121\/[A-Za-z0-9._-]+\/(issues|pull)\/\d+$/;
const cleanIssueLink = (raw) => {
  const u = String(raw || '').trim().split('#')[0].split('?')[0].replace(/\/+$/, '');
  return ISSUE_LINK_RE.test(u) ? u : '';
};
const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

export default function TasksTab({ agents, tasks, addTask, patchTask, initialAgent, error, remoteMode }) {
  useAdminText();

  const first = agents.find((a) => a.agent === initialAgent) || agents.find((a) => a.pilot) || agents[0];
  const [agentId, setAgentId] = useState(first.agent);
  const [repo, setRepo] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [size, setSize] = useState(2);
  const [filter, setFilter] = useState('');
  const [links, setLinks] = useState({});
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const uid = useId();
  const ids = { agent: `${uid}-agent`, repo: `${uid}-repo`, title: `${uid}-title`, body: `${uid}-body`, size: `${uid}-size` };

  const agent = agents.find((a) => a.agent === agentId);
  const repos = agent.repos_now || agent.repos;
  const useRepo = repos.includes(repo) ? repo : repos[0];

  const today = useMemo(() => tasks.filter((t) => t.agent === agentId && t.status !== 'cancelled' && new Date(t.created_at).getTime() >= startOfDay()), [tasks, agentId]);
  const pointsPlanned = today.reduce((s, t) => s + Number(t.size || 0), 0) + Number(size);
  const countPlanned = today.length + 1;
  const overPoints = pointsPlanned > agent.points;
  const overCount = countPlanned > 5;
  const valid = title.trim().length >= 5;

  const create = async () => {
    if (!valid || busyRef.current) return;
    busyRef.current = true; setBusy(true);
    // Open the tab now, inside the click, so Safari does not treat it as a popup; point it at the issue after the save.
    let tab = null;
    try { tab = window.open('', '_blank'); if (tab) tab.opener = null; } catch { tab = null; }
    let ok = false;
    try {
      const t = { agent: agentId, repo: useRepo, title: title.trim(), body: body.trim(), size: Number(size) };
      const saved = await addTask(t);
      if (saved) {
        const url = newIssueUrl({ repo: useRepo, title: t.title, body: issueBody(agent, t), labels: [`agent:${agentId}`, `size:${size}`] });
        if (tab) tab.location.href = url;
        else window.open(url, '_blank', 'noopener');
        ok = true;
        setTitle(''); setBody('');
      }
    } finally {
      if (!ok && tab) { try { tab.close(); } catch { /* ignore */ } }
      busyRef.current = false; setBusy(false);
    }
  };

  const shown = tasks.filter((t) => !filter || t.agent === filter);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,26rem)_1fr]">
      <div className="rounded-2xl border border-line bg-white p-4 space-y-3 h-fit">
        <PageTitle as="h2" className="font-semibold">{headingLabel(adminText("New task"))}</PageTitle>
        <div className="block text-sm"><label htmlFor={ids.agent}>{adminText("Agent")}</label>
          <select id={ids.agent} value={agentId} onChange={(e) => { setAgentId(e.target.value); setRepo(''); }} className="mt-1 w-full rounded-lg border border-line px-2 py-1.5">
            {agents.map((a) => <option key={a.agent} value={a.agent}>{adminText(a.emoji)} {adminText(a.name.replace(/^F\d+\s+/, ''))} ({adminText(a.agent)})</option>)}
          </select>
        </div>
        <div className="block text-sm"><label htmlFor={ids.repo}>{adminText("Repository")}</label>
          <select id={ids.repo} value={useRepo} onChange={(e) => setRepo(e.target.value)} className="mt-1 w-full rounded-lg border border-line px-2 py-1.5">
            {REPO_LIST.map((r) => <option key={r} value={r}>{adminText(r)}{adminText(repos.includes(r) ? '' : ' (not in its repos)')}</option>)}
          </select>
        </div>
        <div className="block text-sm"><label htmlFor={ids.title}>{adminText("Title")}</label>
          <input id={ids.title} value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-line px-2 py-1.5" placeholder={adminText("What should it do?")} />
        </div>
        <div className="block text-sm"><label htmlFor={ids.body}>{adminText("Details")}</label>
          <textarea dir="auto" id={ids.body} value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="mt-1 w-full rounded-lg border border-line px-2 py-1.5" placeholder={adminText("Files, expected result, how to check")} />
        </div>
        <div>
          <div className="text-sm mb-1" id={ids.size}>{adminText("Size (points)")}</div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={ids.size}>
            {SIZES.map((s) => (
              <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`rounded-lg border px-3 py-1.5 text-sm ${size === s ? 'border-teal-700 bg-teal-50 font-semibold' : 'border-line bg-white'}`}>
                {actionLabel(s)} <span className="text-xs text-slate">{SIZE_HELP[s]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className={`rounded-lg border px-3 py-2 text-sm ${overPoints || overCount ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-line bg-stone-50'}`}>{adminText(" Today for this agent: ")}{today.length}{adminText(" task(s) planned, ")}{pointsPlanned}/{agent.points}{adminText(" points with this one, ")}{countPlanned}{adminText("/5 tasks. ")}{(overPoints || overCount) && <div className="font-medium mt-0.5">{adminText("Over budget: better leave it for tomorrow.")}</div>}
        </div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <button type="button" disabled={!valid || busy} onClick={create} className="w-full rounded-lg bg-teal-700 px-4 py-2 text-white font-medium disabled:opacity-40">
          {actionLabel(busy ? adminText('Saving…') : adminText('Save and open the GitHub issue'))}
        </button>
        <p className="text-xs text-slate">{adminText(" This saves the task here and opens a pre-filled GitHub issue (labels ")}<code dir="ltr">agent:{agentId}</code>{adminText(" and ")}<code dir="ltr">size:{size}</code>{adminText("). Press \"Submit new issue\" there. The agent picks it up on its next run. ")}{useRepo !== 'daybook-web' && useRepo !== 'daybook-admin' && adminText(' Labels may not exist yet in this repo.')}
          {!remoteMode && adminText(' Saved in this browser only until the Office API is deployed.')}
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h2  className="font-semibold">{headingLabel(adminText("Task board"))}</h2>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="ms-auto rounded-lg border border-line bg-white px-2 py-1.5 text-sm" aria-label={adminText("Filter by agent")}>
            <option value="">{adminText("All agents")}</option>
            {agents.map((a) => <option key={a.agent} value={a.agent}>{adminText(a.name.replace(/^F\d+\s+/, ''))}</option>)}
          </select>
        </div>
        {shown.length === 0 ? <Empty>{adminText("No tasks yet. Create one on the left.")}</Empty> : (
          <ul className="space-y-2">
            {shown.map((t) => {
              const a = agents.find((x) => x.agent === t.agent);
              return (
                <li key={t.id} className="rounded-xl border border-line bg-white p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{a ? a.emoji : '🤖'}</span>
                    <span className="font-medium">{t.title}</span>
                    <Chip tone={STATUS_TONE[t.status]}>{t.status.replace('_', ' ')}</Chip>
                    <Chip>{adminText("size ")}{t.size}</Chip>
                    <span className="text-xs text-slate">{t.repo} · {t.agent} · {new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                  {t.body && <p className="mt-1 text-sm text-slate whitespace-pre-wrap">{t.body}</p>}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {t.issue_url && <a href={t.issue_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-sky-700 hover:underline">{adminText("Issue ")}<ExternalLink size={12} /></a>}
                    {t.status === 'draft' && (() => {
                      const raw = links[t.id] || '';
                      const clean = cleanIssueLink(raw);
                      const bad = raw.trim() !== '' && !clean;
                      const hintId = `${uid}${adminText("-hint-")}${t.id}`;
                      return (
                        <>
                          <input
                            value={raw}
                            onChange={(e) => setLinks((l) => ({ ...l, [t.id]: e.target.value }))}
                            placeholder={adminText(`Paste the issue link (${ghUrl(t.repo, '/issues/…')})`)}
                            className={`min-w-64 flex-1 rounded border px-2 py-1 text-sm ${bad ? 'border-red-400' : 'border-line'}`}
                            aria-label={adminText(`Issue link for ${t.title}`)}
                            aria-invalid={bad}
                            aria-describedby={bad ? hintId : undefined}
                          />
                          <button type="button" disabled={!clean} onClick={() => patchTask(t.id, { status: 'issue_created', issue_url: clean })} className="rounded-lg border border-line px-2 py-1 text-sm disabled:opacity-40">{actionLabel(adminText("Link it"))}</button>
                          {bad && <p id={hintId} className="basis-full text-xs text-red-700">{adminText("Use a link like https://github.com/alibilal121/<repo>/issues/12 (or /pull/12).")}</p>}
                        </>
                      );
                    })()}
                    {t.status === 'issue_created' && <button type="button" onClick={() => patchTask(t.id, { status: 'done' })} className="rounded-lg border border-line px-2 py-1 text-sm">{actionLabel(adminText("Mark done"))}</button>}
                    {(t.status === 'draft' || t.status === 'issue_created') && <button type="button" onClick={() => patchTask(t.id, { status: 'cancelled' })} className="rounded-lg border border-line px-2 py-1 text-sm text-red-700">{actionLabel(adminText("Cancel"))}</button>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
