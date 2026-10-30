import { adminText, useAdminText } from "../../../../i18n/adminText";
import { Plus, X, GripVertical } from 'lucide-react';

export function Field({ label, children, hint }) {
  useAdminText();

  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
          {adminText(label)}
        </label>
        {hint && <span className="text-[10px] text-zinc-400">{adminText(hint)}</span>}
      </div>
      {children}
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, monospace }) {
  useAdminText();

  return (
    <input
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={adminText(placeholder)}
      className={`w-full h-8 px-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 ${monospace ? 'font-mono text-xs' : ''}`}
    />
  );
}

export function OptionsList({ options = [], onChange, placeholder = 'Option text', correct, onCorrect }) {
  useAdminText();

  const set = (i, v) => {
    const next = [...options];
    next[i] = v;
    onChange(next);
  };
  const remove = (i) => {
    const next = options.filter((_, j) => j !== i);
    onChange(next);
    if (correct === options[i] && onCorrect) onCorrect('');
  };
  const add = () => onChange([...options, '']);

  return (
    <div className="space-y-1.5">
      {options.map((opt, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <GripVertical size={12} className="text-zinc-300 shrink-0" />
          {onCorrect && (
            <button
              onClick={() => onCorrect(opt)}
              title={adminText("Mark as correct")}
              className={`shrink-0 flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                correct === opt
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-zinc-200 hover:border-emerald-300'
              }`}
            >
              {correct === opt && <span className="text-[10px] font-bold">✓</span>}
            </button>
          )}
          <input
            value={opt}
            onChange={e => set(i, e.target.value)}
            placeholder={adminText(placeholder)}
            className={`flex-1 h-8 px-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 ${
              correct === opt ? 'border-emerald-300 bg-emerald-50/40' : 'border-zinc-200'
            }`}
          />
          <button
            onClick={() => remove(i)}
            className="p-1 rounded hover:bg-rose-50 text-rose-500 shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="inline-flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-800 mt-1"
      >
        <Plus size={12} />{adminText(" Add option ")}</button>
    </div>
  );
}

export function PairsList({ pairs = [], onChange, answerLabel = 'Answer', clueLabel = 'Clue' }) {
  useAdminText();

  const set = (i, key, v) => {
    const next = [...pairs];
    next[i] = { ...next[i], [key]: v };
    onChange(next);
  };
  const remove = (i) => onChange(pairs.filter((_, j) => j !== i));
  const add = () => onChange([...pairs, { answer: '', clue: '' }]);

  return (
    <div className="space-y-1.5">
      {pairs.map((p, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <input
            value={p.answer || ''}
            onChange={e => set(i, 'answer', e.target.value)}
            placeholder={adminText(answerLabel)}
            className="flex-1 h-8 px-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <input
            value={p.clue || ''}
            onChange={e => set(i, 'clue', e.target.value)}
            placeholder={adminText(clueLabel)}
            className="flex-1 h-8 px-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button
            onClick={() => remove(i)}
            className="p-1 rounded hover:bg-rose-50 text-rose-500 shrink-0"
          >
            <X size={13} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="inline-flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-800 mt-1"
      >
        <Plus size={12} />{adminText(" Add pair ")}</button>
    </div>
  );
}

export function SimpleStringList({ items = [], onChange, placeholder = 'Item', addLabel = 'Add' }) {
  useAdminText();

  const set = (i, v) => {
    const next = [...items];
    next[i] = v;
    onChange(next);
  };
  const remove = (i) => onChange(items.filter((_, j) => j !== i));
  const add = () => onChange([...items, '']);
  return (
    <div className="space-y-1.5">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <input
            value={it}
            onChange={e => set(i, e.target.value)}
            placeholder={adminText(placeholder)}
            className="flex-1 h-8 px-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button onClick={() => remove(i)} className="p-1 rounded hover:bg-rose-50 text-rose-500 shrink-0">
            <X size={13} />
          </button>
        </div>
      ))}
      <button
        onClick={add}
        className="inline-flex items-center gap-1 text-xs text-emerald-700 hover:text-emerald-800 mt-1"
      >
        <Plus size={12} /> {addLabel}
      </button>
    </div>
  );
}

export function TrueFalsePicker({ value, onChange }) {
  useAdminText();

  return (
    <div className="flex gap-2">
      {['true', 'false'].map(v => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`flex-1 h-9 rounded-lg border-2 text-sm font-medium transition ${
            value === v
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
          }`}
        >
          {v === 'true' ? adminText('✓ True') : adminText('✗ False')}
        </button>
      ))}
    </div>
  );
}
