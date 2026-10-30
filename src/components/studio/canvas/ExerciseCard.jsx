import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState } from 'react';
import { ChevronDown, ChevronUp, Trash2 } from 'lucide-react';
import TypeEditor from './editors';
import {
  EXERCISE_TYPES, typeMeta, COLOR_CLASSES, GAME_TYPES,
} from './exerciseTypes';

export default function ExerciseCard({ ex, index, total, onUpdate, onDelete, onMove, onTypeChange }) {
  useAdminText();

  const meta = typeMeta(ex.type);
  const Icon = meta.icon;
  const c = COLOR_CLASSES[meta.color] || COLOR_CLASSES.sky;
  const isGame = GAME_TYPES.includes(ex.type);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-zinc-200 hover:border-zinc-300 transition-colors">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-zinc-100">
        <button
          onClick={() => setCollapsed(v => !v)}
          className="p-1 rounded hover:bg-zinc-100"
          title={adminText(collapsed ? 'Expand' : 'Collapse')}
        >
          <ChevronDown size={14} className={`transition-transform ${collapsed ? '-rotate-90' : ''} text-zinc-400`} />
        </button>

        <span className="text-[11px] font-mono text-zinc-400 shrink-0">#{index + 1}</span>

        <span className={`flex h-6 w-6 items-center justify-center rounded ${c.bg} ${c.text}`}>
          <Icon size={12} strokeWidth={2.2} />
        </span>

        <select
          value={ex.type}
          onChange={e => onTypeChange(e.target.value)}
          className="text-xs bg-transparent border-none font-medium text-zinc-700 focus:outline-none cursor-pointer hover:bg-zinc-50 rounded px-1"
        >
          {EXERCISE_TYPES.map(t => (
            <option key={t.v} value={t.v}>{adminText(t.label)}</option>
          ))}
        </select>

        {isGame && (
          <span className="text-[10px] text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded">{adminText(" self-graded ")}</span>
        )}

        <div className="flex-1" />

        <button onClick={() => onMove(index, -1)} disabled={index === 0}
          className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed" title={adminText("Move up")}>
          <ChevronUp size={13} className="text-zinc-500" />
        </button>
        <button onClick={() => onMove(index, 1)} disabled={index === total - 1}
          className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed" title={adminText("Move down")}>
          <ChevronDown size={13} className="text-zinc-500" />
        </button>
        <button onClick={() => onDelete(index)}
          className="p-1 rounded hover:bg-rose-50 text-rose-500" title={adminText("Delete")}>
          <Trash2 size={13} />
        </button>
      </div>

      {/* Body — inline editing of common fields */}
      {!collapsed && (
        <div className="p-3 space-y-2.5">
          <div>
            <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">{adminText(" Question / prompt ")}</label>
            <textarea
              value={ex.question || ''}
              onChange={e => onUpdate(index, { question: e.target.value })}
              rows={2}
              placeholder={adminText("What should the learner see or hear?")}
              className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          {!isGame && (
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">{adminText(" Correct answer ")}</label>
              <input
                value={ex.correct_answer || ''}
                onChange={e => onUpdate(index, { correct_answer: e.target.value })}
                placeholder={adminText("The expected answer")}
                className="w-full h-8 px-2.5 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">{adminText(" Hint ")}</label>
              <input
                value={ex.hint || ''}
                onChange={e => onUpdate(index, { hint: e.target.value })}
                className="w-full h-8 px-2 border border-zinc-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">{adminText(" Difficulty ")}</label>
              <select
                value={ex.difficulty ?? 1}
                onChange={e => onUpdate(index, { difficulty: +e.target.value })}
                className="w-full h-8 px-2 border border-zinc-200 rounded-lg text-xs bg-white"
              >
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{adminText(n)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block mb-1">{adminText(" XP ")}</label>
              <input
                type="number"
                value={ex.xp_reward ?? 5}
                onChange={e => onUpdate(index, { xp_reward: +e.target.value })}
                className="w-full h-8 px-2 border border-zinc-200 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Media (compact row) */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <input
              value={ex.audio_url || ''}
              onChange={e => onUpdate(index, { audio_url: e.target.value })}
              placeholder={adminText("Audio URL (optional)")}
              className="h-7 px-2 border border-zinc-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
            <input
              value={ex.image_url || ''}
              onChange={e => onUpdate(index, { image_url: e.target.value })}
              placeholder={adminText("Image URL (optional)")}
              className="h-7 px-2 border border-zinc-200 rounded-lg text-[11px] focus:outline-none focus:ring-2 focus:ring-emerald-200"
            />
          </div>

          {/* Type-specific editor */}
          <div className="pt-2 border-t border-zinc-100">
            <TypeEditor ex={ex} onUpdate={(patch) => onUpdate(index, patch)} />
          </div>
        </div>
      )}
    </div>
  );
}
