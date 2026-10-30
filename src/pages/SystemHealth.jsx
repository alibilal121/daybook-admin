import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'
import { toast } from 'react-toastify'

export default function SystemHealth() {
  useAdminText();

  const { t } = useLocale();
  const [health, setHealth] = useState({
    api: false,
    database: false,
    uptime: 0,
    memory: 0,
    version: 'unknown'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await api.get('/admin/health')
        setHealth({
          api: true,
          database: res.data.database || true,
          uptime: res.data.uptime || 0,
          memory: res.data.memory || 0,
          version: res.data.version || '1.0.0'
        })
      } catch (err) {
        toast.error(adminText('Failed to fetch system health'))
        setHealth({ ...health, api: false })
      } finally {
        setLoading(false)
      }
    }
    checkHealth()
  }, [])

  if (loading) return <div className="text-center py-8">{t('admin.auto.checking_system_health')}</div>

  return (
    <div>
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.auto.system_health'))}</PageTitle>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-line p-6">
          <h3 className="text-slate text-sm">{t('admin.auto.api_status')}</h3>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${health.api ? 'bg-green-500' : 'bg-red-500'}`}></span>
            <span className="text-xl font-semibold">{health.api ? adminText('Online') : adminText('Offline')}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-6">
          <h3 className="text-slate text-sm">{t('admin.auto.database')}</h3>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${health.database ? 'bg-green-500' : 'bg-red-500'}`}></span>
            <span className="text-xl font-semibold">{health.database ? adminText('Connected') : adminText('Disconnected')}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-6">
          <h3 className="text-slate text-sm">{t('admin.auto.uptime')}</h3>
          <p className="text-xl font-semibold">{Math.floor(health.uptime / 3600)}h {Math.floor((health.uptime % 3600) / 60)}m</p>
        </div>
        <div className="bg-white rounded-2xl border border-line p-6">
          <h3 className="text-slate text-sm">{t('admin.auto.memory_usage')}</h3>
          <p className="text-xl font-semibold">{health.memory}{adminText(" MB")}</p>
        </div>
        <div className="bg-white rounded-2xl border border-line p-6">
          <h3 className="text-slate text-sm">{t('admin.auto.api_version')}</h3>
          <p className="text-xl font-semibold">{health.version}</p>
        </div>
      </div>
    </div>
  )
}
