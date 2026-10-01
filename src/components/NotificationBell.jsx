import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { listNotifications, unreadCount, markRead, markAllRead } from '../api/notifications';

const POLL_MS = 60_000;

function timeAgo(iso) {
  if (!iso) return '';
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}

/**
 * Notification links are written for the learner app (/chat/29?messageId=5, /school, ...).
 * The admin panel has different routes, so translate the ones we know and return null for
 * the rest: then the notification is only marked read, instead of opening a blank page.
 */
export function adminRouteFor(url) {
  if (!url || typeof url !== 'string') return null;
  const path = url.replace(/^\/app(?=\/|$)/, '').split(/[?#]/)[0] || '/';
  const chat = path.match(/^\/chat\/(\d+)/);
  if (chat) return `/chat/conversations?open=${chat[1]}`;
  if (/^\/(chat|marketplace|payments|users|learning|curriculum|teacher)(\/|$)/.test(path)) return path;
  if (path === '/school') return '/curriculum/schools';
  if (path === '/teach') return '/teacher';
  return null;
}

export default function NotificationBell() {
  const { t } = useLocale();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    const tick = async () => {
      try { setCount(await unreadCount()); } catch {}
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!boxRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus(); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setLoading(true);
      try {
        const [list, n] = await Promise.all([listNotifications({ limit: 12 }), unreadCount()]);
        setItems(Array.isArray(list) ? list : []);
        setCount(n);
      } catch {}
      setLoading(false);
    }
  };

  const click = async (n) => {
    if (!n.read_at) {
      try { await markRead(n.id); setCount(c => Math.max(0, c - 1)); } catch {}
    }
    setOpen(false);
    const to = adminRouteFor(n.action_url);
    if (to) nav(to);
  };

  const readAll = async () => {
    try {
      await markAllRead();
      setCount(0);
      setItems(list => list.map(n => (n.read_at ? n : { ...n, read_at: new Date().toISOString() })));
    } catch {}
  };

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        aria-label={t('admin.auto.notifications')}
        aria-expanded={open}
        className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
      >
        <Bell aria-hidden="true" strokeWidth={1.75} className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border border-zinc-200 bg-white shadow-lg shadow-zinc-900/5">
          <div className="border-b border-zinc-100 px-4 py-3">
            <div className="text-sm font-semibold text-zinc-900">{t('admin.auto.notifications')}</div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-zinc-500">{count} unread</div>
              {count > 0 && (
                <button type="button" onClick={readAll} className="cursor-pointer text-xs font-medium text-emerald-700 hover:underline">
                  Mark all as read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-sm text-zinc-400">Loading…</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-center text-sm text-zinc-400">{t('admin.auto.no_notifications')}</div>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {items.map(n => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => click(n)}
                      className={`flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-start transition-colors hover:bg-zinc-50 ${
                        n.read_at ? '' : 'bg-emerald-50/40'
                      }`}
                    >
                      <span className="text-lg shrink-0" aria-hidden="true">{n.icon || '🔔'}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-zinc-900 truncate">{n.title}</div>
                        {n.body && <div className="text-xs text-zinc-500 line-clamp-2">{n.body}</div>}
                        <div className="text-[11px] text-zinc-400 mt-1">{timeAgo(n.created_at)}</div>
                      </div>
                      {!n.read_at && <span className="mt-1.5 h-2 w-2 rounded-full bg-emerald-500 shrink-0" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
