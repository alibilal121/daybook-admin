import { adminText, useAdminText } from "../i18n/adminText";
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
  useAdminText();

  const { t } = useLocale();
  const { impersonate } = useAuth()

  if (loading) return <div>{t('admin.auto.loading')}</div>
  if (!users.length) return <div className="text-gray-500">{t('admin.auto.no_users_found')}</div>

  return (
    <div className="bg-white shadow rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{adminText("ID")}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.auto.username')}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.auto.email')}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.auto.role')}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.auto.content_role')}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{adminText("Assigned")}</th>
            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.auto.actions')}</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {users.map((user) => {
            const isMaster = user.id === 1 || user.role === 'admin'
            const isFullAccess = user.role === 'admin' || user.role === 'developer'
            return (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{user.id}</td>
                <td className="px-6 py-4 whitespace-nowrap">{user.username}</td>
                <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={user.role}
                    onChange={(e) => onRoleChange(user.id, e.target.value)}
                    disabled={isMaster}
                    className="border rounded px-2 py-1 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{adminText(o.label)}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <select
                    value={user.content_role || 'none'}
                    onChange={(e) => onContentRoleChange?.(user.id, e.target.value)}
                    disabled={isFullAccess}
                    className="border rounded px-2 py-1 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {CONTENT_ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{adminText(o.label)}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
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
                        {n} {n === 1 ? adminText('item') : adminText('items')}
                      </Link>
                    )
                  })()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <Link to={`/users/${user.id}`} className="text-blue-600 hover:text-blue-800">{t('admin.auto.view')}</Link>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => impersonate(user.id)}
                      className="text-purple-600 hover:text-purple-800"
                    >{adminText(" 🔑 Impersonate ")}</button>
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
