import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useMemo, useState } from 'react'
import { useLocale } from '../contexts/LocaleContext'
import { toast } from 'react-toastify'
import { ChevronRight, X, Loader2, Check } from 'lucide-react'
import { TREES, ROLE_OPTIONS, browse, assign } from '../api/assignments'

/**
 * AssignmentPicker
 *   Props:
 *     userId       — who gets the assignment
 *     onClose
 *     onCreated    — called after successful POST
 *     initialTree  — 'school' | 'course' | 'marketplace' (optional)
 */
export default function AssignmentPicker({ userId, onClose, onCreated, initialTree }) {
  useAdminText();

  const { t } = useLocale()
  const [treeKey, setTreeKey] = useState(initialTree || 'school')
  const tree = TREES[treeKey]

  // Breadcrumb of { type, label, id, name } — one entry per drilled level
  const [path, setPath] = useState([])
  // Current level children from the server
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  // Where we'd land if user clicks "Assign now"
  const [atStep, setAtStep] = useState(0)   // index into tree.steps
  const [role, setRole] = useState('owner')
  const [scope, setScope] = useState('descendants')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  // Reset path whenever tree changes
  useEffect(() => {
    setPath([])
    setAtStep(0)
  }, [treeKey])

  // Load children at current level
  useEffect(() => {
    let cancelled = false
    const step = tree.steps[atStep]
    if (!step) return
    setLoading(true)
    const parentId = path.length > 0 ? path[path.length - 1].id : null
    browse(step.type, parentId)
      .then(rows => { if (!cancelled) setItems(rows || []) })
      .catch(err => { if (!cancelled) toast.error(adminText(err.response?.data?.error || 'Browse failed')) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [treeKey, atStep, path])

  const currentStep  = tree.steps[atStep]
  const canAssign    = path.length > 0
  const leafReached  = atStep >= tree.steps.length - 1

  // Clicking a child: enter it. Move to next step automatically.
  const drillInto = (item) => {
    const nextPath = [...path, { type: currentStep.type, id: item.id, name: item.label }]
    setPath(nextPath)
    if (!leafReached) setAtStep(atStep + 1)
    // if leafReached, keep atStep same but path grows; items no longer relevant
    if (leafReached) setItems([])
  }

  // Go back one level
  const back = () => {
    if (path.length === 0) return
    setPath(path.slice(0, -1))
    setAtStep(Math.max(0, atStep - 1))
  }

  // Pick the current node in path without drilling further
  const pickHere = () => { /* nothing — the last path item is already "here" */ }

  const save = async () => {
    if (!canAssign) return
    const picked = path[path.length - 1]
    setSaving(true)
    try {
      await assign({
        user_id: userId,
        content_type: picked.type,
        content_id: picked.id,
        role,
        scope,
        note: note || undefined,
      })
      toast.success(adminText('Assigned'))
      onCreated?.()
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to assign'))
    } finally {
      setSaving(false)
    }
  }

  const lastPicked = path[path.length - 1]

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="p-5 border-b border-zinc-200 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">{adminText("Assign content")}</h3>
            <p className="text-xs text-zinc-500 mt-0.5">{adminText(" Pick any node — a whole subject, a single book, a unit, or one lesson. ")}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-[260px_1fr]">

          {/* Left: tree selector */}
          <div className="border-e border-zinc-200 p-4 space-y-1 bg-zinc-50/40">
            <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest px-2 mb-2">{adminText("Tree")}</div>
            {Object.entries(TREES).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setTreeKey(key)}
                className={`w-full text-start px-3 py-2 rounded-lg text-sm transition-colors ${
                  treeKey === key
                    ? 'bg-emerald-50 text-emerald-800 font-medium border border-emerald-200'
                    : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                {adminText(val.label)}
              </button>
            ))}
          </div>

          {/* Right: drilldown */}
          <div className="flex flex-col overflow-hidden">

            {/* Breadcrumb + back */}
            <div className="p-4 border-b border-zinc-200 flex items-center gap-2 flex-wrap">
              <button
                onClick={back}
                disabled={path.length === 0}
                className="text-xs px-2 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40"
              >{adminText(" ← Back ")}</button>
              {path.length === 0 ? (
                <span className="text-xs text-zinc-500">{adminText("Choose a ")}{tree.steps[0].label.toLowerCase()}</span>
              ) : (
                path.map((p, i) => (
                  <span key={i} className="text-xs text-zinc-700">
                    {i > 0 && <ChevronRight size={12} className="inline -mt-0.5 mx-1 text-zinc-400" />}
                    <span className="font-medium">{p.name}</span>
                  </span>
                ))
              )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-2">
              {loading ? (
                <div className="flex items-center justify-center py-12 text-zinc-400 text-sm">
                  <Loader2 size={16} className="animate-spin mr-2" />{adminText(" Loading… ")}</div>
              ) : items.length === 0 ? (
                <div className="text-center text-zinc-400 text-sm py-12">
                  {path.length === 0 ? adminText('Nothing to pick from this tree.') : adminText('No children — you can assign at this level.')}
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {items.map(it => (
                    <li key={it.id}>
                      <button
                        onClick={() => drillInto(it)}
                        className="w-full text-start px-3 py-2 rounded-lg hover:bg-zinc-50 flex items-center justify-between group"
                      >
                        <span className="text-sm text-zinc-800">{adminText(it.label)}</span>
                        <ChevronRight size={14} className="text-zinc-300 group-hover:text-zinc-500" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Bottom: assignment options */}
        <div className="border-t border-zinc-200 p-4 bg-zinc-50/60 space-y-3">
          {!canAssign ? (
            <p className="text-xs text-zinc-500 text-center py-2">{adminText(" Drill into any node, then set role + scope below. ")}</p>
          ) : (
            <>
              <div className="flex items-center gap-2 text-sm">
                <Check size={14} className="text-emerald-600" />
                <span className="text-zinc-700">{adminText("Assigning:")}</span>
                <span className="font-medium text-zinc-900">
                  {lastPicked.name}
                </span>
                <span className="text-xs text-zinc-400">({adminText(lastPicked.type)})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Role")}</label>
                  <select
                    value={role}
                    onChange={e => setRole(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white"
                  >
                    {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{adminText(o.label)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Scope")}</label>
                  <select
                    value={scope}
                    onChange={e => setScope(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white"
                  >
                    <option value="descendants">{adminText("This node and everything under it")}</option>
                    <option value="self">{adminText("Only this node")}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Note (optional)")}</label>
                  <input
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder={adminText("e.g. Term 1 only")}
                    className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm">{adminText(" Cancel ")}</button>
          <button
            onClick={save}
            disabled={!canAssign || saving}
            className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40 inline-flex items-center gap-2"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? adminText('Assigning…') : adminText('Assign')}
          </button>
        </div>
      </div>
    </div>
  )
}
