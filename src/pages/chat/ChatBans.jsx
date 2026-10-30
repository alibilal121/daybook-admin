import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState, useMemo } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Search, ShieldCheck } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Card, Button, Avatar, Skeleton, EmptyState, PageHeader, Input, Badge, ConfirmDialog } from '../../components/ui';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '—');

export default function ChatBans() {
  useAdminText();

  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/chat/bans');
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch { toast.error(adminText('Failed to load bans')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(r =>
      (r.username || '').toLowerCase().includes(q) ||
      (r.email || '').toLowerCase().includes(q) ||
      (r.reason || '').toLowerCase().includes(q)
    );
  }, [rows, search]);

  const handleUnban = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await api.delete(`/admin/chat/ban/${confirm.user_id}`);
      toast.success(adminText('User unbanned'));
      setConfirm(null);
      load();
    } catch { toast.error(adminText('Unban failed')); }
    finally { setBusy(false); }
  };

  const isExpired = (iso) => iso && new Date(iso).getTime() < Date.now();

  return (
    <div>
      <PageHeader
        
        title={adminText(t('admin.auto.banned_users'))}
        description={adminText(`${rows.length} user${rows.length === 1 ? '' : 's'} banned from chat`)}
      />

      <div className="relative mb-5 max-w-md">
        <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <Input placeholder={adminText("Search by username, email, or reason…")} value={search} onChange={e => setSearch(e.target.value)} className="!pl-9" />
      </div>

      {loading ? (
        <Card padded={false}>
          <div className="divide-y divide-zinc-100">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-3 w-48" />
                </div>
                <Skeleton className="h-7 w-16 rounded-lg" />
              </div>
            ))}
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={adminText(search ? 'No matching bans' : 'No banned users')}
          description={adminText(search ? `Nothing matches "${search}"` : 'Everyone is behaving. 🎉')}
        />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3">{t('admin.auto.user')}</th>
                  <th className="px-5 py-3">{t('admin.auto.reason')}</th>
                  <th className="px-5 py-3">{t('admin.auto.banned_by')}</th>
                  <th className="px-5 py-3">{t('admin.auto.when')}</th>
                  <th className="px-5 py-3">{t('admin.auto.expires')}</th>
                  <th className="px-5 py-3 text-end">{t('admin.auto.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(r => (
                  <tr key={r.id} className="transition-colors hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.username || '?'} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">{r.username}</div>
                          <div className="truncate text-xs text-zinc-500">{r.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-xs">{r.reason || <span className="italic text-zinc-400">{adminText("none")}</span>}</td>
                    <td className="px-5 py-3 text-xs text-zinc-600">{r.banned_by_username || '—'}</td>
                    <td className="px-5 py-3 text-xs text-zinc-500">{fmt(r.banned_at)}</td>
                    <td className="px-5 py-3 text-xs">
                      {!r.expires_at ? (
                        <Badge tone="red">{adminText(t('admin.auto.never'))}</Badge>
                      ) : isExpired(r.expires_at) ? (
                        <Badge tone="zinc">{adminText(t('admin.auto.expired'))}</Badge>
                      ) : (
                        <span className="text-zinc-600">{fmt(r.expires_at)}</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-end">
                      <Button variant="secondary" size="sm" onClick={() => setConfirm(r)}>
                        <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5" />{t('admin.auto.unban')}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={!!confirm}
        title={adminText(`Unban ${confirm?.username}?`)}
        description={adminText("They will be able to send messages again immediately.")}
        confirmLabel={busy ? 'Unbanning…' : 'Unban'}
        tone="primary"
        onConfirm={handleUnban}
        onCancel={() => !busy && setConfirm(null)}
      />
    </div>
  );
}
