import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function GemsManager() {
  const { t } = useLocale();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState({});

  const load = async () => {
    try {
      const res = await api.get('/admin/insights/users', { params: { search, limit: 100 } });
      setUsers(res.data);
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const handleSave = async (user_id) => {
    const value = parseInt(edits[user_id]);
    if (isNaN(value) || value < 0) return toast.error('Invalid value');
    try {
      await api.post('/admin/gamification/streak/adjust', { user_id, gems: value });
      toast.success('Saved');
      setEdits({ ...edits, [user_id]: undefined });
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/gamification" className="hover:text-blue-600">{t('admin.auto.gamification')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.gems_rewards')}</span>
      </div>

      <PageTitle as="h2" className="mb-2">{t('admin.auto.gems_rewards')}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.adjust_user_gems_for_support_cases')}</p>

      <input placeholder="Search users…" value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full md:w-80 px-3 py-2 border rounded-lg mb-4" />

      {loading ? <div>Loading…</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
              <tr>
                <th className="px-5 py-3">{t('admin.auto.user')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.gems')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.freezes')}</th>
                <th className="px-5 py-3 text-end w-40">{t('admin.auto.set_gems')}</th>
                <th className="px-5 py-3 w-20"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3">
                    <div className="font-medium">{u.username}</div>
                    <div className="text-xs text-slate">{u.email}</div>
                  </td>
                  <td className="px-5 py-3 text-end font-semibold text-cyan-700">
                    💎 {u.gems || 0}
                  </td>
                  <td className="px-5 py-3 text-end">❄️ {u.streak_freezes || 0}</td>
                  <td className="px-5 py-3 text-end">
                    <input type="number" min="0"
                      value={edits[u.id] !== undefined ? edits[u.id] : (u.gems || 0)}
                      onChange={e => setEdits({ ...edits, [u.id]: e.target.value })}
                      className="w-24 px-2 py-1 border rounded text-end" />
                  </td>
                  <td className="px-5 py-3 text-end">
                    {edits[u.id] !== undefined && +edits[u.id] !== (u.gems || 0) && (
                      <button onClick={() => handleSave(u.id)}
                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">
                        Save
                      </button>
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
