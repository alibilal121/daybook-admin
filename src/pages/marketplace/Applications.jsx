import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { UserCheck, UserX, Clock, CheckCircle, XCircle, Mail, FileText, ExternalLink } from 'lucide-react';
import { getApplications, getApplicationStats, approveApplication, rejectApplication } from '../../api/marketplace';
import { toast } from 'react-toastify';

const STATUS_BADGE = {
  pending:   'border-amber-200 bg-amber-50 text-amber-900',
  approved:  'border-emerald-200 bg-emerald-50 text-emerald-900',
  rejected:  'border-rose-200 bg-rose-50 text-rose-900',
  withdrawn: 'border-zinc-200 bg-zinc-50 text-zinc-600',
};

const PAYOUT_LABEL = {
  bank: 'Bank transfer', zaincash: 'ZainCash', fastpay: 'FastPay', paypal: 'PayPal', other: 'Other',
};

function RejectModal({ application, onClose, onConfirm }) {
  useAdminText();

  const { t } = useLocale();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return toast.error(adminText('Reason required'));
    setBusy(true);
    try { await onConfirm(application.id, reason); }
    finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <form onSubmit={submit} className="bg-white rounded-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold text-lg mb-2">{t('admin.auto.reject_application')}</h3>
        <div className="text-sm text-zinc-600 mb-4">
          <div><strong>{application.username}</strong></div>
          <div className="text-xs text-zinc-500 mt-1">{application.email}</div>
        </div>
        <label className="block text-xs font-medium text-zinc-600 mb-1">{t('admin.auto.reason')}</label>
        <textarea value={reason} onChange={e => setReason(e.target.value)} rows={4}
          placeholder={adminText(t('admin.auto.what_should_they_improve_before_re_applying'))}
          className="w-full border rounded-lg p-2 text-sm mb-4" />
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
          <button type="submit" disabled={busy} className="px-4 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 text-sm disabled:opacity-50">
            {actionLabel(busy ? adminText('Rejecting…') : adminText('Confirm rejection'))}
          </button>
        </div>
      </form>
    </div>
  );
}

function DetailPanel({ id, onClose, onAction }) {
  useAdminText();

  const { t } = useLocale();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    import('../../api/marketplace').then(m => m.getApplication(id)).then(setApp).catch(() => setApp(null)).finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const approve = async () => {
    if (!confirm(adminText(`Approve ${app.username} as a teacher?`))) return;
    setBusy(true);
    try { await approveApplication(app.id); toast.success(adminText('Approved')); onAction(); onClose(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const doReject = async (appId, reason) => {
    try { await rejectApplication(appId, reason); toast.success(adminText('Rejected')); setRejectTarget(null); onAction(); onClose(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  if (loading) return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl max-w-2xl w-full p-8" onClick={e => e.stopPropagation()}>{adminText("Loading…")}</div>
    </div>
  );
  if (!app) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-stretch md:items-center justify-center p-0 md:p-6" onClick={onClose}>
        <div className="bg-white w-full max-w-2xl md:rounded-2xl overflow-hidden flex flex-col max-h-screen" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 shrink-0">
            <div>
              <h3 className="font-semibold">{adminText("Application from ")}{app.username}</h3>
              <div className="text-xs text-zinc-500 mt-0.5">{app.email}{adminText(" · submitted ")}{new Date(app.submitted_at).toLocaleDateString()}</div>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full border ${STATUS_BADGE[app.status]}`}>{adminText(app.status)}</span>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.subject_expertise')}</div>
                <div className="font-medium">{app.subject_expertise || '—'}</div>
              </div>
              <div>
                <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.grade_levels')}</div>
                <div className="font-medium">{app.grade_levels || '—'}</div>
              </div>
            </div>

            {app.bio_ar && (
              <div>
                <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.bio_arabic')}</div>
                <div className="text-sm whitespace-pre-wrap bg-zinc-50 rounded-lg p-3">{app.bio_ar}</div>
              </div>
            )}

            {app.bio_en && (
              <div>
                <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.bio_english')}</div>
                <div className="text-sm whitespace-pre-wrap bg-zinc-50 rounded-lg p-3">{app.bio_en}</div>
              </div>
            )}

            {app.sample_link && (
              <div>
                <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.sample_lesson')}</div>
                <a href={app.sample_link} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
                  <ExternalLink size={12} /> {app.sample_link}
                </a>
              </div>
            )}

            <div className="border-t border-zinc-100 pt-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.payout_method')}</div>
                  <div className="font-medium">{PAYOUT_LABEL[app.payout_method] || '—'}</div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.tax_id')}</div>
                  <div className="font-medium">{app.tax_id || '—'}</div>
                </div>
              </div>
              {app.payout_details && (
                <div className="mt-3">
                  <div className="text-xs text-zinc-500 mb-1">{t('admin.auto.payout_details')}</div>
                  <div className="text-sm bg-zinc-50 rounded-lg p-3 font-mono text-xs">{app.payout_details}</div>
                </div>
              )}
            </div>

            <div className="border-t border-zinc-100 pt-4 grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-zinc-500">{t('admin.auto.existing_books')}</div>
                <div className="text-zinc-900 font-medium">{app.existing_books || 0}</div>
              </div>
              <div>
                <div className="text-zinc-500">{t('admin.auto.on_erydu_since')}</div>
                <div className="text-zinc-900 font-medium">{new Date(app.user_since).toLocaleDateString()}</div>
              </div>
            </div>
          </div>

          {app.status === 'pending' && (
            <div className="border-t border-zinc-200 px-6 py-4 flex gap-2 justify-end shrink-0">
              <button onClick={() => setRejectTarget(app)} disabled={busy}
                className="px-4 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 inline-flex items-center gap-2 disabled:opacity-50">
                <UserX size={14} />{actionLabel(adminText(" Reject "))}</button>
              <button onClick={approve} disabled={busy}
                className="px-5 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 inline-flex items-center gap-2 disabled:opacity-50">
                <UserCheck size={14} />{actionLabel(adminText(" Approve "))}</button>
            </div>
          )}
        </div>
      </div>

      {rejectTarget && (
        <RejectModal
          application={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={doReject}
        />
      )}
    </>
  );
}

export default function Applications() {
  useAdminText();

  const { t } = useLocale();
  const [tab, setTab] = useState('pending');
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      getApplications({ status: tab }),
      getApplicationStats().catch(() => ({ pending: 0, approved: 0, rejected: 0 })),
    ]).then(([r, s]) => { setRows(r); setStats(s); })
      .catch(() => toast.error(adminText('Failed')))
      .finally(() => setLoading(false));
  };
  useEffect(load, [tab]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.teacher_applications'))}</PageTitle>
          
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 border-b border-zinc-200">
        {[
          { id: 'pending',  label: `Pending (${stats.pending || 0})`,  icon: Clock },
          { id: 'approved', label: `Approved (${stats.approved || 0})`, icon: CheckCircle },
          { id: 'rejected', label: `Rejected (${stats.rejected || 0})`, icon: XCircle },
          { id: 'all',      label: 'All' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition inline-flex items-center gap-1.5 ${
              tab === t.id ? 'border-blue-600 text-blue-700' : 'border-transparent text-zinc-500 hover:text-zinc-800'
            }`}>
            {actionLabel(t.icon && <t.icon size={14} />)}
            {actionLabel(adminText(t.label))}
          </button>
        ))}
      </div>

      {loading ? <div className="p-8 text-zinc-400">{adminText("Loading…")}</div> :
       rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center">
          <Mail size={40} className="mx-auto text-zinc-300 mb-4" />
          <div className="text-zinc-500 font-medium">{adminText("No ")}{tab !== 'all' ? tab : ''}{adminText(" applications")}</div>
          <div className="text-sm text-zinc-400 mt-1">{t('admin.auto.new_teacher_applications_will_appear_here_for_review')}</div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 border-b border-zinc-200">
              <tr className="text-start text-xs uppercase tracking-wider text-zinc-500">
                <th className="px-4 py-3">{t('admin.auto.applicant')}</th>
                <th className="px-4 py-3">{t('admin.auto.subject')}</th>
                <th className="px-4 py-3">{t('admin.auto.grade_levels')}</th>
                <th className="px-4 py-3">{t('admin.auto.payout')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3">{t('admin.auto.submitted')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {rows.map(a => (
                <tr key={a.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{a.username}</div>
                    <div className="text-xs text-zinc-400">{a.email}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{a.subject_expertise || '—'}</td>
                  <td className="px-4 py-3 text-zinc-600">{a.grade_levels || '—'}</td>
                  <td className="px-4 py-3 text-xs text-zinc-600">{PAYOUT_LABEL[a.payout_method] || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block text-[10px] px-2 py-0.5 rounded-full border ${STATUS_BADGE[a.status]}`}>{adminText(a.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500">{new Date(a.submitted_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-end">
                    <button onClick={() => setDetailId(a.id)} className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-1">
                      <FileText size={11} />{actionLabel(t('admin.auto.review'))}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detailId && (
        <DetailPanel
          id={detailId}
          onClose={() => setDetailId(null)}
          onAction={load}
        />
      )}
    </div>
  );
}
