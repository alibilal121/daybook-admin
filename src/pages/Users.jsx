import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext'
import api from '../api/client'
import { toast } from 'react-toastify'
import UserTable from '../components/UserTable'
import { workload } from '../api/assignments'

export default function Users() {
  useAdminText();

  const { t } = useLocale();
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [workloadByUser, setWorkloadByUser] = useState({})

  const fetchUsers = async () => {
    try {
      const [usersRes, wlRes] = await Promise.all([
        api.get('/admin/users'),
        workload().catch(() => []),
      ])
      setUsers(usersRes.data)
      const map = {}
      for (const row of (wlRes || [])) map[row.id] = row
      setWorkloadByUser(map)
    } catch (err) {
      toast.error(adminText('Failed to load users'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleRoleChange = async (userId, role) => {
    try {
      await api.put('/admin/users/role', { userId, role })
      toast.success(adminText('Role updated'))
      fetchUsers()
    } catch (err) {
      toast.error(adminText('Failed to update role'))
    }
  }

  const handleContentRoleChange = async (userId, content_role) => {
    const u = users.find(x => x.id === userId)
    if (!u) return
    try {
      await api.put('/admin/users/role', { userId, role: u.role, content_role })
      toast.success(adminText('Content role updated'))
      fetchUsers()
    } catch (err) {
      toast.error(adminText('Failed to update content role'))
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.users.title'))}</PageTitle>
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 transition"
        >{actionLabel(adminText(" + Add worker "))}</button>
      </div>
      <UserTable
        users={users}
        loading={loading}
        workloadByUser={workloadByUser}
        onRoleChange={handleRoleChange}
        onContentRoleChange={handleContentRoleChange}
      />
      {showAdd && (
        <AddWorkerModal
          onClose={() => setShowAdd(false)}
          onCreated={() => { setShowAdd(false); fetchUsers(); }}
        />
      )}
    </div>
  )
}

function AddWorkerModal({ onClose, onCreated }) {
  useAdminText();

  const { t } = useLocale();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'teacher',
    content_role: 'author',
  })
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!form.username || !form.email || !form.password) {
      return toast.error(adminText('Username, email, and password are required'))
    }
    setSaving(true)
    try {
      await api.post('/admin/users', form)
      toast.success(adminText('Worker created'))
      onCreated()
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to create worker'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="p-5 border-b border-zinc-200">
          <h3 className="font-semibold text-lg">{t('admin.users.addWorker')}</h3>
          <p className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.creates_a_staff_account_that_can_log_in_to_the_admin_panel')}</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.username')}</label>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              placeholder={adminText("sara")}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              placeholder={adminText("sara@erydu.com")}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.password')}</label>
            <input
              type="text"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm font-mono"
              placeholder={adminText("at least 6 chars")}
            />
            <p className="text-[11px] text-zinc-500 mt-1">{t('admin.auto.share_this_with_the_worker_they_can_change_it_after_their_fi')}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.role')}</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              >
                <option value="teacher">{adminText(t('admin.users.teacher'))}</option>
                <option value="developer">{adminText(t('admin.users.developer'))}</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.contentRole')}</label>
              <select
                value={form.content_role}
                onChange={(e) => setForm({ ...form, content_role: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              >
                <option value="author">{adminText(t('admin.users.author'))}</option>
                <option value="reviewer">{adminText(t('admin.users.reviewer'))}</option>
                <option value="publisher">{adminText(t('admin.users.publisher'))}</option>
                <option value="none">{adminText(t('admin.auto.none'))}</option>
              </select>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-zinc-200 flex justify-end gap-2 bg-zinc-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm"
          >{actionLabel(adminText(" Cancel "))}</button>
          <button
            onClick={submit}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40"
          >
            {actionLabel(saving ? adminText('Creating…') : adminText('Create worker'))}
          </button>
        </div>
      </div>
    </div>
  )
}
