import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import {cookieMode,socketAuth} from '../../browserSession';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { Volume2, VolumeX, X, Moon, Radio, FlaskConical, RotateCcw } from 'lucide-react';
import { agentOfficeApi, API_ORIGIN } from '../../api/agentOffice';
import OfficeCanvas from './OfficeCanvas';
import { Bar, CopyButton } from './ui';
import { TIERS, CLASS_HELP, stageOf } from './hubData';
import {
  STATES, mergeBase, roomsOf, deriveAgents, describe, ago, effectiveState,
  startOfDay, summarize, createDemo, demoHealth,
} from './officeModel';

// Agents → Office (docs/agents/AGENT-OFFICE.md in erydu-api).
// Live: GET /admin/agent-office/state + /events, polled every 10 s, plus the
// `agent-office:event` socket push. Demo: a simulated day, used when the API
// is not deployed yet or when switched on by hand.

const POLL_MS = 10_000;
const DEMO_MS = 1_500;

function useSound(enabled) {
  const ctxRef = useRef(null);
  return useCallback((kind) => {
    if (!enabled) return;
    const tones = {
      pr_merged: [523, 659, 784],
      pr_opened: [440, 554],
      blocked: [196, 165],
      notification: [660, 520],
    }[kind];
    if (!tones) return;
    try {
      const ctx = ctxRef.current || (ctxRef.current = new (window.AudioContext || window.webkitAudioContext)());
      tones.forEach((f, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.value = f;
        g.gain.value = 0.04;
        o.connect(g).connect(ctx.destination);
        const t = ctx.currentTime + i * 0.11;
        o.start(t);
        g.gain.setValueAtTime(0.04, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
        o.stop(t + 0.11);
      });
    } catch { /* no audio */ }
  }, [enabled]);
}

const fmtTime = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function AgentOffice({ registry, onGoto }) {
  useAdminText();

  const [mode, setMode] = useState('loading'); // loading | live | demo
  const [note, setNote] = useState('');
  const [liveAgents, setLiveAgents] = useState([]); // GET /state agents (health, last_event, budget)
  const [demoHealthMap, setDemoHealthMap] = useState({});
  const [tier, setTier] = useState('');
  const [onlyActive, setOnlyActive] = useState(false);
  const [events, setEvents] = useState([]); // today, oldest first
  const [now, setNow] = useState(Date.now());
  const [replayAt, setReplayAt] = useState(null); // null = live
  const [room, setRoom] = useState('');
  const [selected, setSelected] = useState(null);
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('office_sound') === '1'; } catch { return false; } });
  const [showDay, setShowDay] = useState(false);
  const [socketOn, setSocketOn] = useState(false);
  const play = useSound(sound);
  const playRef = useRef(play);
  playRef.current = play;
  const demoRef = useRef(null);
  const registryRef = useRef(registry);
  registryRef.current = registry;

  const pushEvent = useCallback((e) => {
    setEvents((list) => (list.some((x) => x.id === e.id && x.agent === e.agent && x.created_at === e.created_at)
      ? list : [...list, e].slice(-3000)));
    playRef.current(e.kind);
  }, []);

  // ---- live loading
  const loadLive = useCallback(async () => {
    const [st, ev] = await Promise.all([
      agentOfficeApi.state(),
      agentOfficeApi.events({ since: new Date(startOfDay()).toISOString(), limit: 2000 }),
    ]);
    setLiveAgents(st.agents || []);
    setEvents((old) => {
      const known = new Set(ev.map((e) => e.id));
      const extra = old.filter((e) => !known.has(e.id) && e.id > (ev.length ? ev[ev.length - 1].id : 0));
      return [...ev, ...extra];
    });
    setNow(Date.now());
  }, []);

  const startDemo = useCallback((why) => {
    const agents = registryRef.current;
    const demo = createDemo(agents);
    demoRef.current = demo;
    setDemoHealthMap(demoHealth(agents));
    setEvents(demo.seed());
    setNote(why || '');
    setMode('demo');
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadLive()
      .then(() => { if (!cancelled) setMode('live'); })
      .catch((err) => {
        if (cancelled) return;
        const s = err?.response?.status;
        const why = s === 404
          ? 'The Agent Office API is not deployed yet — showing a simulated day.'
          : s === 403
            ? 'Your account cannot read the Agent Office (admin/developer with a verified 2FA session only) — showing a simulated day.'
            : 'Could not reach the Agent Office API — showing a simulated day.';
        startDemo(why);
      });
    return () => { cancelled = true; };
  }, [loadLive, startDemo]);

  // ---- live: polling + socket
  useEffect(() => {
    if (mode !== 'live') return undefined;
    const poll = setInterval(() => { loadLive().catch(() => {}); }, POLL_MS);
    let socket;
    try {
      socket = io(API_ORIGIN, {
        path: '/api/chat/socket',
        auth: cb=>{socketAuth(localStorage.getItem('admin_token')).then(cb).catch(()=>cb({}));},
        withCredentials:cookieMode,
        transports: ['websocket', 'polling'],
      });
      socket.on('connect', () => setSocketOn(true));
      socket.on('disconnect', () => setSocketOn(false));
      socket.on('agent-office:event', (e) => { pushEvent(e); setNow(Date.now()); });
    } catch { /* polling still works */ }
    return () => { clearInterval(poll); if (socket) socket.disconnect(); };
  }, [mode, loadLive, pushEvent]);

  // ---- demo ticking
  useEffect(() => {
    if (mode !== 'demo') return undefined;
    const t = setInterval(() => {
      if (demoRef.current) pushEvent(demoRef.current.next());
      setNow(Date.now());
    }, DEMO_MS);
    return () => clearInterval(t);
  }, [mode, pushEvent]);

  // clock (idle transitions happen with time alone)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { try { localStorage.setItem('office_sound', sound ? '1' : '0'); } catch { /* ignore */ } }, [sound]);

  // ---- derived
  const base = useMemo(() => (mode === 'demo'
    ? registry.map((a) => ({ ...a, health: demoHealthMap[a.agent] || null, last_event: null }))
    : mergeBase(registry, liveAgents)), [mode, registry, liveAgents, demoHealthMap]);
  const dayStart = startOfDay(now);
  const firstEvent = events.length ? new Date(events[0].created_at).getTime() : now - 3600e3;
  const sliderMin = Math.min(Math.max(dayStart, firstEvent - 60e3), now - 60e3);
  const t = replayAt == null ? now : replayAt;
  const fallback = useMemo(() => {
    if (replayAt != null) return {};
    return Object.fromEntries(base.filter((a) => a.last_event).map((a) => [a.agent, a.last_event]));
  }, [base, replayAt]);
  const agents = useMemo(() => deriveAgents(base, events, t, fallback), [base, events, t, fallback]);
  const rooms = useMemo(() => roomsOf(base).map((r) => r.name), [base]);
  const shown = useMemo(() => agents.filter((a) => (!tier || a.tier === tier) && (!onlyActive || (!a.paused && a.state !== 'offline'))), [agents, tier, onlyActive]);
  const setupDone = useMemo(() => agents.filter((a) => stageOf(a.setup).label === 'Complete').length, [agents]);
  const pausedN = useMemo(() => agents.filter((a) => a.paused).length, [agents]);
  const feed = useMemo(() => {
    const upto = events.filter((e) => new Date(e.created_at).getTime() <= t);
    return upto.slice(-25).reverse();
  }, [events, t]);
  const byName = useMemo(() => Object.fromEntries(agents.map((a) => [a.agent, a])), [agents]);
  const counts = useMemo(() => {
    const c = {};
    for (const a of agents) { const s = effectiveState(a); c[s] = (c[s] || 0) + 1; }
    return c;
  }, [agents]);
  const sel = selected ? byName[selected] : null;
  const selEvents = useMemo(() => (selected
    ? events.filter((e) => e.agent === selected && new Date(e.created_at).getTime() <= t).slice(-12).reverse()
    : []), [events, selected, t]);
  const day = useMemo(() => (showDay ? summarize(events, agents, dayStart, now) : null), [showDay, events, agents, dayStart, now]);

  if (mode === 'loading') {
    return <div className="p-8 text-slate">{adminText("Opening the office…")}</div>;
  }

  const active = agents.length - (counts.offline || 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {mode === 'live' ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
            <Radio size={12} />{adminText(" Live")}{socketOn ? '' : adminText(' (polling)')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold">
            <FlaskConical size={12} />{adminText(" Demo ")}</span>
        )}
        {replayAt != null && (
          <span className="rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 text-xs font-semibold">{adminText(" Replay · ")}{fmtTime(replayAt)}
          </span>
        )}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm"
            aria-label={adminText("Group")}
          >
            <option value="">{adminText("All groups")}</option>
            {Object.entries(TIERS).map(([k, v]) => <option key={k} value={k}>{adminText(v)}</option>)}
          </select>
          <label className="inline-flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={onlyActive} onChange={(e) => setOnlyActive(e.target.checked)} />{adminText(" At work only ")}</label>
          <select
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm"
            aria-label={adminText("Room")}
          >
            <option value="">{adminText("All rooms")}</option>
            {rooms.map((r) => <option key={r} value={r}>{adminText(r)}</option>)}
          </select>
          <button
            type="button"
            onClick={() => setSound((s) => !s)}
            className="rounded-lg border border-line bg-white p-2"
            title={adminText(sound ? 'Sound on' : 'Sound off')}
            aria-label={adminText(sound ? 'Turn sound off' : 'Turn sound on')}
          >
            {actionLabel(sound ? <Volume2 size={16} /> : <VolumeX size={16} />)}
          </button>
          <button
            type="button"
            onClick={() => setShowDay(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium"
          >
            <Moon size={14} />{actionLabel(adminText(" End of day "))}</button>
          {mode === 'live' ? (
            <button type="button" onClick={() => startDemo('Demo switched on by hand.')} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm">{actionLabel(adminText(" Demo "))}</button>
          ) : (
            <button
              type="button"
              onClick={() => { setMode('loading'); loadLive().then(() => { setNote(''); setMode('live'); }).catch(() => startDemo('Still no Agent Office API — staying in demo.')); }}
              className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm"
            >{actionLabel(adminText(" Try live "))}</button>
          )}
        </div>
      </div>

      {note && <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{note}</div>}

      {/* stats */}
      <div className="flex flex-wrap gap-2 text-xs">
        <Stat label={adminText("At work")} value={`${active}/${agents.length}`} />
        <Stat label={adminText("Set up")} value={`${setupDone}/${agents.length}`} color="#16a34a" />
        {pausedN > 0 && <Stat label={adminText("Paused")} value={pausedN} color="#d97706" />}
        {['typing', 'reading', 'running', 'waiting', 'blocked', 'helper', 'review', 'shipped', 'idle'].map((s) => (
          counts[s] ? <Stat key={s} label={adminText(STATES[s].label)} value={counts[s]} color={STATES[s].color} /> : null
        ))}
      </div>

      {/* feed */}
      <div className="rounded-xl border border-line bg-white px-3 py-2 overflow-x-auto">
        <div className="flex gap-4 whitespace-nowrap text-sm">
          {feed.length === 0 && <span className="text-slate">{adminText("No activity yet today.")}</span>}
          {feed.map((e) => {
            const a = byName[e.agent];
            return (
              <button
                type="button"
                key={`${e.id}-${e.created_at}`}
                onClick={() => setSelected(e.agent)}
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                <span className="text-slate text-xs">{fmtTime(e.created_at)}</span>
                <span>{a ? a.emoji : '🤖'}</span>
                <span className="font-medium">{a ? a.title.replace(/^F\d+\s+/, '') : e.agent}</span>
                <span className={e.kind === 'blocked' ? 'text-red-600' : e.kind === 'pr_merged' ? 'text-emerald-600' : 'text-slate'}>{describe(e)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="w-full min-w-0 flex-1 rounded-2xl border border-line bg-stone-100 p-2">
          <OfficeCanvas agents={shown} room={room} selected={selected} onSelect={setSelected} />
          {/* replay */}
          <div className="flex items-center gap-3 px-2 pt-3 pb-1">
            <span className="text-xs text-slate w-12">{fmtTime(sliderMin)}</span>
            <input
              type="range"
              min={sliderMin}
              max={now}
              step={60_000}
              value={t}
              onChange={(e) => {
                const v = Number(e.target.value);
                setReplayAt(v >= now - 60_000 ? null : v);
              }}
              className="flex-1 accent-teal-700"
              aria-label={adminText("Replay the day")}
            />
            <span className="text-xs text-slate w-12 text-end">{adminText("now")}</span>
            {replayAt != null && (
              <button type="button" onClick={() => setReplayAt(null)} className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700">
                <RotateCcw size={12} />{actionLabel(adminText(" Live "))}</button>
            )}
          </div>
          <Legend />
        </div>

        {sel && (
          <aside className="w-full lg:w-80 shrink-0 rounded-2xl border border-line bg-white p-4 space-y-3">
            <div className="flex items-start gap-2">
              <span className="text-2xl leading-none">{sel.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{sel.title}</div>
                <div className="text-xs text-slate">{sel.room} · <code dir="ltr">{sel.agent}</code></div>
              </div>
              <button type="button" onClick={() => setSelected(null)} aria-label={adminText("Close")} className="p-1 text-slate"><X size={16} /></button>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: sel.paused ? '#d97706' : STATES[effectiveState(sel)].color }} />
              <span className="font-medium">{sel.paused ? adminText('Paused') : STATES[effectiveState(sel)].label}</span>
              <span className="ms-auto text-xs text-slate" title={adminText(CLASS_HELP[sel.klass])}>{adminText("Class ")}{sel.klass}</span>
            </div>
            {sel.budget && (
              <div className="space-y-1 text-sm">
                <div className="flex items-center justify-between"><span className="text-slate text-xs">{adminText("Tasks today")}</span><Bar value={sel.budget.tasks_used} max={sel.budget.tasks_cap} over={sel.budget.tasks_used > sel.budget.tasks_cap} /></div>
                <div className="flex items-center justify-between"><span className="text-slate text-xs">{adminText("Setup")}</span><Bar value={stageOf(sel.setup).done} max={stageOf(sel.setup).total} color="#d97706" label={adminText(stageOf(sel.setup).label)} /></div>
                <div className="flex items-center justify-between"><span className="text-slate text-xs">{adminText("Account")}</span><span className="text-xs">{sel.github_login || adminText('not created')}</span></div>
              </div>
            )}
            {onGoto && (
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={() => onGoto('roster', sel.agent)} className="rounded-lg border border-line px-2 py-1 text-xs font-medium hover:bg-stone-50">{actionLabel(adminText("Details"))}</button>
                <button type="button" onClick={() => onGoto('tasks', sel.agent)} className="rounded-lg border border-line px-2 py-1 text-xs font-medium hover:bg-stone-50">{actionLabel(adminText("New task"))}</button>
                <button type="button" onClick={() => onGoto('prompts', sel.agent)} className="rounded-lg border border-line px-2 py-1 text-xs font-medium hover:bg-stone-50">{actionLabel(adminText("Prompts"))}</button>
                {sel.prompt && <CopyButton text={adminText(sel.prompt)} label={adminText("Copy prompt")} className="!px-2 !py-1 !text-xs" />}
              </div>
            )}
            <div className="text-sm">
              <div className="text-slate text-xs mb-0.5">{adminText("Last")}</div>
              {sel.last_event ? (
                <div>
                  {describe(sel.last_event)} <span className="text-slate text-xs">· {ago(sel.last_event.created_at, t)}</span>
                  {(sel.last_event.repo || sel.last_event.branch) && (
                    <div className="text-xs text-slate mt-0.5">{sel.last_event.repo}{sel.last_event.branch ? ` @ ${sel.last_event.branch}` : ''}</div>
                  )}
                </div>
              ) : <div className="text-slate">{adminText("Nothing yet.")}</div>}
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <Mini label={adminText("Events")} value={sel.today.events} />
              <Mini label={adminText("PRs")} value={sel.today.prs} />
              <Mini label={adminText("Shipped")} value={sel.today.shipped} />
            </div>
            {sel.feature && (
              <div className="text-sm">
                <div className="text-slate text-xs mb-0.5">{adminText("Health (")}{sel.feature}{adminText(", from FEATURES.md)")}</div>
                {sel.health
                  ? <div>🔴 {sel.health.red} · 🟠 {sel.health.orange} · 🟡 {sel.health.yellow}</div>
                  : <div className="text-slate">{adminText("No health report yet.")}</div>}
              </div>
            )}
            <div>
              <div className="text-slate text-xs mb-1">{adminText("Recent")}</div>
              <ul className="space-y-1 text-sm max-h-64 overflow-y-auto">
                {selEvents.length === 0 && <li className="text-slate">{adminText("No events today.")}</li>}
                {selEvents.map((e) => (
                  <li key={`${e.id}-${e.created_at}`} className="flex gap-2">
                    <span className="text-xs text-slate w-11 shrink-0">{fmtTime(e.created_at)}</span>
                    <span className="min-w-0 break-words">{describe(e)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>

      {day && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setShowDay(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <PageTitle as="h2" className="text-xl font-semibold">{headingLabel(adminText("🌙 End of day · "))}{headingLabel(new Date(now).toLocaleDateString())}</PageTitle>
              <button type="button" onClick={() => setShowDay(false)} aria-label={adminText("Close")} className="p-1 text-slate"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center mb-4">
              <Mini label={adminText("Agents at work")} value={day.active} />
              <Mini label={adminText("Events")} value={day.events} />
              <Mini label={adminText("Files edited")} value={day.files} />
              <Mini label={adminText("PRs opened")} value={day.prsOpened} />
              <Mini label={adminText("Shipped")} value={day.shipped} />
              <Mini label={adminText("Blocked")} value={day.blocked} />
            </div>
            {day.top.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-slate mb-1">{adminText("Busiest")}</div>
                {day.top.map(({ agent, n }) => (
                  <div key={agent.agent} className="text-sm">{agent.emoji} {agent.title} — {n}{adminText(" events")}</div>
                ))}
              </div>
            )}
            {day.shippedList.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-slate mb-1">{adminText("Shipped")}</div>
                {day.shippedList.slice(-6).map((e) => (
                  <div key={`${e.id}-${e.created_at}`} className="text-sm">🚀 {byName[e.agent]?.emoji}{adminText(" PR #")}{e.pr_number} {e.repo ? `${adminText("in ")}${e.repo}` : ''}</div>
                ))}
              </div>
            )}
            {day.blockedAgents.length > 0 && (
              <div className="mb-3">
                <div className="text-xs text-slate mb-1">{adminText("Were blocked today")}</div>
                <div className="text-sm">{day.blockedAgents.map((a) => `${a.emoji} ${a.title}`).join(', ')}</div>
              </div>
            )}
            <div className="text-xs text-slate">{day.waits}{adminText(" times an agent waited for you · ")}{day.helpers}{adminText(" helpers called")}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, color }) {
  useAdminText();

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1">
      {color && <span className="h-2 w-2 rounded-full" style={{ background: color }} />}
      <span className="text-slate">{adminText(label)}</span>
      <span className="font-semibold">{value}</span>
    </span>
  );
}

function Mini({ label, value }) {
  useAdminText();

  return (
    <div className="rounded-lg bg-stone-50 border border-line py-2">
      <div className="text-lg font-bold">{value}</div>
      <div className="text-[11px] text-slate">{adminText(label)}</div>
    </div>
  );
}

function Legend() {
  useAdminText();

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 px-2 pt-2 pb-1 text-[11px] text-slate">
      <span>{adminText("⌨️ typing")}</span><span>{adminText("📖 reading")}</span><span>{adminText("🏃 running a command")}</span><span>{adminText("❓ waiting for you")}</span>
      <span>{adminText("❗ blocked")}</span><span>{adminText("👾 helper")}</span><span>{adminText("PR in review")}</span><span>{adminText("🎉 shipped")}</span><span>{adminText("💤 idle")}</span>
      <span>{adminText("💡 lamp = feature health (red 🔴 / orange 🟠 / green / grey = no report)")}</span>
    </div>
  );
}
