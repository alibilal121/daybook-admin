import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Paperclip } from 'lucide-react';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Avatar, Badge, Skeleton } from '../ui';

const fmtTime = (iso) => (iso ? new Date(iso).toLocaleString() : '');

/** Names for the list/title: "ali ↔ bilal" for a 1:1 chat, the group title otherwise. */
export function conversationName(conv) {
  if (conv?.title) return conv.title;
  const names = (conv?.members || []).map(m => m.username).filter(Boolean);
  return names.length ? names.join(' ↔ ') : null;
}

/**
 * Read-only view of one conversation for admins: who is in it (each name opens the user's
 * profile) and the whole thread, oldest first. Deleting / banning stays on "Search messages".
 */
export default function ConversationViewer({ convId, onClose }) {
  useAdminText();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const endRef = useRef(null);

  useEffect(() => {
    if (!convId) return undefined;
    let alive = true;
    setLoading(true);
    setData(null);
    api.get(`/admin/chat/conversations/${convId}`)
      .then(r => { if (alive) setData(r.data); })
      .catch(e => toast.error(adminText(e.response?.status === 404 ? 'Conversation not found' : 'Failed to load the conversation')))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [convId]);

  useEffect(() => {
    if (!convId) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [convId, onClose]);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [data]);

  if (!convId) return null;

  const conv = data?.conversation;
  const members = data?.members || [];
  const active = members.filter(m => !m.left_at);
  const title = conv?.title || (active.length ? active.map(m => m.username).join(' ↔ ') : `Conversation #${convId}`);
  const messages = data?.messages || [];

  return (
    <>
      <div className="fixed inset-0 z-50 bg-zinc-900/40" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-[55] flex w-full max-w-lg flex-col bg-white shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-zinc-900">{title}</h2>
            <p className="text-xs text-zinc-500">
              #{convId} · {conv?.type === 'group' ? adminText('Group') : adminText('Direct')} · {messages.length}{adminText(" message")}{messages.length === 1 ? '' : 's'}{adminText(" shown ")}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={adminText("Close")} className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        {members.length > 0 && (
          <div className="border-b border-zinc-100 px-5 py-3">
            <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">{adminText("Who is in this chat")}</div>
            <ul className="flex flex-wrap gap-2">
              {members.map(m => (
                <li key={m.id}>
                  <Link
                    to={`/users/${m.id}`}
                    onClick={onClose}
                    className={`flex items-center gap-2 rounded-full border border-zinc-200 py-1 pl-1 pr-3 text-xs hover:bg-zinc-50 ${m.left_at ? 'opacity-60' : ''}`}
                    title={adminText(m.email || '')}
                  >
                    <Avatar name={m.username || '?'} size="sm" />
                    <span className="font-medium text-zinc-800">{m.username}</span>
                    {m.role === 'owner' && <Badge tone="amber">{adminText("Owner")}</Badge>}
                    {m.left_at && <span className="text-zinc-400">{adminText("left")}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto bg-zinc-50/60 px-5 py-4">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="space-y-1.5"><Skeleton className="h-3 w-24" /><Skeleton className="h-8 w-56" /></div>
            ))
          ) : messages.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-400">{adminText("No messages in this conversation yet.")}</div>
          ) : (
            messages.map(m => (
              <div key={m.id} className="flex items-start gap-2">
                <Avatar name={m.sender_username || '?'} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <Link to={`/users/${m.sender_id}`} onClick={onClose} className="text-xs font-semibold text-zinc-900 hover:underline">
                      {m.sender_username || `${adminText("user ")}${m.sender_id}`}
                    </Link>
                    <span className="text-[11px] text-zinc-400">{fmtTime(m.created_at)}</span>
                  </div>
                  <div className="mt-0.5 inline-block max-w-full whitespace-pre-wrap break-words rounded-xl rounded-tl-sm border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-800">
                    {m.body || (m.attachment_url ? '' : '—')}
                    {m.attachment_url && (
                      <a href={m.attachment_url} target="_blank" rel="noreferrer" className="mt-1 flex items-center gap-1 text-xs text-emerald-700 hover:underline">
                        <Paperclip className="h-3 w-3" />{m.attachment_type || adminText('attachment')}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>
      </aside>
    </>
  );
}
