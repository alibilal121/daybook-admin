import { curriculumLabel } from '../i18n/curriculumLabel';
import { adminText, useAdminText } from "../i18n/adminText";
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
  useAdminText();

  const { t, isRtl, lang } = useLocale();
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
        const p = { ...nextCfg.params(myParams), lang };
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

  const indent = Math.min(levelIdx, 2) * 10;

  return (
    <li className="relative">
      <div className="flex items-center" style={{ paddingInlineStart: indent }}>
        {hasChildren ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={adminText(t(open?'admin.nav.v2.collapse_section':'admin.nav.v2.expand_section'))}
            className="cursor-pointer rounded p-0.5 min-h-6 min-w-6 text-mute hover:bg-paper hover:text-ink"
          >
            <ChevronRight
              className={cx(
                'h-3 w-3 transition-transform duration-150',
                open ? 'rotate-90' : (isRtl?'rotate-180':''),
              )}
            />
          </button>
        ) : (
          <span className="inline-block w-4" aria-hidden="true" />
        )}

        <Link
          to={cfg.path(item, myParams)}
          className={cx(
            'ms-0.5 flex-1 truncate rounded-lg px-2 py-1 text-[13px] transition-colors',
            isActive
              ? 'bg-pine/10 font-medium text-pine'
              : 'text-slate hover:bg-paper hover:text-ink',
          )}
          title={curriculumLabel(item, cfg.key, lang)}
        >
          {curriculumLabel(item, cfg.key, lang)}
        </Link>
      </div>

      {open && hasChildren && (
        <ul className="mt-px flex flex-col gap-px">
          {loading ? (
            <li role="status" aria-label={adminText(t('admin.nav.v2.loading'))} className="py-1 ps-6"><span aria-hidden="true" className="admin-tree-skeleton"/></li>
          ) : children === null ? null : children.length === 0 ? (
            <li className="py-1 ps-6 text-xs text-mute">{t('admin.auto.no_items')}</li>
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
  useAdminText();

  const { t, lang }=useLocale();
  const { search } = useLocation();
  const urlParams = new URLSearchParams(search);

  const [stages, setStages] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api.get('/admin/curriculum/stages', { params: { lang } })
      .then((r) => { if (!cancelled) setStages(r.data || []); })
      .catch(() => { if (!cancelled) setStages([]); });
    return () => { cancelled = true; };
  }, [lang]);

  if (stages === null) {
    return (
      <div className="ms-0 mt-1 border-s border-line py-2 ps-3 text-xs text-mute">
        <span role="status" aria-label={adminText(t('admin.nav.v2.loading'))}><span aria-hidden="true" className="admin-tree-skeleton"/></span>
      </div>
    );
  }
  if (stages.length === 0) return null;

  return (
    <ul className="my-1 ms-0 flex flex-col gap-px border-s border-line">
      {stages.map((stage) => (
        <TreeNode
          key={lang + ":" + stage.id}
          levelIdx={0}
          item={stage}
          parentParams={{}}
          urlParams={urlParams}
        />
      ))}
    </ul>
  );
}

