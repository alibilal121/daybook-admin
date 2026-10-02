import { PageTitle } from '../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { MessagesSquare, Send, Flame, Users, ClipboardList, Search, Ban } from 'lucide-react';

export default function ChatStats() {
  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/chat/stats')
      .then(r => setStats(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-12 text-zinc-400">Loading…</div>;

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h1">Chat Moderation</PageTitle>
        <p className="text-sm text-slate">{t('admin.auto.monitor_and_moderate_all_user_conversations')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <KPI icon={MessagesSquare} label={t('admin.auto.conversations')} value={stats.totalConversations} color="bg-blue-50 text-blue-700" />
        <KPI icon={Send} label={t('admin.auto.total_messages')} value={stats.totalMessages} color="bg-purple-50 text-purple-700" />
        <KPI icon={Flame} label={t('admin.auto.messages_today')} value={stats.messagesToday} color="bg-amber-50 text-amber-700" />
        <KPI icon={Users} label={t('admin.auto.active_24h')} value={stats.activeUsers24h} color="bg-green-50 text-green-700" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/chat/conversations" className="card hover:shadow-md p-5 transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><ClipboardList size={20} /></div>
          <div className="font-semibold">{t('admin.auto.conversations')}</div>
          <div className="text-xs text-slate">{t('admin.auto.browse_all_chats')}</div>
        </Link>
        <Link to="/chat/messages" className="card hover:shadow-md p-5 transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700"><Search size={20} /></div>
          <div className="font-semibold">{t('admin.auto.search_messages')}</div>
          <div className="text-xs text-slate">{t('admin.auto.find_moderate_content')}</div>
        </Link>
        <Link to="/chat/bans" className="card hover:shadow-md p-5 transition">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700"><Ban size={20} /></div>
          <div className="font-semibold">{t('admin.auto.banned_users')}</div>
          <div className="text-xs text-slate">{stats.bannedUsers} banned</div>
        </Link>
        <Link to="/users" className="card hover:shadow-md p-5 transition">
          <div className="text-3xl mb-2">👤</div>
          <div className="font-semibold">{t('admin.auto.all_users')}</div>
          <div className="text-xs text-slate">{t('admin.auto.user_management')}</div>
        </Link>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, color }) {
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="text-2xl mb-1"><Icon size={18} strokeWidth={2} /></div>
      <div className="text-2xl font-extrabold tracking-tight">{value ?? 0}</div>
      <div className="text-xs opacity-80">{label}</div>
    </div>
  );
}
