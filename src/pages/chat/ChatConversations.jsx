import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import { Search, MessageSquare, Plus, MoreVertical, Users, Pencil, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import useDebounce from '../../hooks/useDebounce';
import { Card, Badge, Avatar, Skeleton, EmptyState, PageHeader, Input, Select, Button, ConfirmDialog } from '../../components/ui';
import CreateGroupModal from '../../components/chat/CreateGroupModal';
import ManageMembersDrawer from '../../components/chat/ManageMembersDrawer';
import RenameGroupModal from '../../components/chat/RenameGroupModal';
import ConversationViewer, { conversationName } from '../../components/chat/ConversationViewer';

const relativeTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
};

function RowMenu({ conv, onManage, onRename, onDelete }) {
  useAdminText();

  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
      >
        <MoreVertical strokeWidth={1.75} className="h-4 w-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-44 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg">
          {conv.type === 'group' && (
            <>
              <button type="button" onClick={() => { setOpen(false); onManage(conv); }}
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-start text-xs text-zinc-700 hover:bg-zinc-50">
                <Users strokeWidth={1.75} className="h-3.5 w-3.5" />{actionLabel(t('admin.auto.manage_members'))}</button>
              <button type="button" onClick={() => { setOpen(false); onRename(conv); }}
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-start text-xs text-zinc-700 hover:bg-zinc-50">
                <Pencil strokeWidth={1.75} className="h-3.5 w-3.5" />{actionLabel(t('admin.auto.rename'))}</button>
              <button type="button" onClick={() => { setOpen(false); onDelete(conv); }}
                className="flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-start text-xs text-red-600 hover:bg-red-50">
                <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" />{actionLabel(adminText(" Delete group "))}</button>
            </>
          )}
          {conv.type !== 'group' && (
            <div className="px-3 py-1.5 text-xs text-zinc-400">{t('admin.auto.no_actions_for_direct_chats')}</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ChatConversations() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const debouncedSearch = useDebounce(search, 300);

  const [createOpen, setCreateOpen] = useState(false);
  const [manageConv, setManageConv] = useState(null);
  const [renameConv, setRenameConv] = useState(null);
  const [deleteConv, setDeleteConv] = useState(null);
  const [busy, setBusy] = useState(false);

  // ?open=29 opens that chat (links from notifications and from Search messages).
  const [params, setParams] = useSearchParams();
  const openId = params.get('open');
  const openConv = (id) => setParams(id ? { open: String(id) } : {}, { replace: false });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/chat/conversations', { params: { search: debouncedSearch, type, limit: 200 } });
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch { toast.error(adminText('Failed to load conversations')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [debouncedSearch, type]);

  const handleDelete = async () => {
    if (!deleteConv) return;
    setBusy(true);
    try {
      await api.delete(`/chat/conversations/${deleteConv.id}`);
      toast.success(adminText('Group deleted'));
      setDeleteConv(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Delete failed')); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader
        
        title={adminText(t('admin.auto.all_conversations'))}
        description={adminText(`${rows.length} conversation${rows.length === 1 ? '' : 's'} total`)}
        actions={<Button onClick={() => setCreateOpen(true)}><Plus strokeWidth={1.75} className="h-4 w-4" />{t('admin.auto.new_group')}</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1">
          <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input placeholder={adminText("Search title or ID…")} value={search} onChange={e => setSearch(e.target.value)} className="!pl-9" />
        </div>
        <Select value={type} onChange={e => setType(e.target.value)}>
          <option value="all">{adminText(t('admin.auto.all_types'))}</option>
          <option value="direct">{adminText(t('admin.auto.direct_1_1'))}</option>
          <option value="group">{adminText(t('admin.auto.groups'))}</option>
        </Select>
      </div>

      {loading ? (
        <Card padded={false}>
          <div className="divide-y divide-zinc-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-40" /><Skeleton className="h-3 w-24" /></div>
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        </Card>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={adminText(t('admin.auto.no_conversations_found'))}
          description={adminText(search ? `Nothing matches "${search}"` : 'Conversations will appear here once users start chatting.')}
          action={<Button onClick={() => setCreateOpen(true)}><Plus strokeWidth={1.75} className="h-4 w-4" />{t('admin.auto.create_the_first_group')}</Button>}
        />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3">{t('admin.auto.conversation')}</th>
                  <th className="px-5 py-3">{t('admin.auto.type')}</th>
                  <th className="px-5 py-3 text-center">{t('admin.auto.members')}</th>
                  <th className="px-5 py-3 text-center">{t('admin.auto.messages')}</th>
                  <th className="px-5 py-3 text-end">{t('admin.auto.last_activity')}</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {rows.map(r => (
                  <tr key={r.id} onClick={() => openConv(r.id)} className="cursor-pointer transition-colors hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={conversationName(r) || `#${r.id}`} />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">
                            {conversationName(r) || <span className="italic text-zinc-400">{t('admin.auto.direct_chat')}</span>}
                          </div>
                          <div className="font-mono text-xs text-zinc-400">#{r.id}</div>
                          {r.last_message_preview && (
                            <div className="mt-0.5 max-w-xs truncate text-xs text-zinc-500">{r.last_message_preview}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={r.type === 'group' ? 'purple' : 'blue'}>
                        {adminText(r.type === 'group' ? 'Group' : 'Direct')}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-center tabular-nums text-zinc-700">{r.participant_count ?? '—'}</td>
                    <td className="px-5 py-3 text-center tabular-nums text-zinc-700">{r.message_count ?? '—'}</td>
                    <td className="px-5 py-3 text-end text-xs text-zinc-500">{relativeTime(r.last_message_at)}</td>
                    <td className="px-3 py-3 text-end" onClick={e => e.stopPropagation()}>
                      <RowMenu
                        conv={r}
                        onManage={setManageConv}
                        onRename={setRenameConv}
                        onDelete={setDeleteConv}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConversationViewer convId={openId} onClose={() => openConv(null)} />

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => load()}
      />

      <ManageMembersDrawer
        open={!!manageConv}
        convId={manageConv?.id}
        onClose={() => setManageConv(null)}
        onChanged={() => load()}
      />

      <RenameGroupModal
        open={!!renameConv}
        conv={renameConv}
        onClose={() => setRenameConv(null)}
        onRenamed={() => load()}
      />

      <ConfirmDialog
        open={!!deleteConv}
        title={adminText(`Delete "${deleteConv?.title}"?`)}
        description={adminText("This soft-deletes the group. Members will lose access immediately.")}
        confirmLabel={busy ? 'Deleting…' : 'Delete group'}
        onConfirm={handleDelete}
        onCancel={() => !busy && setDeleteConv(null)}
      />
    </div>
  );
}
