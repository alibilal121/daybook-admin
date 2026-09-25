// blockTypes.js — schema for a single block in content_json.
// Shape matches BlockNote so we can swap the canvas later without migration.

import { GAME_BLOCKS, GAME_META, makeGameProps } from './gameBlockSchema';

// Core blocks (built-in)
const CORE_BLOCKS = [
  { type: 'heading',         label: 'Heading',  icon: 'H' },
  { type: 'paragraph',       label: 'Text',     icon: '¶' },
  { type: 'custom.image',    label: 'Image',    icon: '🖼' },
  { type: 'custom.video',    label: 'Video',    icon: '🎬' },
  { type: 'custom.audio',    label: 'Audio',    icon: '🎵' },
  { type: 'custom.exercise', label: 'Exercise', icon: '🎯' },
  { type: 'custom.callout',  label: 'Callout',  icon: '💡' },
  { type: 'custom.trueFalse',   label: 'True / False', icon: '✔' },
  { type: 'custom.matching',    label: 'Matching',     icon: '🔗' },
  { type: 'custom.flashcards',  label: 'Flashcards',   icon: '📇' },
  { type: 'custom.quiz',        label: 'Quiz',         icon: '❓' },
  { type: 'custom.writing',     label: 'Writing',      icon: '✍️' },
  { type: 'divider',         label: 'Divider',  icon: '—' },
];

// Games that belong in the language-learning system, NOT the school lesson studio.
const LANGUAGE_ONLY_GAMES = [
  'custom.unscramble',
  'custom.sentenceBuilder',
  'custom.wordGuess',
  'custom.wordSearch',
  'custom.crossword',
  'custom.spinWheel'
];

export const BLOCK_TYPES = [
  ...CORE_BLOCKS,
  ...GAME_BLOCKS
    .filter(g => !LANGUAGE_ONLY_GAMES.includes(g.type))
    .map(g => ({ type: g.type, label: g.label, icon: g.icon, category: g.category, isGame: true })),
];

let _seq = 0;
export function makeBlock(type) {
  const id = 'b_' + Date.now().toString(36) + '_' + (++_seq).toString(36);
  switch (type) {
    case 'heading':
      return { id, type: 'heading', props: { level: 1 }, content: [{ type: 'text', text: '' }] };
    case 'paragraph':
      return { id, type: 'paragraph', content: [{ type: 'text', text: '' }] };
    case 'custom.image':
      return { id, type: 'custom.image', props: { url: '', caption: '' } };
    case 'custom.video':
      return { id, type: 'custom.video', props: { url: '', caption: '' } };
    case 'custom.audio':
      return { id, type: 'custom.audio', props: { url: '', caption: '' } };
    case 'custom.exercise':
      return { id, type: 'custom.exercise', props: { exercise_id: '' } };
    case 'custom.callout':
      return { id, type: 'custom.callout', props: { kind: 'tip', text: '' } };
    case 'custom.trueFalse':
      return { id, type: 'custom.trueFalse', props: { question: '', answer: true, explanation: '' } };
    case 'custom.matching':
      return { id, type: 'custom.matching', props: {
        title: '',
        pairs: [
          { left: '', right: '' },
          { left: '', right: '' },
        ],
      }};
    case 'custom.flashcards':
      return { id, type: 'custom.flashcards', props: {
        title: '',
        cards: [
          { front: '', back: '' },
        ],
      }};
    case 'custom.quiz':
      return { id, type: 'custom.quiz', props: {
        question: '',
        options: ['', ''],
        answerIndex: 0,
        explanation: '',
      }};
      case 'custom.writing':
        return { id, type: 'custom.writing', props: {
          prompt: '',
          hint: '',
          sample: '',
          minLength: 2,
          maxLength: 80,
          rows: 3,
        }};
    case 'divider':
      return { id, type: 'divider' };
    default: {
      if (GAME_META[type]) {
        return { id, type, props: makeGameProps(type) };
      }
      return { id, type: 'paragraph', content: [{ type: 'text', text: '' }] };
    }
  }
}

export function getText(block) {
  if (!block.content || !Array.isArray(block.content)) return '';
  return block.content.map(c => c.text || '').join('');
}

export function setText(block, text) {
  return { ...block, content: [{ type: 'text', text }] };
}
