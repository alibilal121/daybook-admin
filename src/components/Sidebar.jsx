import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { NAV_SECTIONS, findActiveNav, searchNav } from './navConfig';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import DynamicNavTree from './DynamicNavTree';

const OPEN_GROUPS_KEY = 'daybook:sidebar:open-groups';
const RESULTS_ID = 'sidebar-page-results';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600';

function loadOpenGroups() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(OPEN_GROUPS_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveOpenGroups(ids) {
  try {
    window.localStorage.setItem(OPEN_GROUPS_KEY, JSON.stringify(ids));
  } catch {
    // Storage unavailable (private mode, quota). Groups just won't be remembered.
  }
}

function isTypingTarget(element) {
  return (
    element instanceof HTMLElement &&
    (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName))
  );
}

/** Scrolls only the nav container, so collapsed groups and the page never shift. */
function scrollIntoNav(container, element, margin = 8) {
  if (!container || !element) return;
  const box = container.getBoundingClientRect();
  const target = element.getBoundingClientRect();

  if (target.top < box.top + margin) {
    container.scrollTop -= box.top + margin - target.top;
  } else if (target.bottom > box.bottom - margin) {
    container.scrollTop += target.bottom - (box.bottom - margin);
  }
}

function sectionSpacing(section, previous) {
  if (!previous) return '';
  if (section.divided) return 'mt-4 border-t border-zinc-200 pt-4';
  if (section.collapsible && previous.collapsible) return 'mt-px';
  return 'mt-5';
}

/** Brand mark: a small daybook page showing today's date. */
function DayMark() {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-8 w-8 shrink-0 items-end justify-center rounded-lg border border-zinc-300 bg-white pb-[5px]"
    >
      <span className="absolute -top-px right-[5px] h-3 w-2 bg-emerald-700 [clip-path:polygon(0_0,100%_0,100%_100%,50%_72%,0_100%)]" />
      <span className="text-[13px] font-semibold leading-none tabular-nums text-zinc-900">
        {new Date().getDate()}
      </span>
    </span>
  );
}

function TopLink({ item, active, linkRef }) {
  const { t } = useLocale();
  const Icon = item.icon;

  return (
    <Link
      ref={active ? linkRef : undefined}
      to={item.to}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
        focusRing,
        active
          ? 'bg-emerald-50 font-medium text-emerald-900'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900',
      )}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.75}
        className={cx(
          'h-4 w-4 shrink-0',
          active ? 'text-emerald-700' : 'text-zinc-400 group-hover:text-zinc-600',
        )}
      />
      <span className="truncate">{item.labelKey ? t(item.labelKey) : item.label}</span>
    </Link>
  );
}

function groupItems(items) {
  const out = [];
  for (const item of items) {
    const last = out[out.length - 1];
    if (item.group) {
      if (last && last.type === 'group' && last.label === item.group) {
        last.items.push(item);
      } else {
        out.push({ type: 'group', label: item.group, items: [item] });
      }
    } else {
      out.push({ type: 'item', item });
    }
  }
  return out;
}

function NavSubGroup({ label, items, activeTo, linkRef }) {
  const { t } = useLocale();
  const hasActive = items.some((it) => it.to === activeTo);
  const [open, setOpen] = useState(hasActive);

  useEffect(() => {
    if (hasActive) setOpen(true);
  }, [hasActive]);

  const toggle = () => setOpen((v) => !v);

  return (
    <li className="relative">
      <div className="flex items-center">
        <button
          type="button"
          onClick={toggle}
          aria-label={open ? 'Collapse section' : 'Expand section'}
          aria-expanded={open}
          className={cx(
            'cursor-pointer rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700',
            focusRing,
          )}
        >
          <ChevronRight
            className={cx('h-3 w-3 transition-transform duration-150', open && 'rotate-90')}
          />
        </button>
        <button
          type="button"
          onClick={toggle}
          className={cx(
            'ml-0.5 flex-1 truncate rounded-lg px-2 py-1 text-start text-[11px] font-bold uppercase tracking-wider text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700',
            focusRing,
          )}
        >
          {label}
        </button>
      </div>
      {open && (
        <ul className="mt-px flex flex-col gap-px">
          {items.map((item) => {
            const active = item.to === activeTo;
            return (
              <li key={item.to} className="relative">
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1.5 left-[-1.5px] top-1.5 w-0.5 rounded-full bg-emerald-600"
                  />
                )}
                <Link
                  ref={active ? linkRef : undefined}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'ml-[18px] flex rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                    focusRing,
                    active
                      ? 'font-medium text-emerald-800'
                      : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900',
                  )}
                >
                  <span className="truncate">{item.labelKey ? t(item.labelKey) : item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

function NavGroup({ section, open, onToggle, activeTo, linkRef, className }) {
  const { t, isRtl } = useLocale();
  const Icon = section.icon;
  const panelId = `nav-group-${section.id}`;
  const holdsActivePage = section.items.some((item) => item.to === activeTo);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className={cx(
          'group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm transition-colors hover:bg-zinc-100',
          focusRing,
          holdsActivePage ? 'font-medium text-zinc-900' : 'text-zinc-600 hover:text-zinc-900',
        )}
      >
        <Icon
          aria-hidden="true"
          strokeWidth={1.75}
          className={cx(
            'h-4 w-4 shrink-0',
            holdsActivePage ? 'text-zinc-700' : 'text-zinc-400 group-hover:text-zinc-600',
          )}
        />
        <span className="min-w-0 flex-1 truncate">{section.labelKey ? t(section.labelKey) : section.label}</span>
        <ChevronRight
          aria-hidden="true"
          className={cx(
            'h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 motion-reduce:transition-none',
            // In RTL, mirror the chevron: closed = pointing left, open = pointing down
            isRtl ? (open ? '-rotate-90' : 'rotate-180') : (open ? 'rotate-90' : ''),
          )}
        />
      </button>

      {/* Animates height via grid rows; `invisible` removes hidden links from the tab order. */}
      <div
        id={panelId}
        className={cx(
          'grid transition-[grid-template-rows,visibility] duration-200 ease-out motion-reduce:transition-none',
          open ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {section.dynamicTree && <DynamicNavTree />}
          {section.dynamicTree && (
            <div className="mx-3 my-2 border-t border-zinc-200" aria-hidden="true" />
          )}
          <ul className="my-1 ml-[17px] flex flex-col gap-px border-l border-zinc-200">
            {groupItems(section.items).map((segment, idx) => {
              if (segment.type === 'group') {
                return (
                  <NavSubGroup
                    key={`g-${segment.label}-${idx}`}
                    label={segment.label}
                    items={segment.items}
                    activeTo={activeTo}
                    linkRef={linkRef}
                  />
                );
              }
              const item = segment.item;
              const active = item.to === activeTo;
              return (
                <li key={item.to} className="relative">
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1.5 left-[-1.5px] top-1.5 w-0.5 rounded-full bg-emerald-600"
                    />
                  )}
                  <Link
                    ref={active ? linkRef : undefined}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={cx(
                      'ml-2 flex rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                      focusRing,
                      active
                        ? 'font-medium text-emerald-800'
                        : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900',
                    )}
                  >
                    <span className="truncate">{item.labelKey ? t(item.labelKey) : item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ open, setOpen }) {
  const { t } = useLocale();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, features } = useAuth()
  const isTeacher = user?.role === 'teacher';;

  // Filter sections + items by the current user's feature access.
  //   features === 'all'  → admin/developer, sees everything
  //   features === null   → still loading
  //   features === [...]  → teacher, sees only granted features
  const visibleSections = useMemo(() => {
    const canSee = (obj) => {
      if (!obj.feature) return true;
      if (features === null) return false;
      if (features === 'all') return true;
      return Array.isArray(features) && features.includes(obj.feature);
    };
    return NAV_SECTIONS
      .filter(canSee)
      .map((s) => ({ ...s, items: (s.items || []).filter(canSee) }))
      .filter((s) => !s.items || s.items.length > 0);
  }, [features]);

  // Role filter — teachers see only items tagged with their role
  const roleFilteredSections = useMemo(() => {
    const userRole = user?.role;
    if (!userRole) return visibleSections;
    // Generic role filter — items without a `roles` array stay visible to everyone;
    // items with a `roles` array are only visible if the user's role is in it.
    return visibleSections
      .map(sec => ({
        ...sec,
        items: (sec.items || []).filter(it => {
          if (!Array.isArray(it.roles)) return true;
          return it.roles.includes(userRole);
        }),
      }))
      .filter(sec => (sec.items || []).length > 0);
  }, [visibleSections, user]);


  const active = findActiveNav(pathname);
  const activeTo = active?.item.to ?? null;
  const activeGroupId = active?.section.collapsible ? active.section.id : null;

  const [openGroups, setOpenGroups] = useState(() => {
    const ids = new Set(loadOpenGroups());
    if (activeGroupId) ids.add(activeGroupId);
    return ids;
  });
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  const navRef = useRef(null);
  const searchRef = useRef(null);
  const activeLinkRef = useRef(null);

  const results = useMemo(() => searchNav(query, features), [query, features]);
  const searching = query.trim() !== '';
  const hasResults = searching && results.length > 0;

  // Open the group that holds the current page, e.g. after arriving from a link on another page.
  useEffect(() => {
    if (!activeGroupId) return;
    setOpenGroups((prev) => (prev.has(activeGroupId) ? prev : new Set(prev).add(activeGroupId)));
  }, [activeGroupId]);

  useEffect(() => {
    saveOpenGroups([...openGroups]);
  }, [openGroups]);

  // Keep the current page in view when the nav is scrolled.
  useEffect(() => {
    scrollIntoNav(navRef.current, activeLinkRef.current);
  }, [activeTo]);

  useEffect(() => {
    if (searching) scrollIntoNav(navRef.current, document.getElementById(`${RESULTS_ID}-${highlighted}`));
  }, [highlighted, searching]);

  // Press "/" anywhere to find a page.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Escape closes the mobile drawer.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  const toggleGroup = (id) =>
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const clearSearch = () => {
    setQuery('');
    setHighlighted(0);
  };

  const onSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      if (query) {
        event.stopPropagation();
        clearSearch();
      } else {
        searchRef.current?.blur();
      }
      return;
    }

    if (!results.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlighted((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlighted((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[highlighted] ?? results[0];
      clearSearch();
      searchRef.current?.blur();
      setOpen(false);
      navigate(target.item.to);
    }
  };

  // Any link click inside the nav closes the mobile drawer, even when it points at the current page.
  const onNavClick = (event) => {
    if (event.target.closest('a')) {
      clearSearch();
      setOpen(false);
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={cx(
          'fixed inset-0 z-40 bg-zinc-900/40 transition-opacity duration-200 motion-reduce:transition-none md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-zinc-200 bg-white',
          'transition-[translate,transform,visibility] duration-200 ease-out motion-reduce:transition-none',
          'md:static md:z-auto md:w-64 md:max-w-none md:translate-x-0 md:visible',
          open ? 'visible translate-x-0' : 'invisible -translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-zinc-200 px-3">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className={cx('flex items-center gap-2.5 rounded-lg px-2.5 py-1.5', focusRing)}
          >
            <DayMark />
            <span className="text-[15px] font-semibold tracking-tight text-zinc-900">Daybook</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className={cx(
              'ml-auto cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 md:hidden',
              focusRing,
            )}
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pb-3 pt-4">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setHighlighted(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder={t('admin.auto.find_a_page')}
              aria-label={t('admin.auto.find_a_page')}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={hasResults}
              aria-controls={hasResults ? RESULTS_ID : undefined}
              aria-activedescendant={hasResults ? `${RESULTS_ID}-${highlighted}` : undefined}
              autoComplete="off"
              spellCheck={false}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-9 text-sm text-zinc-900 transition-colors placeholder:text-zinc-500 hover:border-zinc-300 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
                className={cx(
                  'absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700',
                  focusRing,
                )}
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-2 top-1/2 hidden h-5 min-w-[20px] -translate-y-1/2 items-center justify-center rounded border border-zinc-200 bg-white px-1 text-[11px] text-zinc-500 md:flex">
                /
              </kbd>
            )}
          </div>
        </div>

        <nav
          ref={navRef}
          aria-label="Main"
          onClick={onNavClick}
          className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6"
        >
          {hasResults && (
            <ul id={RESULTS_ID} role="listbox" aria-label="Matching pages" className="flex flex-col gap-px">
              {results.map(({ section, item }, index) => {
                const Icon = item.icon ?? section.icon;
                const isHighlighted = index === highlighted;

                return (
                  <li key={item.to} role="presentation">
                    <Link
                      id={`${RESULTS_ID}-${index}`}
                      role="option"
                      aria-selected={isHighlighted}
                      tabIndex={-1}
                      to={item.to}
                      onMouseMove={() => setHighlighted(index)}
                      className={cx(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm',
                        isHighlighted ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-600',
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={cx('h-4 w-4 shrink-0', isHighlighted ? 'text-zinc-600' : 'text-zinc-400')}
                      />
                      <span className="min-w-0 flex-1 truncate">{item.labelKey ? t(item.labelKey) : item.label}</span>
                      {section.label && (
                        <span className="shrink-0 text-xs text-zinc-500">{section.labelKey ? t(section.labelKey) : section.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {searching && results.length === 0 && (
            <div className="px-2.5 py-4 text-sm">
              <p className="text-zinc-500">No pages match “{query.trim()}”.</p>
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  searchRef.current?.focus();
                }}
                className={cx(
                  'mt-2 cursor-pointer rounded font-medium text-emerald-700 hover:text-emerald-900',
                  focusRing,
                )}
              >
                Clear search
              </button>
            </div>
          )}

          {!searching &&
            roleFilteredSections.map((section, index) => {
              const spacing = sectionSpacing(section, roleFilteredSections[index - 1]);

              if (section.collapsible) {
                return (
                  <NavGroup
                    key={section.id}
                    className={spacing}
                    section={section}
                    open={openGroups.has(section.id)}
                    onToggle={() => toggleGroup(section.id)}
                    activeTo={activeTo}
                    linkRef={activeLinkRef}
                  />
                );
              }

              return (
                <ul key={section.id} className={cx('flex flex-col gap-px', spacing)}>
                  {section.items.map((item) => (
                    <li key={item.to}>
                      <TopLink item={item} active={item.to === activeTo} linkRef={activeLinkRef} />
                    </li>
                  ))}
                </ul>
              );
            })}
        </nav>
      </aside>
    </>
  );
}