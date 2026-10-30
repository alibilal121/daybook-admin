import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useMemo, useState } from 'react';
import { TIERS, setupMessage, routineFor, testMessage, identityMessage } from './hubData';
import { CopyButton } from './ui';

export default function PromptsTab({ agents, initialAgent }) {
  useAdminText();

  const [id, setId] = useState(initialAgent || agents.find((a) => a.pilot).agent);
  const [q, setQ] = useState('');
  const [issueRef, setIssueRef] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return agents.filter((a) => !s || `${a.agent} ${a.name}`.toLowerCase().includes(s));
  }, [agents, q]);
  const a = agents.find((x) => x.agent === id) || agents[0];

  const blocks = [
    { key: 'prompt', title: '1. Prompt', help: 'Paste this as the agent\'s instructions. Never edit it in place: change the agent in the registry file and regenerate.', text: a.prompt },
    { key: 'routine', title: '2. Daily routine', help: a.schedule, text: routineFor(a) },
    { key: 'setup', title: '3. Setup message (prompt + create the daily task)', help: 'Send this in one chat message so the prompt and the routine arrive together.', text: setupMessage(a) },
    { key: 'test', title: '4. Schedule test (15 minutes)', help: 'Optional: proves the timer works before you trust it.', text: testMessage(a) },
    { key: 'identity', title: '5. Identity test', help: 'Then open the comment on GitHub and check the author name yourself.', text: identityMessage(issueRef.trim() || undefined) },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[18rem_1fr]">
      <div className="space-y-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={adminText("Search agent")} aria-label={adminText("Search agent")} className="w-full rounded-lg border border-line bg-white px-3 py-1.5 text-sm" />
        <ul className="max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-white divide-y divide-line">
          {list.map((x) => (
            <li key={x.agent}>
              <button type="button" onClick={() => setId(x.agent)} className={`flex w-full items-center gap-2 px-3 py-2 text-start text-sm hover:bg-stone-50 ${x.agent === a.agent ? 'bg-teal-50 font-semibold' : ''}`}>
                <span>{x.emoji}</span>
                <span className="min-w-0 flex-1 truncate">{x.name.replace(/^F\d+\s+/, '')}</span>
                {actionLabel(x.pilot && <span className="rounded-full bg-amber-100 px-1.5 text-[10px] text-amber-800">10</span>)}
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="px-3 py-4 text-sm text-slate">{adminText("No match.")}</li>}
        </ul>
      </div>

      <div className="space-y-4 min-w-0">
        <div>
          <PageTitle contextual as="h2" className="text-lg font-semibold">{headingLabel(a.emoji)} {headingLabel(a.name)} <code dir="ltr" className="text-sm text-slate">{a.agent}</code></PageTitle>
          <p className="text-sm text-slate">{TIERS[a.tier]}{adminText(" · class ")}{a.klass} · {a.points}{adminText(" points/day · repos: ")}{(a.repos_now || a.repos).join(', ')}</p>
        </div>
        <label className="block text-sm">{adminText("Issue for the identity test (repo #number) ")}<input value={issueRef} onChange={(e) => setIssueRef(e.target.value)} placeholder={adminText("daybook-web issue #14")} className="mt-1 w-full max-w-sm rounded-lg border border-line px-2 py-1.5" />
        </label>
        {blocks.map((b) => (
          <section key={b.key} className="rounded-2xl border border-line bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">{b.title}</h3>
              <CopyButton text={adminText(b.text)} className="ms-auto" />
            </div>
            {b.help && <p className="mt-0.5 text-xs text-slate">{adminText(b.help)}</p>}
            <pre dir="ltr" className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-stone-50 p-3 text-xs leading-relaxed">{b.text}</pre>
          </section>
        ))}
      </div>
    </div>
  );
}
