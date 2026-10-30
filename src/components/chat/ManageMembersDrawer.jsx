import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { X, UserPlus, UserMinus, Shield, ShieldOff, Crown } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Button, Avatar, Badge, Skeleton } from '../ui';
import UserPicker from './UserPicker';

export default function ManageMembersDrawer({ open, convId, onClose, onChanged }) {
  useAdminText();

  const { t } = useLocale();
  const [conv, setConv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newMembers, setNewMembers] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (!convId) return;
    setLoading(true);
    try {
      const r = await api.get(`/chat/conversations/${convId}`);
      setConv(r.data);
    } catch { toast.error(adminText('Failed to load group')); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (open) load(); }, [open, convId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const activeMembers = (conv?.participants || []);
  const existingIds = activeMembers.map(m => m.id);

  const addMembers = async () => {
    if (newMembers.length === 0) return;
    setBusy(true);
    try {
      const r = await api.post(`/chat/conversations/${convId}/add`, { userIds: newMembers.map(m => m.id) });
      const ok = (r.data.results || []).filter(x => x.ok).length;
      toast.success(adminText(`${ok} member${ok === 1 ? '' : 's'} added`));
      setNewMembers([]);
      setAdding(false);
      await load();
      onChanged?.();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to add')); }
    finally { setBusy(false); }
  };

  const removeMember = async (userId, username) => {
    if (!confirm(adminText(`Remove ${username} from this group?`))) return;
    setBusy(true);
    try {
      await api.delete(`/chat/conversations/${convId}/participants/${userId}`);
      toast.success(adminText('Removed'));
      await load();
      onChanged?.();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to remove')); }
    finally { setBusy(false); }
  };

  const changeRole = async (userId, role) => {
    setBusy(true);
    try {
      await api.put(`/chat/conversations/${convId}/participants/${userId}/role`, { role });
      toast.success(adminText(role === 'admin' ? 'Promoted to admin' : 'Demoted to member'));
      await load();
      onChanged?.();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to change role')); }
    finally { setBusy(false); }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-zinc-900/40" onClick={() => !busy && onClose()} />
      <aside className="fixed inset-y-0 right-0 z-[55] flex w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-zinc-900">{conv?.title || adminText('Manage members')}</h2>
            <p className="text-xs text-zinc-500">{activeMembers.length}{adminText(" member")}{activeMembers.length === 1 ? '' : 's'}</p>
          </div>
          <button type="button" onClick={onClose} disabled={busy} className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-32" /><Skeleton className="h-3 w-24" /></div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Add member */}
              {!adding ? (
                <Button variant="secondary" className="mb-4 w-full" onClick={() => setAdding(true)}>
                  <UserPlus className="h-4 w-4" />{adminText(" Add members ")}</Button>
              ) : (
                <div className="mb-4 rounded-lg border border-zinc-200 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-700">{t('admin.auto.add_members')}</span>
                    <button type="button" onClick={() => { setAdding(false); setNewMembers([]); }} className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-700">{t('admin.auto.cancel')}</button>
                  </div>
                  <UserPicker selected={newMembers} onChange={setNewMembers} exclude={existingIds} />
                  <div className="mt-3 flex justify-end">
                    <Button onClick={addMembers} disabled={busy || newMembers.length === 0}>
                      {busy ? adminText('Adding…') : `${adminText("Add ")}${newMembers.length || ''}`}
                    </Button>
                  </div>
                </div>
              )}

              {/* Member list */}
              <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200">
                {activeMembers.map(m => (
                  <li key={m.id} className="flex items-center gap-3 px-3 py-2.5">
                    <Avatar name={m.username || '?'} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-zinc-900">{m.username || '—'}</span>
                        {m.role === 'owner' && <Badge tone="amber"><Crown className="mr-0.5 h-3 w-3" />{adminText(t('admin.auto.owner'))}</Badge>}
                        {m.role === 'admin' && <Badge tone="emerald"><Shield className="mr-0.5 h-3 w-3" />{adminText(" Admin")}</Badge>}
                      </div>
                      {m.email && <div className="truncate text-xs text-zinc-500">{m.email}</div>}
                    </div>
                    {m.role !== 'owner' && (
                      <div className="flex items-center gap-1">
                        {m.role === 'admin' ? (
                          <button type="button" onClick={() => changeRole(m.id, 'member')} disabled={busy} title={adminText(t('admin.auto.demote_to_member'))}
                            className="cursor-pointer rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-amber-700 disabled:opacity-50">
                            <ShieldOff className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button type="button" onClick={() => changeRole(m.id, 'admin')} disabled={busy} title={adminText(t('admin.auto.promote_to_admin'))}
                            className="cursor-pointer rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-emerald-700 disabled:opacity-50">
                            <Shield className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button type="button" onClick={() => removeMember(m.id, m.username)} disabled={busy} title={adminText(t('admin.auto.remove_from_group'))}
                          className="cursor-pointer rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-red-600 disabled:opacity-50">
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
