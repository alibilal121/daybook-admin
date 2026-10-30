import { adminText, useAdminText } from "../i18n/adminText";
import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../api/client'
import { toast } from 'react-toastify'
import { User, Trash2, Layers } from 'lucide-react'
import InlineAssignmentPanel from '../components/InlineAssignmentPanel'
import { listByUser, unassign } from '../api/assignments'

export default function UserDetail() {
  useAdminText();

  const { userId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [assignments, setAssignments] = useState([])

  const loadUser = async () => {
    try {
      const [userRes, asgRes] = await Promise.all([
        api.get(`/admin/users/${userId}`),
        listByUser(userId).catch(() => []),
      ])
      setUser(userRes.data)
      setAssignments(asgRes || [])
    } catch (err) {
      toast.error(adminText('Failed to load user data'))
      navigate('/users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { if (userId) loadUser() }, [userId])

  const handleUnassign = async (id) => {
    if (!confirm(adminText('Remove this assignment?'))) return
    try {
      await unassign(id)
      toast.success(adminText('Removed'))
      loadUser()
    } catch (err) {
      toast.error(adminText('Failed to remove'))
    }
  }

  if (loading) return <div className="text-center py-12 text-zinc-400 text-sm">{adminText("Loading…")}</div>
  if (!user) return <div className="text-center py-12 text-red-500">{adminText("User not found")}</div>

  return (
    <div className="max-w-6xl">
      <div className="mb-5 flex items-center gap-2 text-sm text-zinc-500">
        <Link to="/users" className="hover:text-zinc-800">{adminText("Users")}</Link>
        <span>/</span>
        <span className="text-zinc-800 font-medium">{user.username}</span>
      </div>

      {/* Header card */}
      <div className="bg-white rounded-xl border border-zinc-200 p-4 mb-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 shrink-0">
          <User size={22} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-zinc-900 text-lg truncate">{user.username}</div>
          <div className="text-sm text-zinc-500 truncate">{user.email}</div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="px-2 py-0.5 text-xs rounded-full bg-zinc-100 text-zinc-700 font-medium">
            {adminText(user.role)}
          </span>
          {user.content_role && user.content_role !== 'none' && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-50 text-emerald-700 font-medium">
              {user.content_role}
            </span>
          )}
        </div>
      </div>

      {/* Two-column layout: current assignments (left) + inline picker (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: current assignments */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Layers size={15} className="text-zinc-400" />
            <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{adminText(" Current assignments (")}{assignments.length})
            </h3>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            {assignments.length === 0 ? (
              <div className="text-center py-10 text-zinc-400 text-sm px-4">{adminText(" Nothing yet. Use the picker on the right to add the first one. ")}</div>
            ) : (
              <ul>
                {assignments.map(a => (
                  <li key={a.id} className="border-b border-zinc-100 last:border-0 p-4 flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-zinc-800 truncate">
                        {a.content_label || <span className="text-zinc-400 italic">{a.content_id}</span>}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-1 flex flex-wrap gap-1">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">{a.content_type}</span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">{adminText(a.role)}</span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                          {a.scope === 'descendants' ? adminText('whole subtree') : adminText('this item only')}
                        </span>
                      </div>
                      {a.note && (
                        <div className="text-[11px] text-zinc-400 italic mt-1">"{a.note}"</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleUnassign(a.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 shrink-0"
                      title={adminText("Remove assignment")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT: inline picker — no modal */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Layers size={15} className="text-zinc-400" />
            <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{adminText(" Give a new rule ")}</h3>
          </div>
          <InlineAssignmentPanel userId={parseInt(userId)} onCreated={loadUser} />
        </div>
      </div>
    </div>
  )
}
