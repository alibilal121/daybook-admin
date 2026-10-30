import { adminText, useAdminText } from "../i18n/adminText";
import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { io } from 'socket.io-client';
import { cookieMode, socketAuth } from '../browserSession';
import { useLocale } from '../contexts/LocaleContext';
import { listNotifications, unreadCount, markRead, markAllRead, removeNotification } from '../api/notifications';
import NotificationDrawer from './NotificationDrawer';

export default function NotificationBell() {
  useAdminText();

  const { t, lang } = useLocale();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const alive = useRef(false);
  const generation = useRef(0);
  const busy = useRef(false);
  const itemRef = useRef([]);
  const pages = useRef(1);
  itemRef.current = items;

  const refresh = useCallback(async () => {
    const request = ++generation.current;
    setLoading(true);
    try {
      const fetchPages = async () => {
        let rows = [], before;
        for (let page = 0; page < pages.current; page++) {
          const batch = await listNotifications({ limit: 30, ...(before ? { before } : {}) });
          if (!Array.isArray(batch)) throw new Error('Invalid notifications response');
          rows = [...rows, ...batch];
          if (batch.length < 30) break;
          before = batch[batch.length - 1].id;
        }
        return rows;
      };
      const [list, total] = await Promise.all([fetchPages(), unreadCount()]);
      if (!alive.current || request !== generation.current) return;
      const rows = Array.isArray(list) ? list : [];
      setItems(rows); setCount(Number(total) || 0);
      setHasMore(rows.length === pages.current * 30); setError(adminText(false));
    } catch (e) {
      if (alive.current && request === generation.current) setError(adminText(e.response?.status ? `HTTP ${e.response.status}` : true));
    } finally {
      if (alive.current && request === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    refresh();
    const sync = () => { if (document.visibilityState === 'visible') refresh(); };
    const timer = setInterval(sync, 30000);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('focus', sync);
    const socket = io('https://realtime.erydu.com', {
      path: '/api/chat/socket', withCredentials: cookieMode,
      auth: cb => { socketAuth(localStorage.getItem('admin_token')).then(cb).catch(() => cb({})); },
      transports: ['websocket', 'polling'],
    });
    let socketTimer;
    const changed = () => { clearTimeout(socketTimer); socketTimer = setTimeout(refresh, 150); };
    socket.on('connect', changed);
    socket.on('notifications:new', changed);
    socket.on('notifications:changed', changed);
    return () => {
      alive.current = false; ++generation.current;
      clearInterval(timer); clearTimeout(socketTimer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('focus', sync);
      socket.disconnect();
    };
  }, [refresh]);

  const mutate = async (operation, update, countDelta) => {
    if (busy.current) return;
    busy.current = true;
    ++generation.current;
    try {
      await operation();
      if (!alive.current) return;
      setItems(update);
      setCount(n => Math.max(0, countDelta === null ? 0 : n + countDelta));
      setError(adminText(false));
      await refresh();
    } catch { if (alive.current) setError(adminText(true)); }
    finally { busy.current = false; }
  };

  const read = id => {
    const n = itemRef.current.find(n => n.id === id);
    if (!n || n.read_at) return;
    return mutate(() => markRead(id), list => list.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n), -1);
  };
  const readAll = () => mutate(markAllRead, list => list.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })), null);
  const remove = id => {
    const n = itemRef.current.find(n => n.id === id);
    return mutate(() => removeNotification(id), list => list.filter(n => n.id !== id), n && !n.read_at ? -1 : 0);
  };
  const loadMore = () => {
    if (loading || busy.current) return;
    pages.current += 1;
    return refresh();
  };
  const close = useCallback(() => setOpen(false), []);
  const label = t('admin.auto.notifications');
  return <>
    <button type="button" onClick={() => { setOpen(true); refresh(); }}
      aria-label={adminText(label === 'admin.auto.notifications' ? (lang === 'ar' ? 'الإشعارات' : 'Notifications') : label)}
      aria-expanded={open} aria-haspopup="dialog"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate hover:bg-raised transition-colors">
      <Bell className="h-5 w-5" />
      {count > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">{count > 9 ? '9+' : count}</span>}
    </button>
    <NotificationDrawer open={open} onClose={close} items={items} unreadCount={count}
      loading={loading} error={error} onRetry={refresh} onMarkRead={read}
      onMarkAllRead={readAll} onRemove={remove} hasMore={hasMore} onLoadMore={loadMore} />
  </>;
}
