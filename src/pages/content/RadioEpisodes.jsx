import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function RadioEpisodes() {
  useAdminText();

  const { t } = useLocale();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/radio/episodes');
      setItems(res.data);
    } catch {
      toast.error(adminText('Failed to load episodes'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this episode and all its lines?'))) return;
    try {
      await api.delete(`/admin/radio/episodes/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch {
      toast.error(adminText('Failed to delete'));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText("DuoRadio"))}</PageTitle>
          
        </div>
        <Link
          to="/content/radio/new"
          className="bg-violet-500 hover:bg-violet-600 text-white px-4 py-2 rounded-lg font-semibold text-sm"
        >{adminText(" + New Episode ")}</Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-line border-2 border-dashed border-line">
          <div className="text-4xl mb-3">📻</div>
          <p className="text-slate">{t('admin.auto.no_episodes_yet')}</p>
          <Link
            to="/content/radio/new"
            className="inline-block mt-4 text-violet-600 font-semibold hover:underline"
          >{adminText(" Create the first one → ")}</Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs font-semibold text-slate uppercase">
              <tr>
                <th className="px-5 py-3">{t('admin.auto.title')}</th>
                <th className="px-5 py-3">{t('admin.auto.course')}</th>
                <th className="px-5 py-3 text-center">{t('admin.auto.lines')}</th>
                <th className="px-5 py-3 text-end">{adminText("XP")}</th>
                <th className="px-5 py-3 text-center">{t('admin.auto.status')}</th>
                <th className="px-5 py-3 text-end">{t('admin.auto.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((ep) => (
                <tr key={ep.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3">
                    <div className="font-semibold text-ink">{ep.title}</div>
                    <div className="text-xs text-zinc-400 font-mono">{ep.id}</div>
                  </td>
                  <td className="px-5 py-3 text-slate">{ep.courseName || '—'}</td>
                  <td className="px-5 py-3 text-center text-slate">{ep.lineCount}</td>
                  <td className="px-5 py-3 text-end text-amber-600 font-semibold">
                    +{ep.xpReward}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span
                      className={`inline-block text-xs px-2 py-1 rounded-full ${
                        ep.isPublished
                          ? 'bg-green-100 text-green-700'
                          : 'bg-zinc-100 text-slate'
                      }`}
                    >
                      {ep.isPublished ? adminText('Published') : adminText('Draft')}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-end">
                    <button
                      onClick={() => navigate(`/content/radio/${ep.id}`)}
                      className="text-xs bg-zinc-100 hover:bg-slate-200 px-3 py-1 rounded-md mr-2"
                    >{actionLabel(adminText(" Edit "))}</button>
                    <button
                      onClick={() => handleDelete(ep.id)}
                      className="text-xs bg-rose-50 text-rose-600 hover:bg-rose-100 px-3 py-1 rounded-md"
                    >{actionLabel(adminText(" Delete "))}</button>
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
