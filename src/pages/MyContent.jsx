import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { toast } from 'react-toastify'
import {
  BookOpen, GraduationCap, ShoppingBag, Layers, Library,
  ChevronRight, Loader2,
} from 'lucide-react'
import { myContent, TREES } from '../api/assignments'

const TYPE_META = {
  school_stage:      { tree: 'school',      icon: GraduationCap },
  school_grade:      { tree: 'school',      icon: GraduationCap },
  school_branch:     { tree: 'school',      icon: GraduationCap },
  school_subject:    { tree: 'school',      icon: GraduationCap },
  school_term:       { tree: 'school',      icon: BookOpen },
  school_unit:       { tree: 'school',      icon: BookOpen },
  school_lesson:     { tree: 'school',      icon: BookOpen },
  course:            { tree: 'course',      icon: Library },
  course_unit:       { tree: 'course',      icon: BookOpen },
  course_lesson:     { tree: 'course',      icon: BookOpen },
  marketplace_book:  { tree: 'marketplace', icon: ShoppingBag },
  marketplace_book_unit:   { tree: 'marketplace', icon: ShoppingBag },
  marketplace_book_lesson: { tree: 'marketplace', icon: ShoppingBag },
}

// Where does clicking an assignment take you in the admin?
const TYPE_ROUTE = {
  school_stage:  (id) => `/curriculum/stages`,
  school_grade:  (id) => `/curriculum/grades`,
  school_branch: (id) => `/curriculum/branches`,
  school_subject:(id) => `/curriculum/subjects`,
  school_term:   (id) => `/curriculum/terms/${id}`,
  school_unit:   (id) => `/curriculum/units/${id}`,
  school_lesson: (id) => `/curriculum/lessons/${id}`,
  course:        (id) => `/learning/courses/${id}`,
  course_unit:   (id) => `/learning/units/${id}`,
  course_lesson: (id) => `/learning/lessons/${id}`,
}

export default function MyContent() {
  useAdminText();

  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    myContent()
      .then(setRows)
      .catch(() => toast.error(adminText('Failed to load your content')))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin mr-2" />{adminText(" Loading… ")}</div>
    )
  }

  // Group by tree (school / course / marketplace)
  const grouped = { school: [], course: [], marketplace: [] }
  for (const r of rows) {
    const tree = TYPE_META[r.content_type]?.tree || 'school'
    grouped[tree].push(r)
  }

  return (
    <div className="max-w-5xl">
      <header className="mb-8">
        <PageTitle as="h1" className="text-2xl font-bold tracking-tight text-zinc-900">{headingLabel(adminText("My content"))}</PageTitle>
        
      </header>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <Library size={32} className="mx-auto text-zinc-300 mb-3" />
          <p className="text-sm text-zinc-500">{adminText(" You have no content assigned yet. ")}</p>
          <p className="text-xs text-zinc-400 mt-1">{adminText(" Ask an admin to assign you a book, subject, or course. ")}</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([treeKey, list]) => {
            if (!list.length) return null
            const meta = TREES[treeKey]
            return (
              <section key={treeKey}>
                <h2 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-3">
                  {headingLabel(meta?.label || treeKey)}
                </h2>
                <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
                  {list.map((a, i) => {
                    const Icon = TYPE_META[a.content_type]?.icon || BookOpen
                    const routeFn = TYPE_ROUTE[a.content_type]
                    const href = routeFn ? routeFn(a.content_id) : null
                    return (
                      <div
                        key={a.id}
                        className={`flex items-center gap-4 px-5 py-3.5 ${i > 0 ? 'border-t border-zinc-100' : ''}`}
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
                          <Icon size={16} strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-zinc-800 truncate">
                            {a.content_label || <span className="text-zinc-400 italic">{a.content_id}</span>}
                          </div>
                          <div className="text-xs text-zinc-500 mt-0.5">
                            {a.content_type.replace('_', ' ')} · {adminText(a.role)} · {a.scope === 'descendants' ? adminText('whole subtree') : adminText('this item only')}
                          </div>
                        </div>
                        {href ? (
                          <Link
                            to={href}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800"
                          >{adminText(" Open ")}<ChevronRight size={13} />
                          </Link>
                        ) : (
                          <span className="text-xs text-zinc-400">—</span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
