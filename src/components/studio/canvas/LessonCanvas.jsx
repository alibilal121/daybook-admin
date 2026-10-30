import { adminText, useAdminText } from "../../../i18n/adminText";
import ExerciseCard from './ExerciseCard';

/**
 * LessonCanvas — the middle column of the studio.
 * Controlled: all state lives in the parent.
 * Reusable: dropped into the Studio in Phase C without any change.
 */
export default function LessonCanvas({
  exercises = [],
  onUpdate,
  onDelete,
  onMove,
  onTypeChange,
}) {
  useAdminText();

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-50/50 p-4">
      <div className="max-w-3xl mx-auto space-y-3">
        {exercises.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-zinc-200 rounded-xl bg-white">
            <p className="text-sm text-zinc-500">{adminText("No exercises yet.")}</p>
            <p className="text-xs text-zinc-400 mt-1">{adminText("Click a type on the left to add the first one.")}</p>
          </div>
        ) : (
          exercises.map((ex, i) => (
            <ExerciseCard
              key={ex.id || i}
              ex={ex}
              index={i}
              total={exercises.length}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onMove={onMove}
              onTypeChange={(newType) => onTypeChange(i, newType)}
            />
          ))
        )}
      </div>
    </div>
  );
}
