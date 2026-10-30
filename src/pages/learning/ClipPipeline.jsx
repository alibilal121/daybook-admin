import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useCallback, useEffect, useRef, useState } from 'react';
import { Archive, MonitorPlay, Pause, Play, Save, Square } from 'lucide-react';
import { toast } from 'react-toastify';
import { Badge, Button, Card, PageHeader } from '../../components/ui';
import { pipelineApi } from '../../api/clipsApi';
import HearItTabs from './HearItTabs';

const BRANCHES = {
  youtube: { label: 'YouTube', icon: MonitorPlay, logLabel: 'YouTube' },
  archive: { label: 'Internet Archive', icon: Archive, logLabel: 'Archive' },
};
const PHASES = ['discover', 'verify', 'add'];

function ago(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return 'just now';
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return sec + 's ago';
  const min = Math.floor(sec / 60);
  if (min < 60) return min + 'm ago';
  return Math.floor(min / 60) + 'h ago';
}

export default function ClipPipeline() {
  useAdminText();

  const [status, setStatus] = useState(null);
  const [activeLog, setActiveLog] = useState('youtube');
  const [logs, setLogs] = useState([]);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [storageForm, setStorageForm] = useState({ media_cap_mb: 51200, max_video_mb: 500, host_reserve_mb: 5000 });
  const [storageDirty, setStorageDirty] = useState(false);
  const [storageSaving, setStorageSaving] = useState(false);
  const logRef = useRef(null);
  const wasAtBottom = useRef(true);

  const running = status?.running || [];
  const runningFor = useCallback((branch) => running.find((r) => r.branch === branch), [running]);

  const loadStatus = useCallback(async () => {
    try { setStatus(await pipelineApi.status()); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Could not load pipeline status')); }
  }, []);

  const loadLogs = useCallback(async (branch) => {
    try {
      const data = await pipelineApi.logs({ branch: branch || activeLog, lines: 200 });
      setLogs(data.lines || []);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not load pipeline log'));
    }
  }, [activeLog]);

  useEffect(() => {
    loadStatus();
    const id = setInterval(loadStatus, 5000);
    return () => clearInterval(id);
  }, [loadStatus]);

  useEffect(() => {
    if (!storageDirty && status?.config) {
      setStorageForm({
        media_cap_mb: status.config.media_cap_mb ?? 51200,
        max_video_mb: status.config.max_video_mb ?? 500,
        host_reserve_mb: status.config.host_reserve_mb ?? 5000,
      });
    }
  }, [status, storageDirty]);

  useEffect(() => { loadLogs(activeLog); }, [activeLog, loadLogs]);

  const activeRunning = Boolean(runningFor(activeLog));
  useEffect(() => {
    const id = setInterval(() => loadLogs(activeLog), activeRunning ? 3000 : 30000);
    return () => clearInterval(id);
  }, [activeLog, activeRunning, loadLogs]);

  useEffect(() => {
    if (!paused && wasAtBottom.current && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs, paused]);

  const setBranch = async (branch, value) => {
    setBusy(true);
    try {
      const config = await pipelineApi.setConfig({ [branch]: value });
      setStatus((prev) => prev ? { ...prev, config } : prev);
      toast.success(adminText(BRANCHES[branch].label + (value ? ' enabled' : ' disabled')));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not update config'));
    } finally { setBusy(false); }
  };

  const saveStorage = async () => {
    const values = Object.fromEntries(
      Object.entries(storageForm).map(([key, value]) => [key, Number(value)])
    );
    if (Object.values(values).some((value) => !Number.isInteger(value) || value <= 0)) {
      toast.error(adminText('Storage settings must be positive whole numbers'));
      return;
    }
    setStorageSaving(true);
    try {
      await pipelineApi.setConfig(values);
      setStorageDirty(false);
      await loadStatus();
      toast.success(adminText('Storage settings saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not save storage settings'));
    } finally {
      setStorageSaving(false);
    }
  };

  const run = async (branch, phase) => {
    setBusy(true);
    try {
      await pipelineApi.run({ branch, phase });
      toast.success(adminText(BRANCHES[branch].label + ': ' + phase + ' started'));
      setTimeout(loadStatus, 1000);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || ('Could not start ' + phase)));
      await loadStatus();
    } finally { setBusy(false); }
  };

  const stop = async (entry) => {
    setBusy(true);
    try {
      await pipelineApi.stop({ branch: entry.branch, phase: entry.phase });
      toast.success(adminText(BRANCHES[entry.branch].label + ': ' + entry.phase + ' stopped'));
      await loadStatus();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not stop process'));
      await loadStatus();
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader
        
        title={adminText("Clip Pipeline")}
        
      />
      <HearItTabs />
      <StoragePanel
        status={status}
        form={storageForm}
        dirty={storageDirty}
        saving={storageSaving}
        onChange={(key, value) => {
          setStorageDirty(true);
          setStorageForm((prev) => ({ ...prev, [key]: value }));
        }}
        onSave={saveStorage}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {Object.entries(BRANCHES).map(([branch, meta]) => (
          <BranchCard key={branch} branch={branch} meta={meta} status={status}
            enabled={Boolean(status?.config?.[branch])} running={runningFor(branch)} busy={busy}
            onToggle={(value) => setBranch(branch, value)} onRun={(phase) => run(branch, phase)} onStop={stop} />
        ))}
      </div>
      <Card className="mt-4" padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-5 py-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">{headingLabel(adminText("Live log"))}</h2>
            <p className="sr-only">{adminText("Refreshes every ")}{activeRunning ? adminText('3 seconds while running') : adminText('30 seconds')}.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-zinc-200 p-0.5">
              {Object.entries(BRANCHES).map(([branch, meta]) => (
                <button key={branch} type="button" onClick={() => { setActiveLog(branch); setPaused(false); }}
                  className={'rounded-md px-3 py-1.5 text-xs font-medium transition-colors ' +
                    (activeLog === branch ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-500 hover:text-zinc-800')}>
                  {actionLabel(meta.logLabel)}
                </button>
              ))}
            </div>
            <Button size="sm" variant="secondary" onClick={() => setPaused((v) => !v)}>
              {paused ? <Play size={14} /> : <Pause size={14} />}
              {paused ? adminText('Resume scrolling') : adminText('Pause scrolling')}
            </Button>
          </div>
        </div>
        <div ref={logRef} onScroll={(e) => {
          const el = e.currentTarget;
          wasAtBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }} className="h-[520px] overflow-auto bg-zinc-950 p-4 font-mono text-xs leading-5 text-zinc-200">
          {logs.length ? logs.map((line, i) => <div key={i}>{line}</div>) : <span className="text-zinc-500">{adminText("No log output yet.")}</span>}
        </div>
      </Card>
    </div>
  );
}

function StoragePanel({ status, form, dirty, saving, onChange, onSave }) {
  useAdminText();

  const storage = status?.storage;
  const used = Number(storage?.media_used_mb || 0);
  const cap = Number(storage?.media_cap_mb || form.media_cap_mb || 51200);
  const hostFree = Number(storage?.host_free_mb || 0);
  const reserve = Number(storage?.host_reserve_mb || form.host_reserve_mb || 5000);
  const videos = Number(storage?.video_count || 0);
  const percent = cap > 0 ? Math.min(100, (used / cap) * 100) : 0;
  const barClass = percent > 90 ? 'bg-red-500' : percent > 75 ? 'bg-amber-500' : 'bg-emerald-500';
  const fmtMb = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 });
  const fmtGb = (value) => (Number(value) / 1024).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">{headingLabel(adminText("Storage"))}</h2>
          
        </div>
        <div className="rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-600">{percent.toFixed(1)}{adminText("% used")}</div>
      </div>

      <div className="mt-5 space-y-3">
        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="w-20 font-medium text-zinc-600">{adminText("Media:")}</span>
            <span className="font-semibold tabular-nums text-zinc-900">{fmtMb(used)}{adminText(" MB / ")}{fmtGb(cap)}{adminText(" GB")}</span>
            <span className="text-xs text-zinc-500">{percent.toFixed(1)}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100">
            <div className={'h-full rounded-full transition-all ' + barClass} style={{ width: `${percent}%` }} />
          </div>
        </div>
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div><span className="inline-block w-20 font-medium text-zinc-600">{adminText("Host disk:")}</span><span className="font-semibold tabular-nums text-zinc-900">{fmtGb(hostFree)}{adminText(" GB free")}</span><span className="ml-2 text-xs text-zinc-500">{adminText("(reserve ")}{fmtGb(reserve)}{adminText(" GB)")}</span></div>
          <div><span className="inline-block w-20 font-medium text-zinc-600">{adminText("Videos:")}</span><span className="font-semibold tabular-nums text-zinc-900">{videos.toLocaleString()}</span></div>
        </div>
      </div>

      <div className="mt-5 border-t border-zinc-200 pt-4">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">{adminText("Settings")}</div>
        <div className="grid gap-3 md:grid-cols-4">
          {['media_cap_mb', 'max_video_mb', 'host_reserve_mb'].map((key) => {
            const labels = { media_cap_mb: 'Media budget (MB)', max_video_mb: 'Max video size (MB)', host_reserve_mb: 'Host free reserve (MB)' };
            return (
              <label key={key} className="block md:col-span-1">
                <span className="mb-1.5 block text-xs font-medium text-zinc-600">{adminText(labels[key])}</span>
                <input
                  type="number" min="1" step="1" value={form[key]}
                  onChange={(e) => onChange(key, e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-100"
                />
              </label>
            );
          })}
          <div className="flex items-end md:col-span-1">
            <Button onClick={onSave} disabled={!dirty || saving}>
              <Save size={14} /> {saving ? adminText('Saving…') : adminText('Save')}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function BranchCard({ branch, meta, status, enabled, running, busy, onToggle, onRun, onStop }) {
  useAdminText();

  const Icon = meta.icon;
  const counts = status?.counts?.[branch] || { candidates: 0, verified: 0, published: 0 };
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600"><Icon size={19} /></div>
          <div><h2 className="text-base font-semibold text-zinc-900">{headingLabel(adminText(meta.label))}</h2></div>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-600">
          <span>{enabled ? adminText('On') : adminText('Off')}</span>
          <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} disabled={busy} className="sr-only" />
          <span className={'relative h-6 w-11 rounded-full transition-colors ' + (enabled ? 'bg-emerald-600' : 'bg-zinc-300')}>
            <span className={'absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ' + (enabled ? 'translate-x-6' : 'translate-x-1')} />
          </span>
        </label>
      </div>
      <div className="mt-5 grid grid-cols-3 divide-x rounded-lg border border-zinc-200 bg-zinc-50 py-3">
        <Stat label={adminText("Candidates")} value={counts.candidates} /><Stat label={adminText("Verified")} value={counts.verified} /><Stat label={adminText("Published")} value={counts.published} />
      </div>
      {running && <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2">
        <div className="flex items-center gap-2"><Badge tone="emerald">{adminText("Running: ")}{adminText(running.phase)}</Badge><span className="text-xs text-zinc-600">{adminText("PID ")}{running.pid} · {ago(running.started_at)}</span></div>
        <Button size="sm" variant="danger" onClick={() => onStop(running)} disabled={busy}><Square size={13} />{adminText(" Stop")}</Button>
      </div>}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {PHASES.map((phase) => <Button key={phase} size="sm" variant="secondary" disabled={busy || Boolean(running)} onClick={() => onRun(phase)}>
          <Play size={13} /> {adminText(phase[0].toUpperCase() + phase.slice(1))}
        </Button>)}
      </div>
    </Card>
  );
}

function Stat({ label, value }) {
  useAdminText();

  return <div className="text-center"><div className="text-lg font-semibold tabular-nums text-zinc-900">{Number(value).toLocaleString()}</div><div className="mt-0.5 text-[11px] text-zinc-500">{adminText(label)}</div></div>;
}
