import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'
import { toast } from 'react-toastify'

export default function AdminActivity() {
  useAdminText();

  const { t } = useLocale();
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchLogs = async () => {
    try {
      const url = filter === 'all' ? '/admin/admin-activity' : `/admin/admin-activity?action=${filter}`
      const res = await api.get(url)
      setLogs(res.data)
    } catch (err) {
      toast.error(adminText('Failed to load admin activity'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [filter])

  const actionColors = {
    APPROVE: 'bg-green-100 text-green-800',
    REJECT: 'bg-red-100 text-red-800',
    DELETE: 'bg-red-100 text-red-800',
    EDIT: 'bg-yellow-100 text-yellow-800',
    LOGIN: 'bg-blue-100 text-blue-800',
    LOGOUT: 'bg-zinc-100 text-ink',
    SETTINGS: 'bg-purple-100 text-purple-800',
    BULK_APPROVE: 'bg-green-100 text-green-800',
    BULK_REJECT: 'bg-red-100 text-red-800',
    BULK_DELETE: 'bg-red-100 text-red-800',
    EXPORT: 'bg-indigo-100 text-indigo-800',
  }

  const actionIcons = {
    APPROVE: '✅',
    REJECT: '❌',
    DELETE: '🗑️',
    EDIT: '✏️',
    LOGIN: '🔐',
    LOGOUT: '🚪',
    SETTINGS: '⚙️',
    BULK_APPROVE: '✅',
    BULK_REJECT: '❌',
    BULK_DELETE: '🗑️',
    EXPORT: '📊',
  }

  if (loading) return <div className="text-center py-8">{t('admin.auto.loading_activity_logs')}</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.admin_activity_log'))}</PageTitle>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">{adminText(t('admin.auto.all_actions'))}</option>
            <option value="APPROVE">{adminText("✅ Approve")}</option>
            <option value="REJECT">{adminText("❌ Reject")}</option>
            <option value="DELETE">{adminText("🗑️ Delete")}</option>
            <option value="EDIT">{adminText("✏️ Edit")}</option>
            <option value="LOGIN">{adminText("🔐 Login")}</option>
            <option value="LOGOUT">{adminText("🚪 Logout")}</option>
            <option value="SETTINGS">{adminText("⚙️ Settings")}</option>
            <option value="EXPORT">{adminText("📊 Export")}</option>
          </select>
        </div>
      </div>

      {logs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-12 text-center text-slate">{t('admin.auto.no_admin_activity_found')}</div>
      ) : (
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.admin')}</th>
                  <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.action')}</th>
                  <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.details')}</th>
                  <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.target')}</th>
                  <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.timestamp')}</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {logs.map((log, index) => (
                  <tr key={index} className="hover:bg-zinc-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ink">
                      <span className="font-medium">{log.admin_email || log.admin_id}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${actionColors[log.action] || 'bg-zinc-100 text-ink'}`}>
                        {actionIcons[log.action] || '📌'} {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate max-w-xs truncate">
                      {log.details ? Object.entries(log.details).map(([k, v]) => `${k}: ${v}`).join(', ') : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate">
                      {log.target_type || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
