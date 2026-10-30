import { adminText, useAdminText } from "../../i18n/adminText";
import { GAME_BLOCKS } from './gameBlockSchema';
import { useLocale } from '../../contexts/LocaleContext';
import { useState } from 'react';
import { toast } from 'react-toastify';

// Validates the JSON locally before accepting it.
// Uses the exact same rules as the backend validator.

const ALLOWED_TYPES = new Set(['heading','paragraph','custom.image','custom.video','custom.audio','custom.callout','custom.exercise','custom.trueFalse','custom.matching','custom.flashcards','custom.quiz','custom.writing','divider', ...GAME_BLOCKS.map(b => b.type)]);

export function validateLessonJson(content) {
  const errors = [];
  if (!content || typeof content !== 'object') return ['not an object'];
  if (!Array.isArray(content.blocks)) return ['blocks must be an array'];
  if (content.blocks.length > 500) errors.push(`too many blocks (max 500)`);

  const seen = new Set();
  content.blocks.forEach((b, i) => {
    const at = `blocks[${i}]`;
    if (!b || typeof b !== 'object') { errors.push(`${at}: not an object`); return; }
    if (!b.id || typeof b.id !== 'string') errors.push(`${at}: missing id`);
    else if (seen.has(b.id)) errors.push(`${at}: duplicate id "${b.id}"`);
    else seen.add(b.id);

    if (!b.type || !ALLOWED_TYPES.has(b.type)) {
      errors.push(`${at}: unknown type "${b.type}"`);
      return;
    }
    if (b.type === 'heading' || b.type === 'paragraph') {
      if (!Array.isArray(b.content) || !b.content[0] || typeof b.content[0].text !== 'string') {
        errors.push(`${at}: ${b.type} needs content[0].text`);
      }
    }
    if (['custom.image', 'custom.video', 'custom.audio'].includes(b.type)) {
      if (!b.props || typeof b.props.url !== 'string') {
        errors.push(`${at}: needs props.url`);
      } else if (b.props.url && !/^(https?:\/\/|\/)/.test(b.props.url)) {
        errors.push(`${at}: url must start with http://, https://, or /`);
      }
    }
    if (b.type === 'custom.exercise') {
      if (!b.props || !b.props.exercise_id) errors.push(`${at}: needs props.exercise_id`);
    }
    if (b.type === 'custom.callout') {
      if (!b.props || !['tip', 'info', 'warning'].includes(b.props.kind)) {
        errors.push(`${at}: callout.kind must be tip / info / warning`);
      }
      if (!b.props || typeof b.props.text !== 'string') errors.push(`${at}: needs props.text`);
    }
    if (b.type === 'custom.trueFalse') {
      if (!b.props || !b.props.question) errors.push(`${at}: trueFalse needs props.question`);
      if (typeof b.props?.answer !== 'boolean') errors.push(`${at}: trueFalse needs props.answer (boolean)`);
    }
    if (b.type === 'custom.matching') {
      if (!Array.isArray(b.props?.pairs) || b.props.pairs.length < 2) {
        errors.push(`${at}: matching needs at least 2 pairs`);
      }
    }
    if (b.type === 'custom.flashcards') {
      if (!Array.isArray(b.props?.cards) || b.props.cards.length < 1) {
        errors.push(`${at}: flashcards needs at least 1 card`);
      }
    }
    if (b.type === 'custom.quiz') {
      if (!b.props?.question) errors.push(`${at}: quiz needs props.question`);
      if (!Array.isArray(b.props?.options) || b.props.options.length < 2) {
        errors.push(`${at}: quiz needs at least 2 options`);
      }
      if (typeof b.props?.answerIndex !== 'number') {
        errors.push(`${at}: quiz needs answerIndex (number)`);
      }
    }
    if (b.type === 'custom.writing') {
      if (!b.props?.prompt || typeof b.props.prompt !== 'string') {
        errors.push(`${at}: writing needs props.prompt`);
      }
    }
  });
  return errors;
}

export default function JsonPasteModal({ onClose, onImport }) {
  useAdminText();

  const { t } = useLocale();
  const [text, setText] = useState('');
  const [parseErr, setParseErr] = useState(null);
  const [valErrs, setValErrs] = useState([]);
  const [parsed, setParsed] = useState(null);

  const check = (raw) => {
    setText(raw);
    setParseErr(null);
    setValErrs([]);
    setParsed(null);
    if (!raw.trim()) return;

    let json;
    try {
      json = JSON.parse(raw);
    } catch (e) {
      setParseErr(e.message);
      return;
    }

    const errs = validateLessonJson(json);
    setValErrs(errs);
    if (errs.length === 0) setParsed(json);
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => check(String(ev.target.result || ''));
    reader.readAsText(file);
  };

  const doReplace = () => {
    if (!parsed) return;
    onImport(parsed, 'replace');
    toast.success(adminText(`Replaced with ${parsed.blocks.length} blocks`));
    onClose();
  };

  const doAppend = () => {
    if (!parsed) return;
    onImport(parsed, 'append');
    toast.success(adminText(`Appended ${parsed.blocks.length} blocks`));
    onClose();
  };

  const example = {
    version: 1,
    blocks: [
      { id: 'b1', type: 'heading', props: { level: 1 }, content: [{ type: 'text', text: 'Numbers 0–20' }] },
      { id: 'b2', type: 'paragraph', content: [{ type: 'text', text: 'Welcome. See **bold** and [link](https://example.com).' }] },
      { id: 'b3', type: 'custom.image', props: { url: '/api/uploads/images/x.png', caption: 'Diagram' } },
      { id: 'b4', type: 'custom.callout', props: { kind: 'tip', text: 'Practice daily' } },
      { id: 'b5', type: 'custom.writing', props: { prompt: 'Write a word starting with ل', hint: 'like: ليل، لعبة', sample: 'ليل', minLength: 2, maxLength: 40, rows: 2 } },
      { id: 'b6', type: 'divider' },
    ],
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-200">
          <div>
            <h3 className="font-semibold">{t('admin.auto.paste_lesson_json')}</h3>
            <div className="text-xs text-zinc-500">{t('admin.auto.validated_locally_then_saved_to_this_lesson_supports_replace')}</div>
          </div>
          <button onClick={onClose} className="px-3 py-1.5 rounded-lg border border-zinc-200 text-sm">✕</button>
        </div>

        <div className="p-4 flex-1 overflow-auto">
          <div className="flex gap-2 mb-2 text-xs">
            <label className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 cursor-pointer">{adminText(" 📂 Load from file ")}<input type="file" accept=".json,application/json" onChange={onFile} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => check(JSON.stringify(example, null, 2))}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50"
            >{adminText(" 💡 Insert example ")}</button>
            <button
              type="button"
              onClick={() => check('')}
              className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50"
            >{adminText(" Clear ")}</button>
          </div>

          <textarea
            value={text}
            onChange={(e) => check(e.target.value)}
            placeholder={adminText("{\"version\": 1, \"blocks\": [ ... ]}")}
            rows={16}
            className="w-full px-3 py-2 border border-zinc-200 rounded-lg font-mono text-xs resize-y focus:outline-none focus:border-emerald-400"
            spellCheck={false}
          />

          {/* Status panel */}
          <div className="mt-3 space-y-2">
            {parseErr && (
              <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                <strong>{t('admin.auto.json_parse_error')}</strong> {parseErr}
              </div>
            )}
            {valErrs.length > 0 && (
              <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>{adminText("Validation errors (")}{valErrs.length}):</strong>
                <ul className="mt-1 list-disc pl-5">
                  {valErrs.slice(0, 8).map((e, i) => <li key={i} className="font-mono">{e}</li>)}
                  {valErrs.length > 8 && <li>{adminText("… and ")}{valErrs.length - 8}{adminText(" more")}</li>}
                </ul>
              </div>
            )}
            {parsed && (
              <div className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <strong>{adminText("✓ Valid")}</strong> — {parsed.blocks.length}{adminText(" blocks ")}{parsed.blocks.length > 0 && (
                  <div className="mt-1 font-mono">{adminText(" Types: ")}{[...new Set(parsed.blocks.map(b => b.type))].join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-zinc-200 flex items-center justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-sm">{adminText(" Cancel ")}</button>
          <button
            onClick={doAppend}
            disabled={!parsed}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-40"
          >{t('admin.auto.append')}</button>
          <button
            onClick={doReplace}
            disabled={!parsed}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40"
          >{t('admin.auto.replace_all')}</button>
        </div>
      </div>
    </div>
  );
}
