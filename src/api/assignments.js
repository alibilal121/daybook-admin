import api from './client'

const base = '/admin/assignments'

export const listByUser          = (userId)          => api.get(`${base}/by-user/${userId}`).then(r => r.data)
export const listByContent       = (type, id, inh=1) => api.get(`${base}/by-content`, { params: { type, id, inherited: inh } }).then(r => r.data)
export const effectiveForUser    = (userId)          => api.get(`${base}/effective/${userId}`).then(r => r.data)
export const workload            = ()                => api.get(`${base}/workload`).then(r => r.data)
export const myContent           = ()                => api.get(`${base}/me`).then(r => r.data)
export const myEffectiveContent  = ()                => api.get(`${base}/me/effective`).then(r => r.data)
export const checkAccess         = (user, type, id)  => api.get(`${base}/check`, { params: { user, type, id } }).then(r => r.data)
export const treeHint            = (type, id)        => api.get(`${base}/tree-hint`, { params: { type, id } }).then(r => r.data)
export const browse              = (type, parent_id) => api.get(`${base}/browse`, { params: { type, parent_id } }).then(r => r.data)
export const assign              = (body)            => api.post(base, body).then(r => r.data)
export const unassign            = (id)              => api.delete(`${base}/${id}`).then(r => r.data)

// UI tree metadata — the shape of each content tree, in order.
export const TREES = {
  school: {
    label: 'School curriculum',
    root:  'school_stage',
    steps: [
      { type: 'school_stage',   label: 'Stage'   },
      { type: 'school_grade',   label: 'Grade'   },
      { type: 'school_subject', label: 'Subject' },
      { type: 'school_term',    label: 'Term'    },
      { type: 'school_unit',    label: 'Unit'    },
      { type: 'school_lesson',  label: 'Lesson'  },
    ],
  },
  course: {
    label: 'Language course',
    root:  'course',
    steps: [
      { type: 'course',        label: 'Course' },
      { type: 'course_unit',   label: 'Unit'   },
      { type: 'course_lesson', label: 'Lesson' },
    ],
  },
  marketplace: {
    label: 'Marketplace book',
    root:  'marketplace_book',
    steps: [
      { type: 'marketplace_book',        label: 'Book'   },
      { type: 'marketplace_book_unit',   label: 'Unit'   },
      { type: 'marketplace_book_lesson', label: 'Lesson' },
    ],
  },
}

export const ROLE_OPTIONS = [
  { value: 'owner',    label: 'Owner — full control' },
  { value: 'editor',   label: 'Editor — edit content' },
  { value: 'reviewer', label: 'Reviewer — approve only' },
  { value: 'viewer',   label: 'Viewer — read only' },
]
