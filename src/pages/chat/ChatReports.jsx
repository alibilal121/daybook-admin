import { useEffect, useState, useMemo } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Search, Flag, Check, X, MessageSquare } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Card, Button, Avatar, Skeleton, EmptyState, PageHeader, Input, Select, Badge } from '../../components/ui';

const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '—');

const STATUS_TONE = { open: 'red', reviewed: 'emerald', dismissed: 'zinc' };

export default function ChatReports() {
  const { t } = useLocale();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('open');
  const [busyId, setBusyId] = useState(null);

  const load = async (s = status) => {
    setLoading(true);
    try {
      const res = await api.get('/admin/chat/reports', { params: { status: s } });
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(status); /* eslint-disable-next-line */ }, [status]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(r =>
      (r.reporter_username || '').toLowerCase().includes(q) ||
      (r.reported_username || '').toLowerCase().includes(q) ||
      (r.reason || '').toLowerCase().includes(q) ||
      (r.conversation_title || '').toLowerCase().includes(q)
    );
  }, [rows, search]);

  const resolve = async (report, newStatus) => {
    setBusyId(report.id);
    try {
      await api.patch(`/admin/chat/reports/${report.id}`, { status: newStatus });
      toast.success(newStatus === 'reviewed' ? 'Marked as reviewed' : 'Dismissed');
      setRows(prev => prev.filter(r => r.id !== report.id));
    } catch { toast.error('Failed to update report'); }
    finally { setBusyId(null); }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={[{ label: 'Chat', href: '/chat' }, { label: 'Reports' }]}
        title={t('admin.auto.reports') || 'Reports'}
        description={`${rows.length} report${rows.length === 1 ? '' : 's'} · ${status === 'all' ? 'all statuses' : status}`}
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative max-w-md flex-1 min-w-[220px]">
          <Search strokeWidth={1.75} className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input placeholder="Search by user, reason, or conversation…" value={search} onChange={e => setSearch(e.target.value)} className="!pl-9" />
        </div>
        <Select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="open">Open</option>
          <option value="reviewed">Reviewed</option>
          <option value="dismissed">Dismissed</option>
          <option value="all">All</option>
        </Select>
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
          icon={Flag}
          title={search ? 'No matching reports' : `No ${status === 'all' ? '' : status} reports`}
          description={search ? `Nothing matches "${search}"` : 'Nothing to review right now.'}
        />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Reported by</th>
                  <th className="px-5 py-3">Reported user</th>
                  <th className="px-5 py-3">Reason</th>
                  <th className="px-5 py-3">Conversation</th>
                  <th className="px-5 py-3">When</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(r => (
                  <tr key={r.id} className="transition-colors hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.reporter_username || '?'} size="sm" />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">{r.reporter_username}</div>
                          <div className="truncate text-xs text-zinc-500">{r.reporter_email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {r.reported_username ? (
                        <div className="min-w-0">
                          <div className="truncate font-medium text-zinc-900">{r.reported_username}</div>
                          <div className="truncate text-xs text-zinc-500">{r.reported_email}</div>
                        </div>
                      ) : <span className="italic text-zinc-400">group chat</span>}
                    </td>
                    <td className="px-5 py-3 max-w-[240px] text-xs">
                      {r.reason || <span className="italic text-zinc-400">none given</span>}
                    </td>
                    <td className="px-5 py-3 text-xs text-zinc-600">
                      <a
                        href={`/chat/conversations?id=${r.conversation_id}`}
                        className="inline-flex items-center gap-1 hover:text-emerald-700 hover:underline"
                      >
                        <MessageSquare strokeWidth={1.75} className="h-3.5 w-3.5" />
                        {r.conversation_type === 'group' ? (r.conversation_title || 'Group') : 'Direct chat'}
                      </a>
                    </td>
                    <td className="px-5 py-3 text-xs text-zinc-500">{fmt(r.created_at)}</td>
                    <td className="px-5 py-3">
                      <Badge tone={STATUS_TONE[r.status] || 'zinc'}>{r.status}</Badge>
                    </td>
                    <td className="px-5 py-3 text-end">
                      {r.status === 'open' ? (
                        <div className="flex justify-end gap-1.5">
                          <Button variant="secondary" size="sm" disabled={busyId === r.id} onClick={() => resolve(r, 'dismissed')}>
                            <X strokeWidth={1.75} className="h-3.5 w-3.5" />Dismiss
                          </Button>
                          <Button variant="primary" size="sm" disabled={busyId === r.id} onClick={() => resolve(r, 'reviewed')}>
                            <Check strokeWidth={1.75} className="h-3.5 w-3.5" />Reviewed
                          </Button>
                        </div>
                      ) : (
                        <Button variant="secondary" size="sm" disabled={busyId === r.id} onClick={() => resolve(r, 'open')}>
                          Reopen
                        </Button>
                      )}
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
