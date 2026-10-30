import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { Search, X, Play, Check } from 'lucide-react';
import { Button, Input, Select } from '../ui';
import ClipPlayer from './ClipPlayer';
import { clipsApi, CLIP_LANGUAGES, RTL_LANGS, fmtMs } from '../../api/clipsApi';
import { Highlight } from '../../pages/learning/ClipVideoEditor';

/**
 * Search the Hear-it library and pick one line. `onPick(snapshot)` receives
 * everything a lesson needs to play the clip on its own, so later edits to
 * the library never break the lesson.
 */
export default function ClipPickerModal({ initialQuery = '', initialLang = '', onPick, onClose }) {
  useAdminText();

  const [q, setQ] = useState(initialQuery);
  const [lang, setLang] = useState(initialLang);
  const [res, setRes] = useState(null);
  const [preview, setPreview] = useState(null);
  const player = useRef(null);

  const run = async (e) => {
    e?.preventDefault();
    if (!q.trim()) return;
    setRes(await clipsApi.search({ q, lang, limit: 30 }).catch(() => ({ items: [], total: 0 })));
  };
  useEffect(() => { if (initialQuery) run(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!preview) return undefined;
    const t = setTimeout(() => player.current?.playRange(preview.start_ms, preview.end_ms), 600);
    return () => clearTimeout(t);
  }, [preview]);

  const pick = (it) => onPick({
    segment_id: it.id,
    start_ms: it.start_ms,
    end_ms: it.end_ms,
    text: it.text,
    translation: it.translation || null,
    romanization: it.romanization || null,
    lang: it.video.lang,
    query: q,
    video: {
      id: it.video.id, source: it.video.source, youtube_id: it.video.youtube_id,
      media_url: it.video.media_url, title: it.video.title, speaker: it.video.speaker,
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={adminText("Choose a clip")}>
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
          <h2 className="font-semibold">{adminText("Choose a clip")}</h2>
          <button type="button" onClick={onClose} className="rounded p-1 text-zinc-500 hover:bg-zinc-100" aria-label={adminText("Close")}><X size={18} /></button>
        </div>
        <form onSubmit={run} className="flex gap-2 border-b border-zinc-100 px-5 py-3">
          <Select value={lang} onChange={(e) => setLang(e.target.value)} aria-label={adminText("Language")}>
            <option value="">{adminText("All languages")}</option>
            {CLIP_LANGUAGES.map(([c, n]) => <option key={c} value={c}>{adminText(n)}</option>)}
          </Select>
          <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={adminText("Word or phrase, e.g. 谢谢")} />
          <Button type="submit"><Search size={14} />{adminText(" Search")}</Button>
        </form>
        <div className="grid min-h-0 flex-1 gap-4 p-5 md:grid-cols-2">
          <div className="min-h-0 overflow-y-auto">
            {!res ? (
              <p className="text-sm text-zinc-500">{adminText("Search the clip library (drafts included).")}</p>
            ) : res.items.length === 0 ? (
              <p className="text-sm text-zinc-500">{adminText("No clips contain “")}{q}{adminText("”. Add videos in Learning → Hear it.")}</p>
            ) : (
              <ul className="space-y-2">
                {res.items.map((it) => (
                  <li key={it.id} className={`rounded-lg border p-3 text-sm ${preview?.id === it.id ? 'border-emerald-500 bg-emerald-50' : 'border-zinc-200'}`}>
                    <div dir={RTL_LANGS.has(it.video.lang) ? 'rtl' : 'auto'} className="mb-1 text-base"><Highlight text={adminText(it.text)} ranges={it.highlight} /></div>
                    {it.translation && <div className="mb-1 text-xs text-zinc-500">{it.translation}</div>}
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="truncate">{it.video.title} · {fmtMs(it.start_ms)}</span>
                      <span className="flex shrink-0 gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setPreview(it)}><Play size={12} />{adminText(" Preview")}</Button>
                        <Button size="sm" onClick={() => pick(it)}><Check size={12} />{adminText(" Use")}</Button>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            {preview ? <ClipPlayer ref={player} video={preview.video} /> : (
              <div className="flex aspect-video items-center justify-center rounded-xl bg-zinc-100 text-sm text-zinc-400">{adminText("Preview")}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
