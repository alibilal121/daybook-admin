import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Button, Input } from '../ui';

export default function RenameGroupModal({ open, conv, onClose, onRenamed }) {
  useAdminText();

  const { t } = useLocale();
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setTitle(conv?.title || ''); setBusy(false); }
  }, [open, conv]);

  if (!open) return null;

  const submit = async () => {
    if (!title.trim()) return toast.error(adminText('Title cannot be empty'));
    setBusy(true);
    try {
      await api.put(`/chat/conversations/${conv.id}`, { title: title.trim() });
      toast.success(adminText('Group renamed'));
      onRenamed?.();
      onClose();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to rename')); }
    finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/40 p-4" onClick={() => !busy && onClose()}>
      <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-sm font-semibold text-zinc-900">{t('admin.auto.rename_group')}</h2>
        <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.choose_a_new_name_for_this_group')}</p>
        <Input value={title} onChange={e => setTitle(e.target.value)} maxLength={80} autoFocus className="mt-3" />
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>{t('admin.auto.cancel')}</Button>
          <Button onClick={submit} disabled={busy}>{busy ? adminText('Saving…') : adminText('Save')}</Button>
        </div>
      </div>
    </div>
  );
}
