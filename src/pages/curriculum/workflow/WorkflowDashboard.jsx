import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { workflowApi } from '../../../api/workflow';

const STATUS_COLORS = {
  draft:      'bg-zinc-100 text-zinc-700',
  in_review:  'bg-amber-100 text-amber-800',
  approved:   'bg-sky-100 text-sky-800',
  published:  'bg-emerald-100 text-emerald-800',
  archived:   'bg-rose-100 text-rose-800',
};

export default function WorkflowDashboard() {
  const { t } = useLocale();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    workflowApi.dashboard()
      .then(setData)
      .catch(e => setErr(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate">Loading…</div>;
  if (err) return <div className="p-8 text-rose-600">Error: {err}</div>;

  const renderGroup = (label, counts) => (
    <div className="bg-white rounded-2xl border border-line p-6">
      <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{label}</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {['draft','in_review','approved','published','archived'].map(s => (
          <div key={s} className="rounded-xl border border-line p-3 text-center">
            <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded ${STATUS_COLORS[s]}`}>
              {s.replace('_', ' ')}
            </span>
            <div className="text-2xl font-extrabold tracking-tight mt-2">{counts[s] || 0}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-5xl">
      <PageTitle as="h1" className="mb-1">{t('admin.auto.content_workflow')}</PageTitle>
      <p className="text-slate mb-8">Track draft → review → approved → published across all content.</p>

      {data.pending_total > 0 && (
        <Link to="/curriculum/workflow/pending"
          className="block mb-6 p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 hover:border-amber-400 transition">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-extrabold text-amber-900 text-lg">
                ⏳ {data.pending_total} item{data.pending_total === 1 ? '' : 's'} waiting for review
              </div>
              <div className="text-sm text-amber-700 mt-1">{t('admin.auto.reviewers_need_to_approve_or_send_back')}</div>
            </div>
            <div className="text-3xl text-amber-600">→</div>
          </div>
        </Link>
      )}

      <div className="space-y-6">
        {renderGroup('Items',       data.items)}
        {renderGroup('Lessons',     data.lessons)}
        {renderGroup('Assessments', data.assessments)}
      </div>
    </div>
  );
}
