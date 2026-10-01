import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../contexts/LocaleContext';
import { Search, Trash2, Ban, MessageSquare } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import useDebounce from '../../hooks/useDebounce';
import { Card, Button, Avatar, Skeleton, EmptyState, PageHeader, Input, ConfirmDialog } from '../../components/ui';

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : '—');

export default function ChatMessages() {
  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [confirm, setConfirm] = useState(null);
  const [banPrompt, setBanPrompt] = useState(null);
  const [banReason, setBanReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/chat/messages', { params: { search: debouncedSearch, limit: 200 } });
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch { toast.error('Failed to load messages'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [debouncedSearch]);

  const handleDelete = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await api.delete(`/admin/chat/messages/${confirm.id}`);
      toast.success('Message deleted');
      setConfirm(null);
      load();
    } catch { toast.error('Delete failed'); }
    finally { setBusy(false); }
  };

  const handleBan = async () => {
    if (!banPrompt) return;
    setBusy(true);
    try {
      await api.post('/admin/chat/ban', { userId: banPrompt.sender_id, reason: banReason || null });
      toast.success(`${banPrompt.sender_username} banned from chat`);
      setBanPrompt(null);
      setBanReason('');
    } catch { toast.error('Ban failed'); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Chat', href: '/chat' }, { label: 'Messages' }]}
        title={t('admin.auto.search_messages')}
        description="Find and moderate message content across all conversations."
      />

      <div className="relative mb-5 max-w-md">
        <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input placeholder="Search message content…" value={search} onChange={e => setSearch(e.target.value)} className="!pl-9" />
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Card key={i}>
              <div className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={t('admin.auto.no_messages_found')}
          description={search ? `Nothing matches "${search}"` : 'Messages will appear here as users chat.'}
        />
      ) : (
        <div className="space-y-3">
          {rows.map(m => (
            <Card key={m.id} className="border-l-4 border-l-zinc-200">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={m.sender_username} size="sm" />
                  <div className="min-w-0">
                    <Link to={`/users/${m.sender_id}`} className="block truncate text-sm font-semibold text-zinc-900 hover:underline">{m.sender_username}</Link>
                    <Link to={`/chat/conversations?open=${m.conversation_id}`} className="block truncate text-xs text-zinc-500 hover:text-emerald-700 hover:underline">
                      → conv #{m.conversation_id}{m.conv_title ? ` (${m.conv_title})` : ''}
                    </Link>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-zinc-400">{fmtTime(m.created_at)}</span>
              </div>
              <p className="mb-3 whitespace-pre-wrap break-words text-sm text-zinc-700">{m.body}</p>
              <div className="flex flex-wrap gap-2">
                <Link to={`/chat/conversations?open=${m.conversation_id}`}>
                  <Button variant="secondary" size="sm" type="button">
                    <MessageSquare strokeWidth={1.75} className="h-3.5 w-3.5" /> View full chat
                  </Button>
                </Link>
                <Button variant="secondary" size="sm" onClick={() => setConfirm(m)}>
                  <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" /> Delete
                </Button>
                <Button variant="secondary" size="sm" onClick={() => { setBanPrompt(m); setBanReason(''); }}>
                  <Ban strokeWidth={1.75} className="h-3.5 w-3.5" />{t('admin.auto.ban_sender')}</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        title={t('admin.auto.delete_this_message')}
        description="The message will be soft-deleted and hidden from users."
        confirmLabel={busy ? 'Deleting…' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => !busy && setConfirm(null)}
      />

      {banPrompt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-900/40 p-4" onClick={() => !busy && setBanPrompt(null)}>
          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-sm font-semibold text-zinc-900">{t('admin.auto.ban')}<span className="text-red-600">{banPrompt.sender_username}</span> from chat?
            </h2>
            <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.they_won_t_be_able_to_send_messages_until_unbanned')}</p>
            <textarea
              value={banReason}
              onChange={e => setBanReason(e.target.value)}
              placeholder={t('admin.auto.reason_optional')}
              rows={3}
              className="mt-3 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setBanPrompt(null)} disabled={busy}>{t('admin.auto.cancel')}</Button>
              <Button variant="danger" onClick={handleBan} disabled={busy}>
                {busy ? 'Banning…' : 'Ban user'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
