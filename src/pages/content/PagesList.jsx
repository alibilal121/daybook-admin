import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Plus, Search } from 'lucide-react';
import { pagesApi } from '../../api/pages';

const STATUS_BADGE = {
  published: 'bg-emerald-100 text-emerald-800',
  draft:     'bg-amber-100 text-amber-800',
  archived:  'bg-zinc-100 text-zinc-600',
};

export default function PagesList() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [query, setQuery] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const p = {};
      if (filterStatus) p.status = filterStatus;
      if (filterCategory) p.category = filterCategory;
      setRows(await pagesApi.list(p));
    } catch (e) {
      toast.error(adminText('Failed to load'));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filterStatus, filterCategory]);

  const remove = async (id) => {
    if (!confirm(adminText('Archive this page? It will be hidden from the site but kept in the database.'))) return;
    try { await pagesApi.remove(id); toast.success(adminText('Archived')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  const categories = [...new Set(rows.map(r => r.category))].filter(Boolean);

  const visible = query.trim()
    ? rows.filter(r =>
        (r.slug || '').toLowerCase().includes(query.toLowerCase()) ||
        (r.title_en || '').toLowerCase().includes(query.toLowerCase()) ||
        (r.title_ar || '').includes(query)
      )
    : rows;

  return (
    <div className="mx-auto max-w-6xl p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <PageTitle as="h1" className="text-2xl font-semibold tracking-tight text-zinc-900">{headingLabel(t('admin.auto.content_pages'))}</PageTitle>
          
        </div>
        <Link
          to="/content/pages/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />{t('admin.auto.new_page')}</Link>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            placeholder={adminText(t('admin.auto.search_slug_or_title'))}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-200 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
        >
          <option value="">{adminText(t('admin.auto.all_statuses'))}</option>
          <option value="published">{adminText(t('admin.auto.published'))}</option>
          <option value="draft">{adminText(t('admin.auto.draft'))}</option>
          <option value="archived">{adminText(t('admin.auto.archived'))}</option>
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm"
        >
          <option value="">{adminText(t('admin.auto.all_categories'))}</option>
          {categories.map(c => <option key={c} value={c}>{adminText(c)}</option>)}
        </select>
        <div className="ml-auto text-xs text-zinc-500">
          {visible.length}{adminText(" page")}{visible.length === 1 ? '' : 's'}
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center text-zinc-500">{adminText("Loading…")}</div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="font-medium text-zinc-900">{t('admin.auto.no_pages_yet')}</p>
          <p className="mt-1 text-sm text-zinc-500">{t('admin.auto.create_your_first_page')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.slug')}</th>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.title_en')}</th>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.category')}</th>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.status')}</th>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.footer')}</th>
                <th className="px-5 py-3 text-start font-semibold">{t('admin.auto.sizes')}</th>
                <th className="px-5 py-3 text-end font-semibold"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {visible.map(r => (
                <tr key={r.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3 font-mono text-xs text-zinc-700">/{r.slug}</td>
                  <td className="px-5 py-3 font-medium text-zinc-900">{r.title_en}</td>
                  <td className="px-5 py-3 text-zinc-600">{adminText(r.category)}</td>
                  <td className="px-5 py-3">
                    <span className={'rounded-full px-2 py-0.5 text-xs font-medium ' + (STATUS_BADGE[r.status] || '')}>
                      {adminText(r.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-zinc-600">
                    {r.show_in_footer ? '✓' : '—'}
                  </td>
                  <td className="px-5 py-3 text-xs text-zinc-500">{adminText(" EN ")}{r.en_len || 0}{adminText(" · AR ")}{r.ar_len || 0}
                  </td>
                  <td className="px-5 py-3 text-end">
                    <Link
                      to={`/content/pages/${r.id}`}
                      className="text-emerald-700 hover:underline text-xs font-medium mr-3"
                    >{adminText(" Edit ")}</Link>
                    {r.status !== 'archived' && (
                      <button
                        onClick={() => remove(r.id)}
                        className="text-red-600 hover:underline text-xs font-medium"
                      >{actionLabel(t('admin.auto.archive'))}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
