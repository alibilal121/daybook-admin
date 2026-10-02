import { PageTitle } from '../components/ui';
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'
import { toast } from 'react-toastify'

export default function ActivityLog() {
  const { t } = useLocale();
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchLogs = async () => {
    try {
      const res = await api.get('/admin/activity')
      setLogs(res.data)
    } catch (err) {
      toast.error('Failed to load activity logs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  if (loading) return <div className="text-center py-8">{t('admin.auto.loading')}</div>
  if (!logs.length) return <div className="text-center py-8 text-slate">{t('admin.auto.no_activity_logs_found')}</div>

  return (
    <div>
      <PageTitle as="h2" className="mb-6">{t('admin.auto.activity_log')}</PageTitle>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.user')}</th>
                <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.action')}</th>
                <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.details')}</th>
                <th className="px-6 py-3 text-start text-xs font-medium text-slate uppercase tracking-wider">{t('admin.auto.timestamp')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {logs.map((log, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ink">{log.username || ('User #' + log.user_id) || 'System'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate max-w-xs truncate">
                    {log.details ? JSON.stringify(log.details) : '-'}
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
    </div>
  )
}
