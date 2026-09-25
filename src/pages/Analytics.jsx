import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import api from '../api/client'

export default function Analytics() {
  const { t } = useLocale();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWidgets: 0,
    totalSubmissions: 0,
    totalPoints: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch all stats in parallel
        const usersRes = await api.get('/admin/users')

        setStats({
          totalUsers: usersRes.data?.length || 0,
          totalPoints: 0, // Add a dedicated endpoint for total points later
        })
      } catch (err) {
        console.error('Failed to fetch analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return <div className="text-center py-8">{t('admin.auto.loading_analytics')}</div>

  const cards = [
    { label: 'Total Users', value: stats.totalUsers, icon: '👤', color: 'bg-blue-500' },
    { label: 'Total Points Earned', value: stats.totalPoints, icon: '⭐', color: 'bg-purple-500' },
  ]

  return (
    <div>
      <h2 className="text-2xl font-extrabold tracking-tight mb-6">{t('admin.auto.analytics')}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-line p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate text-sm">{card.label}</p>
                <p className="text-2xl font-extrabold tracking-tight">{card.value}</p>
              </div>
              <div className={`${card.color} text-white rounded-full w-12 h-12 flex items-center justify-center text-2xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 bg-white rounded-2xl border border-line p-6">
        <h3 className="text-lg font-semibold mb-4">{t('admin.auto.growth_trends')}</h3>
        <p className="text-slate">{t('admin.auto.chart_components_coming_soon')}</p>
      </div>
    </div>
  )
}
