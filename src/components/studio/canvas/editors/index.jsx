import { adminText, useAdminText } from "../../../../i18n/adminText";
import {
  MultipleChoiceEditor, FillBlankEditor, TrueFalseEditor, MatchEditor,
  WordOrderEditor, ListeningEditor, SpeakingEditor,
} from './CoreEditors';
import {
  UnscrambleEditor, SentenceBuilderEditor, WordGuessEditor,
  WordSearchEditor, CrosswordEditor, SpinWheelEditor,
} from './GameEditors';
import { ClipEditor } from './ClipEditor';

const MAP = {
  'multiple-choice':  MultipleChoiceEditor,
  'fill-blank':       FillBlankEditor,
  'true-false':       TrueFalseEditor,
  'match':            MatchEditor,
  'word-order':       WordOrderEditor,
  'listening':        ListeningEditor,
  'speaking':         SpeakingEditor,
  'clip':             ClipEditor,
  'unscramble':       UnscrambleEditor,
  'sentence-builder': SentenceBuilderEditor,
  'word-guess':       WordGuessEditor,
  'word-search':      WordSearchEditor,
  'crossword':        CrosswordEditor,
  'spin-wheel':       SpinWheelEditor,
};

export default function TypeEditor({ ex, onUpdate }) {
  useAdminText();

  const Editor = MAP[ex.type];
  if (!Editor) {
    return (
      <div className="text-[11px] text-zinc-400 italic py-2">{adminText(" No editor for type \"")}{adminText(ex.type)}".
      </div>
    );
  }
  return <Editor ex={ex} onUpdate={onUpdate} />;
}
