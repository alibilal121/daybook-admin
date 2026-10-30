import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { getPending } from '../../api/marketplace';
import { toast } from 'react-toastify';

export default function PendingBooks() {
  useAdminText();

  const { t } = useLocale();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getPending().then(setBooks).catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.pending_review'))}</PageTitle>
          
        </div>
        <button onClick={load} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{actionLabel(t('admin.auto.refresh'))}</button>
      </div>

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       books.length === 0 ? <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">{t('admin.auto.no_pending_submissions')}</div> : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.title')}</th>
                <th className="px-4 py-3">{t('admin.auto.creator')}</th>
                <th className="px-4 py-3">{t('admin.auto.grade_subject')}</th>
                <th className="px-4 py-3">{t('admin.auto.price')}</th>
                <th className="px-4 py-3">{t('admin.auto.submitted')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {books.map(b => (
                <tr key={b.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-medium">{b.title_ar}{b.title_en && <div className="text-xs text-zinc-400">{b.title_en}</div>}</td>
                  <td className="px-4 py-3">{b.creator_name}<div className="text-xs text-zinc-400">{b.creator_email}</div></td>
                  <td className="px-4 py-3 text-zinc-500">{b.grade_name || '—'} · {b.subject_name || '—'}</td>
                  <td className="px-4 py-3 tabular-nums">{b.is_free ? <span className="text-emerald-600 font-medium">{t('admin.auto.free')}</span> : Number(b.price) <= 0 ? adminText('Pro-only') : `${Number(b.price).toLocaleString()} ${b.currency}`}</td>
                  <td className="px-4 py-3 text-zinc-500 text-xs">{b.submitted_at ? new Date(b.submitted_at).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3 text-end">
                    <Link to={`/marketplace/review/${b.id}`} className="text-blue-600 text-xs font-medium hover:underline">{adminText("Review →")}</Link>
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
