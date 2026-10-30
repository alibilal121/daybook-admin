import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { NAV_GROUPS, NAV_SECTIONS, canSee, firstVisible, navLabel, findActiveNav, searchNav } from './navConfig';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import DynamicNavTree from './DynamicNavTree';

const OPEN_GROUPS_KEY = 'daybook:sidebar:open-groups';
const RESULTS_ID = 'sidebar-page-results';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-pine';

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

function ModuleRow({section,ctx,active,openGroups,toggleGroup,linkRef}){
  useAdminText();

 const {t,isRtl}=useLocale();const Icon=section.icon;
 const expanded=openGroups.has(section.id),holds=active?.section.id===section.id;
 const landing=firstVisible(section,ctx),children=(section.items||[]).filter(r=>canSee(r,ctx));
 const direct=section.tabs||!section.items;
 const label=<><Icon aria-hidden="true" strokeWidth={1.75} className="admin-nav-icon"/><span className="min-w-0 flex-1 truncate">{navLabel(section,t)}</span></>;
 return <div className="admin-nav-module">
  <div className={'admin-module-row '+(holds?'is-open':'')}>
   {landing?<Link to={landing} ref={holds&&active.item===section?linkRef:undefined} onClick={()=>{if(!direct&&!expanded)toggleGroup(section.id)}} aria-current={holds&&active.item===section?'page':undefined} className={'admin-nav-row '+(holds&&active.item===section?'is-active':'')}>{adminText(label)}</Link>:<button type="button" onClick={()=>toggleGroup(section.id)} className="admin-nav-row" aria-expanded={expanded}>{adminText(label)}</button>}
   {!direct&&<button type="button" onClick={()=>toggleGroup(section.id)} aria-label={adminText(t(expanded?'admin.nav.v2.collapse_section':'admin.nav.v2.expand_section'))} aria-expanded={expanded} aria-controls={'nav-'+section.id} className="admin-nav-toggle"><ChevronRight aria-hidden="true" className={'h-4 w-4 transition-transform '+(expanded?'rotate-90':isRtl?'rotate-180':'')}/></button>}
  </div>
  {!direct&&expanded&&<div id={'nav-'+section.id} className="admin-child-rail">
   {children.map(row=>{const current=holds&&active.item.to===row.to;return <Link key={row.id||row.to} to={firstVisible(row,ctx)} ref={current?linkRef:undefined} aria-current={current?'page':undefined} className={'admin-child-row '+(current?'is-active':'')}>{navLabel(row,t)}</Link>})}
   {section.browseTree&&canSee({feature:'curriculum'},ctx)&&<div className="admin-browse"><button type="button" aria-expanded={openGroups.has('curriculum-browse')} aria-controls="curriculum-browse-panel" onClick={()=>toggleGroup('curriculum-browse')} className="admin-child-row w-full text-start"><span className="flex-1">{t('admin.nav.v2.browse')}</span><ChevronRight aria-hidden="true" className={'h-3 w-3 '+(openGroups.has('curriculum-browse')?'rotate-90':isRtl?'rotate-180':'')}/></button>{openGroups.has('curriculum-browse')&&<div id="curriculum-browse-panel"><DynamicNavTree/></div>}</div>}
  </div>}
 </div>;
}

export default function Sidebar({ open, setOpen }) {
  useAdminText();

  const { t, isRtl } = useLocale();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, features } = useAuth()
  const ctx=useMemo(()=>({features,role:user?.role,t}),[features,user?.role,t]);
  const visibleGroups=useMemo(()=>NAV_GROUPS.map(g=>({...g,modules:g.modules.filter(m=>canSee(m,ctx))})).filter(g=>g.modules.length),[ctx]);
  const active = findActiveNav(pathname);
  const activeTo = active?.item.to ?? null;
  const activeGroupId = active?.section.items ? active.section.id : null;

  const [openGroups, setOpenGroups] = useState(() => {
    const valid=new Set([...NAV_SECTIONS.filter(m=>m.items).map(m=>m.id),'curriculum-browse']);
    const ids = new Set(loadOpenGroups().filter(id=>valid.has(id)));
    if (activeGroupId) ids.add(activeGroupId);
    return ids;
  });
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);

  const navRef = useRef(null);
  const searchRef = useRef(null);
  const activeLinkRef = useRef(null);

  const results = useMemo(() => searchNav(query, ctx), [query, ctx]);
  useEffect(()=>{setHighlighted(i=>Math.min(i,Math.max(0,results.length-1)))},[results.length]);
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
          'fixed inset-0 z-40 bg-ink/40 transition-opacity duration-200 motion-reduce:transition-none md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        className={cx(
          'admin-sidebar fixed inset-y-0 start-0 z-50 flex w-80 max-w-[88vw] flex-col border-e border-line bg-surface',
          'transition-[translate,transform,visibility] duration-200 ease-out motion-reduce:transition-none',
          'md:static md:z-auto md:w-64 md:max-w-none md:translate-x-0 md:visible',
          open ? 'visible translate-x-0' : (isRtl?'invisible translate-x-full':'invisible -translate-x-full'),
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-line px-3">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className={cx('flex items-center gap-2.5 rounded-lg px-2.5 py-1.5', focusRing)}
          >
            <img src="/admin/erydu-logo-transparent.png" alt="" className="h-8 w-8 object-contain" />
            <span className="text-[15px] font-semibold tracking-tight text-ink">{adminText("Erydu")}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={adminText(t('admin.nav.v2.close_navigation'))}
            className={cx(
              'ms-auto cursor-pointer rounded-lg p-1.5 text-mute transition-colors hover:bg-paper hover:text-slate md:hidden',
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
              className="pointer-events-none absolute start-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute"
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
              placeholder={adminText(t('admin.auto.find_a_page'))}
              aria-label={adminText(t('admin.auto.find_a_page'))}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={hasResults}
              aria-controls={hasResults ? RESULTS_ID : undefined}
              aria-activedescendant={hasResults ? `${RESULTS_ID}-${highlighted}` : undefined}
              autoComplete="off"
              spellCheck={false}
              className="h-9 w-full rounded-lg border border-line bg-paper ps-9 pe-9 text-sm text-ink transition-colors placeholder:text-slate hover:border-zinc-300 focus:border-pine focus:bg-surface focus:outline-none focus:ring-2 focus:ring-pine/20"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  searchRef.current?.focus();
                }}
                aria-label={adminText(t('admin.nav.v2.clear_search'))}
                className={cx(
                  'absolute end-1.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-mute transition-colors hover:bg-paper hover:text-slate',
                  focusRing,
                )}
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute end-2 top-1/2 hidden h-5 min-w-[20px] -translate-y-1/2 items-center justify-center rounded border border-line bg-surface px-1 text-[11px] text-slate md:flex">
                /
              </kbd>
            )}
          </div>
        </div>

        <nav
          ref={navRef}
          aria-label={adminText(t('admin.nav.v2.main'))}
          onClick={onNavClick}
          className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6"
        >
          {hasResults && (
            <ul id={RESULTS_ID} role="listbox" aria-label={adminText(t('admin.nav.v2.matching_pages'))} className="flex flex-col gap-px">
              {results.map(({ section, item, row, tab }, index) => {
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
                        isHighlighted ? 'bg-paper text-ink' : 'text-slate',
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className={cx('h-4 w-4 shrink-0', isHighlighted ? 'text-slate' : 'text-mute')}
                      />
                      <span className="min-w-0 flex-1"><span className="block truncate">{navLabel(item,t)}</span><span className="block truncate text-xs text-slate">{navLabel(section,t)}{tab&&row!==section?' › '+navLabel(row,t):''}</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}

          {searching && results.length === 0 && (
            <div className="px-2.5 py-4 text-sm">
              <p className="text-slate">{t('admin.nav.v2.no_matches',{query:query.trim()})}</p>
              <button
                type="button"
                onClick={() => {
                  clearSearch();
                  searchRef.current?.focus();
                }}
                className={cx(
                  'mt-2 cursor-pointer rounded font-medium text-pine hover:text-pine',
                  focusRing,
                )}
              >
                {t('admin.nav.v2.clear_search')}
              </button>
            </div>
          )}

          {!searching&&visibleGroups.map(group=><div key={group.id} className="admin-nav-group">{group.label&&<h2 className="admin-nav-caption">{navLabel(group,t)}</h2>}{group.modules.map(section=><ModuleRow key={section.id} section={section} ctx={ctx} active={active} openGroups={openGroups} toggleGroup={toggleGroup} linkRef={activeLinkRef}/>)}</div>)}
        </nav>
      </aside>
    </>
  );
}
