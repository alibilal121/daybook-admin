import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../api/client';

export default function ItemsList() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ template_id: '', status: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.template_id) params.template_id = filters.template_id;
      if (filters.status)      params.status = filters.status;
      const r = await api.get('/admin/curriculum/items', { params });
      setRows(r.data);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/admin/curriculum/items/templates/list')
      .then(r => setTemplates(r.data))
      .catch(() => {});
  }, []);

  useEffect(() => { load(); }, [filters.template_id, filters.status]);

  const remove = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await api.delete(`/admin/curriculum/items/${id}`);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Delete failed');
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1">{t('admin.auto.item_bank')}</PageTitle>
          <p className="text-slate mt-1">{t('admin.auto.questions_across_all_templates_mcq_fill_blank_matching_sorti')}</p>
        </div>
        <button
          onClick={() => nav('/curriculum/items/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
        >
          + New Item
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filters.template_id}
          onChange={e => setFilters({ ...filters, template_id: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white"
        >
          <option value="">{t('admin.auto.all_templates')}</option>
          {templates.map(t => (
            <option key={t.id} value={t.id}>{t.name_en} ({t.genre})</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white"
        >
          <option value="">{t('admin.auto.all_statuses')}</option>
          <option value="draft">{t('admin.auto.draft')}</option>
          <option value="in_review">{t('admin.auto.in_review')}</option>
          <option value="approved">{t('admin.auto.approved')}</option>
          <option value="published">{t('admin.auto.published')}</option>
          <option value="archived">{t('admin.auto.archived')}</option>
        </select>
        <div className="text-sm text-slate self-center ml-auto">
          {rows.length} item{rows.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? (
          <div className="p-8 text-slate">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-slate">No items yet. Click <strong>+ New Item</strong> to create one.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.code')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.preview')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.template')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.diff')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.skills')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.status')}</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-xs font-mono text-slate">{r.code || r.id.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-sm text-ink max-w-md truncate">{r.preview || '—'}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-zinc-100 px-2 py-0.5 rounded font-mono">{r.template_code}</span>
                    <span className="text-slate ml-2">{r.genre}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">{r.difficulty}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">
                      {r.skill_count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      r.status === 'published' ? 'bg-emerald-100 text-emerald-800'
                      : r.status === 'approved' ? 'bg-sky-100 text-sky-800'
                      : r.status === 'in_review' ? 'bg-amber-100 text-amber-800'
                      : 'bg-zinc-100 text-zinc-700'
                    }`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/items/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium mr-3">
                      Edit
                    </Link>
                    <button onClick={() => remove(r.id)} className="text-red-600 hover:underline text-sm font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
