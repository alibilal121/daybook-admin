import { adminText, useAdminText } from "../../../../i18n/adminText";
import { useRef, useState } from 'react';
import ClipPlayer from '../../../clips/ClipPlayer';
import { Volume2, Mic, Check, X, Shuffle, Link2, Grid3x3, Disc3, Heart, Search, Type, Blocks } from 'lucide-react';

// ═════════════════════════════════════════════════════════════════════
//  Helper — shuffle once per mount
// ═════════════════════════════════════════════════════════════════════
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ═════════════════════════════════════════════════════════════════════
//  Header bar shown above every preview
// ═════════════════════════════════════════════════════════════════════
function PreviewHeader({ label }) {
  useAdminText();

  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-emerald-700">
        {adminText(label)}
      </span>
      <div className="flex-1 h-px bg-zinc-100" />
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
//  Type renderers
// ═════════════════════════════════════════════════════════════════════
function MultipleChoicePreview({ ex }) {
  useAdminText();

  const [picked, setPicked] = useState(null);
  const opts = ex.options || [];
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{ex.question || <em className="text-zinc-400">{adminText("No question")}</em>}</p>
      <div className="space-y-2">
        {opts.map((opt, i) => {
          const isPicked = picked === i;
          const isCorrect = opt === ex.correct_answer;
          const state = picked === null ? '' : isCorrect ? 'correct' : isPicked ? 'wrong' : '';
          return (
            <button
              key={i}
              onClick={() => setPicked(i)}
              className={`w-full text-start px-3 py-2.5 rounded-xl border-2 transition ${
                state === 'correct' ? 'border-emerald-500 bg-emerald-50 text-emerald-900' :
                state === 'wrong'   ? 'border-rose-400 bg-rose-50 text-rose-900' :
                isPicked            ? 'border-sky-400 bg-sky-50' :
                                      'border-zinc-200 hover:border-zinc-300'
              }`}
            >
              <span className="text-sm">{opt || <em className="text-zinc-400">{adminText("empty")}</em>}</span>
              {state === 'correct' && <Check size={14} className="inline ms-2 text-emerald-600" />}
              {state === 'wrong' && <X size={14} className="inline ms-2 text-rose-500" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function FillBlankPreview({ ex }) {
  useAdminText();

  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">
        {ex.question
          ? ex.question.split('___').map((part, i, arr) => (
              <span key={i}>
                {part}
                {i < arr.length - 1 && (
                  <span className="inline-block min-w-[60px] border-b-2 border-emerald-400 mx-1 text-center text-emerald-700 text-xs align-middle">
                    {ex.correct_answer ? adminText('(answer)') : '____'}
                  </span>
                )}
              </span>
            ))
          : <em className="text-zinc-400">{adminText("No sentence yet")}</em>}
      </p>
      {ex.correct_answer && (
        <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1.5 inline-block">{adminText(" Answer: ")}<strong>{ex.correct_answer}</strong>
        </div>
      )}
    </div>
  );
}

function TrueFalsePreview({ ex }) {
  useAdminText();

  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{ex.question || <em className="text-zinc-400">{adminText("No statement")}</em>}</p>
      <div className="grid grid-cols-2 gap-2">
        <button className={`px-3 py-3 rounded-xl border-2 text-sm font-medium ${ex.correct_answer === 'true' ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-zinc-200'}`}>{adminText(" ✓ True ")}</button>
        <button className={`px-3 py-3 rounded-xl border-2 text-sm font-medium ${ex.correct_answer === 'false' ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-zinc-200'}`}>{adminText(" ✗ False ")}</button>
      </div>
    </div>
  );
}

function MatchPreview({ ex }) {
  useAdminText();

  const opts = ex.options || [];
  const left = [], right = [];
  for (let i = 0; i < opts.length; i += 2) {
    left.push(opts[i]);
    right.push(opts[i + 1]);
  }
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{ex.question || adminText('Match the pairs')}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          {left.map((l, i) => (
            <div key={i} className="px-2.5 py-2 rounded-lg bg-sky-50 border border-sky-200 text-sm text-sky-900">
              {l || <em className="text-zinc-400">—</em>}
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          {right.map((r, i) => (
            <div key={i} className="px-2.5 py-2 rounded-lg bg-violet-50 border border-violet-200 text-sm text-violet-900">
              {r || <em className="text-zinc-400">—</em>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WordOrderPreview({ ex }) {
  useAdminText();

  const [shuffled] = useState(() => shuffle(ex.options || []));
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{adminText("Arrange the words")}</p>
      <div className="min-h-[44px] rounded-xl border-2 border-dashed border-zinc-200 p-2 text-xs text-zinc-400 mb-3">{adminText(" Drop words here… ")}</div>
      <div className="flex flex-wrap gap-1.5">
        {shuffled.map((w, i) => (
          <span key={i} className="px-2.5 py-1.5 rounded-lg bg-pink-50 border border-pink-200 text-sm text-pink-900 cursor-grab">
            {w || <em className="text-zinc-400">{adminText("empty")}</em>}
          </span>
        ))}
      </div>
      {ex.correct_answer && (
        <div className="text-xs text-emerald-700 mt-3">{adminText(" Target: ")}<strong>{ex.correct_answer}</strong>
        </div>
      )}
    </div>
  );
}

function ListeningPreview({ ex }) {
  useAdminText();

  const [picked, setPicked] = useState(null);
  return (
    <div>
      <div className="rounded-xl bg-gradient-to-br from-cyan-50 to-sky-50 border border-cyan-100 p-4 mb-3 flex flex-col items-center gap-2">
        <button className="flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500 text-white shadow-lg hover:bg-cyan-600">
          <Volume2 size={20} />
        </button>
        <div className="text-[11px] text-cyan-700">{adminText("Tap to play audio")}</div>
        {ex.audio_url && <audio controls src={ex.audio_url} className="w-full h-8 mt-1" />}
      </div>
      <p className="font-semibold text-zinc-900 mb-3">{ex.question || adminText('What did you hear?')}</p>
      <div className="space-y-2">
        {(ex.options || []).map((opt, i) => {
          const isCorrect = opt === ex.correct_answer;
          return (
            <button key={i} onClick={() => setPicked(i)}
              className={`w-full text-start px-3 py-2.5 rounded-xl border-2 transition ${
                picked === i ? (isCorrect ? 'border-emerald-500 bg-emerald-50' : 'border-rose-400 bg-rose-50') : 'border-zinc-200 hover:border-zinc-300'
              }`}>
              <span className="text-sm">{opt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SpeakingPreview({ ex }) {
  useAdminText();

  return (
    <div>
      {ex.image_url && (
        <img src={ex.image_url} alt="" className="w-full h-32 object-cover rounded-xl mb-3" />
      )}
      <p className="font-semibold text-zinc-900 mb-3">{ex.question || adminText('Say this out loud:')}</p>
      <div className="rounded-xl bg-rose-50 border border-rose-100 p-3 text-center mb-3">
        <div className="text-lg font-bold text-rose-900">{ex.correct_answer || <em className="text-zinc-400 text-sm">{adminText("No target phrase")}</em>}</div>
      </div>
      <button className="w-full py-3 rounded-xl bg-rose-500 text-white font-semibold flex items-center justify-center gap-2">
        <Mic size={16} />{adminText(" Record ")}</button>
    </div>
  );
}

function UnscramblePreview({ ex }) {
  useAdminText();

  const target = (ex.correct_answer || '').replace(/\s+/g, '');
  const [letters] = useState(() => shuffle(target.split('')));
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-1">{adminText("Unscramble the letters")}</p>
      {ex.hint && <p className="text-xs text-zinc-500 mb-3">{adminText("Hint: ")}{adminText(ex.hint)}</p>}
      <div className="min-h-[40px] rounded-xl border-2 border-dashed border-zinc-200 p-2 mb-3" />
      <div className="flex flex-wrap gap-1.5">
        {letters.map((l, i) => (
          <span key={i} className="w-8 h-8 flex items-center justify-center rounded-lg bg-orange-50 border border-orange-200 text-orange-900 font-bold">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function SentenceBuilderPreview({ ex }) {
  useAdminText();

  const [shuffled] = useState(() => shuffle(ex.options || []));
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{adminText("Build the sentence")}</p>
      <div className="min-h-[44px] rounded-xl border-2 border-dashed border-zinc-200 p-2 mb-3" />
      <div className="flex flex-wrap gap-1.5">
        {shuffled.map((w, i) => (
          <span key={i} className="px-2.5 py-1.5 rounded-lg bg-lime-50 border border-lime-200 text-sm text-lime-900">
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}

function WordGuessPreview({ ex }) {
  useAdminText();

  const word = (ex.correct_answer || '').toUpperCase();
  return (
    <div>
      {ex.hint && <p className="text-xs text-zinc-500 mb-3">{adminText("Clue: ")}{adminText(ex.hint)}</p>}
      <div className="flex flex-wrap gap-1.5 justify-center mb-3">
        {word.split('').map((c, i) => (
          <span key={i} className="w-7 h-9 flex items-end justify-center border-b-2 border-rose-300 text-lg font-bold text-rose-900">
            &nbsp;
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
          <button key={l} className="aspect-square rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700">
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

function WordSearchPreview({ ex }) {
  useAdminText();

  const words = ex.options || [];
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{adminText("Find these words:")}</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {words.map((w, i) => (
          <span key={i} className="px-2 py-1 rounded bg-teal-50 border border-teal-200 text-xs text-teal-800 font-medium">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-8 gap-0.5 aspect-square max-w-[280px] mx-auto">
        {Array.from({ length: 64 }).map((_, i) => (
          <div key={i} className="aspect-square bg-zinc-50 border border-zinc-100 flex items-center justify-center text-[10px] text-zinc-400">
            {String.fromCharCode(65 + (i * 7) % 26)}
          </div>
        ))}
      </div>
    </div>
  );
}

function CrosswordPreview({ ex }) {
  useAdminText();

  const pairs = (ex.options || []).map(o => typeof o === 'string' ? { answer: o, clue: '' } : o);
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{adminText("Crossword")}</p>
      <div className="grid grid-cols-6 gap-0.5 aspect-square max-w-[240px] mx-auto mb-4">
        {Array.from({ length: 36 }).map((_, i) => {
          const isBlack = (i * 13) % 4 === 0;
          return (
            <div key={i} className={`aspect-square border ${isBlack ? 'bg-zinc-800 border-zinc-800' : 'bg-white border-zinc-200'}`} />
          );
        })}
      </div>
      <div className="space-y-1 text-xs">
        {pairs.slice(0, 4).map((p, i) => (
          <div key={i} className="text-zinc-600">
            <strong className="text-indigo-700 me-1">{i + 1}.</strong>
            {p.clue || <em className="text-zinc-400">{adminText("(clue)")}</em>} → <em>{p.answer}</em>
          </div>
        ))}
      </div>
    </div>
  );
}

function SpinWheelPreview({ ex }) {
  useAdminText();

  const segs = ex.options || [];
  const colors = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24', '#fb7185', '#f97316', '#22d3ee'];
  return (
    <div>
      <p className="font-semibold text-zinc-900 mb-3">{adminText("Spin the wheel")}</p>
      <div className="flex justify-center mb-3">
        <div className="relative w-40 h-40">
          <div className="absolute inset-0 rounded-full border-4 border-white shadow-lg"
            style={{
              background: `conic-gradient(${segs.slice(0, 8).map((_, i) => {
                const start = (i * 360) / Math.max(segs.length, 1);
                const end = ((i + 1) * 360) / Math.max(segs.length, 1);
                return `${colors[i % colors.length]} ${start}deg ${end}deg`;
              }).join(', ')})`,
            }}
          />
          <div className="absolute inset-[38%] rounded-full bg-white border-2 border-zinc-200 flex items-center justify-center">
            <Disc3 size={16} className="text-zinc-400" />
          </div>
        </div>
      </div>
      <div className="text-[11px] text-zinc-500 text-center">
        {segs.length > 0 ? `${segs.length}${adminText(" segments")}` : adminText('Add segments in the editor')}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════
//  Dispatcher
// ═════════════════════════════════════════════════════════════════════
function ClipPreview({ ex }) {
  useAdminText();

  let meta = ex.metadata;
  if (typeof meta === 'string') { try { meta = JSON.parse(meta); } catch { meta = {}; } }
  const clip = meta?.clip;
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-zinc-900">{ex.question || adminText('Watch the clip')}</div>
      {clip ? (
        <ClipPlayerPreview clip={clip} />
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-xl bg-zinc-100 text-xs text-zinc-400">{adminText("No clip chosen")}</div>
      )}
      <MultipleChoicePreview ex={{ ...ex, question: '' }} />
    </div>
  );
}

function ClipPlayerPreview({ clip }) {
  useAdminText();

  const ref = useRef(null);
  return (
    <div className="space-y-1.5">
      <ClipPlayer ref={ref} video={clip.video} />
      <button type="button" onClick={() => ref.current?.playRange(clip.start_ms, clip.end_ms)} className="w-full rounded-lg bg-teal-50 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100">{adminText(" ▶ Play clip ")}</button>
    </div>
  );
}

const PREVIEWS = {
  'multiple-choice':  { title: 'Multiple choice',  render: MultipleChoicePreview },
  'fill-blank':       { title: 'Fill in the blank', render: FillBlankPreview },
  'true-false':       { title: 'True / false',      render: TrueFalsePreview },
  'match':            { title: 'Match pairs',       render: MatchPreview },
  'word-order':       { title: 'Word order',        render: WordOrderPreview },
  'listening':        { title: 'Listening',         render: ListeningPreview },
  'speaking':         { title: 'Speaking',          render: SpeakingPreview },
  'clip':             { title: 'Video clip',        render: ClipPreview },
  'unscramble':       { title: 'Letter scramble',   render: UnscramblePreview },
  'sentence-builder': { title: 'Sentence builder',  render: SentenceBuilderPreview },
  'word-guess':       { title: 'Word guess',        render: WordGuessPreview },
  'word-search':      { title: 'Word search',       render: WordSearchPreview },
  'crossword':        { title: 'Crossword',         render: CrosswordPreview },
  'spin-wheel':       { title: 'Spin the wheel',    render: SpinWheelPreview },
};

export default function ExercisePreview({ ex }) {
  useAdminText();

  const entry = PREVIEWS[ex.type] || PREVIEWS['multiple-choice'];
  const Renderer = entry.render;
  return (
    <div className="rounded-2xl bg-white border border-zinc-200 p-5 shadow-sm">
      <PreviewHeader label={adminText(entry.title)} />
      <Renderer ex={ex} />
    </div>
  );
}
