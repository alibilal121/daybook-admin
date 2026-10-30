import { adminText, useAdminText } from "../../../i18n/adminText";
import { Plus } from 'lucide-react';
import { EXERCISE_TYPES, COLOR_CLASSES } from './exerciseTypes';

export default function TypePalette({ onAdd }) {
  useAdminText();

  const core = EXERCISE_TYPES.filter(t => t.group === 'core');
  const games = EXERCISE_TYPES.filter(t => t.group === 'game');

  return (
    <div className="w-64 shrink-0 border-e border-zinc-200 bg-zinc-50/50 flex flex-col">
      <div className="p-3 border-b border-zinc-200">
        <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{adminText(" Add exercise ")}</div>
        <div className="text-[11px] text-zinc-400 mt-0.5">{adminText(" Click a type to add it to the canvas ")}</div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <div className="px-2 pt-2 pb-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{adminText(" Core ")}</div>
        {core.map(t => <PaletteItem key={t.v} type={t} onAdd={onAdd} />)}

        <div className="px-2 pt-4 pb-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">{adminText(" Games ")}</div>
        {games.map(t => <PaletteItem key={t.v} type={t} onAdd={onAdd} />)}
      </div>
    </div>
  );
}

function PaletteItem({ type, onAdd }) {
  useAdminText();

  const Icon = type.icon;
  const c = COLOR_CLASSES[type.color] || COLOR_CLASSES.sky;
  return (
    <button
      onClick={() => onAdd(type.v)}
      className="w-full text-start px-2 py-1.5 rounded-lg hover:bg-white flex items-center gap-2.5 group transition-colors"
      title={adminText(type.desc)}
    >
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${c.bg} ${c.text}`}>
        <Icon size={14} strokeWidth={2} />
      </span>
      <span className="flex-1 text-xs text-zinc-700 font-medium truncate">{adminText(type.label)}</span>
      <Plus size={12} className="text-zinc-300 group-hover:text-zinc-500 shrink-0" />
    </button>
  );
}
