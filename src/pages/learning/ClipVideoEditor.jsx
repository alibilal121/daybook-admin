import { adminText, useAdminText } from "../../i18n/adminText";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Play, Plus, Trash2, Save, FileUp, Timer, Search, Eye, EyeOff, AlertTriangle,
} from 'lucide-react';
import { Badge, Button, Card, ConfirmDialog, Input, PageHeader, Select, Skeleton } from '../../components/ui';
import ClipPlayer from '../../components/clips/ClipPlayer';
import {
  clipsApi, CLIP_LANGUAGES, langName, RIGHTS, RTL_LANGS, fmtMs, parseMs,
} from '../../api/clipsApi';

let tmpId = 0;
const withKey = (s) => ({ ...s, _key: s.id ? `s${s.id}` : `n${++tmpId}` });

/**
 * One video: details, subtitle import, and a line-by-line timing editor.
 * Timing workflow: play the video, press "Set start" / "Set end" on a
 * line (or Add line at the playhead), then Save lines.
 */
export default function ClipVideoEditor() {
  useAdminText();

  const { id } = useParams();
  const nav = useNavigate();
  const player = useRef(null);
  const [video, setVideo] = useState(null);
  const [lines, setLines] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [now, setNow] = useState(0);
  const [activeKey, setActiveKey] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const apply = useCallback((v) => {
    setVideo(v);
    setLines((v.segments || []).map(withKey));
    setDirty(false);
  }, []);

  useEffect(() => {
    clipsApi.getVideo(id).then(apply).catch(() => { toast.error(adminText('Video not found')); nav('/learning/clips'); });
  }, [id, apply, nav]);

  // Warn before leaving with unsaved lines.
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const update = (key, patch) => {
    setLines((ls) => ls.map((l) => (l._key === key ? { ...l, ...patch } : l)));
    setDirty(true);
  };

  const addAtPlayhead = () => {
    const start = player.current?.currentMs() ?? 0;
    const line = withKey({ start_ms: start, end_ms: start + 2000, text: '', translation: '', romanization: '' });
    setLines((ls) => [...ls, line].sort((a, b) => a.start_ms - b.start_ms));
    setActiveKey(line._key);
    setDirty(true);
  };

  const problems = useMemo(() => {
    const p = {};
    lines.forEach((l) => {
      if (!String(l.text || '').trim()) p[l._key] = 'Text is empty';
      else if (!(l.end_ms > l.start_ms)) p[l._key] = 'End must be after start';
      else if (l.end_ms - l.start_ms > 60000) p[l._key] = 'Longer than 60 s — split it';
    });
    return p;
  }, [lines]);

  const saveLines = async () => {
    if (Object.keys(problems).length) {
      toast.error(adminText('Fix the highlighted lines first'));
      return;
    }
    setSaving(true);
    try {
      apply(await clipsApi.saveSegments(id, lines.map(({ _key, ...l }) => l)));
      toast.success(adminText('Lines saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (status) => {
    if (dirty) { toast.info(adminText('Save your lines first')); return; }
    try {
      apply(await clipsApi.updateVideo(id, { status }));
      toast.success(adminText(status === 'published' ? 'Published — learners can find it now' : 'Moved back to draft'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Could not change status'));
    }
  };

  if (!video) return <Skeleton className="h-96" />;

  const rtl = RTL_LANGS.has(video.lang);
  const current = lines.find((l) => now >= l.start_ms && now < l.end_ms);

  return (
    <div>
      <PageHeader contextual
        
        title={adminText(video.title)}
        description={adminText(`${langName(video.lang)} · ${lines.length} lines`)}
        actions={(
          <>
            <Badge tone={video.status === 'published' ? 'emerald' : 'amber'}>{adminText(video.status)}</Badge>
            {video.status === 'published' ? (
              <Button variant="secondary" onClick={() => setStatus('draft')}><EyeOff size={14} />{adminText(" Unpublish")}</Button>
            ) : (
              <Button variant="secondary" onClick={() => setStatus('published')} disabled={!lines.length}><Eye size={14} />{adminText(" Publish")}</Button>
            )}
            <Button onClick={saveLines} disabled={!dirty || saving}><Save size={14} /> {saving ? adminText('Saving…') : adminText('Save lines')}</Button>
          </>
        )}
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-4">
          <ClipPlayer ref={player} video={video} onTime={setNow} />
          <div className="min-h-[3rem] rounded-xl bg-zinc-900 px-4 py-3 text-center text-lg font-medium text-white" dir={rtl ? 'rtl' : 'auto'} aria-live="polite">
            {current?.text || <span className="text-sm text-zinc-500">{fmtMs(now)}</span>}
          </div>
          <SubtitleImport videoId={id} hasLines={lines.length > 0} dirty={dirty} onImported={apply} />
          <DetailsForm video={video} onSaved={apply} onDelete={() => setConfirmDelete(true)} />
          <SearchTester lang={video.lang} />
        </div>

        <Card padded={false} className="flex max-h-[calc(100vh-10rem)] flex-col">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5">
            <div className="text-sm font-medium">{adminText("Lines ")}{dirty && <span className="ml-1 text-xs text-amber-600">{adminText("• unsaved")}</span>}</div>
            <Button size="sm" variant="secondary" onClick={addAtPlayhead}><Plus size={13} />{adminText(" Add line at ")}{fmtMs(now)}</Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {lines.length === 0 ? (
              <div className="p-8 text-center text-sm text-zinc-500">{adminText("Import a subtitle file or add lines while the video plays.")}</div>
            ) : lines.map((l, i) => (
              <LineRow
                key={l._key}
                index={i}
                line={l}
                rtl={rtl}
                active={l._key === activeKey || l === current}
                problem={problems[l._key]}
                onFocus={() => setActiveKey(l._key)}
                onChange={(patch) => update(l._key, patch)}
                onPlay={() => player.current?.playRange(l.start_ms, l.end_ms)}
                onSetStart={() => update(l._key, { start_ms: player.current?.currentMs() ?? l.start_ms })}
                onSetEnd={() => update(l._key, { end_ms: player.current?.currentMs() ?? l.end_ms })}
                onDelete={() => { setLines((ls) => ls.filter((x) => x._key !== l._key)); setDirty(true); }}
              />
            ))}
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title={adminText("Delete this video?")}
        description={adminText("Its lines disappear from Hear it search. Lesson exercises that already use one of its clips keep working.")}
        confirmLabel="Delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await clipsApi.deleteVideo(id);
          toast.success(adminText('Deleted'));
          nav('/learning/clips');
        }}
      />
    </div>
  );
}

function LineRow({ index, line, rtl, active, problem, onFocus, onChange, onPlay, onSetStart, onSetEnd, onDelete }) {
  useAdminText();

  return (
    <div
      className={`border-b border-zinc-100 px-4 py-3 ${active ? 'bg-emerald-50/60' : ''} ${problem ? 'bg-red-50' : ''}`}
      onFocusCapture={onFocus}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="w-6 text-xs tabular-nums text-zinc-400">{index + 1}</span>
        <Button size="sm" variant="ghost" onClick={onPlay} aria-label={adminText("Play line")}><Play size={13} /></Button>
        <TimeInput value={line.start_ms} onChange={(v) => onChange({ start_ms: v })} label={adminText("Start")} />
        <Button size="sm" variant="ghost" onClick={onSetStart} title={adminText("Set start to the playhead")}><Timer size={13} />{adminText(" start")}</Button>
        <span className="text-zinc-300">→</span>
        <TimeInput value={line.end_ms} onChange={(v) => onChange({ end_ms: v })} label={adminText("End")} />
        <Button size="sm" variant="ghost" onClick={onSetEnd} title={adminText("Set end to the playhead")}><Timer size={13} />{adminText(" end")}</Button>
        <div className="flex-1" />
        {problem && <span className="flex items-center gap-1 text-xs text-red-600"><AlertTriangle size={12} /> {problem}</span>}
        <Button size="sm" variant="ghost" onClick={onDelete} aria-label={adminText("Delete line")}><Trash2 size={13} /></Button>
      </div>
      <Input value={line.text} onChange={(e) => onChange({ text: e.target.value })} placeholder={adminText("What is said")} dir={rtl ? 'rtl' : 'auto'} className="mb-1.5 text-base" />
      <div className="grid grid-cols-2 gap-1.5">
        <Input value={line.translation || ''} onChange={(e) => onChange({ translation: e.target.value })} placeholder={adminText("Translation (optional)")} />
        <Input value={line.romanization || ''} onChange={(e) => onChange({ romanization: e.target.value })} placeholder={adminText("Pinyin / transliteration (optional)")} />
      </div>
    </div>
  );
}

function TimeInput({ value, onChange, label }) {
  useAdminText();

  const [text, setText] = useState(fmtMs(value));
  useEffect(() => { setText(fmtMs(value)); }, [value]);
  return (
    <input
      aria-label={adminText(label)}
      className="h-7 w-24 rounded-md border border-zinc-200 px-2 text-xs tabular-nums focus:border-emerald-600 focus:outline-none"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const ms = parseMs(text);
        if (Number.isFinite(ms)) onChange(ms); else setText(fmtMs(value));
      }}
    />
  );
}

function SubtitleImport({ videoId, hasLines, dirty, onImported }) {
  useAdminText();

  const [mode, setMode] = useState('replace');
  const [offset, setOffset] = useState('0');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const importText = async (content) => {
    if (dirty && !window.confirm('You have unsaved line edits. Importing will discard them. Continue?')) return;
    if (mode === 'replace' && hasLines && !window.confirm('Replace all existing lines with this file?')) return;
    setBusy(true);
    try {
      const r = await clipsApi.importSubtitles(videoId, { content, mode, offset_ms: parseMs(offset) || 0 });
      onImported(r.video);
      toast.success(adminText(`Imported ${r.imported} lines${r.skipped ? ` (${r.skipped} skipped)` : ''}`));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Import failed'));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Card>
      <div className="mb-2 flex items-center gap-2 text-sm font-medium"><FileUp size={15} />{adminText(" Import subtitles (.srt / .vtt)")}</div>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={mode} onChange={(e) => setMode(e.target.value)} aria-label={adminText("Import mode")}>
          <option value="replace">{adminText("Replace all lines")}</option>
          <option value="append">{adminText("Add to existing lines")}</option>
        </Select>
        <label className="flex items-center gap-1 text-xs text-zinc-600">{adminText(" Shift ")}<input className="h-9 w-20 rounded-lg border border-zinc-200 px-2 text-sm" value={offset} onChange={(e) => setOffset(e.target.value)} aria-label={adminText("Time shift in seconds")} />
          s
        </label>
        <input
          ref={fileRef}
          type="file"
          accept=".srt,.vtt,text/vtt,application/x-subrip,text/plain"
          className="hidden"
          onChange={async (e) => { const f = e.target.files?.[0]; if (f) importText(await f.text()); }}
        />
        <Button variant="secondary" onClick={() => fileRef.current?.click()} disabled={busy}>{busy ? adminText('Importing…') : adminText('Choose file')}</Button>
      </div>
    </Card>
  );
}

function DetailsForm({ video, onSaved, onDelete }) {
  useAdminText();

  const [form, setForm] = useState(video);
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm(video), [video]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const save = async () => {
    setBusy(true);
    try {
      const { title, lang, speaker, accent, level, rights, rights_note } = form;
      onSaved(await clipsApi.updateVideo(video.id, { title, lang, speaker, accent, level, rights, rights_note }));
      toast.success(adminText('Details saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card>
      <details>
        <summary className="cursor-pointer text-sm font-medium">{adminText("Video details & rights")}</summary>
        <div className="mt-3 space-y-2">
          <Input value={form.title || ''} onChange={set('title')} aria-label={adminText("Title")} />
          <div className="grid grid-cols-2 gap-2">
            <Select value={form.lang} onChange={set('lang')} aria-label={adminText("Language")}>
              {CLIP_LANGUAGES.map(([c, n]) => <option key={c} value={c}>{adminText(n)}</option>)}
            </Select>
            <Input value={form.level || ''} onChange={set('level')} placeholder={adminText("Level")} />
            <Input value={form.speaker || ''} onChange={set('speaker')} placeholder={adminText("Speaker")} />
            <Input value={form.accent || ''} onChange={set('accent')} placeholder={adminText("Accent / region")} />
          </div>
          <Select className="w-full" value={form.rights} onChange={set('rights')} aria-label={adminText("Rights")}>
            {RIGHTS.map(([v, n]) => <option key={v} value={v}>{adminText(n)}</option>)}
          </Select>
          <Input value={form.rights_note || ''} onChange={set('rights_note')} placeholder={adminText("Rights note")} />
          <div className="flex justify-between pt-1">
            <Button variant="ghost" onClick={onDelete}><Trash2 size={14} />{adminText(" Delete video")}</Button>
            <Button variant="secondary" onClick={save} disabled={busy}>{adminText("Save details")}</Button>
          </div>
        </div>
      </details>
    </Card>
  );
}

function SearchTester({ lang }) {
  useAdminText();

  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const run = async (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    try { setRes(await clipsApi.search({ q, lang, limit: 10 })); } catch { toast.error(adminText('Search failed')); }
  };
  return (
    <Card>
      <form onSubmit={run} className="flex gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={adminText(`Test a ${langName(lang)} search…`)} />
        <Button type="submit" variant="secondary"><Search size={14} /></Button>
      </form>
      {res && (
        <div className="mt-2 text-xs text-zinc-600">
          <div className="mb-1">{res.total}{adminText(" matching line(s) in all ")}{langName(lang)}{adminText(" videos (drafts included)")}</div>
          <ul className="space-y-1">
            {res.items.map((it) => (
              <li key={it.id} className="truncate"><Highlight text={adminText(it.text)} ranges={it.highlight} /> <span className="text-zinc-400">— {it.video.title}</span></li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

export function Highlight({ text, ranges = [] }) {
  useAdminText();

  if (!ranges.length) return <span>{text}</span>;
  const out = [];
  let at = 0;
  ranges.forEach(([s, e], i) => {
    if (s > at) out.push(<span key={`t${i}`}>{text.slice(at, s)}</span>);
    out.push(<mark key={`m${i}`} className="rounded bg-amber-200 px-0.5">{text.slice(s, e)}</mark>);
    at = e;
  });
  if (at < text.length) out.push(<span key="end">{text.slice(at)}</span>);
  return <span>{out}</span>;
}
