import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function AIHistory() {
  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/ai/history')
      .then(res => setRows(res.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading…</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/ai" className="hover:text-blue-600">{t('admin.auto.ai_studio')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.history')}</span>
      </div>

      <PageTitle as="h2" className="mb-6">{t('admin.auto.generation_history')}</PageTitle>

      <div className="bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
            <tr>
              <th className="px-5 py-3">{t('admin.auto.when')}</th>
              <th className="px-5 py-3">By</th>
              <th className="px-5 py-3">{t('admin.auto.type')}</th>
              <th className="px-5 py-3">{t('admin.auto.prompt')}</th>
              <th className="px-5 py-3">{t('admin.auto.provider')}</th>
              <th className="px-5 py-3 text-end">{t('admin.auto.tokens')}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map(r => (
              <tr key={r.id} className="hover:bg-zinc-50">
                <td className="px-5 py-3 text-xs text-slate">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-5 py-3">{r.username || '—'}</td>
                <td className="px-5 py-3">
                  <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                    {r.generation_type}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs">{r.prompt}</td>
                <td className="px-5 py-3 text-xs">{r.provider}</td>
                <td className="px-5 py-3 text-end text-xs">{r.tokens_used || 0}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-slate">{t('admin.auto.no_generations_yet')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
