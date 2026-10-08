import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

const when = (d) => (d ? new Date(d).toLocaleString() : '');

export default function SupportInbox() {
  const [status, setStatus] = useState('open');
  const [search, setSearch] = useState('');
  const [threads, setThreads] = useState([]);
  const [sel, setSel] = useState(null);
  const [thread, setThread] = useState({ learner_id: null, messages: [] });
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const loadList = () => api.get('/support/admin/threads', { params: { status, search } })
    .then((r) => setThreads(r.data)).catch(() => {});
  const loadThread = (id) => id && api.get(`/support/admin/threads/${id}/messages`)
    .then((r) => setThread(r.data)).catch(() => {});

  useEffect(() => { loadList(); const t = setInterval(loadList, 10000); return () => clearInterval(t); }, [status, search]);
  useEffect(() => { if (!sel) return undefined; loadThread(sel.conversation_id); const t = setInterval(() => loadThread(sel.conversation_id), 5000); return () => clearInterval(t); }, [sel]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [thread.messages.length]);

  const send = async () => {
    if (!text.trim() || !sel) return;
    setSending(true);
    try {
      await api.post(`/support/admin/threads/${sel.conversation_id}/reply`, { body: text.trim() });
      setText(''); loadThread(sel.conversation_id); loadList();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to send'); }
    finally { setSending(false); }
  };

  const setThreadStatus = async (next) => {
    try {
      await api.post(`/support/admin/threads/${sel.conversation_id}/status`, { status: next });
      setSel({ ...sel, status: next }); loadList();
    } catch { toast.error('Failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-extrabold tracking-tight">Support inbox</h2>
        <Link to="/support/settings" className="font-bold underline text-sm">Settings (email, WhatsApp, hours)</Link>
      </div>
      <div className="grid md:grid-cols-[320px_1fr] gap-4">
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="p-3 flex gap-2 border-b border-line">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-2 py-1 border rounded-lg">
              <option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All</option>
            </select>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="flex-1 px-2 py-1 border rounded-lg" />
          </div>
          <div className="max-h-[70vh] overflow-y-auto">
            {threads.length === 0 && <div className="p-4 text-slate text-sm">No conversations.</div>}
            {threads.map((t) => (
              <button key={t.conversation_id} onClick={() => setSel(t)}
                className={`w-full text-start px-4 py-3 border-b border-line hover:bg-zinc-50 ${sel?.conversation_id === t.conversation_id ? 'bg-zinc-100' : ''}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold truncate">{t.username}</span>
                  {t.awaiting_reply ? <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">needs reply</span> : null}
                </div>
                <div className="text-xs text-slate truncate">{t.last_message_preview || '-'}</div>
                <div className="text-[11px] text-slate">{when(t.last_user_message_at || t.last_message_at)}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line flex flex-col min-h-[50vh]">
          {!sel ? <div className="p-6 text-slate">Pick a conversation.</div> : (
            <>
              <div className="p-3 border-b border-line flex items-center justify-between">
                <div><div className="font-bold">{sel.username}</div><div className="text-xs text-slate">{sel.email} · #{sel.user_id}</div></div>
                <button onClick={() => setThreadStatus(sel.status === 'resolved' ? 'open' : 'resolved')} className="text-sm font-bold underline">
                  {sel.status === 'resolved' ? 'Reopen' : 'Mark resolved'}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2 max-h-[55vh]">
                {thread.messages.map((m) => {
                  const mine = m.sender_id !== thread.learner_id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${mine ? 'bg-black text-white' : 'bg-zinc-100'}`}>
                        {m.body}
                        {m.attachment_url && <a href={m.attachment_url} target="_blank" rel="noreferrer" className="block underline text-xs mt-1">attachment</a>}
                        <div className={`text-[10px] mt-1 ${mine ? 'text-zinc-300' : 'text-slate'}`}>{when(m.created_at)}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>
              <div className="p-3 border-t border-line flex gap-2">
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Write a reply as Erydu Support…"
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(); }}
                  className="flex-1 px-3 py-2 border rounded-lg" />
                <button onClick={send} disabled={sending || !text.trim()} className="px-4 rounded-xl bg-black text-white font-bold disabled:opacity-50">Send</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
