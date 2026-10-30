import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adventureApi } from '../../api/adventure';

export default function LocationEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = id === 'new';

  const [form, setForm] = useState({
    id: '', code: '', title_en: '', title_ar: '', title_ku: '',
    description_en: '', description_ar: '',
    background_url: '', thumbnail_url: '',
    fact_text_en: '', fact_text_ar: '',
    unlock_order: 0, reward_xp: 0, reward_gems: 0, status: 'draft',
    unlock_requirement_json: null,
    grade_id: '', subject_id: '', term_id: '',
    accent_color: '#3B82F6', cover_url: '', book_order: 0,
  });
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [terms, setTerms] = useState([]);

  // Load curriculum reference data
  useEffect(() => {
    (async () => {
      try {
        const { crud } = await import('../../api/curriculum');
        const [gs, ss, ts] = await Promise.all([
          crud('grades').list().catch(() => []),
          crud('subjects').list().catch(() => []),
          crud('terms').list().catch(() => []),
        ]);
        setGrades(gs); setSubjects(ss); setTerms(ts);
      } catch (e) {
        console.warn('curriculum ref data load failed', e);
      }
    })();
  }, []);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const bgRef = useRef(null);

  const load = async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const d = await adventureApi.getLocation(id);
      setForm(d);
      setHotspots(d.hotspots || []);
    } catch { toast.error(adminText('Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const save = async () => {
    if (!form.code) return toast.error(adminText('Code required'));
    if (!form.background_url) return toast.error(adminText('Background URL required'));
    setSaving(true);
    try {
      if (isNew) {
        const r = await adventureApi.createLocation(form);
        toast.success(adminText('Created'));
        nav(`/adventure/locations/${r.id}`);
      } else {
        await adventureApi.updateLocation(id, form);
        toast.success(adminText('Saved'));
      }
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Save failed')); }
    finally { setSaving(false); }
  };

  const addHotspot = async (xRatio, yRatio) => {
    const title = prompt(adminText('Hotspot title (English):'));
    if (!title) return;
    try {
      const h = await adventureApi.addHotspot(id, {
        title_en: title,
        x_ratio: xRatio,
        y_ratio: yRatio,
        action_type: 'fact',
      });
      setHotspots([...hotspots, h]);
      toast.success(adminText('Hotspot added'));
    } catch (e) { toast.error(adminText('Failed to add hotspot')); }
  };

  const removeHotspot = async (hid) => {
    if (!confirm(adminText('Remove hotspot?'))) return;
    try {
      await adventureApi.removeHotspot(hid);
      setHotspots(hotspots.filter(h => h.id !== hid));
      toast.success(adminText('Removed'));
    } catch { toast.error(adminText('Failed')); }
  };

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;

  return (
    <div className="p-8 max-w-5xl">
      

      <div className="flex items-center justify-between mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(isNew ? adminText('New Location') : adminText('Edit Location'))}</PageTitle>
        <button
          onClick={save}
          disabled={saving}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50"
        >
          {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: form */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.identity'))}</h2>

            {isNew && (
              <div className="mb-4">
                <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional_auto_if_empty')}</label>
                <input type="text" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })}
                  placeholder={adminText("e.g. loc-baghdad")}
                  className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{adminText("Code ")}<span className="text-rose-600">*</span></label>
              <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}
                placeholder={adminText("e.g. baghdad")}
                className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.title_english')}</label>
                <input type="text" value={form.title_en} onChange={e => setForm({ ...form, title_en: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.title_arabic')}</label>
                <input type="text" value={form.title_ar} onChange={e => setForm({ ...form, title_ar: e.target.value })}
                  dir="rtl"
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{t('admin.auto.title_kurdish')}</label>
              <input type="text" value={form.title_ku} onChange={e => setForm({ ...form, title_ku: e.target.value })}
                dir="rtl"
                className="w-full h-10 px-3 rounded-xl border border-line text-sm" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.order')}</label>
                <input type="number" value={form.unlock_order} onChange={e => setForm({ ...form, unlock_order: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-line" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.xp_reward')}</label>
                <input type="number" value={form.reward_xp} onChange={e => setForm({ ...form, reward_xp: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-line" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.gems_reward')}</label>
                <input type="number" value={form.reward_gems} onChange={e => setForm({ ...form, reward_gems: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-line" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.assets'))}</h2>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{adminText("Background image URL ")}<span className="text-rose-600">*</span></label>
              <input type="text" value={form.background_url} onChange={e => setForm({ ...form, background_url: e.target.value })}
                placeholder={adminText("/adventure/game-assets/locations/baghdad/bg.png")}
                className="w-full h-10 px-3 rounded-xl border border-line font-mono text-xs" />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{t('admin.auto.thumbnail_url')}</label>
              <input type="text" value={form.thumbnail_url} onChange={e => setForm({ ...form, thumbnail_url: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-line font-mono text-xs" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.fact_shown_when_students_enter'))}</h2>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{t('admin.auto.fact_english')}</label>
              <textarea value={form.fact_text_en} onChange={e => setForm({ ...form, fact_text_en: e.target.value })}
                rows={3} className="w-full p-3 rounded-xl border border-line text-sm" />
            </div>
            <div>
              <label className="block text-sm font-bold mb-1">{t('admin.auto.fact_arabic')}</label>
              <textarea value={form.fact_text_ar} onChange={e => setForm({ ...form, fact_text_ar: e.target.value })}
                dir="rtl" rows={3} className="w-full p-3 rounded-xl border border-line text-sm" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(adminText(" 📚 Curriculum link (what book is this?) "))}</h2>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.grade')}</label>
                <select
                  value={form.grade_id || ''}
                  onChange={e => setForm({ ...form, grade_id: e.target.value, term_id: '' })}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                >
                  <option value="">{adminText("— none (not a book) —")}</option>
                  {grades.map(g => (
                    <option key={g.id} value={g.id}>{adminText(g.name_en || g.code)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.subject')}</label>
                <select
                  value={form.subject_id || ''}
                  onChange={e => {
                    const sid = e.target.value;
                    const sub = subjects.find(x => x.id === sid);
                    setForm({
                      ...form,
                      subject_id: sid,
                      accent_color: sub?.color || form.accent_color,
                    });
                  }}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                >
                  <option value="">{adminText("— none —")}</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{adminText(s.name_en || s.code)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.term')}</label>
                <select
                  value={form.term_id || ''}
                  onChange={e => setForm({ ...form, term_id: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-line text-sm"
                >
                  <option value="">{adminText("— none —")}</option>
                  {terms
                    .filter(t => (!form.grade_id   || t.grade_id   === form.grade_id))
                    .filter(t => (!form.subject_id || t.subject_id === form.subject_id))
                    .map(t => (
                      <option key={t.id} value={t.id}>
                        {adminText(t.code)} · {adminText(t.name_en || t.name_ar)}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.accent_color')}</label>
                <input
                  type="text"
                  value={form.accent_color || ''}
                  onChange={e => setForm({ ...form, accent_color: e.target.value })}
                  placeholder="#3B82F6"
                  className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.cover_image_url')}</label>
                <input
                  type="text"
                  value={form.cover_url || ''}
                  onChange={e => setForm({ ...form, cover_url: e.target.value })}
                  placeholder={adminText("/adventure/covers/math-t1.png")}
                  className="w-full h-10 px-3 rounded-xl border border-line font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.shelf_order')}</label>
                <input
                  type="number"
                  value={form.book_order ?? 0}
                  onChange={e => setForm({ ...form, book_order: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl border border-line"
                />
              </div>
            </div>

            <p className="text-xs text-slate mt-3">{adminText(" Assigning a grade makes this a \"book\" that only that grade's students see in the game map. Leave blank to make it a generic landmark (rare). ")}</p>
          </div>

          <div className="bg-white rounded-2xl border border-line p-6">
            <label className="block text-sm font-bold mb-1">{t('admin.auto.status')}</label>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
              className="w-full h-10 px-3 rounded-xl border border-line">
              <option value="draft">{adminText(t('admin.auto.draft'))}</option>
              <option value="published">{adminText(t('admin.auto.published'))}</option>
              <option value="archived">{adminText(t('admin.auto.archived'))}</option>
            </select>
          </div>
        </div>

        {/* Right: hotspot map */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-line p-4">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-3">{headingLabel(adminText(" Hotspot Editor ("))}{headingLabel(hotspots.length)})
            </h2>
            {!form.background_url ? (
              <div className="p-8 text-center text-slate text-sm">{t('admin.auto.set_a_background_url_first_then_click_on_the_image_to_add_ho')}</div>
            ) : (
              <div
                ref={bgRef}
                className="relative rounded-xl overflow-hidden border border-line cursor-crosshair"
                style={{ aspectRatio: '16 / 9', background: '#f3f4f6' }}
                onClick={(e) => {
                  if (isNew) return toast.info(adminText('Save the location first'));
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width;
                  const y = (e.clientY - rect.top) / rect.height;
                  addHotspot(x, y);
                }}
              >
                <img
                  src={form.background_url}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                {hotspots.map(h => (
                  <div
                    key={h.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group"
                    style={{ left: `${h.x_ratio * 100}%`, top: `${h.y_ratio * 100}%` }}
                    onClick={(e) => { e.stopPropagation(); }}
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-xs">
                      📍
                    </div>
                    <div className="hidden group-hover:block absolute top-10 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                      {h.title_en}
                      <button
                        onClick={(e) => { e.stopPropagation(); removeHotspot(h.id); }}
                        className="ml-2 text-rose-400 hover:text-rose-200"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {!isNew && (
              <p className="text-xs text-slate mt-3">{t('admin.auto.click_anywhere_on_the_image_to_add_a_hotspot_at_that_positio')}</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-line p-4">
            <h3 className="text-xs font-bold text-slate uppercase tracking-wide mb-2">{t('admin.auto.hotspot_list')}</h3>
            {hotspots.length === 0 ? (
              <p className="text-sm text-slate">{t('admin.auto.no_hotspots_yet')}</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {hotspots.map(h => (
                  <li key={h.id} className="flex justify-between items-center py-1">
                    <span className="font-mono text-xs text-slate">
                      ({h.x_ratio.toFixed(3)}, {h.y_ratio.toFixed(3)})
                    </span>
                    <span className="flex-1 ml-3">{h.title_en}</span>
                    <button onClick={() => removeHotspot(h.id)} className="text-rose-600 hover:underline text-xs">{actionLabel(adminText(" Delete "))}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
