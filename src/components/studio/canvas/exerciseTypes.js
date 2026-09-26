import {
  CircleDot, PencilLine, CheckCheck, Link2, Shuffle, Headphones, Mic,
  Type, Blocks, Heart, Search, Grid3x3, Disc3, Clapperboard,
} from 'lucide-react';

export const EXERCISE_TYPES = [
  // ── Core types (already in DB) ──
  { v: 'multiple-choice',  label: 'Multiple choice',  icon: CircleDot,    color: 'sky',     group: 'core',  desc: 'Question with several options, one correct.' },
  { v: 'fill-blank',       label: 'Fill in the blank', icon: PencilLine,   color: 'amber',   group: 'core',  desc: 'Sentence with a missing word.' },
  { v: 'true-false',       label: 'True / false',      icon: CheckCheck,   color: 'emerald', group: 'core',  desc: 'Statement the learner judges true or false.' },
  { v: 'match',            label: 'Match pairs',       icon: Link2,        color: 'violet',  group: 'core',  desc: 'Two columns, learner draws the lines.' },
  { v: 'word-order',       label: 'Word order',        icon: Shuffle,      color: 'pink',    group: 'core',  desc: 'Arrange shuffled words into a sentence.' },
  { v: 'listening',        label: 'Listening',         icon: Headphones,   color: 'cyan',    group: 'core',  desc: 'Audio plays; learner answers a question.' },
  { v: 'speaking',         label: 'Speaking',          icon: Mic,          color: 'rose',    group: 'core',  desc: 'Learner says the phrase; the app checks it with speech recognition.' },
  { v: 'clip',             label: 'Video clip',        icon: Clapperboard, color: 'teal',    group: 'core',  desc: 'Real-speech clip from Hear it, then a question.' },

  // ── Game types (self-graded, no answer check) ──
  { v: 'unscramble',       label: 'Letter scramble',   icon: Type,         color: 'orange',  group: 'game',  desc: 'Unscramble letters into a word.' },
  { v: 'sentence-builder', label: 'Sentence builder',  icon: Blocks,       color: 'lime',    group: 'game',  desc: 'Build a sentence from word tiles.' },
  { v: 'word-guess',       label: 'Word guess',        icon: Heart,        color: 'rose',    group: 'game',  desc: 'Hangman-style letter guessing.' },
  { v: 'word-search',      label: 'Word search',       icon: Search,       color: 'teal',    group: 'game',  desc: 'Find hidden words in a grid.' },
  { v: 'crossword',        label: 'Crossword',         icon: Grid3x3,      color: 'indigo',  group: 'game',  desc: 'Crossword puzzle with clues.' },
  { v: 'spin-wheel',       label: 'Spin the wheel',    icon: Disc3,        color: 'fuchsia', group: 'game',  desc: 'Wheel that lands on a prompt.' },
];

export const GAME_TYPES = EXERCISE_TYPES.filter(t => t.group === 'game').map(t => t.v);
export const CORE_TYPES = EXERCISE_TYPES.filter(t => t.group === 'core').map(t => t.v);

// Types that use flat options[] of strings
export const STRING_OPTIONS_TYPES = [
  'multiple-choice', 'clip', 'match', 'word-order', 'fill-blank', 'word-search', 'spin-wheel',
];
// Types that use options[] of { answer, clue }
export const OBJECT_OPTIONS_TYPES = ['crossword'];
// Types with a single correct_answer string and no options
export const ANSWER_ONLY_TYPES = ['unscramble', 'sentence-builder', 'word-guess', 'speaking'];
// Types that show audio field prominently
export const AUDIO_TYPES = ['listening'];

export function typeMeta(v) {
  return EXERCISE_TYPES.find(t => t.v === v) || EXERCISE_TYPES[0];
}

// Tailwind color class maps — keeps tailwind happy (no dynamic class names)
export const COLOR_CLASSES = {
  sky:     { bg: 'bg-sky-50',     text: 'text-sky-700',     border: 'border-sky-200',     solid: 'bg-sky-500' },
  amber:   { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   solid: 'bg-amber-500' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', solid: 'bg-emerald-500' },
  violet:  { bg: 'bg-violet-50',  text: 'text-violet-700',  border: 'border-violet-200',  solid: 'bg-violet-500' },
  pink:    { bg: 'bg-pink-50',    text: 'text-pink-700',    border: 'border-pink-200',    solid: 'bg-pink-500' },
  cyan:    { bg: 'bg-cyan-50',    text: 'text-cyan-700',    border: 'border-cyan-200',    solid: 'bg-cyan-500' },
  rose:    { bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200',    solid: 'bg-rose-500' },
  orange:  { bg: 'bg-orange-50',  text: 'text-orange-700',  border: 'border-orange-200',  solid: 'bg-orange-500' },
  lime:    { bg: 'bg-lime-50',    text: 'text-lime-700',    border: 'border-lime-200',    solid: 'bg-lime-500' },
  teal:    { bg: 'bg-teal-50',    text: 'text-teal-700',    border: 'border-teal-200',    solid: 'bg-teal-500' },
  indigo:  { bg: 'bg-indigo-50',  text: 'text-indigo-700',  border: 'border-indigo-200',  solid: 'bg-indigo-500' },
  fuchsia: { bg: 'bg-fuchsia-50', text: 'text-fuchsia-700', border: 'border-fuchsia-200', solid: 'bg-fuchsia-500' },
};
