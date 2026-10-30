import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { pagesApi } from '../../api/pages';
import MarkdownPreview from '../../components/pages/MarkdownPreview';

function slugify(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

const CATEGORIES = ['legal', 'help', 'about', 'press', 'careers', 'custom'];
const STATUSES = ['draft', 'published', 'archived'];

export default function PageEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const isNew = !id || id === 'new';

  const [form, setForm] = useState({
    slug: '',
    title_en: '',
    title_ar: '',
    body_en: '',
    body_ar: '',
    category: 'legal',
    status: 'draft',
    show_in_footer: 0,
    sort_order: 0,
  });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [slugState, setSlugState] = useState(null); // { available, reason }
  const [slugDirty, setSlugDirty] = useState(false);
  const [tab, setTab] = useState('en');

  // Auto-generate slug from title if user hasn't manually edited
  const autoSlugRef = useRef(true);
  useEffect(() => {
    if (isNew && autoSlugRef.current && !slugDirty) {
      const s = slugify(form.title_en);
      if (s && s !== form.slug) setForm(prev => ({ ...prev, slug: s }));
    }
  }, [form.title_en, isNew, slugDirty]);

  // Live slug check
  useEffect(() => {
    if (!form.slug || form.slug.length < 2) { setSlugState(null); return; }
    const t = setTimeout(async () => {
      try {
        const r = await pagesApi.slugCheck(form.slug, isNew ? null : id);
        setSlugState(r);
      } catch { setSlugState(null); }
    }, 350);
    return () => clearTimeout(t);
  }, [form.slug, id, isNew]);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      try {
        const data = await pagesApi.get(id);
        setForm({
          slug: data.slug || '',
          title_en: data.title_en || '',
          title_ar: data.title_ar || '',
          body_en: data.body_en || '',
          body_ar: data.body_ar || '',
          category: data.category || 'legal',
          status: data.status || 'draft',
          show_in_footer: data.show_in_footer ? 1 : 0,
          sort_order: data.sort_order || 0,
        });
      } catch { toast.error(adminText('Failed to load')); }
      finally { setLoading(false); }
    })();
  }, [id, isNew]);

  const setF = (patch) => setForm(prev => ({ ...prev, ...patch }));

  const save = async (nextStatus) => {
    if (!form.title_en) return toast.error(adminText('English title is required'));
    setSaving(true);
    try {
      const payload = { ...form };
      if (nextStatus) payload.status = nextStatus;

      if (isNew) {
        const created = await pagesApi.create(payload);
        toast.success(adminText('Page created'));
        nav(`/content/pages/${created.id}`);
      } else {
        await pagesApi.update(id, payload);
        toast.success(adminText('Saved'));
      }
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to save'));
    } finally { setSaving(false); }
  };

  const hardDelete = async () => {
    if (!confirm(adminText('Permanently delete this page? This cannot be undone.'))) return;
    try { await pagesApi.hardRemove(id); toast.success(adminText('Deleted')); nav('/content/pages'); }
    catch { toast.error(adminText('Failed')); }
  };

  if (loading) return <div className="p-12 text-zinc-500">{adminText("Loading…")}</div>;

  return (
    <div className="mx-auto max-w-6xl p-6">
      {/* Breadcrumb */}
      

      {/* Header bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="min-w-0 flex-1">
          <PageTitle contextual as="h1" className="truncate text-xl font-semibold tracking-tight text-zinc-900">
            {headingLabel(isNew ? adminText('New page') : form.title_en || form.slug)}
          </PageTitle>
          <div className="mt-0.5 text-xs text-zinc-500">
            {form.slug && <span className="font-mono">{adminText("/legal/")}{form.slug}</span>}
            {!form.slug && <span>{adminText("slug will be generated from the title")}</span>}
          </div>
        </div>

        <select
          value={form.status}
          onChange={(e) => setF({ status: e.target.value })}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
        >
          {STATUSES.map(s => <option key={s} value={s}>{adminText(s)}</option>)}
        </select>

        {form.status !== 'published' && (
          <button
            onClick={() => save('published')}
            disabled={saving}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {actionLabel(form.status === 'archived' ? adminText('Restore & publish') : adminText('Publish'))}
          </button>
        )}

        <button
          onClick={() => save()}
          disabled={saving}
          className="rounded-lg border border-zinc-900 bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {actionLabel(saving ? adminText('Saving…') : adminText('Save'))}
        </button>

        {!isNew && (
          <button
            onClick={hardDelete}
            className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
          >{actionLabel(adminText(" Delete permanently "))}</button>
        )}
      </div>

      {/* Meta grid */}
      <div className="mb-5 grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-white p-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">{adminText("Title (English) *")}</label>
          <input
            type="text"
            value={form.title_en}
            onChange={(e) => setF({ title_en: e.target.value })}
            placeholder={adminText("e.g. Privacy Policy")}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">{t('admin.auto.title_arabic')}</label>
          <input
            type="text"
            value={form.title_ar}
            onChange={(e) => setF({ title_ar: e.target.value })}
            placeholder="سياسة الخصوصية"
            dir="rtl"
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">{t('admin.auto.slug')}</label>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-zinc-500">{adminText("/legal/")}</span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => { setSlugDirty(true); setF({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }); }}
              placeholder={adminText("privacy")}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm focus:border-emerald-500 focus:outline-none"
            />
            {slugState && (
              <span className={'shrink-0 text-xs ' + (slugState.available ? 'text-emerald-600' : 'text-rose-600')}>
                {slugState.available ? adminText('✓ available') : `✗ ${slugState.reason}`}
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">{t('admin.auto.category')}</label>
          <input
            type="text"
            list="cat-opts"
            value={form.category}
            onChange={(e) => setF({ category: e.target.value })}
            placeholder={adminText("legal")}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <datalist id="cat-opts">
            {CATEGORIES.map(c => <option key={c} value={c} />)}
          </datalist>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
            <input
              type="checkbox"
              checked={!!form.show_in_footer}
              onChange={(e) => setF({ show_in_footer: e.target.checked ? 1 : 0 })}
              className="h-4 w-4 accent-emerald-600"
            />{t('admin.auto.show_in_footer')}</label>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-zinc-700">{t('admin.auto.sort_order')}</label>
          <input
            type="number"
            value={form.sort_order}
            onChange={(e) => setF({ sort_order: +e.target.value })}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Language tabs */}
      <div className="mb-3 flex gap-1 border-b border-zinc-200">
        {[
          ['en', 'English'],
          ['ar', 'العربية'],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={
              'px-4 py-2 text-sm font-medium border-b-2 -mb-px ' +
              (tab === k
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-zinc-500 hover:text-zinc-900')
            }
          >
            {actionLabel(adminText(label))}
          </button>
        ))}
      </div>

      {/* Content editor — 2 columns */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {tab === 'en' && (
          <>
            <div className="rounded-xl border border-zinc-200 bg-white">
              <div className="border-b border-zinc-100 px-3 py-2 text-xs font-medium text-zinc-500">{t('admin.auto.content_markdown')}</div>
              <textarea
                value={form.body_en}
                onChange={(e) => setF({ body_en: e.target.value })}
                placeholder={adminText('# Privacy Policy\n\n**Last updated: ...**\n\n## 1. What we collect\n\n- Item one\n- Item two')}
                className="h-[560px] w-full resize-none rounded-b-xl p-3 font-mono text-xs focus:outline-none"
                spellCheck={false}
              />
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white">
              <div className="border-b border-zinc-100 px-3 py-2 text-xs font-medium text-zinc-500">{t('admin.auto.live_preview')}</div>
              <div className="h-[560px] overflow-auto p-4">
                <MarkdownPreview text={adminText(form.body_en)} />
              </div>
            </div>
          </>
        )}

        {tab === 'ar' && (
          <>
            <div className="rounded-xl border border-zinc-200 bg-white" dir="rtl">
              <div className="border-b border-zinc-100 px-3 py-2 text-end text-xs font-medium text-zinc-500">
                المحتوى (ماركداون)
              </div>
              <textarea
                value={form.body_ar}
                onChange={(e) => setF({ body_ar: e.target.value })}
                placeholder={adminText('# سياسة الخصوصية\n\n**آخر تحديث: ...**\n\n## ١. ما نجمعه\n\n- البند الأول\n- البند الثاني')}
                className="h-[560px] w-full resize-none rounded-b-xl p-3 font-mono text-xs focus:outline-none"
                spellCheck={false}
                dir="rtl"
              />
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white" dir="rtl">
              <div className="border-b border-zinc-100 px-3 py-2 text-end text-xs font-medium text-zinc-500">
                معاينة مباشرة
              </div>
              <div className="h-[560px] overflow-auto p-4 text-end">
                <MarkdownPreview text={adminText(form.body_ar)} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
