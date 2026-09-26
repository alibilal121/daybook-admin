import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Clapperboard, Plus, MonitorPlay, Upload, Search, X } from 'lucide-react';
import { Badge, Button, Card, EmptyState, Input, PageHeader, Select, Skeleton } from '../../components/ui';
import { clipsApi, CLIP_LANGUAGES, langName, RIGHTS } from '../../api/clipsApi';

/**
 * "Hear it" clip library — videos with timed subtitle lines that learners
 * search to hear a word said by real people. Each video needs a rights
 * declaration: only add videos you own or are allowed to use.
 */
export default function ClipsLibrary() {
  const nav = useNavigate();
  const [videos, setVideos] = useState(null);
  const [filters, setFilters] = useState({ lang: '', status: '', q: '' });
  const [adding, setAdding] = useState(false);

  const load = () => {
    setVideos(null);
    clipsApi.listVideos({ ...filters, limit: 200 })
      .then(setVideos)
      .catch(() => { setVideos([]); toast.error('Could not load clips'); });
  };
  useEffect(load, [filters.lang, filters.status]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Learning', href: '/learning' }, { label: 'Hear it — clip library' }]}
        title="Hear it — clip library"
        description="Real people saying real sentences. Learners search a word and play the exact moment; lessons can use clips as exercises."
        actions={<Button onClick={() => setAdding(true)}><Plus size={15} /> Add video</Button>}
      />

      <Card className="mb-4" padded={false}>
        <form
          className="flex flex-wrap items-center gap-2 p-3"
          onSubmit={(e) => { e.preventDefault(); load(); }}
        >
          <Select value={filters.lang} onChange={(e) => setFilters((f) => ({ ...f, lang: e.target.value }))} aria-label="Language">
            <option value="">All languages</option>
            {CLIP_LANGUAGES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </Select>
          <Select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))} aria-label="Status">
            <option value="">Any status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <div className="relative min-w-[220px] flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <Input className="pl-8" placeholder="Search titles…" value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))} />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
      </Card>

      {videos === null ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No videos yet"
          description="Add a YouTube link or upload a video, then import its .srt/.vtt subtitles."
          action={<Button onClick={() => setAdding(true)}><Plus size={15} /> Add video</Button>}
        />
      ) : (
        <Card padded={false}>
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-2.5">Video</th>
                <th className="px-4 py-2.5">Language</th>
                <th className="px-4 py-2.5">Lines</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Updated</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => nav(`/learning/clips/${v.id}`)}
                  className="cursor-pointer border-b border-zinc-100 last:border-0 hover:bg-zinc-50"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {v.source === 'youtube' ? (
                        <img src={`https://i.ytimg.com/vi/${v.youtube_id}/default.jpg`} alt="" className="h-10 w-16 rounded object-cover" loading="lazy" />
                      ) : (
                        <div className="flex h-10 w-16 items-center justify-center rounded bg-zinc-100 text-zinc-400"><Upload size={16} /></div>
                      )}
                      <div>
                        <div className="font-medium text-zinc-900">{v.title}</div>
                        <div className="text-xs text-zinc-500">{[v.speaker, v.accent, v.level].filter(Boolean).join(' · ') || (v.source === 'youtube' ? 'YouTube' : 'Uploaded file')}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{langName(v.lang)}</td>
                  <td className="px-4 py-3 tabular-nums">{v.line_count}</td>
                  <td className="px-4 py-3">
                    <Badge tone={v.status === 'published' ? 'emerald' : 'amber'}>{v.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{new Date(v.updated_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {adding && (
        <AddVideoDialog
          onClose={() => setAdding(false)}
          onCreated={(v) => { setAdding(false); nav(`/learning/clips/${v.id}`); }}
        />
      )}
    </div>
  );
}

function AddVideoDialog({ onClose, onCreated }) {
  const [form, setForm] = useState({
    source: 'youtube', youtube_url: '', media_url: '', lang: 'zh', title: '',
    speaker: '', accent: '', level: '', rights: '', rights_note: '',
  });
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const upload = async (file) => {
    if (!file) return;
    setProgress(0);
    try {
      const r = await clipsApi.uploadVideo(file, setProgress);
      setForm((f) => ({ ...f, media_url: r.url, title: f.title || file.name.replace(/\.[^.]+$/, '') }));
      toast.success('Video uploaded');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Upload failed (max 50 MB)');
    } finally {
      setProgress(null);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      onCreated(await clipsApi.createVideo(form));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not add the video');
    } finally {
      setBusy(false);
    }
  };

  const ready = form.title && form.rights && confirmed
    && (form.source === 'youtube' ? form.youtube_url : form.media_url);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Add video">
      <form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add video</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-zinc-500 hover:bg-zinc-100" aria-label="Close"><X size={18} /></button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-2">
          {[['youtube', 'YouTube link', MonitorPlay], ['upload', 'Upload file', Upload]].map(([v, label, Icon]) => (
            <button
              key={v}
              type="button"
              onClick={() => setForm((f) => ({ ...f, source: v }))}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${form.source === v ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'}`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {form.source === 'youtube' ? (
            <Labeled label="YouTube link">
              <Input value={form.youtube_url} onChange={set('youtube_url')} placeholder="https://www.youtube.com/watch?v=…" required />
            </Labeled>
          ) : (
            <Labeled label="Video file (MP4/WebM, max 50 MB)">
              <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
              <div className="flex items-center gap-2">
                <Button type="button" variant="secondary" onClick={() => fileRef.current?.click()} disabled={progress !== null}>
                  <Upload size={14} /> {progress !== null ? `Uploading… ${progress}%` : 'Choose file'}
                </Button>
                <span className="truncate text-xs text-zinc-500">{form.media_url || 'No file yet'}</span>
              </div>
            </Labeled>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Language">
              <Select className="w-full" value={form.lang} onChange={set('lang')}>
                {CLIP_LANGUAGES.map(([c, n]) => <option key={c} value={c}>{n}</option>)}
              </Select>
            </Labeled>
            <Labeled label="Level (optional)">
              <Input value={form.level} onChange={set('level')} placeholder="A1, HSK1 …" />
            </Labeled>
          </div>
          <Labeled label="Title"><Input value={form.title} onChange={set('title')} required /></Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Speaker (optional)"><Input value={form.speaker} onChange={set('speaker')} /></Labeled>
            <Labeled label="Accent / region (optional)"><Input value={form.accent} onChange={set('accent')} placeholder="Beijing, Egyptian…" /></Labeled>
          </div>
          <Labeled label="Usage rights">
            <Select className="w-full" value={form.rights} onChange={set('rights')} required>
              <option value="">Choose…</option>
              {RIGHTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
            </Select>
          </Labeled>
          <Labeled label="Rights note (licence link, who gave permission)">
            <Input value={form.rights_note} onChange={set('rights_note')} />
          </Labeled>
          <label className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            <input type="checkbox" className="mt-0.5" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            I confirm we are allowed to show this video and use its subtitles in a paid app. Subtitles must come from
            a file we made or were given — not copied automatically from YouTube.
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!ready || busy}>{busy ? 'Adding…' : 'Add and edit lines'}</Button>
        </div>
      </form>
    </div>
  );
}

function Labeled({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-zinc-600">{label}</span>
      {children}
    </label>
  );
}
