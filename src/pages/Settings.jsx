import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import { useState } from 'react'
import { useLocale } from '../contexts/LocaleContext';
import { useAuth } from '../contexts/AuthContext'
import api from '../api/client'
import { toast } from 'react-toastify'

export default function Settings() {
  useAdminText();

  const { t } = useLocale();
  const { user, logout } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error(adminText('Passwords do not match'))
      return
    }
    if (newPassword.length < 6) {
      toast.error(adminText('Password must be at least 6 characters'))
      return
    }
    setLoading(true)
    try {
      await api.post('/admin/change-password', {
        currentPassword,
        newPassword
      })
      toast.success(adminText('Password changed successfully! Please login again.'))
      logout()
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to change password'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.settings.title'))}</PageTitle>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">{t('admin.settings.changePassword')}</h3>
          <form onSubmit={handlePasswordChange}>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">{t('admin.settings.currentPassword')}</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">{t('admin.settings.newPassword')}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">{t('admin.settings.confirmPassword')}</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {actionLabel(loading ? adminText('Changing...') : adminText('Change Password'))}
            </button>
          </form>
        </div>
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">{t('admin.settings.accountInfo')}</h3>
          <p><strong>{t('admin.settings.username')}:</strong> {user?.username}</p>
          <p><strong>{t('admin.settings.email')}:</strong> {user?.email}</p>
          <p><strong>{t('admin.settings.role')}:</strong> {user?.role}</p>
          <p><strong>{t('admin.settings.adminSince')}:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
          <hr className="my-4" />
          <h4 className="font-semibold mb-2">{t('admin.settings.systemInfo')}</h4>
          <p className="text-sm text-slate">{adminText("API: ")}{import.meta.env.VITE_API_URL || adminText('Not set')}</p>
        </div>
      </div>
    </div>
  )
}
