import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import {
  ChevronRight, Loader2, Check, AlertTriangle, X,
  GraduationCap, Library, ShoppingBag, BookOpen,
} from 'lucide-react'
import { TREES, ROLE_OPTIONS, browse, assign } from '../api/assignments'

export default function InlineAssignmentPanel({ userId, onCreated }) {
  useAdminText();

  const [treeKey, setTreeKey] = useState('school')
  const tree = TREES[treeKey]

  const [path, setPath] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)

  const [atStep, setAtStep] = useState(0)
  const [role, setRole] = useState('owner')
  const [scope, setScope] = useState('descendants')
  const [note, setNote] = useState('')

  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setPath([])
    setAtStep(0)
    setConfirming(false)
  }, [treeKey])

  useEffect(() => {
    let cancelled = false
    const step = tree.steps[atStep]
    if (!step) return
    setLoading(true)
    const parentId = path.length > 0 ? path[path.length - 1].id : null
    browse(step.type, parentId)
      .then(rows => { if (!cancelled) setItems(rows || []) })
      .catch(() => { if (!cancelled) setItems([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [treeKey, atStep, path])

  const currentStep = tree.steps[atStep]
  const leafReached = atStep >= tree.steps.length - 1
  const lastPicked = path[path.length - 1]
  const canAssign = path.length > 0

  const drillInto = (item) => {
    const next = [...path, { type: currentStep.type, id: item.id, name: item.label }]
    setPath(next)
    setConfirming(false)
    if (!leafReached) setAtStep(atStep + 1)
    else setItems([])
  }

  const back = () => {
    if (path.length === 0) return
    setPath(path.slice(0, -1))
    setAtStep(Math.max(0, atStep - 1))
    setConfirming(false)
  }

  const reset = () => {
    setPath([])
    setAtStep(0)
    setRole('owner')
    setScope('descendants')
    setNote('')
    setConfirming(false)
  }

  const doSave = async () => {
    if (!lastPicked) return
    setSaving(true)
    try {
      await assign({
        user_id: userId,
        content_type: lastPicked.type,
        content_id: lastPicked.id,
        role,
        scope,
        note: note || undefined,
      })
      toast.success(adminText('Assignment created'))
      reset()
      onCreated?.()
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to assign'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl border border-zinc-200">
      <div className="p-4 border-b border-zinc-200">
        <div className="font-semibold text-zinc-800 text-sm">{adminText("Add a new assignment")}</div>
        <div className="text-xs text-zinc-500 mt-0.5">{adminText(" Pick any level. You can stop at a whole stage, subject, term, unit, or single lesson. ")}</div>
      </div>

      {/* Tree picker — inline chips */}
      <div className="p-4 border-b border-zinc-100 flex flex-wrap gap-2">
        {Object.entries(TREES).map(([key, val]) => {
          const Icon = key === 'school' ? GraduationCap : key === 'course' ? Library : ShoppingBag
          const active = treeKey === key
          return (
            <button
              key={key}
              onClick={() => setTreeKey(key)}
              className={`inline-flex items-center gap-2 px-3 h-9 rounded-lg text-sm transition ${
                active
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium'
                  : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-zinc-50'
              }`}
            >
              <Icon size={14} /> {adminText(val.label)}
            </button>
          )
        })}
      </div>

      {/* Breadcrumb + list */}
      <div className="p-4 border-b border-zinc-100">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <button
            onClick={back}
            disabled={path.length === 0}
            className="text-xs px-2 py-1 rounded border border-zinc-200 hover:bg-zinc-50 disabled:opacity-40"
          >{adminText(" ← Back ")}</button>
          {path.length === 0 ? (
            <span className="text-xs text-zinc-500">{adminText("Choose a ")}{tree.steps[0].label.toLowerCase()}</span>
          ) : (
            path.map((p, i) => (
              <span key={i} className="text-xs text-zinc-700 flex items-center gap-1">
                {i > 0 && <ChevronRight size={11} className="text-zinc-400" />}
                <span className="font-medium">{p.name}</span>
              </span>
            ))
          )}
        </div>

        <div className="max-h-64 overflow-y-auto rounded-lg border border-zinc-100 bg-zinc-50/40">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-zinc-400 text-sm">
              <Loader2 size={14} className="animate-spin mr-2" />{adminText(" Loading… ")}</div>
          ) : items.length === 0 ? (
            <div className="text-center text-zinc-400 text-sm py-8 px-4">
              {path.length === 0
                ? adminText('Nothing here — try another tree.')
                : adminText('No children at this level. Set role + scope below to assign this node.')}
            </div>
          ) : (
            <ul>
              {items.map(it => (
                <li key={it.id} className="border-b border-zinc-100 last:border-0">
                  <button
                    onClick={() => drillInto(it)}
                    className="w-full text-start px-3 py-2 bg-white hover:bg-zinc-50 flex items-center justify-between group"
                  >
                    <span className="text-sm text-zinc-800">{adminText(it.label)}</span>
                    <ChevronRight size={13} className="text-zinc-300 group-hover:text-zinc-500" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Options + confirm */}
      <div className="p-4 space-y-3">
        {!canAssign ? (
          <p className="text-xs text-zinc-400 text-center py-1">{adminText(" Pick something above to continue. ")}</p>
        ) : !confirming ? (
          <>
            <div className="flex items-center gap-2 text-sm bg-emerald-50/60 border border-emerald-100 rounded-lg px-3 py-2">
              <Check size={14} className="text-emerald-600 shrink-0" />
              <span className="text-zinc-700">{adminText("Selected:")}</span>
              <span className="font-medium text-zinc-900 truncate">{lastPicked.name}</span>
              <span className="text-[11px] text-zinc-400">({adminText(lastPicked.type)})</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Role")}</label>
                <select value={role} onChange={e => setRole(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white">
                  {ROLE_OPTIONS.map(o => <option key={o.value} value={o.value}>{adminText(o.label)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Scope")}</label>
                <select value={scope} onChange={e => setScope(e.target.value)}
                  className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white">
                  <option value="descendants">{adminText("This and everything under it")}</option>
                  <option value="self">{adminText("Only this node")}</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText("Note (optional)")}</label>
                <input value={note} onChange={e => setNote(e.target.value)}
                  placeholder={adminText("e.g. Term 1 only")}
                  className="w-full h-9 px-2 rounded-lg border border-zinc-200 text-sm bg-white" />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button onClick={reset}
                className="px-3 h-9 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs">{adminText(" Clear ")}</button>
              <button
                onClick={() => setConfirming(true)}
                className="px-4 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >{adminText(" Assign → review ")}</button>
            </div>
          </>
        ) : (
          /* ── Confirmation state ────────────────────────────────── */
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium text-amber-900 text-sm">{adminText("Are you sure?")}</div>
                <div className="text-xs text-amber-800 mt-1 leading-relaxed">{adminText(" Assign ")}<strong>{lastPicked.name}</strong>{adminText(" as ")}<strong>{adminText(role)}</strong>{' '}
                  {scope === 'descendants' ? adminText('including everything under it') : adminText('only this item')}?
                </div>
                {note && (
                  <div className="text-[11px] text-amber-700 mt-2 italic">{adminText("Note: \"")}{note}"</div>
                )}
              </div>
              <button onClick={() => setConfirming(false)}
                className="p-1 rounded hover:bg-amber-100">
                <X size={14} className="text-amber-700" />
              </button>
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => setConfirming(false)}
                className="px-3 h-9 rounded-lg border border-amber-200 bg-white hover:bg-amber-50 text-xs text-amber-800"
              >{adminText(" Cancel ")}</button>
              <button
                onClick={doSave}
                disabled={saving}
                className="px-4 h-9 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 disabled:opacity-40 inline-flex items-center gap-2"
              >
                {saving && <Loader2 size={12} className="animate-spin" />}
                {saving ? adminText('Saving…') : adminText('Yes, assign')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
