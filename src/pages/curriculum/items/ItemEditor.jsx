import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../api/client';
import { crud } from '../../../api/curriculum';
import ItemPreview from './ItemPreview';
import WorkflowBar from '../../../components/curriculum/WorkflowBar';

const LANGS = ['en', 'ar', 'ku'];
const STATUSES = ['draft', 'in_review', 'approved', 'published', 'archived'];

export default function ItemEditor() {
  useAdminText();

  const { t, lang } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';

  const [templates, setTemplates] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [previewLang, setPreviewLang] = useState(lang);

  const [form, setForm] = useState({
    id: '',
    template_id: '',
    lesson_id: '',
    code: '',
    difficulty: 1.5,
    bloom_level: '',
    status: 'draft',
    payloadText: '{}',
    skill_ids: [],
  });

  // ── Load template list + skills once ──
  useEffect(() => {
    api.get('/admin/curriculum/items/templates/list').then(r => setTemplates(r.data)).catch(() => {});
    api.get('/admin/curriculum/skills', { params: { lang } }).then(r => setSkills(r.data)).catch(() => {});
  }, []);

  // ── Load existing item ──
  useEffect(() => {
    if (isNew) return;
    setLoading(true);
    api.get(`/admin/curriculum/items/${id}`)
      .then(r => {
        const it = r.data;
        setForm({
          id: it.id,
          template_id: it.template_id,
          lesson_id: it.lesson_id || '',
          code: it.code || '',
          difficulty: it.difficulty ?? 1.5,
          bloom_level: it.bloom_level || '',
          status: it.status || 'draft',
          payloadText: JSON.stringify(
            typeof it.payload_json === 'string' ? JSON.parse(it.payload_json) : it.payload_json,
            null, 2
          ),
          skill_ids: (it.skills || []).map(s => s.skill_id),
        });
      })
      .catch(e => toast.error(adminText(e.response?.data?.error || 'Load failed')))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const template = templates.find(t => t.id === form.template_id);

  // ── Parse payload ──
  const parsePayload = () => {
    try { return JSON.parse(form.payloadText); }
    catch (e) { return { __error: e.message }; }
  };
  const payload = parsePayload();

  // ── Validate without save ──
  const validateOnly = async () => {
    if (!form.template_id) return toast.error(adminText('Pick a template first'));
    if (payload.__error) return toast.error(adminText('Payload JSON is invalid: ' + payload.__error));
    try {
      const r = await api.post('/admin/curriculum/items/validate', {
        template_id: form.template_id,
        payload_json: payload,
      });
      if (r.data.ok) toast.success(adminText('✅ Valid'));
      else toast.error(adminText('❌ ' + (r.data.errors || []).map(e => `${e.instancePath || '/'} ${e.message}`).join('; ')));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Validate failed'));
    }
  };

  // ── Save ──
  const save = async () => {
    if (!form.template_id) return toast.error(adminText('Pick a template'));
    if (payload.__error) return toast.error(adminText('Payload JSON is invalid: ' + payload.__error));
    setSaving(true);
    try {
      const body = {
        id: form.id || undefined,
        template_id: form.template_id,
        lesson_id: form.lesson_id || null,
        code: form.code || null,
        difficulty: Number(form.difficulty),
        bloom_level: form.bloom_level || null,
        status: form.status,
        payload_json: payload,
        skill_ids: form.skill_ids,
      };
      if (isNew) {
        const r = await api.post('/admin/curriculum/items', body);
        toast.success(adminText('Item created'));
        nav(`/curriculum/items/${r.data.id}`);
      } else {
        await api.put(`/admin/curriculum/items/${id}`, body);
        toast.success(adminText('Saved'));
      }
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const loadSample = () => {
    const samples = {
      mcq: {
        question: { en: 'Solve for x: 2x + 5 = 11', ar: 'أوجد x: 2x + 5 = 11', ku: 'x بدۆزەرەوە: 2x + 5 = 11' },
        options: [
          { en: 'x = 1', ar: 'x = 1', ku: 'x = 1' },
          { en: 'x = 3', ar: 'x = 3', ku: 'x = 3' },
          { en: 'x = 5', ar: 'x = 5', ku: 'x = 5' },
        ],
        correct_index: 1,
        explanation: { en: 'Subtract 5, divide by 2', ar: 'اطرح 5 واقسم على 2', ku: '5 کەم بکە و بە 2 دابەش بکە' },
      },
      fill_blank: {
        text: { en: 'The capital of Iraq is ______.', ar: 'عاصمة العراق هي ______.', ku: 'پایتەختی عێراق ______ە.' },
        blanks: [{ accepted_answers: [{ en: 'Baghdad', ar: 'بغداد', ku: 'بەغدا' }], case_sensitive: false }],
      },
      drag_match: {
        left_items: [{ en: 'Apple', ar: 'تفاحة', ku: 'سێو' }],
        right_items: [{ en: 'فاكهة', ar: 'فاكهة', ku: 'میوە' }],
        correct_pairs: [[0, 0]],
      },
      sorting: {
        categories: [{ en: 'Even', ar: 'زوجي', ku: 'جووت' }, { en: 'Odd', ar: 'فردي', ku: 'تاک' }],
        items: [
          { text: { en: '2', ar: '2', ku: '2' }, category_index: 0 },
          { text: { en: '3', ar: '3', ku: '3' }, category_index: 1 },
        ],
      },
      step_solver: {
        prompt: { en: 'Solve 2x + 5 = 11', ar: 'حل 2x + 5 = 11', ku: '2x + 5 = 11 شیکەرەوە' },
        steps: [{ step_label: { en: 'Subtract 5', ar: 'اطرح 5', ku: '5 کەم بکە' }, accepted_answers: [{ en: '2x = 6', ar: '2x = 6', ku: '2x = 6' }] }],
      },
      timed_mock: {
        title: { en: 'Mini Mock', ar: 'امتحان مصغر', ku: 'تاقیکردنەوەی بچووک' },
        duration_seconds: 600,
        item_ids: [],
        shuffle: true,
      },
    };
    const t = templates.find(x => x.id === form.template_id);
    if (t && samples[t.code]) {
      setForm({ ...form, payloadText: JSON.stringify(samples[t.code], null, 2) });
    } else {
      toast.info(adminText('No sample for this template'));
    }
  };

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;

  return (
    <div className="p-8">
      

      <div className="flex items-center justify-between mb-6">
        <PageTitle contextual as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(isNew ? adminText('New Item') : adminText('Edit Item'))}</PageTitle>
        <div className="flex gap-2">
          <button onClick={validateOnly} className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50">{actionLabel(adminText(" ✓ Validate "))}</button>
          <button onClick={save} disabled={saving} className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
          </button>
        </div>

      {!isNew && (
        <div className="mb-6">
          <WorkflowBar
            entityType="item"
            entityId={id}
            status={form.status}
            onChange={(to) => setForm({ ...form, status: to })}
          />
        </div>
      )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── LEFT: Form ── */}
        <div className="space-y-6">
          {/* Identity */}
          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.identity'))}</h2>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{adminText("Template ")}<span className="text-rose-600">*</span></label>
              <select
                value={form.template_id}
                onChange={e => setForm({ ...form, template_id: e.target.value })}
                disabled={!isNew}
                className="w-full h-10 px-3 rounded-xl border border-line disabled:bg-zinc-50"
              >
                <option value="">{adminText("— pick one —")}</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{lang === 'ar' ? (t.name_ar || adminText(t.name_en)) : (t.name_en || t.name_ar)} ({adminText(t.genre)})</option>
                ))}
              </select>
              {template && (
                <p className="text-xs text-slate mt-1">{t('admin.auto.renderer')}<code className="font-mono">{template.renderer_key}</code>
                </p>
              )}
            </div>

            {isNew && (
              <div className="mb-4">
                <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional_auto_if_empty')}</label>
                <input type="text" value={form.id} onChange={e => setForm({ ...form, id: e.target.value })}
                  placeholder={adminText("e.g. item-g9-math-q001")}
                  className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{t('admin.auto.code')}</label>
              <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })}
                placeholder={adminText("e.g. q.linear.onevar.001")}
                className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-bold mb-1">{t('admin.auto.lesson_id')}</label>
              <input type="text" value={form.lesson_id} onChange={e => setForm({ ...form, lesson_id: e.target.value })}
                placeholder={adminText("e.g. lesson-g9-math-1-1-1")}
                className="w-full h-10 px-3 rounded-xl border border-line font-mono text-sm" />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.difficulty')}</label>
                <input type="number" step="0.1" min={1} max={5} value={form.difficulty}
                  onChange={e => setForm({ ...form, difficulty: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-line" />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.bloom')}</label>
                <select value={form.bloom_level} onChange={e => setForm({ ...form, bloom_level: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-line">
                  <option value="">—</option>
                  {['remember','understand','apply','analyze','evaluate','create'].map(b => <option key={b} value={b}>{adminText(b)}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold mb-1">{t('admin.auto.status')}</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-line">
                  {STATUSES.map(s => <option key={s} value={s}>{adminText(s)}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Payload */}
          <div className="bg-white rounded-2xl border border-line p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate uppercase tracking-wide">{headingLabel(t('admin.auto.payload_json'))}</h2>
              <button onClick={loadSample} className="text-xs text-emerald-700 hover:underline font-bold">{actionLabel(t('admin.auto.load_sample'))}</button>
            </div>
            <textarea
              value={form.payloadText}
              onChange={e => setForm({ ...form, payloadText: e.target.value })}
              rows={20}
              spellCheck={false}
              className="w-full p-3 rounded-xl border border-line font-mono text-xs"
            />
            {payload.__error && (
              <p className="text-xs text-rose-600 mt-2">{adminText("⚠ JSON error: ")}{payload.__error}</p>
            )}
            <p className="text-xs text-slate mt-2">{t('admin.auto.multi_language_fields_use')}<code className="font-mono">{`{ en, ar, ku }`}</code>{adminText(" objects. ")}</p>
          </div>

          {/* Skills */}
          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(adminText(" Skills ("))}{headingLabel(form.skill_ids.length)})
            </h2>
            <div className="max-h-60 overflow-auto space-y-1">
              {skills.map(s => (
                <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-zinc-50 px-2 py-1 rounded">
                  <input
                    type="checkbox"
                    checked={form.skill_ids.includes(s.id)}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...form.skill_ids, s.id]
                        : form.skill_ids.filter(x => x !== s.id);
                      setForm({ ...form, skill_ids: next });
                    }}
                  />
                  <span className="font-medium">{s.title}</span>
                  <span className="text-xs text-slate font-mono">{s.code}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* ── RIGHT: Preview ── */}
        <div className="lg:sticky lg:top-4 lg:self-start">
          <div className="bg-white rounded-2xl border border-line p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate uppercase tracking-wide">{headingLabel(t('admin.auto.preview'))}</h2>
              <div className="flex gap-1">
                {LANGS.map(l => (
                  <button key={l} onClick={() => setPreviewLang(l)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                      previewLang === l ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-slate'
                    }`}>
                    {actionLabel(l)}
                  </button>
                ))}
              </div>
            </div>
            {!form.template_id ? (
              <p className="text-sm text-slate">{t('admin.auto.pick_a_template_to_see_preview')}</p>
            ) : payload.__error ? (
              <p className="text-sm text-rose-600">{t('admin.auto.fix_json_errors_to_see_preview')}</p>
            ) : (
              <ItemPreview templateCode={template?.code} payload={payload} lang={previewLang} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
