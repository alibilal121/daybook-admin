import { useState, useEffect } from 'react'
import { useLocale } from '../contexts/LocaleContext'
import api from '../api/client'
import { toast } from 'react-toastify'
import UserTable from '../components/UserTable'
import { workload } from '../api/assignments'
import { Plus, RefreshCw, Search, Users as UsersIcon } from 'lucide-react'
import useAdminCopy from '../hooks/useAdminCopy'
import { Button, EmptyState, Input, PageHeader, Select } from '../components/ui'
import { ErrorState, LoadingState, Pagination } from '../components/ui/ListStates'
import { filterUsers, paginate } from '../lib/adminLists'

export default function Users() {
  const { t } = useLocale();
  const copy = useAdminCopy();
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState(false)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [workloadByUser, setWorkloadByUser] = useState({})

  const fetchUsers = async () => {
    setLoading(true)
    setError(false)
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
      setError(true)
      toast.error('Failed to load users')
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
      toast.success('Role updated')
      fetchUsers()
    } catch (err) {
      toast.error('Failed to update role')
    }
  }

  const handleContentRoleChange = async (userId, content_role) => {
    const u = users.find(x => x.id === userId)
    if (!u) return
    try {
      await api.put('/admin/users/role', { userId, role: u.role, content_role })
      toast.success('Content role updated')
      fetchUsers()
    } catch (err) {
      toast.error('Failed to update content role')
    }
  }

  const filtered = filterUsers(users, query, roleFilter)
  const pagination = paginate(filtered, page)

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title={t('admin.users.title')} description={copy('admin.redesign.usersDescription')}
        actions={<>
          <Button variant="secondary" onClick={fetchUsers} disabled={loading}>
            <RefreshCw aria-hidden="true" className="h-4 w-4" />{copy('admin.redesign.refresh')}
          </Button>
          <Button onClick={() => setShowAdd(true)}>
            <Plus aria-hidden="true" className="h-4 w-4" />{copy('admin.redesign.addWorker')}
          </Button>
        </>} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-zinc-400" />
          <Input value={query} onChange={event => { setQuery(event.target.value); setPage(1); }}
            className="ps-9" aria-label={copy('admin.redesign.searchUsers')} placeholder={copy('admin.redesign.searchUsers')} />
        </div>
        <Select value={roleFilter} onChange={event => { setRoleFilter(event.target.value); setPage(1); }}
          aria-label={copy('admin.redesign.allRoles')}>
          <option value="">{copy('admin.redesign.allRoles')}</option>
          {['user', 'teacher', 'developer', 'admin'].map(role => <option key={role} value={role}>{copy(`admin.redesign.${role}`)}</option>)}
        </Select>
      </div>
      {loading ? <LoadingState /> : error ? <ErrorState onRetry={fetchUsers} /> :
        filtered.length === 0 ? <EmptyState icon={UsersIcon} title={copy('admin.redesign.noUsers')}
          description={copy('admin.redesign.noUsersDescription')} /> :
        <UserTable users={pagination.rows} loading={false} workloadByUser={workloadByUser}
          onRoleChange={handleRoleChange} onContentRoleChange={handleContentRoleChange} />}
      {!loading && !error && <Pagination page={pagination.page} totalPages={pagination.totalPages}
        count={filtered.length} onPageChange={setPage} />}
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
      return toast.error('Username, email, and password are required')
    }
    setSaving(true)
    try {
      await api.post('/admin/users', form)
      toast.success('Worker created')
      onCreated()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create worker')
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
              placeholder="sara"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              placeholder="sara@erydu.com"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.password')}</label>
            <input
              type="text"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm font-mono"
              placeholder="at least 6 chars"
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
                <option value="teacher">{t('admin.users.teacher')}</option>
                <option value="developer">{t('admin.users.developer')}</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.users.contentRole')}</label>
              <select
                value={form.content_role}
                onChange={(e) => setForm({ ...form, content_role: e.target.value })}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              >
                <option value="author">{t('admin.users.author')}</option>
                <option value="reviewer">{t('admin.users.reviewer')}</option>
                <option value="publisher">{t('admin.users.publisher')}</option>
                <option value="none">{t('admin.auto.none')}</option>
              </select>
            </div>
          </div>
        </div>
        <div className="p-4 border-t border-zinc-200 flex justify-end gap-2 bg-zinc-50 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40"
          >
            {saving ? 'Creating…' : 'Create worker'}
          </button>
        </div>
      </div>
    </div>
  )
}
