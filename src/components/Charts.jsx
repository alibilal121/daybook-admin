import { adminText, useAdminText } from "../i18n/adminText";
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'
import { toast } from 'react-toastify'

export default function Charts() {
  useAdminText();

  const { t } = useLocale();
  const [period, setPeriod] = useState('week')
  const [data, setData] = useState({ users: [], widgets: [], points: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await api.get(`/admin/analytics/charts?period=${period}`)
        setData(res.data)
      } catch (err) {
        toast.error(adminText('Failed to load chart data'))
      } finally {
        setLoading(false)
      }
    }
    fetchChartData()
  }, [period])

  if (loading) return <div className="text-center py-4">{t('admin.auto.loading_charts')}</div>

  const maxValue = Math.max(
    ...data.users.map(d => d.value || 0),
    ...data.widgets.map(d => d.value || 0),
    ...data.points.map(d => d.value || 0),
    10
  )

  const chartHeight = 120

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">{t('admin.auto.growth_trends')}</h3>
        <div className="flex gap-2">
          {['week', 'month', 'year'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-lg text-sm ${period === p ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { key: 'users', label: 'New Users', color: 'bg-blue-500' },
          { key: 'widgets', label: 'Widget Installs', color: 'bg-green-500' },
          { key: 'points', label: 'Points Earned', color: 'bg-purple-500' },
        ].map((chart) => (
          <div key={chart.key} className="bg-white rounded-lg shadow p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-600">{adminText(chart.label)}</span>
              <span className="text-xs text-gray-400">{adminText("Total: ")}{data[chart.key].reduce((sum, d) => sum + (d.value || 0), 0)}</span>
            </div>
            <div className="flex items-end h-24 gap-1">
              {data[chart.key].map((item, idx) => {
                const height = maxValue > 0 ? (item.value / maxValue) * chartHeight : 0
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center">
                    <div
                      className={`${chart.color} rounded-sm transition-all duration-300 hover:opacity-80`}
                      style={{ height: Math.max(height, 2) + 'px', width: '80%' }}
                      title={adminText(`${item.date}: ${item.value}`)}
                    ></div>
                    <span className="text-[8px] text-gray-400 mt-1 truncate w-full text-center">
                      {item.date?.slice(5) || ''}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
