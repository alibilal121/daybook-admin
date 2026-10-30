import { adminText, useAdminText } from "../../../../i18n/adminText";
import { useState } from 'react';
import { Clapperboard, RefreshCw, Wand2 } from 'lucide-react';
import { Field, OptionsList } from './common';
import ClipPickerModal from '../../../clips/ClipPickerModal';
import { clipsApi, fmtMs } from '../../../../api/clipsApi';

function parseMeta(m) {
  if (!m) return {};
  if (typeof m === 'object') return m;
  try { return JSON.parse(m) || {}; } catch { return {}; }
}

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * "Video clip" exercise: the learner watches a short real-speech clip,
 * then answers a multiple-choice question. The clip is stored as a
 * snapshot in metadata.clip; grading is ordinary multiple choice.
 */
export function ClipEditor({ ex, onUpdate }) {
  useAdminText();

  const meta = parseMeta(ex.metadata);
  const clip = meta.clip;
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);

  // Distractors: other lines of the same video (same speaker, similar
  // topic) first, then other library lines with the searched word.
  const autoFill = async (mode) => {
    if (!clip) return;
    setBusy(true);
    try {
      const pick = (it) => (mode === 'meaning' ? it.translation : it.text);
      const target = pick(clip);
      const [video, pool] = await Promise.all([
        clipsApi.getVideo(clip.video.id).catch(() => ({ segments: [] })),
        clip.query ? clipsApi.search({ q: clip.query, lang: clip.lang, limit: 30 }).catch(() => ({ items: [] })) : { items: [] },
      ]);
      const candidates = [
        ...shuffle((video.segments || []).filter((sg) => sg.id !== clip.segment_id)),
        ...pool.items.filter((it) => it.id !== clip.segment_id),
      ].map(pick).filter((t) => t && t !== target);
      const others = [...new Set(candidates)].slice(0, 3);
      onUpdate({
        question: mode === 'meaning' ? 'Watch the clip. What does it mean?' : 'Watch the clip. What did they say?',
        options: shuffle([target, ...others]),
        correct_answer: target,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <Field label={adminText("Clip")} hint={adminText("From Learning → Hear it. The lesson keeps its own copy of the line.")}>
        {clip ? (
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 text-xs">
            <div className="mb-1 text-sm text-zinc-900">{clip.text}</div>
            {clip.translation && <div className="text-zinc-500">{clip.translation}</div>}
            <div className="mt-1 flex items-center justify-between text-zinc-400">
              <span className="truncate">{clip.video.title} · {fmtMs(clip.start_ms)}–{fmtMs(clip.end_ms)}</span>
              <button type="button" onClick={() => setPicking(true)} className="flex items-center gap-1 text-emerald-700 hover:underline"><RefreshCw size={11} />{adminText(" Change")}</button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPicking(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 py-3 text-sm text-zinc-600 hover:bg-zinc-50"
          >
            <Clapperboard size={15} />{adminText(" Choose a clip ")}</button>
        )}
      </Field>

      {clip && (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" disabled={busy} onClick={() => autoFill('said')} className="flex items-center gap-1 rounded-md bg-teal-50 px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-100">
            <Wand2 size={11} />{adminText(" Ask “What did they say?” ")}</button>
          {clip.translation && (
            <button type="button" disabled={busy} onClick={() => autoFill('meaning')} className="flex items-center gap-1 rounded-md bg-teal-50 px-2 py-1 text-[11px] font-medium text-teal-700 hover:bg-teal-100">
              <Wand2 size={11} />{adminText(" Ask “What does it mean?” ")}</button>
          )}
        </div>
      )}

      <Field label={adminText("Answer options")} hint={adminText("Click the circle to mark the correct answer")}>
        <OptionsList
          options={ex.options || []}
          onChange={(v) => onUpdate({ options: v })}
          correct={ex.correct_answer}
          onCorrect={(v) => onUpdate({ correct_answer: v })}
        />
      </Field>

      {picking && (
        <ClipPickerModal
          initialQuery={clip?.query || ''}
          initialLang={clip?.lang || ''}
          onClose={() => setPicking(false)}
          onPick={(snap) => {
            setPicking(false);
            onUpdate({
              metadata: { ...meta, clip: snap },
              question: ex.question || 'Watch the clip. What did they say?',
            });
          }}
        />
      )}
    </div>
  );
}
