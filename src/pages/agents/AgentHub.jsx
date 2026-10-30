import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useCallback, useState } from 'react';
import { useHub } from './useHub';
import AgentOffice from './AgentOffice';
import RosterTab from './RosterTab';
import SetupTab from './SetupTab';
import TasksTab from './TasksTab';
import PromptsTab from './PromptsTab';
import ControlTab from './ControlTab';

const TABS = [
  ['office', 'Office'], ['roster', 'Roster'], ['setup', 'Setup'], ['tasks', 'Tasks'], ['prompts', 'Prompts'], ['control', 'Control'],
];

export default function AgentHub() {
  useAdminText();

  const hub = useHub();
  const [tab, setTab] = useState('office');
  const [focus, setFocus] = useState(null);
  const goto = useCallback((t, agent) => { setFocus(agent || null); setTab(t); }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight">{headingLabel(adminText("Agent Office"))}</PageTitle>
        <span className="text-sm text-slate">{hub.registry.length}{adminText(" agents")}</span>
        {hub.freeze && <span className="rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">{adminText("Frozen")}</span>}
        {!hub.checking && !hub.remoteMode && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800" title={adminText("The registry API is not deployed yet")}>{adminText("Saved in this browser")}</span>
        )}
      </div>

      <div role="tablist" aria-label={adminText("Agent Office sections")} className="admin-tab-list admin-tab-list-wrap">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            id={`agent-tab-${k}`}
            role="tab"
            aria-selected={tab === k}
            aria-controls={`agent-panel-${k}`}
            type="button"
            onClick={() => goto(k, null)}
            className="admin-tab"
          >{actionLabel(adminText(label))}</button>
        ))}
      </div>

      {/* The office stays mounted so the live connection and demo day survive tab changes. */}
      <div role="tabpanel" id="agent-panel-office" aria-labelledby="agent-tab-office" hidden={tab !== 'office'}><AgentOffice registry={hub.registry} onGoto={goto} /></div>
      {tab === 'roster' && <div role="tabpanel" id="agent-panel-roster" aria-labelledby="agent-tab-roster"><RosterTab agents={hub.registry} update={hub.update} goto={goto} error={hub.error} /></div>}
      {tab === 'setup' && <div role="tabpanel" id="agent-panel-setup" aria-labelledby="agent-tab-setup"><SetupTab agents={hub.registry} update={hub.update} error={hub.error} /></div>}
      {tab === 'tasks' && <div role="tabpanel" id="agent-panel-tasks" aria-labelledby="agent-tab-tasks"><TasksTab key={focus || 'x'} agents={hub.registry} tasks={hub.tasks} addTask={hub.addTask} patchTask={hub.patchTask} initialAgent={focus} error={hub.error} remoteMode={hub.remoteMode} /></div>}
      {tab === 'prompts' && <div role="tabpanel" id="agent-panel-prompts" aria-labelledby="agent-tab-prompts"><PromptsTab key={focus || 'x'} agents={hub.registry} initialAgent={focus} /></div>}
      {tab === 'control' && <div role="tabpanel" id="agent-panel-control" aria-labelledby="agent-tab-control"><ControlTab agents={hub.registry} update={hub.update} freeze={hub.freeze} setFreeze={hub.setFreeze} reload={hub.reload} remoteMode={hub.remoteMode} error={hub.error} bulkPause={hub.bulkPause} /></div>}
    </div>
  );
}
