import { Link } from 'react-router-dom'
import { useLocale } from '../contexts/LocaleContext';
import { useAuth } from '../contexts/AuthContext'

const ROLE_OPTIONS = [
  { value: 'user',      label: 'User' },
  { value: 'teacher',   label: 'Teacher (worker)' },
  { value: 'admin',     label: 'Admin' },
  { value: 'developer', label: 'Developer' },
]

const CONTENT_ROLE_OPTIONS = [
  { value: 'none',      label: 'None' },
  { value: 'author',    label: 'Author — create drafts' },
  { value: 'reviewer',  label: 'Reviewer — approve drafts' },
  { value: 'publisher', label: 'Publisher — publish live' },
]

export default function UserTable({ users, loading, workloadByUser = {}, onRoleChange, onContentRoleChange }) {
  const { t } = useLocale();
  const { impersonate } = useAuth()

  if (loading) return <div>{t('admin.auto.loading')}</div>
  if (!users.length) return <div className="text-zinc-500">{t('admin.auto.no_users_found')}</div>

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-zinc-200 text-sm">
        <thead className="bg-zinc-50">
          <tr>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">ID</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">{t('admin.auto.username')}</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">{t('admin.auto.email')}</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">{t('admin.auto.role')}</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">{t('admin.auto.content_role')}</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">Assigned</th>
            <th scope="col" className="px-4 py-3 text-start text-xs font-medium text-zinc-500 uppercase tracking-wider">{t('admin.auto.actions')}</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-zinc-100">
          {users.map((user) => {
            const isMaster = user.id === 1 || user.role === 'admin'
            const isFullAccess = user.role === 'admin' || user.role === 'developer'
            return (
              <tr key={user.id} className="hover:bg-zinc-50">
                <td className="px-4 py-4 whitespace-nowrap text-sm">{user.id}</td>
                <td className="px-4 py-4 whitespace-nowrap">{user.username}</td>
                <td className="px-4 py-4 whitespace-nowrap">{user.email}</td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <select
                    aria-label={`${t('admin.auto.role')}: ${user.username}`}
                    value={user.role}
                    onChange={(e) => onRoleChange(user.id, e.target.value)}
                    disabled={isMaster}
                    className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <select
                    aria-label={`${t('admin.auto.content_role')}: ${user.username}`}
                    value={user.content_role || 'none'}
                    onChange={(e) => onContentRoleChange?.(user.id, e.target.value)}
                    disabled={isFullAccess}
                    className="h-9 rounded-lg border border-zinc-200 bg-white px-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {CONTENT_ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {(() => {
                    const wl = workloadByUser[user.id]
                    const n = wl?.assignment_count ?? 0
                    return (
                      <Link
                        to={`/users/${user.id}`}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          n > 0
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                        }`}
                      >
                        {n} {n === 1 ? 'item' : 'items'}
                      </Link>
                    )
                  })()}
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm">
                  <Link to={`/users/${user.id}`} className="text-blue-600 hover:text-blue-800">{t('admin.auto.view')}</Link>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => impersonate(user.id)}
                      className="ms-3 rounded text-purple-600 hover:text-purple-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
                    >
                      🔑 Impersonate
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
