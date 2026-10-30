import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function AIHistory() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/ai/history')
      .then(res => setRows(res.data))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>{adminText("Loading…")}</div>;

  return (
    <div>
      

      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.auto.generation_history'))}</PageTitle>

      <div className="bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
            <tr>
              <th className="px-5 py-3">{t('admin.auto.when')}</th>
              <th className="px-5 py-3">{adminText("By")}</th>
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
