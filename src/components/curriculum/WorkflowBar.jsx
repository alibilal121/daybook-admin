import { adminText, useAdminText } from "../../i18n/adminText";
import { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import { workflowApi } from '../../api/workflow';

const STATUS_COLORS = {
  draft:      'bg-zinc-100 text-zinc-700',
  in_review:  'bg-amber-100 text-amber-800',
  approved:   'bg-sky-100 text-sky-800',
  published:  'bg-emerald-100 text-emerald-800',
  archived:   'bg-rose-100 text-rose-800',
};

export default function WorkflowBar({ entityType, entityId, status, onChange }) {
  useAdminText();

  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const current = status || 'draft';

  const doAction = async (action) => {
    let comment = null;
    if (action === 'reject') {
      comment = prompt(adminText('Reason for sending back?'));
      if (comment === null) return;
    }
    setBusy(true);
    try {
      const result = await workflowApi[action](entityType, entityId, comment);
      toast.success(adminText(`Status: ${result.from} → ${result.to}`));
      onChange?.(result.to);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Action failed'));
    } finally {
      setBusy(false);
    }
  };

  const canSubmit  = current === 'draft';
  const canApprove = current === 'in_review';
  const canReject  = current === 'in_review' || current === 'approved';
  const canPublish = current === 'approved';
  const canArchive = current === 'published';

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className={`text-xs font-bold px-2 py-1 rounded ${STATUS_COLORS[current]}`}>
        {adminText(current.replace('_', ' '))}
      </span>

      {canSubmit && (
        <button onClick={() => doAction('submit')} disabled={busy}
          className="h-8 px-3 rounded-lg bg-amber-500 text-white font-bold text-xs hover:bg-amber-600 disabled:opacity-40">{t('admin.auto.submit_for_review')}</button>
      )}

      {canReject && (
        <button onClick={() => doAction('reject')} disabled={busy}
          className="h-8 px-3 rounded-lg bg-rose-500 text-white font-bold text-xs hover:bg-rose-600 disabled:opacity-40">{t('admin.auto.send_back')}</button>
      )}

      {canApprove && (
        <button onClick={() => doAction('approve')} disabled={busy}
          className="h-8 px-3 rounded-lg bg-sky-600 text-white font-bold text-xs hover:bg-sky-700 disabled:opacity-40">{adminText(" Approve ")}</button>
      )}

      {canPublish && (
        <button onClick={() => doAction('publish')} disabled={busy}
          className="h-8 px-3 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 disabled:opacity-40">{t('admin.auto.publish')}</button>
      )}

      {canArchive && (
        <button onClick={() => doAction('archive')} disabled={busy}
          className="h-8 px-3 rounded-lg border border-line text-slate-600 text-xs hover:bg-zinc-50 disabled:opacity-40">{t('admin.auto.archive')}</button>
      )}
    </div>
  );
}
