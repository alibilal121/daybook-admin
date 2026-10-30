import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState, useMemo } from 'react';
import { Search, X, Check } from 'lucide-react';
import api from '../../api/client';
import { Avatar, Skeleton } from '../ui';

export default function UserPicker({ selected = [], onChange, exclude = [] }) {
  useAdminText();

  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch once — /admin/users returns the full list
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get('/admin/users')
      .then(r => {
        if (cancelled) return;
        const list = Array.isArray(r.data) ? r.data : (r.data.users || r.data.rows || []);
        setUsers(list);
      })
      .catch(() => { if (!cancelled) setUsers([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const selectedIds = useMemo(() => new Set(selected.map(u => u.id)), [selected]);

  const toggle = (user) => {
    if (selectedIds.has(user.id)) onChange(selected.filter(u => u.id !== user.id));
    else onChange([...selected, user]);
  };

  // Client-side filter: username / email / id
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter(u => !exclude.includes(u.id))
      .filter(u => {
        if (!q) return true;
        return (
          (u.username || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q) ||
          String(u.id).includes(q)
        );
      })
      .slice(0, 100);
  }, [users, query, exclude]);

  return (
    <div>
      {selected.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {selected.map(u => (
            <span key={u.id} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200">
              <Avatar name={u.username || u.email} size="sm" className="!h-5 !w-5 !text-[10px]" />
              {u.username || u.email}
              <button type="button" onClick={() => toggle(u)} className="cursor-pointer text-emerald-700 hover:text-emerald-900">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative mb-2">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={adminText("Search by name, email, or ID…")}
          className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm placeholder:text-zinc-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <div className="max-h-64 overflow-y-auto rounded-lg border border-zinc-200 bg-white">
        {loading ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <Skeleton className="h-7 w-7 rounded-full" />
                <Skeleton className="h-3 w-32" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-zinc-400">
            {query ? `${adminText("No users match \"")}${query}"` : adminText('No users available.')}
          </div>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {visible.map(u => {
              const isSelected = selectedIds.has(u.id);
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    onClick={() => toggle(u)}
                    className={`flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-start transition-colors ${isSelected ? 'bg-emerald-50' : 'hover:bg-zinc-50'}`}
                  >
                    <Avatar name={u.username || u.email} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-zinc-900">{u.username || '—'}</div>
                      <div className="truncate text-xs text-zinc-500">{u.email || `${adminText("ID ")}${u.id}`}</div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-emerald-600" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
