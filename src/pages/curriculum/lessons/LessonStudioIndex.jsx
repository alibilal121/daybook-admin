import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
// LessonStudioIndex.jsx — direct entry to the studio.
// Shows a filterable list of lessons; clicking one opens the studio.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  RotateCw,
  Search,
  TriangleAlert,
  X,
} from 'lucide-react';
import { crud, lessonDraftApi } from '../../../api/curriculum';
import NewLessonModal from '../../../components/lesson-studio/NewLessonModal';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600';

// Unit names run longest, so that step gets more room.
const STEP_W = 'sm:w-32';
const UNIT_STEP_W = 'sm:w-44';

const EMPTY_FILTERS = { stage_id: '', grade_id: '', subject_id: '', term_id: '', unit_id: '' };

/** One place to define how each status looks and reads. */
const STATUS_META = {
  draft: { label: 'Draft', dot: 'bg-zinc-400', badge: 'border-zinc-200 bg-zinc-50 text-zinc-700' },
  modified: { label: 'Modified', dot: 'bg-amber-500', badge: 'border-amber-200 bg-amber-50 text-amber-900' },
  in_review: { label: 'In review', dot: 'bg-blue-500', badge: 'border-blue-200 bg-blue-50 text-blue-900' },
  approved: { label: 'Approved', dot: 'bg-violet-500', badge: 'border-violet-200 bg-violet-50 text-violet-900' },
  published: { label: 'Published', dot: 'bg-emerald-500', badge: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  scheduled: { label: 'Scheduled', dot: 'bg-indigo-500', badge: 'border-indigo-200 bg-indigo-50 text-indigo-900' },
  archived: { label: 'Archived', dot: 'bg-zinc-300', badge: 'border-zinc-200 bg-white text-zinc-500' },
};

const STATUS_TABS = [
  '',
  'draft',
  'modified',
  'in_review',
  'approved',
  'published',
  'scheduled',
  'archived',
];

const label = (n) => n.name || n.name_en || n.title || n.title_en || n.code || n.id;

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

const DIVISIONS = [
  { limit: 60, seconds: 1, unit: 'second' },
  { limit: 3600, seconds: 60, unit: 'minute' },
  { limit: 86400, seconds: 3600, unit: 'hour' },
  { limit: 604800, seconds: 86400, unit: 'day' },
  { limit: 2629800, seconds: 604800, unit: 'week' },
  { limit: 31557600, seconds: 2629800, unit: 'month' },
];

function relativeTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const elapsed = (date.getTime() - Date.now()) / 1000;
  const magnitude = Math.abs(elapsed);
  const format = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

  if (magnitude < 45) return format.format(0, 'second');

  const division = DIVISIONS.find((d) => magnitude < d.limit);
  return division
    ? format.format(Math.round(elapsed / division.seconds), division.unit)
    : format.format(Math.round(elapsed / 31557600), 'year');
}

/** The plain-language line under each status badge. */
function statusDetail(lesson) {
  switch (lesson.computed_status) {
    case 'scheduled': {
      const on = formatDate(lesson.scheduled_publish_at);
      return on ? `Goes live ${on}` : 'Scheduled';
    }
    case 'published': {
      const since = formatDate(lesson.published_at);
      return since ? `Live since ${since}` : 'Live';
    }
    case 'modified':
      return 'Unpublished edits';
    case 'draft':
      return 'Not published yet';
    case 'in_review':
      return 'Waiting for review';
    case 'approved':
      return 'Ready to publish';
    case 'archived':
      return 'Hidden from learners';
    default:
      return null;
  }
}

function StatusBadge({ status }) {
  useAdminText();

  // computed_status is authoritative: draft / modified / published / scheduled / archived.
  // Unknown values still render, so extra workflow states stay readable.
  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    dot: 'bg-zinc-400',
    badge: 'border-zinc-200 bg-zinc-50 text-zinc-700',
  };

  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium',
        meta.badge,
      )}
    >
      <span aria-hidden="true" className={cx('h-1.5 w-1.5 rounded-full', meta.dot)} />
      {adminText(meta.label)}
    </span>
  );
}

/** A step in the curriculum path: Stage › Grade › Subject › Term › Unit. */
function PathStep({ name, value, onChange, options, allLabel, width, first }) {
  useAdminText();

  // Two per row on phones; a chevron-linked path from sm up.
  return (
    <div className="flex w-[calc(50%-0.1875rem)] items-center gap-1.5 sm:w-auto">
      {/* The separator belongs to the step so the two always wrap together. */}
      {!first && (
        <ChevronRight aria-hidden="true" className="hidden h-3.5 w-3.5 shrink-0 text-zinc-300 sm:block" />
      )}
      <div className={cx('relative w-full', width)}>
        <select
          aria-label={adminText(name)}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cx(
            'h-9 w-full cursor-pointer appearance-none truncate rounded-lg border bg-white pl-3 pr-8 text-sm transition-colors hover:border-zinc-300',
            focusRing,
            value ? 'border-zinc-300 font-medium text-zinc-900' : 'border-zinc-200 text-zinc-500',
          )}
        >
          <option value="">{adminText(allLabel)}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {adminText(label(option))}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
        />
      </div>
    </div>
  );
}

function SortHeader({ children, active, direction, onClick, className }) {
  useAdminText();

  const Icon = direction === 'asc' ? ArrowUp : ArrowDown;

  return (
    <th
      scope="col"
      className={className}
      aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        onClick={onClick}
        className={cx(
          'group -mx-1.5 flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition-colors hover:text-zinc-900',
          focusRing,
          active ? 'text-zinc-900' : 'text-zinc-500',
        )}
      >
        {actionLabel(children)}
        <Icon
          aria-hidden="true"
          className={cx(
            'h-3.5 w-3.5 transition-opacity',
            active ? 'opacity-100' : 'opacity-0 group-hover:opacity-40',
          )}
        />
      </button>
    </th>
  );
}

function SkeletonRows({ rows = 6 }) {
  useAdminText();

  return (
    <div className="divide-y divide-zinc-100" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-4 py-4 sm:px-5">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-3.5 w-2/5 animate-pulse rounded bg-zinc-200 motion-reduce:animate-none" />
            <div className="h-3 w-1/4 animate-pulse rounded bg-zinc-100 motion-reduce:animate-none" />
          </div>
          <div className="hidden h-5 w-20 animate-pulse rounded-full bg-zinc-100 motion-reduce:animate-none sm:block" />
          <div className="h-8 w-24 animate-pulse rounded-lg bg-zinc-100 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

export default function LessonStudioIndex() {
  useAdminText();

  const { t } = useLocale();
  const [lessons, setLessons] = useState([]);
  const [units, setUnits] = useState([]);
  const [terms, setTerms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [grades, setGrades] = useState([]);
  const [stages, setStages] = useState([]);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState(''); // '' | draft | published | scheduled | archived
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'updated', dir: 'desc' });
  const [reloadToken, setReloadToken] = useState(0);

  // Load all lookup lists once
  useEffect(() => {
    crud('stages').list().then(setStages).catch(() => {});
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
    crud('terms').list().then(setTerms).catch(() => {});
    crud('units').list().then(setUnits).catch(() => {});
  }, []);

  // Load lessons with current filters
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(adminText(null));

    const params = {};
    if (filters.unit_id) params.unit_id = filters.unit_id;
    if (filters.term_id) params.term_id = filters.term_id;
    if (filters.subject_id) params.subject_id = filters.subject_id;
    if (filters.grade_id) params.grade_id = filters.grade_id;
    if (filters.stage_id) params.stage_id = filters.stage_id;
    // Always use listByStatus → returns computed_status + block count
    const p = { ...params };
    if (statusFilter === 'scheduled') {
      p.scheduled_only = '1';
    } else if (statusFilter) {
      p.status = statusFilter;
    }

    lessonDraftApi
      .listByStatus(p)
      .then((r) => {
        if (cancelled) return;
        setLessons((r || []).map(l=>({...l,title:l.title || l.title_en || l.title_ar || l.code || l.id})));
      })
      .catch((e) => {
        if (cancelled) return;
        const message = e.response?.data?.error || 'Load failed';
        setLessons([]);
        setError(adminText(message));
        toast.error(adminText(message));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // A newer request supersedes this one, so drop its result.
    return () => {
      cancelled = true;
    };
  }, [
    filters.unit_id,
    filters.term_id,
    filters.subject_id,
    filters.grade_id,
    filters.stage_id,
    statusFilter,
    reloadToken,
  ]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  // Derived filter options (dependent dropdowns)
  const gradeOptions = filters.stage_id
    ? grades.filter((g) => g.stage_id === filters.stage_id)
    : grades;

  const subjectOptions = filters.grade_id
    ? subjects.filter((s) =>
        terms.some((t) => t.grade_id === filters.grade_id && t.subject_id === s.id),
      )
    : subjects;

  const termOptions = terms.filter((t) => {
    if (filters.grade_id && t.grade_id !== filters.grade_id) return false;
    if (filters.subject_id && t.subject_id !== filters.subject_id) return false;
    if (filters.stage_id && !gradeOptions.some(g=>g.id===t.grade_id)) return false;
    return true;
  });

  const unitOptions = units.filter((u) => {
    if (filters.term_id && u.term_id !== filters.term_id) return false;
    if ((filters.stage_id || filters.grade_id || filters.subject_id) && !termOptions.some(t=>t.id===u.term_id)) return false;
    return true;
  });

  const setF = (k, v) => {
    setFilters((prev) => {
      const next = { ...prev, [k]: v };
      // Cascade reset
      if (k === 'stage_id') { next.grade_id = ''; next.subject_id = ''; next.term_id = ''; next.unit_id = ''; }
      if (k === 'grade_id') { next.subject_id = ''; next.term_id = ''; next.unit_id = ''; }
      if (k === 'subject_id') { next.term_id = ''; next.unit_id = ''; }
      if (k === 'term_id') { next.unit_id = ''; }
      return next;
    });
  };

  const clear = () => {
    setFilters(EMPTY_FILTERS);
    setStatusFilter('');
    setQuery('');
  };

  // Resolve a lesson's unit → term → subject/grade, so rows read as names not IDs.
  const lookups = useMemo(
    () => ({
      unit: new Map(units.map((u) => [u.id, u])),
      term: new Map(terms.map((t) => [t.id, t])),
      subject: new Map(subjects.map((s) => [s.id, s])),
      grade: new Map(grades.map((g) => [g.id, g])),
    }),
    [units, terms, subjects, grades],
  );

  const placementOf = useCallback(
    (lesson) => {
      // A lesson may attach via a unit OR directly to a term (unit-less books).
      const unit = lookups.unit.get(lesson.unit_id);
      const termId = unit ? unit.term_id : lesson.term_id;
      const term = termId ? lookups.term.get(termId) : null;
      const subject = term ? lookups.subject.get(term.subject_id) : null;
      const grade = term ? lookups.grade.get(term.grade_id) : null;

      const unitLabel = unit ? label(unit) : null;
      const subjLabel = subject ? label(subject) : null;
      const termLabel = term ? label(term) : null;

      // Primary label: unit → subject → term → raw unit_id
      const primary = unitLabel || subjLabel || termLabel || lesson.unit_id || null;

      // Trail shows the rest of the path, skipping whichever became primary.
      const trailParts = [];
      if (grade) trailParts.push(label(grade));
      if (subjLabel && subjLabel !== primary) trailParts.push(subjLabel);
      if (termLabel && termLabel !== primary) trailParts.push(termLabel);

      return {
        unit: primary,
        trail: trailParts.join(' · ') || null,
      };
    },
    [lookups],
  );

  // Title search and sorting stay on the client, so they never wait on a request.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();

    const matched = q
      ? lessons.filter((l) => {
          const place = placementOf(l);
          return [l.title, l.title_en, l.title_ar, place.unit, place.trail]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(q));
        })
      : lessons.slice();

    const direction = sort.dir === 'asc' ? 1 : -1;

    return matched.sort((a, b) => {
      if (sort.key === 'title') {
        return direction * String(a.title || '').localeCompare(String(b.title || ''), undefined, { numeric: true });
      }
      const at = new Date(a.updated_at).getTime() || 0;
      const bt = new Date(b.updated_at).getTime() || 0;
      return direction * (at - bt);
    });
  }, [lessons, query, sort, placementOf]);

  const toggleSort = (key) =>
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'title' ? 'asc' : 'desc' },
    );

  const filtersActive = Object.values(filters).some(Boolean) || statusFilter !== '' || query.trim() !== '';
  const searching = query.trim() !== '';

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <PageTitle as="h1" className="text-2xl font-semibold tracking-tight text-zinc-900">{headingLabel(t('admin.auto.lesson_studio'))}</PageTitle>
          
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className={cx(
            'inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700',
            focusRing,
          )}
        >
          <Plus aria-hidden="true" className="h-4 w-4" />{actionLabel(adminText(" New lesson "))}</button>
      </div>

      {/* Filter bar */}
      <div className="mb-5 rounded-xl border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 p-4">
          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={adminText(t('admin.auto.search_lessons'))}
              aria-label={adminText(t('admin.auto.search_lessons_by_title_or_unit'))}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 text-sm text-zinc-900 transition-colors placeholder:text-zinc-500 hover:border-zinc-300 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="-mx-1 flex flex-wrap items-center gap-1 px-1">
            {STATUS_TABS.map((value) => {
              const active = statusFilter === value;

              return (
                <button
                  key={value || 'all'}
                  type="button"
                  onClick={() => setStatusFilter(value)}
                  aria-pressed={active}
                  className={cx(
                    'cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    focusRing,
                    active
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900',
                  )}
                >
                  {actionLabel(value === '' ? adminText('All') : adminText(STATUS_META[value].label))}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-zinc-100 px-4 py-3">
          {/* Curriculum path: each step narrows the next. */}
          <div className="flex flex-1 flex-wrap items-center gap-1.5">
            <PathStep first width={STEP_W} name="Stage" allLabel="All stages" value={filters.stage_id} onChange={(v) => setF('stage_id', v)} options={stages} />
            <PathStep width={STEP_W} name="Grade" allLabel="All grades" value={filters.grade_id} onChange={(v) => setF('grade_id', v)} options={gradeOptions} />
            <PathStep width={STEP_W} name="Subject" allLabel="All subjects" value={filters.subject_id} onChange={(v) => setF('subject_id', v)} options={subjectOptions} />
            <PathStep width={STEP_W} name="Term" allLabel="All terms" value={filters.term_id} onChange={(v) => setF('term_id', v)} options={termOptions} />
            <PathStep width={UNIT_STEP_W} name="Unit" allLabel="All units" value={filters.unit_id} onChange={(v) => setF('unit_id', v)} options={unitOptions} />
          </div>

          <div className="flex w-full items-center justify-between gap-3 text-xs text-zinc-500 sm:w-auto sm:justify-end">
            {!loading && !error && (
              <span aria-live="polite">
                {searching
                  ? `${visible.length}${adminText(" of ")}${lessons.length}${adminText(" lessons")}`
                  : `${lessons.length}${adminText(" lesson")}${lessons.length === 1 ? '' : 's'}`}
              </span>
            )}
            {filtersActive && (
              <button
                type="button"
                onClick={clear}
                className={cx(
                  'inline-flex cursor-pointer items-center gap-1 rounded font-medium text-zinc-600 hover:text-zinc-900',
                  focusRing,
                )}
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />{actionLabel(t('admin.auto.clear_filters'))}</button>
            )}
          </div>
        </div>
      </div>

      {/* Lesson list */}
      {loading ? (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <SkeletonRows />
          <p className="sr-only" aria-live="polite">{t('admin.auto.loading_lessons')}</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
          <TriangleAlert aria-hidden="true" className="mx-auto h-6 w-6 text-amber-500" />
          <p className="mt-3 font-medium text-zinc-900">{adminText("Lessons didn’t load")}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">{error}</p>
          <button
            type="button"
            onClick={reload}
            className={cx(
              'mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50',
              focusRing,
            )}
          >
            <RotateCw aria-hidden="true" className="h-4 w-4" />{actionLabel(t('admin.auto.try_again'))}</button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="font-medium text-zinc-900">
            {filtersActive ? adminText('No lessons match these filters') : adminText('No lessons yet')}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500">
            {filtersActive
              ? adminText('Widen the curriculum path, or pick a different status.')
              : adminText('Create the first lesson to start building content.')}
          </p>
          {filtersActive ? (
            <button
              type="button"
              onClick={clear}
              className={cx(
                'mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50',
                focusRing,
              )}
            >{actionLabel(t('admin.auto.clear_filters'))}</button>
          ) : (
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className={cx(
                'mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700',
                focusRing,
              )}
            >
              <Plus aria-hidden="true" className="h-4 w-4" />{actionLabel(adminText(" New lesson "))}</button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {/* Desktop: table. Scrolls inside the card so the page never shifts sideways. */}
          <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[42rem] text-sm">
            <caption className="sr-only">{t('admin.auto.lessons_matching_the_current_filters')}</caption>
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500">
              <tr>
                <SortHeader
                  className="px-5 py-2.5 text-start"
                  active={sort.key === 'title'}
                  direction={sort.dir}
                  onClick={() => toggleSort('title')}
                >{adminText(" Lesson ")}</SortHeader>
                <th scope="col" className="px-5 py-2.5 text-start font-semibold">{t('admin.auto.unit')}</th>
                <th scope="col" className="px-5 py-2.5 text-start font-semibold">{t('admin.auto.status')}</th>
                <SortHeader
                  className="px-5 py-2.5 text-start"
                  active={sort.key === 'updated'}
                  direction={sort.dir}
                  onClick={() => toggleSort('updated')}
                >{t('admin.auto.updated')}</SortHeader>
                <th scope="col" className="w-40 px-5 py-2.5">
                  <span className="sr-only">{t('admin.auto.actions')}</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {visible.map((l) => {
                const place = placementOf(l);
                const detail = statusDetail(l);
                const altTitle = l.title_ar && l.title_ar !== l.title ? l.title_ar : null;

                return (
                  <tr key={l.id} className="group transition-colors hover:bg-zinc-50">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/curriculum/lessons/${l.id}/content`}
                        className={cx(
                          'rounded font-medium text-zinc-900 hover:text-emerald-700 hover:underline',
                          focusRing,
                        )}
                      >
                        {l.title || adminText('Untitled lesson')}
                      </Link>
                      {/* Count first so the column aligns; dir isolates the Arabic title. */}
                      <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 text-xs text-zinc-500">
                        <span>
                          {l.blocks}{adminText(" block")}{l.blocks === 1 ? '' : 's'}
                        </span>
                        {altTitle && (
                          <>
                            <span aria-hidden="true" className="text-zinc-300">·</span>
                            <span dir="auto">{altTitle}</span>
                          </>
                        )}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-zinc-700">{place.unit || '—'}</p>
                      {place.trail && <p className="mt-0.5 text-xs text-zinc-500">{place.trail}</p>}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={l.computed_status} />
                      {detail && <p className="mt-1 text-xs text-zinc-500">{detail}</p>}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-zinc-500">
                      <time dateTime={l.updated_at} title={adminText(formatDate(l.updated_at) || undefined)}>
                        {relativeTime(l.updated_at)}
                      </time>
                    </td>
                    <td className="px-5 py-3.5 text-end">
                      <Link
                        to={`/curriculum/lessons/${l.id}/content`}
                        className={cx(
                          'inline-flex items-center whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800',
                          focusRing,
                        )}
                      >{t('admin.auto.open_studio')}</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>

          {/* Phone and tablet: stacked rows */}
          <ul className="divide-y divide-zinc-100 lg:hidden">
            {visible.map((l) => {
              const place = placementOf(l);
              const detail = statusDetail(l);
              const altTitle = l.title_ar && l.title_ar !== l.title ? l.title_ar : null;
              const meta = [place.unit, `${l.blocks} blocks`, relativeTime(l.updated_at)]
                .filter(Boolean)
                .join(' · ');

              return (
                <li key={l.id}>
                  <Link
                    to={`/curriculum/lessons/${l.id}/content`}
                    className={cx('block px-4 py-3.5 transition-colors hover:bg-zinc-50', focusRing)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-zinc-900">{l.title || adminText('Untitled lesson')}</p>
                        {altTitle && (
                          // The span isolates the Arabic run; the row itself stays left-aligned.
                          <p className="mt-0.5 text-xs text-zinc-500">
                            <span dir="auto">{altTitle}</span>
                          </p>
                        )}
                      </div>
                      <StatusBadge status={l.computed_status} />
                    </div>
                    {meta && <p className="mt-1 text-xs text-zinc-500">{meta}</p>}
                    {detail && <p className="mt-0.5 text-xs text-zinc-500">{detail}</p>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {showNewModal && (
        <NewLessonModal
          onClose={() => {
            setShowNewModal(false);
            reload(); // Pick up a lesson that was just created.
          }}
          defaultUnitId={filters.unit_id || ''}
        />
      )}
    </div>
  );
}