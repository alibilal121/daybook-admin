import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState } from 'react';
import { toast } from 'react-toastify';
import { X, BookOpen, Loader2, Check } from 'lucide-react';
import api from '../../../api/client';
import { useLocale } from '../../../contexts/LocaleContext';

/**
 * GuidebookModal — create or edit the guidebook attached to one unit.
 * Grammar rules, key phrases, and tips for that unit.
 *
 * Props:
 *   unitId    — string — the unit this guidebook belongs to
 *   unitTitle — string — shown in header
 *   existing  — object | null — existing guidebook if editing
 *   onClose
 *   onSaved   — fn(savedGuidebook)
 */
export default function GuidebookModal({ unitId, unitTitle, existing, onClose, onSaved }) {
  useAdminText();

  const { t } = useLocale();
  const isEdit = !!existing;

  const [form, setForm] = useState({
    id: existing?.id || `guide-${unitId}`,
    unitId: unitId,
    title: existing?.title || unitTitle || '',
    grammarNotes: existing?.grammarNotes || existing?.grammar_notes || '',
    keyPhrases: existing?.keyPhrases || existing?.key_phrases || '',
    tips: existing?.tips || '',
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error(adminText('Title is required'));
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/admin/guidebooks/${existing.id}`, form);
      } else {
        await api.post('/admin/guidebooks', form);
      }
      toast.success(adminText(isEdit ? 'Guidebook updated' : 'Guidebook created'));
      onSaved?.();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ label, hint, children }) => (
    (useAdminText(), <div>
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider">
          {adminText(label)}
        </label>
        {hint && <span className="text-[10px] text-zinc-400">{adminText(hint)}</span>}
      </div>
      {children}
    </div>)
  );

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <BookOpen size={18} />
          </span>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-zinc-900">
              {isEdit ? adminText('Edit guidebook') : adminText('New guidebook')}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5 truncate">
              {unitTitle || unitId}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100">
            <X size={16} className="text-zinc-500" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={submit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <Field label={adminText("Title")} hint={adminText("Shown to the learner")}>
            <input
              required
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm"
            />
          </Field>

          <Field label={adminText("Grammar notes")} hint={adminText("Rules, patterns, exceptions")}>
            <textarea
              value={form.grammarNotes}
              onChange={e => setForm({ ...form, grammarNotes: e.target.value })}
              rows={5}
              placeholder={adminText("Present tense verb endings, articles, gender agreement…")}
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm resize-none font-mono"
            />
          </Field>

          <Field label={adminText("Key phrases")} hint={adminText("One per line")}>
            <textarea
              value={form.keyPhrases}
              onChange={e => setForm({ ...form, keyPhrases: e.target.value })}
              rows={5}
              placeholder={adminText("Hello — 你好\nThank you — 谢谢\nGoodbye — 再见")}
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm resize-none font-mono"
            />
          </Field>

          <Field label={adminText("Tips")} hint={adminText("Cultural notes, shortcuts, memory aids")}>
            <textarea
              value={form.tips}
              onChange={e => setForm({ ...form, tips: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm resize-none"
            />
          </Field>
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 flex justify-end gap-2 bg-zinc-50/60 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-sm hover:bg-zinc-50"
          >{adminText(" Cancel ")}</button>
          <button
            onClick={submit}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
            {saving ? adminText('Saving…') : isEdit ? adminText('Save') : adminText('Create')}
          </button>
        </div>
      </div>
    </div>
  );
}
