import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { X, Users } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Button, Input } from '../ui';
import UserPicker from './UserPicker';

export default function CreateGroupModal({ open, onClose, onCreated }) {
  useAdminText();

  const { t } = useLocale();
  const [title, setTitle] = useState('');
  const [members, setMembers] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) { setTitle(''); setMembers([]); setBusy(false); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const submit = async () => {
    if (!title.trim()) return toast.error(adminText('Group needs a title'));
    if (members.length < 1) return toast.error(adminText('Add at least 1 member'));
    setBusy(true);
    try {
      const res = await api.post('/chat/conversations', {
        type: 'group',
        title: title.trim(),
        participantIds: members.map(m => m.id),
      });
      toast.success(adminText(`Group "${title.trim()}" created`));
      onCreated?.(res.data);
      onClose();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to create group'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/40 p-4" onClick={() => !busy && onClose()}>
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50">
              <Users className="h-4 w-4 text-emerald-700" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">{t('admin.auto.create_group')}</h2>
              <p className="text-xs text-zinc-500">{t('admin.auto.give_it_a_name_and_pick_members')}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.group_name')}</label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={adminText("e.g. Study Group A")} maxLength={80} autoFocus />

          <label className="mb-1.5 mt-4 block text-xs font-medium text-zinc-700">{adminText(" Members ")}<span className="text-zinc-400">({members.length})</span>
          </label>
          <UserPicker selected={members} onChange={setMembers} />
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-200 px-5 py-3">
          <Button variant="secondary" onClick={onClose} disabled={busy}>{t('admin.auto.cancel')}</Button>
          <Button onClick={submit} disabled={busy}>{busy ? adminText('Creating…') : adminText('Create group')}</Button>
        </div>
      </div>
    </div>
  );
}
