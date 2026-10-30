import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useMemo, useState } from 'react';
import { AlertTriangle, Download, ExternalLink, RefreshCw } from 'lucide-react';
import { TIERS, newIssueUrl, stageOf } from './hubData';
import { Bar, Chip } from './ui';

export default function ControlTab({ agents, update, bulkPause, freeze, setFreeze, reload, remoteMode, error }) {
  useAdminText();

  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const paused = agents.filter((a) => a.paused).length;
  const used = agents.reduce((s, a) => s + a.budget.tasks_used, 0);
  const over = agents.filter((a) => a.budget.tasks_used > a.budget.tasks_cap);
  const byTier = useMemo(() => Object.entries(TIERS).map(([k, label]) => {
    const list = agents.filter((a) => a.tier === k);
    return { k, label, list, paused: list.filter((a) => a.paused).length, done: list.filter((a) => stageOf(a.setup).label === 'Complete').length };
  }), [agents]);

  const bulk = async (list, value) => {
    if (busy) return;
    const changing = list.filter((a) => !!a.paused !== value);
    if (changing.length === 0) return;
    if (value && changing.length > 5 && !window.confirm(`Pause ${changing.length} agents? This only marks them as paused here.`)) return;
    setBusy(true);
    try {
      if (typeof bulkPause === 'function') await bulkPause(changing.map((a) => a.agent), value);
      else for (const a of changing) await update(a.agent, { paused: value });
    } finally {
      setBusy(false);
    }
  };

  const exportJson = () => {
    const rows = agents.map((a) => ({ agent: a.agent, github_login: a.github_login, paused: a.paused, notes: a.notes, setup: a.setup }));
    const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), agents: rows }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `agent-hub-${new Date().toISOString().slice(0, 10)}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      <section className={`rounded-2xl border p-4 ${freeze ? 'border-red-300 bg-red-50' : 'border-line bg-white'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <AlertTriangle size={18} className={freeze ? 'text-red-600' : 'text-slate'} />
          <PageTitle as="h2" className="font-semibold">{headingLabel(adminText("Freeze"))}</PageTitle>
          {freeze ? <Chip tone="red">{adminText("Marked as frozen")}</Chip> : <Chip>{adminText("Not frozen")}</Chip>}
        </div>
        <p className="mt-1 text-sm text-slate">{adminText(" Every agent stops when any open issue labelled ")}<code dir="ltr">freeze</code>{adminText(" exists. The switch below is only a reminder shown here; the real stop is the GitHub issue. ")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={adminText("Reason (goes in the issue title)")} className="min-w-64 flex-1 rounded-lg border border-line px-2 py-1.5 text-sm" aria-label={adminText("Freeze reason")} aria-describedby="freeze-reason-hint" />
          <a
            href={newIssueUrl({ repo: 'erydu-api', title: `FREEZE: ${reason || 'all agents stop'}`, body: 'All agents stop until this issue is closed.', labels: ['freeze'] })}
            target="_blank" rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >{adminText("Open freeze issue ")}<ExternalLink size={13} /></a>
          <button type="button" onClick={() => setFreeze(!freeze)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm">
            {actionLabel(freeze ? adminText('Mark as not frozen') : adminText('Mark as frozen'))}
          </button>
        </div>
        <p id="freeze-reason-hint" className="mt-1 text-xs text-slate">{adminText(" Issue title will be: ")}<span className="font-medium">{adminText("FREEZE: ")}{reason.trim() || adminText('all agents stop')}</span>
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-bold">{agents.length}</div><div className="text-sm text-slate">{adminText("agents")}</div></div>
        <div className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-bold">{paused}</div><div className="text-sm text-slate">{adminText("paused")}</div></div>
        <div className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-bold">{used}</div><div className="text-sm text-slate">{adminText("tasks today (max ")}{agents.length * 5})</div></div>
        <div className="rounded-2xl border border-line bg-white p-4"><div className={`text-2xl font-bold ${over.length ? 'text-red-600' : ''}`}>{over.length}</div><div className="text-sm text-slate">{adminText("over the 5-task limit")}</div></div>
      </section>

      <section className="rounded-2xl border border-line bg-white">
        <h2  className="border-b border-line p-4 font-semibold">{headingLabel(adminText("Groups"))}</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-stone-50 text-start text-xs uppercase text-slate">
              <tr><th className="p-3">{adminText("Group")}</th><th className="p-3">{adminText("Agents")}</th><th className="p-3">{adminText("Set up")}</th><th className="p-3">{adminText("Paused")}</th><th className="p-3">{adminText("Tasks today")}</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {byTier.map((g) => {
                const t = g.list.reduce((s, a) => s + a.budget.tasks_used, 0);
                const allPaused = g.list.length > 0 && g.paused === g.list.length;
                return (
                  <tr key={g.k} className="border-t border-line">
                    <td className="p-3 font-medium">{adminText(g.label)}</td>
                    <td className="p-3">{g.list.length}</td>
                    <td className="p-3"><Bar value={g.done} max={g.list.length} color="#16a34a" /></td>
                    <td className="p-3">{g.paused}</td>
                    <td className="p-3">{t}</td>
                    <td className="p-3 text-end">
                      <button type="button" disabled={busy || g.list.length === 0} onClick={() => bulk(g.list, !allPaused)} className="rounded-lg border border-line px-2 py-1 text-xs disabled:opacity-40">
                        {actionLabel(allPaused ? adminText('Resume group') : adminText('Pause group'))}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      <section className="rounded-2xl border border-line bg-white p-4 space-y-2">
        <h2  className="font-semibold">{headingLabel(adminText("Data"))}</h2>
        <p className="text-sm">
          {remoteMode
            ? adminText('Connected to the Office API: edits are saved on the server and shared.')
            : adminText('The Office API registry is not available. Edits are kept in this browser only.')}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={reload} disabled={busy} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm disabled:opacity-40"><RefreshCw size={14} />{actionLabel(adminText(" Reload from server"))}</button>
          <button type="button" onClick={exportJson} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm"><Download size={14} />{actionLabel(adminText(" Export as JSON"))}</button>
        </div>
        <p className="text-xs text-slate">{adminText("Pausing here only marks the agent. To really stop it, delete its scheduled task in ChatGPT.")}</p>
      </section>
    </div>
  );
}
