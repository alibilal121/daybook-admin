import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function LearnersList() {
  useAdminText();

  const { t } = useLocale();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/insights/users', { params: { search, sort } });
      setUsers(res.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search, sort]);

  const accuracy = (u) => {
    const total = (u.correct_answers || 0) + (u.wrong_answers || 0);
    if (total === 0) return '—';
    return `${((u.correct_answers / total) * 100).toFixed(0)}%`;
  };

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.learners'))}</PageTitle>
        
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          placeholder={adminText("Search by name or email…")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[240px] px-3 py-2 border rounded-lg"
        />
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="px-3 py-2 border rounded-lg">
          <option value="recent">{adminText(t('admin.auto.recently_joined'))}</option>
          <option value="xp">{adminText(t('admin.auto.most_xp'))}</option>
          <option value="streak">{adminText(t('admin.auto.longest_streak'))}</option>
          <option value="lessons">{adminText(t('admin.auto.most_lessons'))}</option>
        </select>
      </div>

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr>
                <th className="px-5 py-3">{t('admin.auto.learner')}</th>
                <th className="px-5 py-3 text-end">{adminText("XP")}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.streak')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.lessons')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.accuracy')}</th>
                <th className="px-5 py-3">{t('admin.auto.last_active')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3">
                    <Link to={`/learning/learners/${u.id}`}
                      className="font-medium text-blue-700 hover:underline">
                      {u.username}
                    </Link>
                    <div className="text-xs text-slate">{u.email}</div>
                  </td>
                  <td className="px-5 py-3 text-end font-semibold text-purple-700">
                    {u.total_xp?.toLocaleString?.() || 0}
                  </td>
                  <td className="px-5 py-3 text-end">
                    {u.streak} 🔥
                    <div className="text-xs text-zinc-400">{adminText("best ")}{u.longest_streak}</div>
                  </td>
                  <td className="px-5 py-3 text-end">{u.lessons_completed || 0}</td>
                  <td className="px-5 py-3 text-end">{accuracy(u)}</td>
                  <td className="px-5 py-3 text-xs text-slate">
                    {u.last_activity
                      ? new Date(u.last_activity).toLocaleDateString()
                      : adminText('Never')}
                  </td>
                  <td className="px-5 py-3 text-end">
                    <Link to={`/learning/learners/${u.id}`}
                      className="text-blue-600 hover:text-blue-800 text-xs">{t('admin.auto.view_details')}</Link>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate">{t('admin.auto.no_learners_found')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
