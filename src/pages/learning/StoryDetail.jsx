import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function StoryDetail() {
  useAdminText();

  const { t } = useLocale();
  const { storyId } = useParams();
  const [story, setStory] = useState(null);
  const [lines, setLines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    speaker: '', line_text: '', line_translation: '',
    audio_url: '', speaker_image_url: '', order_number: 1,
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/learning/stories/${storyId}`);
      setStory(res.data);
      setLines(res.data.lines || []);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [storyId]);

  const handleAddLine = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/learning/stories/${storyId}/lines`, {
        ...form,
        order_number: lines.length + 1,
      });
      toast.success(adminText('Line added'));
      setShowNew(false);
      setForm({ speaker: '', line_text: '', line_translation: '', audio_url: '', speaker_image_url: '', order_number: 1 });
      load();
    } catch (err) { toast.error(adminText(err.response?.data?.error || 'Failed')); }
  };

  const handleDeleteLine = async (lineId) => {
    if (!confirm(adminText('Delete this line?'))) return;
    try {
      await api.delete(`/admin/learning/stories/lines/${lineId}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleMoveUp = async (index) => {
    if (index === 0) return;
    const newLines = [...lines];
    [newLines[index - 1], newLines[index]] = [newLines[index], newLines[index - 1]];
    for (let i = 0; i < newLines.length; i++) {
      await api.put(`/admin/learning/stories/lines/${newLines[i].id}`, { order_number: i + 1 });
    }
    setLines(newLines);
    toast.success(adminText('Reordered'));
    load();
  };

  const handleMoveDown = async (index) => {
    if (index === lines.length - 1) return;
    const newLines = [...lines];
    [newLines[index], newLines[index + 1]] = [newLines[index + 1], newLines[index]];
    for (let i = 0; i < newLines.length; i++) {
      await api.put(`/admin/learning/stories/lines/${newLines[i].id}`, { order_number: i + 1 });
    }
    setLines(newLines);
    toast.success(adminText('Reordered'));
    load();
  };

  if (loading) return <div>{adminText("Loading…")}</div>;
  if (!story) return <div>{t('learning.story.notFound')}</div>;

  return (
    <div>
      

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight mb-1">{headingLabel(story.title)}</PageTitle>
        <p className="text-sm text-slate">{story.description}</p>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{headingLabel(adminText("Lines ("))}{headingLabel(lines.length)})</h2>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" + Add Line "))}</button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.story.newLine')}</h3>
          <form onSubmit={handleAddLine} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder={adminText(t('admin.auto.speaker_e_g_marie'))} value={form.speaker}
              onChange={e => setForm({ ...form, speaker: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.speaker_image_url'))} value={form.speaker_image_url}
              onChange={e => setForm({ ...form, speaker_image_url: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea required placeholder={adminText(t('admin.auto.line_text_in_target_language'))} value={form.line_text}
              onChange={e => setForm({ ...form, line_text: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <textarea placeholder={adminText(t('admin.auto.translation_optional'))} value={form.line_translation}
              onChange={e => setForm({ ...form, line_translation: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <input placeholder={adminText(t('admin.auto.audio_url_optional'))} value={form.audio_url}
              onChange={e => setForm({ ...form, audio_url: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(t('admin.auto.add_line'))}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('common.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {lines.map((line, index) => (
          <div key={line.id} className="bg-white rounded-2xl border border-line p-4 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm">
              {index + 1}
            </div>
            {line.speaker_image_url && (
              <img src={line.speaker_image_url} alt="" className="w-12 h-12 rounded-full object-cover" />
            )}
            <div className="flex-1">
              {line.speaker && (
                <div className="text-xs font-semibold text-purple-700 mb-1">{line.speaker}</div>
              )}
              <div className="font-medium">{line.line_text}</div>
              {line.line_translation && (
                <div className="text-sm text-slate italic mt-1">{line.line_translation}</div>
              )}
              {line.audio_url && (
                <audio controls src={line.audio_url} className="mt-2 h-8" />
              )}
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => handleMoveUp(index)} disabled={index === 0}
                className="px-2 py-1 text-xs rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                ↑
              </button>
              <button onClick={() => handleMoveDown(index)} disabled={index === lines.length - 1}
                className="px-2 py-1 text-xs rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                ↓
              </button>
              <button onClick={() => handleDeleteLine(line.id)}
                className="px-2 py-1 text-xs rounded bg-red-50 text-red-700 hover:bg-red-100">
                ✕
              </button>
            </div>
          </div>
        ))}
        {lines.length === 0 && !showNew && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-slate">{adminText(" No lines yet. Click \"+ Add Line\" to start writing. ")}</div>
        )}
      </div>
    </div>
  );
}
