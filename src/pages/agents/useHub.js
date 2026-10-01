import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { agentOfficeApi } from '../../api/agentOffice';
import { STATIC_AGENTS, STEPS } from './hubData';

// State for the hub. With the API deployed, edits are saved on the server (shared,
// durable). Without it, they are kept in this browser only (and the UI says so).
const K_EDITS = 'agent_hub_edits_v1';
const K_TASKS = 'agent_hub_tasks_v1';
const K_FREEZE = 'agent_hub_freeze_v1';

const load = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch { return fallback; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

function apply(base, patch) {
  if (!patch) return base;
  const setup = { ...base.setup, ...(patch.setup || {}) };
  return {
    ...base,
    github_login: 'github_login' in patch ? patch.github_login : base.github_login,
    paused: 'paused' in patch ? !!patch.paused : base.paused,
    notes: 'notes' in patch ? patch.notes : base.notes,
    setup,
  };
}

const errMsg = (e, fallback) => (e && e.response && e.response.data && e.response.data.error) || fallback;

export function useHub() {
  const [remote, setRemote] = useState(null); // null = checking, false = not available, array = server registry
  const [edits, setEdits] = useState(() => load(K_EDITS, {}));
  const [tasks, setTasks] = useState(() => load(K_TASKS, []));
  const [freeze, setFreezeState] = useState(() => !!load(K_FREEZE, false));
  const [error, setError] = useState('');
  const [pending, setPending] = useState({}); // edits shown at once while the server saves them
  const [live, setLive] = useState(null); // Map agent -> live fields from the Office state call
  const remoteRef = useRef(null);
  remoteRef.current = remote;
  const freezeRef = useRef(freeze);
  freezeRef.current = freeze;
  const readyRef = useRef(null); // promise of the first server check

  const reload = useCallback(async () => {
    try {
      const [reg, tk, st] = await Promise.all([
        agentOfficeApi.registry(),
        agentOfficeApi.tasks().catch(() => null),
        agentOfficeApi.settings().catch(() => null),
      ]);
      if (!Array.isArray(reg) || !reg.length) { remoteRef.current = false; setRemote(false); return false; } // empty = API up but not migrated
      remoteRef.current = reg;
      setRemote(reg);
      if (tk) setTasks(tk);
      if (st) setFreezeState(st.freeze === '1');
      return true;
    } catch {
      remoteRef.current = false;
      setRemote(false);
      return false;
    }
  }, []);
  useEffect(() => { readyRef.current = reload(); }, [reload]);

  // Wait for the first server check so an early edit picks the right path.
  const settled = useCallback(async () => {
    if (remoteRef.current === null && readyRef.current) { try { await readyRef.current; } catch { /* reload never rejects */ } }
  }, []);

  // Live state (roster/control): poll the Office state while the server is on.
  const remoteOn = Array.isArray(remote);
  useEffect(() => {
    if (!remoteOn) { setLive(null); return undefined; }
    let stop = false;
    const tick = async () => {
      try {
        const st = await agentOfficeApi.state();
        if (stop || !st || !Array.isArray(st.agents)) return;
        setLive(new Map(st.agents.map((x) => [x.agent, x])));
      } catch { /* keep the previous values */ }
    };
    tick();
    const t = setInterval(tick, 10000);
    return () => { stop = true; clearInterval(t); };
  }, [remoteOn]);

  const registry = useMemo(() => {
    const byRemote = Array.isArray(remote) ? new Map(remote.map((r) => [r.agent, r])) : null;
    return STATIC_AGENTS.map((a) => {
      if (byRemote && byRemote.has(a.agent)) {
        const r = byRemote.get(a.agent);
        const merged = apply(apply(a, { github_login: r.github_login, paused: r.paused, notes: r.notes, setup: r.setup }), pending[a.agent]);
        const l = live && live.get(a.agent);
        if (!l) return merged;
        return { ...merged, state: l.state, last_event: l.last_event, today: l.today, budget: l.budget };
      }
      return apply(a, edits[a.agent]);
    });
  }, [remote, edits, pending, live]);

  const update = useCallback(async (agent, patch) => {
    setError('');
    await settled();
    if (Array.isArray(remoteRef.current)) {
      setPending((old) => {
        const cur = old[agent] || {};
        return { ...old, [agent]: { ...cur, ...patch, setup: { ...(cur.setup || {}), ...(patch.setup || {}) } } };
      });
      try { await agentOfficeApi.patchAgent(agent, patch); await reload(); }
      catch (e) { setError(errMsg(e, 'Could not save')); }
      // Saved (or failed): the server copy is the truth again, so drop the temporary edit.
      setPending((old) => { const { [agent]: _drop, ...rest } = old; return rest; });
      return;
    }
    setEdits((old) => {
      const cur = old[agent] || {};
      const next = { ...old, [agent]: { ...cur, ...patch, setup: { ...(cur.setup || {}), ...(patch.setup || {}) } } };
      save(K_EDITS, next);
      return next;
    });
  }, [reload, settled]);

  // Pause/resume many agents; one reload (server) or one storage write (local) at the end.
  const bulkPause = useCallback(async (agentIds, value) => {
    setError('');
    await settled();
    const ids = Array.isArray(agentIds) ? agentIds : [];
    if (!ids.length) return;
    const paused = !!value;
    if (Array.isArray(remoteRef.current)) {
      setPending((old) => { const next = { ...old }; ids.forEach((id) => { next[id] = { ...(next[id] || {}), paused }; }); return next; });
      for (const id of ids) {
        try { await agentOfficeApi.patchAgent(id, { paused }); }
        catch (e) { setError(errMsg(e, 'Could not save')); }
      }
      await reload();
      setPending((old) => { const next = { ...old }; ids.forEach((id) => { delete next[id]; }); return next; });
      return;
    }
    setEdits((old) => {
      const next = { ...old };
      ids.forEach((id) => { next[id] = { ...(next[id] || {}), paused }; });
      save(K_EDITS, next);
      return next;
    });
  }, [reload, settled]);

  const addTask = useCallback(async (t) => {
    setError('');
    await settled();
    if (Array.isArray(remoteRef.current)) {
      try { const r = await agentOfficeApi.addTask(t); await reload(); return r; }
      catch (e) { setError(errMsg(e, 'Could not save')); return null; }
    }
    const row = { id: Date.now(), ...t, body: t.body || '', status: 'draft', issue_url: null, created_at: new Date().toISOString() };
    setTasks((old) => { const next = [row, ...old]; save(K_TASKS, next); return next; });
    return row;
  }, [reload, settled]);

  const patchTask = useCallback(async (id, patch) => {
    setError('');
    await settled();
    if (Array.isArray(remoteRef.current)) {
      try { await agentOfficeApi.patchTask(id, patch); await reload(); }
      catch (e) { setError(errMsg(e, 'Could not save')); }
      return;
    }
    setTasks((old) => { const next = old.map((t) => (t.id === id ? { ...t, ...patch } : t)); save(K_TASKS, next); return next; });
  }, [reload, settled]);

  const setFreeze = useCallback(async (value) => {
    setError('');
    await settled();
    const prev = freezeRef.current;
    setFreezeState(value);
    if (Array.isArray(remoteRef.current)) {
      try { await agentOfficeApi.setFreeze(value); }
      catch (e) { setFreezeState(prev); setError(errMsg(e, 'Could not save the freeze note')); }
    } else save(K_FREEZE, value);
  }, [settled]);

  const doneSteps = (a) => STEPS.filter((s) => a.setup[s.key]).length;
  return { registry, remoteMode: Array.isArray(remote), checking: remote === null, tasks, freeze, error, update, bulkPause, addTask, patchTask, setFreeze, reload, doneSteps };
}
