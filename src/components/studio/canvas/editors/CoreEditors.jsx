import { Music2, Headphones, Image as ImageIcon, Mic } from 'lucide-react';
import { Field, TextInput, OptionsList, PairsList, TrueFalsePicker, SimpleStringList } from './common';

// ── multiple-choice ─────────────────────────────────────────────────
export function MultipleChoiceEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <Field label="Answer options" hint="Click the circle to mark the correct answer">
        <OptionsList
          options={ex.options || []}
          onChange={v => onUpdate({ options: v })}
          correct={ex.correct_answer}
          onCorrect={v => onUpdate({ correct_answer: v })}
        />
      </Field>
    </div>
  );
}

// ── fill-blank ──────────────────────────────────────────────────────
export function FillBlankEditor({ ex, onUpdate }) {
  const options = ex.options || [];
  return (
    <div className="space-y-3">
      <div className="text-[11px] text-zinc-500 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1.5">
        Put <code className="bg-white px-1 rounded">___</code> in the question to show where the blank goes.
        Example: <em>I ___ to school every day.</em>
      </div>
      <Field label="Correct word / phrase">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. go"
        />
      </Field>
      <Field label="Word bank (optional)" hint="Learner picks from these instead of typing">
        <SimpleStringList
          items={options}
          onChange={v => onUpdate({ options: v })}
          placeholder="Word"
          addLabel="Add word to bank"
        />
      </Field>
    </div>
  );
}

// ── true-false ──────────────────────────────────────────────────────
export function TrueFalseEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <Field label="Correct answer">
        <TrueFalsePicker value={ex.correct_answer} onChange={v => onUpdate({ correct_answer: v })} />
      </Field>
    </div>
  );
}

// ── match ───────────────────────────────────────────────────────────
export function MatchEditor({ ex, onUpdate }) {
  // options are a flat array: [left1, right1, left2, right2, ...]
  const opts = ex.options || [];
  const pairs = [];
  for (let i = 0; i < opts.length; i += 2) {
    pairs.push({ answer: opts[i] || '', clue: opts[i + 1] || '' });
  }
  const setPairs = (next) => {
    const flat = [];
    for (const p of next) { flat.push(p.answer); flat.push(p.clue); }
    onUpdate({ options: flat });
  };
  return (
    <div className="space-y-3">
      <Field label="Pairs" hint="Left column ↔ Right column">
        <PairsList
          pairs={pairs}
          onChange={setPairs}
          answerLabel="Left"
          clueLabel="Right"
        />
      </Field>
    </div>
  );
}

// ── word-order ──────────────────────────────────────────────────────
export function WordOrderEditor({ ex, onUpdate }) {
  const opts = ex.options || [];
  const buildFromSentence = () => {
    const words = (ex.correct_answer || '').split(/\s+/).filter(Boolean);
    onUpdate({ options: words });
  };
  return (
    <div className="space-y-3">
      <Field label="Full correct sentence" hint="Used to check the learner's arrangement">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. I go to school every day"
        />
      </Field>
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
          Word tiles
        </div>
        <button
          onClick={buildFromSentence}
          className="text-[11px] text-emerald-700 hover:text-emerald-800"
        >
          Auto-fill from sentence
        </button>
      </div>
      <SimpleStringList
        items={opts}
        onChange={v => onUpdate({ options: v })}
        placeholder="Word"
        addLabel="Add word"
      />
    </div>
  );
}

// ── listening ───────────────────────────────────────────────────────
export function ListeningEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <Field label="Audio URL" hint="Plays before the question">
        <div className="flex items-center gap-2">
          <Headphones size={14} className="text-cyan-600 shrink-0" />
          <TextInput
            value={ex.audio_url}
            onChange={v => onUpdate({ audio_url: v })}
            placeholder="https://realtime.erydu.com/api/uploads/..."
          />
        </div>
      </Field>
      {ex.audio_url && (
        <audio controls src={ex.audio_url} className="w-full h-9" />
      )}
      <Field label="Answer options">
        <OptionsList
          options={ex.options || []}
          onChange={v => onUpdate({ options: v })}
          correct={ex.correct_answer}
          onCorrect={v => onUpdate({ correct_answer: v })}
        />
      </Field>
    </div>
  );
}

// ── speaking ────────────────────────────────────────────────────────
export function SpeakingEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <div className="text-[11px] text-zinc-500 bg-rose-50 border border-rose-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
        <Mic size={12} className="mt-0.5 shrink-0 text-rose-500" />
        <span>The learner says the phrase and the app checks it with the device's speech recognition. If a device can't listen, the learner can skip without losing a heart.</span>
      </div>
      <Field label="Phrase the learner should say" hint="Shown on the recording screen">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. Good morning"
        />
      </Field>
      <Field label="Prompt image (optional)" hint="Shown above the record button">
        <div className="flex items-center gap-2">
          <ImageIcon size={14} className="text-zinc-400 shrink-0" />
          <TextInput
            value={ex.image_url}
            onChange={v => onUpdate({ image_url: v })}
            placeholder="https://realtime.erydu.com/api/uploads/..."
          />
        </div>
      </Field>
    </div>
  );
}
