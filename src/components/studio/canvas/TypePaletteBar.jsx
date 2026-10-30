import { adminText, useAdminText } from "../../../i18n/adminText";
import { Plus } from 'lucide-react';
import { EXERCISE_TYPES, COLOR_CLASSES } from './exerciseTypes';

/**
 * TypePaletteBar — horizontal version of the palette.
 * Placed above the canvas in the Studio's center pane.
 */
export default function TypePaletteBar({ onAdd }) {
  useAdminText();

  return (
    <div className="border-b border-zinc-200 bg-white px-3 py-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest shrink-0 me-1">{adminText(" Add ")}</span>
        {EXERCISE_TYPES.map(type => {
          const Icon = type.icon;
          const c = COLOR_CLASSES[type.color] || COLOR_CLASSES.sky;
          return (
            <button
              key={type.v}
              onClick={() => onAdd(type.v)}
              className={`group inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-xs transition-colors ${c.bg} ${c.text} ${c.border} hover:brightness-95`}
              title={adminText(type.desc)}
            >
              <Icon size={12} strokeWidth={2.2} />
              <span className="whitespace-nowrap">{adminText(type.label)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
