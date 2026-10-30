import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

const EMPTY_EPISODE = {
  id: '',
  courseId: 'chinese-basics',
  unitId: '',
  title: '',
  description: '',
  coverImageUrl: '',
  durationSeconds: 30,
  difficulty: 1,
  xpReward: 25,
  orderNumber: 0,
  isPublished: true,
};

const EMPTY_LINE = {
  speaker: '',
  speakerAvatar: '',
  text: '',
  translation: '',
  audioUrl: '',
};

export default function RadioEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = !id || id === 'new';

  const [episode, setEpisode] = useState(EMPTY_EPISODE);
  const [lines, setLines] = useState([{ ...EMPTY_LINE }]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Load courses for the dropdown
    api.get('/widgets').catch(() => ({ data: [] }));
    // We'll use a fixed list for now
    setCourses([
      { id: 'chinese-basics', name: 'Mandarin Basics' },
      { id: 'english-essentials', name: 'English Essentials' },
      { id: 'arabic-foundations', name: 'Arabic Foundations' },
      { id: 'turkish-journey', name: 'Turkish Journey' },
      { id: 'spanish-explorer', name: 'Spanish Explorer' },
    ]);

    if (!isNew) {
      api.get(`/admin/radio/episodes/${id}`)
        .then((res) => {
          setEpisode({
            id: res.data.id,
            courseId: res.data.courseId,
            unitId: res.data.unitId || '',
            title: res.data.title,
            description: res.data.description,
            coverImageUrl: res.data.coverImageUrl || '',
            durationSeconds: res.data.durationSeconds,
            difficulty: res.data.difficulty,
            xpReward: res.data.xpReward,
            orderNumber: res.data.orderNumber,
            isPublished: res.data.isPublished,
          });
          setLines(res.data.lines.length ? res.data.lines : [{ ...EMPTY_LINE }]);
        })
        .catch(() => toast.error(adminText('Failed to load')))
        .finally(() => setLoading(false));
    }
  }, [id, isNew]);

  const setEp = (k, v) => setEpisode({ ...episode, [k]: v });
  const setLine = (i, k, v) => {
    const next = [...lines];
    next[i] = { ...next[i], [k]: v };
    setLines(next);
  };

  const addLine = () => setLines([...lines, { ...EMPTY_LINE }]);
  const removeLine = (i) => setLines(lines.filter((_, idx) => idx !== i));
  const moveLine = (i, dir) => {
    const next = [...lines];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setLines(next);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!episode.title.trim()) return toast.error(adminText('Title required'));
    if (isNew && !episode.id.trim()) return toast.error(adminText('ID required'));
    if (lines.some((l) => !l.text.trim())) return toast.error(adminText('Every line needs text'));

    setSaving(true);
    try {
      const payload = { ...episode, lines };
      if (isNew) {
        await api.post('/admin/radio/episodes', payload);
      } else {
        await api.put(`/admin/radio/episodes/${id}`, payload);
      }
      toast.success(adminText('Saved'));
      navigate('/content/radio');
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      

      <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight text-ink mb-6">
        {headingLabel(isNew ? adminText('New Episode') : adminText('Edit Episode'))}
      </PageTitle>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Episode metadata */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">{headingLabel(t('admin.auto.episode_details'))}</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{adminText("ID")}</label>
              <input
                type="text"
                value={episode.id}
                onChange={(e) => setEp('id', e.target.value)}
                disabled={!isNew}
                placeholder={adminText("radio-ep-4")}
                className="w-full px-3 py-2 border rounded-lg text-sm font-mono disabled:bg-zinc-100"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.course')}</label>
              <select
                value={episode.courseId}
                onChange={(e) => setEp('courseId', e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{adminText(c.name)}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">{t('admin.auto.title')}</label>
              <input
                type="text"
                value={episode.title}
                onChange={(e) => setEp('title', e.target.value)}
                placeholder={adminText("At the Market")}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">{t('admin.auto.description')}</label>
              <textarea
                value={episode.description}
                onChange={(e) => setEp('description', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">{t('admin.auto.cover_image_url')}</label>
              <input
                type="text"
                value={episode.coverImageUrl}
                onChange={(e) => setEp('coverImageUrl', e.target.value)}
                placeholder={adminText("/media/images/my-cover.svg")}
                className="w-full px-3 py-2 border rounded-lg text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.duration_s')}</label>
              <input
                type="number"
                value={episode.durationSeconds}
                onChange={(e) => setEp('durationSeconds', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.xp_reward')}</label>
              <input
                type="number"
                value={episode.xpReward}
                onChange={(e) => setEp('xpReward', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.order')}</label>
              <input
                type="number"
                value={episode.orderNumber}
                onChange={(e) => setEp('orderNumber', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={episode.isPublished}
                onChange={(e) => setEp('isPublished', e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-sm">{t('admin.auto.published')}</span>
            </div>
          </div>
        </div>

        {/* Lines */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate uppercase tracking-wider">{headingLabel(adminText(" Dialogue lines ("))}{headingLabel(lines.length)})
            </h2>
            <button
              type="button"
              onClick={addLine}
              className="bg-violet-100 text-violet-700 hover:bg-violet-200 px-3 py-1 rounded-md text-sm font-semibold"
            >{actionLabel(adminText(" + Add line "))}</button>
          </div>

          <div className="space-y-4">
            {lines.map((line, i) => (
              <div
                key={i}
                className="border border-line rounded-lg p-4 bg-zinc-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="text-xs font-bold text-slate">{adminText(" LINE ")}{i + 1}
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveLine(i, -1)}
                      disabled={i === 0}
                      className="text-xs px-2 py-1 rounded bg-white border disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLine(i, 1)}
                      disabled={i === lines.length - 1}
                      className="text-xs px-2 py-1 rounded bg-white border disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLine(i)}
                      className="text-xs px-2 py-1 rounded bg-rose-50 text-rose-600"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate mb-1">{t('admin.auto.speaker')}</label>
                    <input
                      type="text"
                      value={line.speaker || ''}
                      onChange={(e) => setLine(i, 'speaker', e.target.value)}
                      placeholder={adminText("Anna")}
                      className="w-full px-2 py-1.5 border rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate mb-1">{t('admin.auto.avatar_emoji')}</label>
                    <input
                      type="text"
                      value={line.speakerAvatar || ''}
                      onChange={(e) =>
                        setLine(i, 'speakerAvatar', e.target.value)
                      }
                      placeholder="👩"
                      maxLength={4}
                      className="w-full px-2 py-1.5 border rounded text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate mb-1">{adminText(" Audio URL (optional) ")}</label>
                    <input
                      type="text"
                      value={line.audioUrl || ''}
                      onChange={(e) => setLine(i, 'audioUrl', e.target.value)}
                      placeholder={adminText("/media/audio/my-line.mp3")}
                      className="w-full px-2 py-1.5 border rounded text-sm font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate mb-1">{t('admin.auto.text_target_language')}</label>
                    <textarea
                      value={line.text || ''}
                      onChange={(e) => setLine(i, 'text', e.target.value)}
                      rows={2}
                      placeholder="早上好！"
                      className="w-full px-2 py-1.5 border rounded text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs text-slate mb-1">{adminText(" Translation ")}</label>
                    <textarea
                      value={line.translation || ''}
                      onChange={(e) => setLine(i, 'translation', e.target.value)}
                      rows={2}
                      placeholder={adminText(t('admin.auto.good_morning'))}
                      className="w-full px-2 py-1.5 border rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-violet-500 hover:bg-violet-600 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
          >
            {actionLabel(saving ? adminText('Saving…') : adminText('Save Episode'))}
          </button>
          <button
            type="button"
            onClick={() => navigate('/content/radio')}
            className="bg-zinc-100 hover:bg-slate-200 px-6 py-2 rounded-lg font-semibold"
          >{actionLabel(adminText(" Cancel "))}</button>
        </div>
      </form>
    </div>
  );
}
