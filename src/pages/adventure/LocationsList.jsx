import { PageTitle } from '../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adventureApi } from '../../api/adventure';

export default function LocationsList() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { setRows(await adventureApi.listLocations()); }
    catch { toast.error('Load failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm('Delete this location and all its hotspots?')) return;
    try {
      await adventureApi.deleteLocation(id);
      toast.success('Deleted');
      load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1">{t('admin.auto.adventure_locations')}</PageTitle>
          <p className="text-slate mt-1">{t('admin.auto.map_nodes_students_discover_as_they_complete_lessons')}</p>
        </div>
        <button
          onClick={() => nav('/adventure/locations/new')}
          className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
        >
          + New Location
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? (
          <div className="p-8 text-slate">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-slate">{t('admin.auto.no_locations_yet_create_your_first_one')}</div>
        ) : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.order')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.code')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.title')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.grade')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.subject')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.rewards')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.hotspots')}</th>
                <th className="text-start px-4 py-3 font-bold">{t('admin.auto.status')}</th>
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-xs font-mono">{r.unlock_order}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate">{r.code}</td>
                  <td className="px-4 py-3 text-sm font-medium text-ink">
                    {r.title_en}
                    {r.title_ar && <div className="text-xs text-slate" dir="rtl">{r.title_ar}</div>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {r.grade_code || <span className="text-amber-600 font-bold">not a book</span>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {r.subject_code ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: r.accent_color || r.subject_color || '#94a3b8' }}
                        />
                        <span className="font-mono">{r.subject_code}</span>
                        {r.term_code && <span className="text-slate">· {r.term_code}</span>}
                      </span>
                    ) : (
                      <span className="text-slate">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate">
                    +{r.reward_xp} XP · +{r.reward_gems} 💎
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="bg-sky-50 text-sky-700 font-bold px-2 py-0.5 rounded">
                      {r.hotspot_count}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      r.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-100 text-zinc-700'
                    }`}>{r.status}</span>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <Link to={`/adventure/locations/${r.id}`} className="text-emerald-700 hover:underline text-sm font-medium mr-3">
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
