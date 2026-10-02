import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, LogOut, Menu, Settings } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';
import { findActiveNav, navLabel } from './navConfig';
import useAdminCopy from '../hooks/useAdminCopy';
import { useLocale } from '../contexts/LocaleContext';
import LanguageSwitcher from './LanguageSwitcher';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600';

function initialsFor(name) {
  const parts = name.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0][0];
  return letters.toUpperCase();
}

function Avatar({ name }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700 ring-1 ring-inset ring-zinc-200"
    >
      {initialsFor(name)}
    </span>
  );
}

function AccountMenu() {
  const { t } = useLocale();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  const name = user?.username || 'Admin';

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-expanded={open}
        aria-controls={open ? 'account-menu' : undefined}
        aria-label={t('admin.header.accountMenu')}
        className={cx(
          'flex cursor-pointer items-center gap-2 rounded-full p-1 transition-colors hover:bg-zinc-100 sm:pe-2.5',
          open && 'bg-zinc-100',
          focusRing,
        )}
      >
        <Avatar name={name} />
        <span className="hidden max-w-[10rem] truncate text-sm font-medium text-zinc-700 sm:block">
          {name}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cx(
            'hidden h-4 w-4 text-zinc-400 transition-transform duration-200 motion-reduce:transition-none sm:block',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div
          id="account-menu"
          className="absolute end-0 top-full mt-2 w-64 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg shadow-zinc-900/5"
        >
          <div className="flex items-center gap-3 px-2.5 py-2">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-900">{name}</p>
              {user?.email && <p className="truncate text-xs text-zinc-500">{user.email}</p>}
            </div>
          </div>

          <div className="my-1.5 border-t border-zinc-100" />

          <Link
            to="/settings"
            className={cx(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900',
              focusRing,
            )}
          >
            <Settings aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 text-zinc-400" />
            Settings
          </Link>
          <button
            type="button"
            onClick={logout}
            className={cx(
              'group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-zinc-700 transition-colors hover:bg-red-50 hover:text-red-700',
              focusRing,
            )}
          >
            <LogOut
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-4 w-4 text-zinc-400 group-hover:text-red-600"
            />{t('admin.auto.log_out')}</button>
        </div>
      )}
    </div>
  );
}

export default function Header({ toggleSidebar }) {
  const { t } = useLocale();
  const copy = useAdminCopy();
  const { pathname } = useLocation();
  const active = findActiveNav(pathname);

  return (
    <header className="relative z-30 flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={t('admin.header.openNav')}
        className={cx(
          '-ms-1.5 cursor-pointer rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 md:hidden',
          focusRing,
        )}
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-sm">
          {active?.section.label && (
            <>
              <li className="truncate text-zinc-500">{navLabel(active.section, copy)}</li>
              <li aria-hidden="true" className="shrink-0">
                <ChevronRight className="h-3.5 w-3.5 text-zinc-300 rtl:rotate-180" />
              </li>
            </>
          )}
          <li aria-current="page" className="min-w-0 truncate font-medium text-zinc-900">
            {active ? navLabel(active.item, copy) : t('admin.header.adminPanel')}
          </li>
        </ol>
      </nav>

      <LanguageSwitcher />
      <NotificationBell />
      <AccountMenu />
    </header>
  );
}