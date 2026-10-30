import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Loader2, BookOpen, Layers, FileText, X, Check } from 'lucide-react';
import api from '../../../api/client';
import { useLocale } from '../../../contexts/LocaleContext';

const TYPE_META = {
  course: { icon: BookOpen, color: 'text-emerald-600', endpoint: '/admin/learning/courses', titleKey: 'admin.studio.newCourse' },
  unit:   { icon: Layers,   color: 'text-violet-600',  endpoint: '/admin/learning/units',   titleKey: 'admin.studio.newUnit'   },
  lesson: { icon: FileText, color: 'text-sky-600',     endpoint: '/admin/learning/lessons', titleKey: 'admin.studio.newLesson' },
};

export default function NewNodeModal({ type, parent, onClose, onCreated }) {
  useAdminText();

  const { t } = useLocale();
  const meta = TYPE_META[type];
  const Icon = meta.icon;

  const [form, setForm] = useState({
    id: '', title: '', name: '', description: '',
    language: 'Unknown', level: 'Beginner', icon: '📘',
    order_number: 1, vocab_count: 0,
    type: 'regular', xp_reward: 10, estimated_time: 5,
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.id) return toast.error(adminText(t('admin.studio.idRequired')));
    const title = form.title || form.name;
    if (!title) return toast.error(adminText(t('admin.studio.titleRequired')));

    setSaving(true);
    try {
      let body = { ...form };
      if (type === 'course') {
        body = {
          id: form.id, name: form.name || form.title,
          description: form.description, language: form.language,
          level: form.level, icon: form.icon,
        };
      } else if (type === 'unit') {
        body = {
          id: form.id, title: form.title, description: form.description,
          order_number: form.order_number, vocab_count: form.vocab_count,
          course_id: parent?.id,
        };
        if (!parent?.id) return toast.error(adminText(t('admin.studio.createFailed')));
      } else if (type === 'lesson') {
        body = {
          id: form.id, title: form.title, description: form.description,
          order_number: form.order_number, type: form.type,
          xp_reward: form.xp_reward, estimated_time: form.estimated_time,
          unit_id: parent?.id,
        };
        if (!parent?.id) return toast.error(adminText(t('admin.studio.createFailed')));
      }
      const r = await api.post(meta.endpoint, body);
      toast.success(adminText(t('admin.studio.create') + ' ✓'));
      onCreated?.(r.data || { id: form.id });
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || t('admin.studio.createFailed')));
    } finally {
      setSaving(false);
    }
  };

  const Label = ({ children, required }) => (
    (useAdminText(), <label className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider block mb-1">
      {children} {required && <span className="text-rose-500">*</span>}
    </label>)
  );

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>

        <div className="p-5 border-b border-zinc-200 flex items-center gap-3">
          <span className={`flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-50 ${meta.color}`}>
            <Icon size={18} />
          </span>
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-zinc-900">{t(meta.titleKey)}</h3>
            {parent?.id && (
              <p className="text-xs text-zinc-500 mt-0.5">
                <span className="font-mono">{parent.id}</span>
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100">
            <X size={16} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3 overflow-y-auto">
          <div>
            <Label required>{t('admin.studio.idLabel')}</Label>
            <input
              required
              value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              placeholder={adminText(t('admin.studio.slugHint'))}
              className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm font-mono"
            />
          </div>

          {type === 'course' ? (
            <>
              <div>
                <Label required>{t('admin.studio.name')}</Label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label>{t('admin.studio.language')}</Label>
                  <input value={form.language}
                    onChange={e => setForm({ ...form, language: e.target.value })}
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                </div>
                <div>
                  <Label>{t('admin.studio.level')}</Label>
                  <input value={form.level}
                    onChange={e => setForm({ ...form, level: e.target.value })}
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                </div>
                <div>
                  <Label>{t('admin.studio.icon')}</Label>
                  <input value={form.icon}
                    onChange={e => setForm({ ...form, icon: e.target.value })}
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <Label required>{t('admin.studio.title')}</Label>
                <input required value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>{t('admin.studio.order')}</Label>
                  <input type="number" value={form.order_number}
                    onChange={e => setForm({ ...form, order_number: +e.target.value })}
                    className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                </div>
                {type === 'unit' ? (
                  <div>
                    <Label>{t('admin.studio.vocabCount')}</Label>
                    <input type="number" value={form.vocab_count}
                      onChange={e => setForm({ ...form, vocab_count: +e.target.value })}
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                  </div>
                ) : (
                  <div>
                    <Label>{t('admin.studio.type')}</Label>
                    <select value={form.type}
                      onChange={e => setForm({ ...form, type: e.target.value })}
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white">
                      <option value="regular">{adminText(t('admin.studio.regular'))}</option>
                      <option value="checkpoint">{adminText(t('admin.studio.checkpoint'))}</option>
                      <option value="story">{adminText(t('admin.studio.story'))}</option>
                    </select>
                  </div>
                )}
              </div>
              {type === 'lesson' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>{t('admin.studio.xpReward')}</Label>
                    <input type="number" value={form.xp_reward}
                      onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                  </div>
                  <div>
                    <Label>{t('admin.studio.estMinutes')}</Label>
                    <input type="number" value={form.estimated_time}
                      onChange={e => setForm({ ...form, estimated_time: +e.target.value })}
                      className="w-full h-9 px-3 border border-zinc-200 rounded-lg text-sm" />
                  </div>
                </div>
              )}
            </>
          )}

          <div>
            <Label>{t('admin.studio.optional')}</Label>
            <textarea value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm resize-none" />
          </div>
        </form>

        <div className="p-4 border-t border-zinc-200 flex justify-end gap-2 bg-zinc-50/60 rounded-b-2xl">
          <button onClick={onClose}
            className="px-4 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-sm hover:bg-zinc-50">
            {t('admin.studio.cancel')}
          </button>
          <button onClick={submit} disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40">
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
            {saving ? t('admin.studio.creating') : t('admin.studio.create')}
          </button>
        </div>
      </div>
    </div>
  );
}
