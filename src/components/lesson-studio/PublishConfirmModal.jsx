import { adminText, useAdminText } from "../../i18n/adminText";
// PublishConfirmModal.jsx — rich publish confirmation.
// Shows the full curriculum path, lesson stats, and warnings before
// the lesson goes live.

import { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Rocket, AlertTriangle } from 'lucide-react';

export default function PublishConfirmModal({ lesson, path, content, onClose, onConfirm, onSchedule }) {
  useAdminText();

  const { t } = useLocale();
  const [mode, setMode] = useState('now');  // 'now' | 'later'
  const [scheduledFor, setScheduledFor] = useState('');
  const blocks = content?.blocks || [];
  const blockCount = blocks.length;

  // Content health check
  const counts = blocks.reduce((acc, b) => {
    acc[b.type] = (acc[b.type] || 0) + 1;
    return acc;
  }, {});

  const wordCount = blocks
    .filter(b => b.type === 'paragraph' || b.type === 'heading')
    .map(b => (b.content?.[0]?.text || '').trim())
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  const mediaCount =
    (counts['custom.image'] || 0) +
    (counts['custom.video'] || 0) +
    (counts['custom.audio'] || 0);

  // Warnings
  const warnings = [];
  if (blockCount === 0) warnings.push('This lesson has no content yet.');
  if (wordCount === 0 && blockCount > 0 && mediaCount === 0) {
    warnings.push('No text or media — students will see mostly empty blocks.');
  }
  if (!path || !path.subject_id) warnings.push('Not linked to a subject — check the curriculum chain.');
  if (!path || !path.unit_id) warnings.push('Not linked to a unit.');
  if (!path || !path.grade_id) warnings.push('Not linked to a grade.');

  // Path segments
  const segments = path ? [
    { label: path.stage_name_en || path.stage_code,           color: null },
    { label: path.grade_name_en || path.grade_code,           color: null },
    { label: path.subject_name_en || path.subject_code,       color: path.subject_color },
    { label: path.term_code,                                   color: null },
    { label: path.unit_title_en || path.unit_id,              color: null },
  ].filter(s => s.label) : [];

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        {/* Header */}
        <div className="p-5 border-b border-zinc-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"><Rocket size={18} /></span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg">{t('admin.auto.publish_lesson')}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.students_will_see_this_lesson_immediately')}</p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Lesson title */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{t('admin.auto.lesson')}</div>
            <div className="font-semibold text-zinc-900 truncate">{lesson.title || lesson.id}</div>
            <div className="font-mono text-xs text-zinc-500 mt-0.5">{lesson.id}</div>
          </div>

          {/* Path */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2">{t('admin.auto.will_be_published_under')}</div>
            {segments.length > 0 ? (
              <div className="flex items-center flex-wrap gap-1 text-sm">
                {segments.map((seg, i) => (
                  <span key={i} className="flex items-center gap-1">
                    {seg.color && (
                      <span className="inline-block w-2 h-2 rounded" style={{ background: seg.color }} />
                    )}
                    <span className="px-2 py-1 rounded bg-zinc-100 text-zinc-800 text-xs font-medium">
                      {adminText(seg.label)}
                    </span>
                    {i < segments.length - 1 && <span className="text-zinc-300">›</span>}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-sm text-red-600"><AlertTriangle size={14} />{adminText(" Path not available")}</div>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            <StatBox label={adminText(t('admin.auto.blocks'))} value={blockCount} />
            <StatBox label={adminText(t('admin.auto.words'))} value={wordCount} />
            <StatBox label={adminText(t('admin.auto.media'))} value={mediaCount} />
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
              <div className="text-xs font-semibold text-amber-900 mb-1">{t('admin.auto.please_review')}</div>
              <ul className="text-xs text-amber-900 list-disc pl-5 space-y-0.5">
                {warnings.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
          )}

          {/* Block type summary */}
          {blockCount > 0 && (
            <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-3">
              <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-1">{t('admin.auto.content_types')}</div>
              <div className="text-xs text-zinc-700 font-mono">
                {Object.entries(counts).map(([t, n]) => `${t.replace('custom.', '')}×${n}`).join(' · ')}
              </div>
            </div>
          )}
        </div>

        {/* Schedule option */}
        {onSchedule && (
          <div className="px-5 pb-3 border-t border-zinc-100 pt-4">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2">{t('admin.auto.when_to_publish')}</div>
            <div className="flex gap-2 mb-3">
              <button
                type="button"
                onClick={() => setMode('now')}
                className={'flex-1 px-3 py-2 rounded-lg text-sm border ' + (mode === 'now' ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-medium' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50')}
              >
                <span className="inline-flex items-center gap-1"><Rocket size={13} />{adminText(" Now")}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('later')}
                className={'flex-1 px-3 py-2 rounded-lg text-sm border ' + (mode === 'later' ? 'bg-indigo-50 border-indigo-300 text-indigo-800 font-medium' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50')}
              >{adminText(" ⏰ Schedule ")}</button>
            </div>
            {mode === 'later' && (
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              />
            )}
          </div>
        )}

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 flex items-center justify-end gap-2 bg-zinc-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm"
          >{adminText(" Cancel ")}</button>
          {mode === 'now' ? (
            <button
              onClick={onConfirm}
              className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >{t('admin.auto.publish_now')}</button>
          ) : (
            <button
              disabled={!scheduledFor}
              onClick={() => onSchedule(new Date(scheduledFor).toISOString())}
              className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40"
            >{t('admin.auto.schedule_publish')}</button>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }) {
  useAdminText();

  return (
    <div className="rounded-lg bg-zinc-50 border border-zinc-200 px-3 py-2 text-center">
      <div className="text-lg font-bold text-zinc-900 tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-zinc-500 mt-0.5">{adminText(label)}</div>
    </div>
  );
}
