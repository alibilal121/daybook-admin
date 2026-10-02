import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../api/client';
import { crud } from '../../../api/curriculum';

export default function SkillsList() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ grade_id: '', subject_id: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.grade_id) params.grade_id = filters.grade_id;
      if (filters.subject_id) params.subject_id = filters.subject_id;
      const r = await api.get('/admin/curriculum/skills', { params });
      setRows(r.data);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [filters.grade_id, filters.subject_id]);

  const remove = async (id) => {
    if (!confirm('Delete this skill? This will also remove its prerequisites and item links.')) return;
    try {
      await api.delete(`/admin/curriculum/skills/${id}`);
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
          <PageTitle as="h1">{t('admin.auto.skills')}</PageTitle>
          <p className="text-slate mt-1">{t('admin.auto.atomic_learning_objectives_with_prerequisite_graph')}</p>
        </div>
        <button
          onClick={() => nav('/curriculum/skills/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
        >
          + New Skill
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filters.grade_id}
          onChange={e => setFilters({ ...filters, grade_id: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white"
        >
          <option value="">{t('admin.auto.all_grades')}</option>
          {grades.map(g => <option key={g.id} value={g.id}>{g.name || g.code}</option>)}
        </select>
        <select
          value={filters.subject_id}
          onChange={e => setFilters({ ...filters, subject_id: e.target.value })}
          className="h-10 px-3 rounded-xl border border-line bg-white"
        >
          <option value="">{t('admin.auto.all_subjects')}</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.name || s.code}</option>)}
        </select>
        <div className="text-sm text-slate self-center ml-auto">
          {rows.length} skill{rows.length === 1 ? '' : 's'}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? (
          <div className="p-8 text-slate">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-slate">No skills yet. Click <strong>+ New Skill</strong> to start.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.code')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.title')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.grade')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.subject')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.diff')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.prereqs')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.items')}</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-xs font-mono text-slate">{r.code}</td>
                  <td className="px-4 py-3 text-sm font-medium text-ink">{r.title || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate">{r.grade_id || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate">{r.subject_id || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate">{r.difficulty ?? '—'}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">
                      {r.prereq_count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded">
                      {r.item_count ?? 0}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/curriculum/skills/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium mr-3">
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
