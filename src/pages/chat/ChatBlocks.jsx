import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Search, ShieldOff, UserX, Loader2 } from 'lucide-react';
import api from '../../api/client';
import { Card, Avatar, Skeleton, EmptyState, PageHeader, Input, Button } from '../../components/ui';

export default function ChatBlocks() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/admin/chat/blocks');
      setRows(Array.isArray(r.data) ? r.data : []);
    } catch {
      toast.error(adminText('Failed to load blocks'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const unblock = async (blockerId, blockedId) => {
    if (!confirm(adminText('Force unblock this pair?'))) return;
    setBusy(true);
    try {
      await api.delete(`/admin/chat/blocks/${blockerId}/${blockedId}`);
      toast.success(adminText('Unblocked'));
      load();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed'));
    } finally {
      setBusy(false);
    }
  };

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.blocker_username || '').toLowerCase().includes(q) ||
      (r.blocked_username || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      <PageHeader
        
        title={adminText(t('admin.auto.user_blocks'))}
        
      />

      <div className="relative mb-5 max-w-md">
        <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input
          placeholder={adminText("Search by username…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="!pl-9"
        />
      </div>

      {loading ? (
        <Card padded={false}>
          <div className="divide-y divide-zinc-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UserX}
          title={adminText(search ? 'No matching blocks' : 'No blocks yet')}
          description={
            adminText(search
              ? `Nothing matches "${search}"`
              : 'Users who block each other will appear here.')
          }
        />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3">{t('admin.auto.blocker')}</th>
                  <th className="px-5 py-3">{t('admin.auto.blocked')}</th>
                  <th className="px-5 py-3">{t('admin.auto.when')}</th>
                  <th className="px-5 py-3 text-end">{t('admin.auto.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.blocker_username || '?'} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">
                            {r.blocker_username}
                          </div>
                          <div className="truncate text-xs text-zinc-500">
                            #{r.blocker_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.blocked_username || '?'} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">
                            {r.blocked_username}
                          </div>
                          <div className="truncate text-xs text-zinc-500">
                            #{r.blocked_id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs text-zinc-500">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-end">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => unblock(r.blocker_id, r.blocked_id)}
                        disabled={busy}
                      >
                        <ShieldOff strokeWidth={1.75} className="h-3.5 w-3.5" />{t('admin.auto.unblock')}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
