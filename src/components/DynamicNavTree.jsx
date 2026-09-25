// DynamicNavTree.jsx — collapsible curriculum drill-down.
// Levels: Stage → Grade → Subject → Term → Unit → Lesson
// Each level lazy-loads on expand. Clicking a name navigates to the
// filtered list page for that node.

import { useEffect, useState } from 'react';
import { useLocale } from '../contexts/LocaleContext';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import api from '../api/client';

const cx = (...c) => c.filter(Boolean).join(' ');

// Level definitions: how to fetch children, how to label, how to navigate.
const LEVELS = [
  {
    key: 'stage',
    endpoint: '/admin/curriculum/stages',
    params: () => ({}),
    label: (n) => n.name || n.name_en || n.code || n.id,
    path: (n) => `/curriculum/grades?stage_id=${n.id}`,
  },
  {
    key: 'grade',
    endpoint: '/admin/curriculum/grades',
    params: (p) => ({ stage_id: p.stage_id }),
    label: (n) => n.name || n.name_en || n.code || n.id,
    path: (n, p) => `/curriculum/subjects?stage_id=${p.stage_id}&grade_id=${n.id}`,
  },
  {
    key: 'subject',
    endpoint: '/admin/curriculum/subjects',
    params: (p) => ({ grade_id: p.grade_id }),
    label: (n) => n.name || n.name_en || n.code || n.id,
    path: (n, p) => `/curriculum/terms?grade_id=${p.grade_id}&subject_id=${n.id}`,
  },
  {
    key: 'term',
    endpoint: '/admin/curriculum/terms',
    params: (p) => ({ grade_id: p.grade_id, subject_id: p.subject_id }),
    label: (n) => n.name || n.name_en || n.code || n.id,
    path: (n) => `/curriculum/units?term_id=${n.id}`,
  },
  {
    key: 'unit',
    endpoint: '/admin/curriculum/units',
    params: (p) => ({ term_id: p.term_id }),
    label: (n) => n.title || n.title_en || n.code || n.id,
    path: (n) => `/curriculum/lessons?unit_id=${n.id}`,
  },
  {
    key: 'lesson',
    endpoint: '/admin/curriculum/lessons',
    params: (p) => ({ unit_id: p.unit_id }),
    label: (n) => n.title || n.title_en || n.code || n.id,
    path: (n) => `/curriculum/lessons/${n.id}/content`,
  },
];

const PARAM_KEY_OF = {
  stage: 'stage_id',
  grade: 'grade_id',
  subject: 'subject_id',
  term: 'term_id',
  unit: 'unit_id',
  lesson: 'lesson_id',
};

function TreeNode({ levelIdx, item, parentParams, urlParams }) {
  const { t } = useLocale();
  const cfg = LEVELS[levelIdx];
  const nextCfg = LEVELS[levelIdx + 1];
  const hasChildren = Boolean(nextCfg);

  const myParams = { ...parentParams, [PARAM_KEY_OF[cfg.key]]: item.id };

  const [open, setOpen] = useState(false);
  const [children, setChildren] = useState(null);
  const [loading, setLoading] = useState(false);

  const isActive = urlParams.get(PARAM_KEY_OF[cfg.key]) === String(item.id);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasChildren) return;

    if (!open && children === null) {
      setLoading(true);
      try {
        const p = nextCfg.params(myParams);
        const r = await api.get(nextCfg.endpoint, { params: p });
        setChildren(r.data || []);
      } catch {
        setChildren([]);
      } finally {
        setLoading(false);
      }
    }
    setOpen((v) => !v);
  };

  const indent = levelIdx * 10;

  return (
    <li className="relative">
      <div className="flex items-center" style={{ paddingLeft: indent }}>
        {hasChildren ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={open ? 'Collapse' : 'Expand'}
            className="cursor-pointer rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <ChevronRight
              className={cx(
                'h-3 w-3 transition-transform duration-150',
                open && 'rotate-90',
              )}
            />
          </button>
        ) : (
          <span className="inline-block w-4" aria-hidden="true" />
        )}

        <Link
          to={cfg.path(item, myParams)}
          className={cx(
            'ml-0.5 flex-1 truncate rounded-lg px-2 py-1 text-sm transition-colors',
            isActive
              ? 'bg-emerald-50 font-medium text-emerald-800'
              : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900',
          )}
          title={cfg.label(item)}
        >
          {cfg.label(item)}
        </Link>
      </div>

      {open && hasChildren && (
        <ul className="mt-px flex flex-col gap-px">
          {loading ? (
            <li className="py-1 pl-6 text-xs text-zinc-400">Loading…</li>
          ) : children === null ? null : children.length === 0 ? (
            <li className="py-1 pl-6 text-xs text-zinc-400">{t('admin.auto.no_items')}</li>
          ) : (
            children.map((child) => (
              <TreeNode
                key={child.id}
                levelIdx={levelIdx + 1}
                item={child}
                parentParams={myParams}
                urlParams={urlParams}
              />
            ))
          )}
        </ul>
      )}
    </li>
  );
}

export default function DynamicNavTree() {
  const { search } = useLocation();
  const urlParams = new URLSearchParams(search);

  const [stages, setStages] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get('/admin/curriculum/stages')
      .then((r) => { if (!cancelled) setStages(r.data || []); })
      .catch(() => { if (!cancelled) setStages([]); });
    return () => { cancelled = true; };
  }, []);

  if (stages === null) {
    return (
      <div className="ml-[17px] mt-1 border-l border-zinc-200 py-2 pl-3 text-xs text-zinc-400">
        Loading…
      </div>
    );
  }
  if (stages.length === 0) return null;

  return (
    <ul className="my-1 ml-[17px] flex flex-col gap-px border-l border-zinc-200">
      {stages.map((stage) => (
        <TreeNode
          key={stage.id}
          levelIdx={0}
          item={stage}
          parentParams={{}}
          urlParams={urlParams}
        />
      ))}
    </ul>
  );
}
