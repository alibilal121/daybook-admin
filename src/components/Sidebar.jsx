import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { findActiveNav, getSidebarNav, navLabel, searchNav } from './navConfig';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import useAdminCopy from '../hooks/useAdminCopy';

const STORAGE_KEY = 'daybook:sidebar:workspace';
const RESULTS_ID = 'sidebar-page-results';
const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600';
const cx = (...values) => values.filter(Boolean).join(' ');
function savedWorkspace() {
  try { return window.localStorage.getItem(STORAGE_KEY); } catch { return null; }
}

export default function Sidebar({ open, setOpen }) {
  const { pathname } = useLocation();
  const { user, features } = useAuth();
  const { isRtl } = useLocale();
  const copy = useAdminCopy();
  const navigate = useNavigate();
  const active = findActiveNav(pathname);
  const [expanded, setExpanded] = useState(() => active?.section.collapsible ? active.section.id : savedWorkspace());
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const searchRef = useRef(null);
  const asideRef = useRef(null);
  const activeRef = useRef(null);
  const navRef = useRef(null);
  const searching = query.trim().length > 0;
  const sections = useMemo(() => getSidebarNav(features, user?.role, pathname), [features, user?.role, pathname]);
  const results = useMemo(() => searchNav(query, features, user?.role, copy), [query, features, user?.role, copy]);
  const selected = Math.min(highlighted, Math.max(0, results.length - 1));

  useEffect(() => {
    if (active?.section.collapsible) setExpanded(active.section.id);
    setQuery('');
    setHighlighted(0);
  }, [pathname, active?.section.id, active?.section.collapsible]);
  useEffect(() => {
    try {
      if (expanded) window.localStorage.setItem(STORAGE_KEY, expanded);
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch { /* Storage is optional. */ }
  }, [expanded]);
  useEffect(() => {
    if (!navRef.current || !activeRef.current) return;
    const box = navRef.current.getBoundingClientRect();
    const link = activeRef.current.getBoundingClientRect();
    if (link.top < box.top) navRef.current.scrollTop -= box.top - link.top + 12;
    else if (link.bottom > box.bottom) navRef.current.scrollTop += link.bottom - box.bottom + 12;
  }, [pathname, expanded]);
  useEffect(() => {
    const findPage = event => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
      event.preventDefault();
      // On mobile the drawer must be visible before its input can receive focus.
      if (window.matchMedia('(max-width: 767px)').matches) setOpen(true);
      else searchRef.current?.focus();
    };
    document.addEventListener('keydown', findPage);
    return () => document.removeEventListener('keydown', findPage);
  }, [setOpen]);
  useEffect(() => {
    if (!open || !window.matchMedia('(max-width: 767px)').matches) return;
    const previous = document.activeElement;
    searchRef.current?.focus();
    const trapFocus = event => {
      if (event.key === 'Escape') { setOpen(false); return; }
      if (event.key !== 'Tab') return;
      const elements = [...asideRef.current.querySelectorAll('a[href], button, input')]
        .filter(element => element.getClientRects().length > 0 && !element.disabled && element.tabIndex >= 0);
      const first = elements[0], last = elements.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', trapFocus);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      previous?.focus?.();
    };
  }, [open, setOpen]);

  const clearSearch = () => { setQuery(''); setHighlighted(0); };
  const keyDown = event => {
    if (event.key === 'Escape' && query) { event.stopPropagation(); clearSearch(); return; }
    if (!results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = (selected + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setHighlighted(next);
      document.getElementById(`${RESULTS_ID}-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      navigate(results[selected].item.to);
      clearSearch();
      setOpen(false);
    }
  };
  const itemLink = (item, section) => {
    const current = active?.item.to === item.to;
    return (
      <Link key={item.to} ref={current ? activeRef : undefined} to={item.to}
        aria-current={current ? 'page' : undefined}
        className={cx('flex min-h-10 items-center rounded-lg px-3 py-2 text-sm transition-colors', focusRing,
          current ? 'bg-emerald-50 font-medium text-emerald-800' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900')}>
        {navLabel(item, copy)}
      </Link>
    );
  };
  return (
    <>
      <div aria-hidden="true" onClick={() => setOpen(false)}
        className={cx('fixed inset-0 z-40 bg-zinc-900/40 transition-opacity motion-reduce:transition-none md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0')} />
      <aside ref={asideRef} aria-label={copy('admin.redesign.mainNavigation')}
        className={cx('fixed inset-y-0 start-0 z-50 flex w-72 max-w-[85vw] flex-col border-e border-zinc-200 bg-white',
          'transition-transform duration-200 motion-reduce:transition-none md:static md:z-auto md:w-64 md:max-w-none md:visible md:translate-x-0',
          open ? 'visible translate-x-0' : isRtl ? 'invisible translate-x-full' : 'invisible -translate-x-full')}>
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 px-5">
          <Link to="/" className={cx('flex items-center gap-3 rounded-lg', focusRing)}>
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-sm font-semibold text-white">D</span>
            <span className="text-base font-semibold tracking-tight text-zinc-900">Daybook</span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label={copy('admin.redesign.closeNavigation')}
            className={cx('ms-auto rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 md:hidden', focusRing)}>
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
        <div className="px-3 py-4">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input ref={searchRef} value={query} onChange={event => { setQuery(event.target.value); setHighlighted(0); }}
              onKeyDown={keyDown} placeholder={copy('admin.redesign.searchPages')} aria-label={copy('admin.redesign.searchPages')}
              role="combobox" aria-autocomplete="list" aria-expanded={searching && results.length > 0}
              aria-controls={searching && results.length ? RESULTS_ID : undefined}
              aria-activedescendant={searching && results.length ? `${RESULTS_ID}-${selected}` : undefined}
              autoComplete="off" spellCheck={false}
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 ps-9 pe-9 text-sm placeholder:text-zinc-500 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20" />
            {query && <button type="button" onClick={() => { clearSearch(); searchRef.current?.focus(); }}
              aria-label={copy('admin.redesign.clearSearch')} className={cx('absolute end-1 top-1 rounded p-1.5 text-zinc-500 hover:bg-zinc-100', focusRing)}>
              <X aria-hidden="true" className="h-4 w-4" />
            </button>}
          </div>
        </div>
        <nav ref={navRef} aria-label={copy('admin.redesign.mainNavigation')}
          onClick={event => { if (event.target.closest('a')) { clearSearch(); setOpen(false); } }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-6">
          {searching ? results.length ? (
            <ul id={RESULTS_ID} role="listbox" aria-label={copy('admin.redesign.matchingPages')} className="space-y-1">
              {results.map(({ section, item }, index) => (
                <li key={item.to} role="presentation">
                  <Link id={`${RESULTS_ID}-${index}`} role="option" aria-selected={index === selected} tabIndex={-1}
                    to={item.to} onMouseMove={() => setHighlighted(index)}
                    className={cx('flex flex-col gap-1 rounded-lg px-3 py-2 text-sm', index === selected ? 'bg-emerald-50 text-emerald-800' : 'text-zinc-600')}>
                    <span>{navLabel(item, copy)}</span>
                    <span className="text-xs text-zinc-500">{navLabel(section, copy)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-3 py-4 text-sm text-zinc-500">
              <p>{copy('admin.redesign.noPages', { query: query.trim() })}</p>
              <button type="button" onClick={clearSearch} className={cx('mt-3 rounded text-emerald-700', focusRing)}>{copy('admin.redesign.clearSearch')}</button>
            </div>
          ) : sections.map(section => {
            const Icon = section.icon;
            const current = active?.section.id === section.id;
            return section.collapsible ? (
              <div key={section.id} className="mt-2">
                <button type="button" aria-expanded={expanded === section.id} aria-controls={`workspace-nav-${section.id}`}
                  onClick={() => setExpanded(value => value === section.id ? null : section.id)}
                  className={cx('flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm hover:bg-zinc-100', focusRing,
                    current ? 'font-semibold text-zinc-900' : 'text-zinc-600')}>
                  <Icon aria-hidden="true" className={cx('h-4 w-4', current ? 'text-emerald-700' : 'text-zinc-400')} />
                  <span className="flex-1">{navLabel(section, copy)}</span>
                  <ChevronRight aria-hidden="true" className={cx('h-3.5 w-3.5 transition-transform motion-reduce:transition-none',
                    isRtl ? expanded === section.id ? '-rotate-90' : 'rotate-180' : expanded === section.id ? 'rotate-90' : '')} />
                </button>
                <div id={`workspace-nav-${section.id}`} hidden={expanded !== section.id} className="ms-5 mt-1 space-y-1 border-s border-zinc-200 ps-3">
                  {section.items.map(item => itemLink(item, section))}
                </div>
              </div>
            ) : <div key={section.id} className="space-y-1 border-b border-zinc-100 pb-3">{section.items.map(item => itemLink(item, section))}</div>;
          })}
        </nav>
      </aside>
    </>
  );
}
