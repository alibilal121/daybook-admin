import { useState } from 'react';
export function avatarSource(value) {
  if (typeof value !== 'string' || !value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('/')) return 'https://realtime.erydu.com' + value;
  return null;
}
export default function AccountAvatar({ user, size = 32, className = '' }) {
  const [failed, setFailed] = useState(null);
  const raw = user?.avatar || user?.avatar_url || user?.avatarUrl;
  const source = avatarSource(raw);
  const name = user?.username || user?.name || 'A';
  const initials = name.trim().split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(s => [...s][0]).join('').toUpperCase() || 'A';
  return <span aria-hidden="true" className={'admin-account-avatar ' + className} style={{ width: size, height: size, fontSize: Math.max(12, size * .32) }}>
    {source && failed !== source
      ? <img src={source} alt="" onError={() => setFailed(source)} />
      : !source && typeof raw === 'string' && /\p{Extended_Pictographic}/u.test(raw)
        ? <span>{raw}</span> : <span>{initials}</span>}
  </span>;
}
