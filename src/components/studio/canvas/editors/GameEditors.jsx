import { Sparkles, Gamepad2 } from 'lucide-react';
import { Field, TextInput, OptionsList, PairsList, SimpleStringList } from './common';

function SelfGradedBadge({ text }) {
  return (
    <div className="text-[11px] text-zinc-500 bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
      <Gamepad2 size={12} className="mt-0.5 shrink-0 text-zinc-400" />
      <span>{text}</span>
    </div>
  );
}

// ── unscramble ──────────────────────────────────────────────────────
export function UnscrambleEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="Letter scramble — learner taps letters to rebuild the word. Scored by comparing to the target word." />
      <Field label="Target word">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. elephant"
        />
      </Field>
      <Field label="Hint (optional)">
        <TextInput
          value={ex.hint}
          onChange={v => onUpdate({ hint: v })}
          placeholder="A large animal with a trunk"
        />
      </Field>
    </div>
  );
}

// ── sentence-builder ────────────────────────────────────────────────
export function SentenceBuilderEditor({ ex, onUpdate }) {
  const autoFill = () => {
    const words = (ex.correct_answer || '').split(/\s+/).filter(Boolean);
    onUpdate({ options: words });
  };
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="Learner drags word tiles into the right order. Target sentence must match exactly (ignoring punctuation)." />
      <Field label="Target sentence">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. The cat is sleeping"
        />
      </Field>
      <div className="flex items-center justify-between">
        <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">Word tiles</div>
        <button onClick={autoFill} className="text-[11px] text-emerald-700 hover:text-emerald-800">
          Auto-fill from sentence
        </button>
      </div>
      <SimpleStringList
        items={ex.options || []}
        onChange={v => onUpdate({ options: v })}
        placeholder="Tile text"
        addLabel="Add tile"
      />
    </div>
  );
}

// ── word-guess ──────────────────────────────────────────────────────
export function WordGuessEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="Hangman-style guessing game. Learner picks letters; wrong guesses cost lives." />
      <Field label="Secret word">
        <TextInput
          value={ex.correct_answer}
          onChange={v => onUpdate({ correct_answer: v })}
          placeholder="e.g. language"
        />
      </Field>
      <Field label="Clue shown above the letters">
        <TextInput
          value={ex.hint}
          onChange={v => onUpdate({ hint: v })}
          placeholder="What you use to speak to people"
        />
      </Field>
    </div>
  );
}

// ── word-search ─────────────────────────────────────────────────────
export function WordSearchEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="A grid hides these words. Learner drags to circle them." />
      <Field label="Words to hide" hint="Grid is generated automatically">
        <SimpleStringList
          items={ex.options || []}
          onChange={v => onUpdate({ options: v })}
          placeholder="Word"
          addLabel="Add word"
        />
      </Field>
    </div>
  );
}

// ── crossword ───────────────────────────────────────────────────────
export function CrosswordEditor({ ex, onUpdate }) {
  // options is an array of { answer, clue }
  const pairs = (ex.options || []).map(o => {
    if (typeof o === 'string') return { answer: o, clue: '' };
    return { answer: o.answer || '', clue: o.clue || '' };
  });
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="Grid is generated from answers + clues. Learner fills in the crosses." />
      <Field label="Answers + clues">
        <PairsList
          pairs={pairs}
          onChange={v => onUpdate({ options: v })}
          answerLabel="Answer"
          clueLabel="Clue"
        />
      </Field>
    </div>
  );
}

// ── spin-wheel ──────────────────────────────────────────────────────
export function SpinWheelEditor({ ex, onUpdate }) {
  return (
    <div className="space-y-3">
      <SelfGradedBadge text="A wheel of prompts. Learner spins; whatever it lands on, they answer." />
      <Field label="Wheel segments" hint="Each becomes one slice">
        <SimpleStringList
          items={ex.options || []}
          onChange={v => onUpdate({ options: v })}
          placeholder="Segment text"
          addLabel="Add segment"
        />
      </Field>
    </div>
  );
}
