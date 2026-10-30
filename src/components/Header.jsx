import AccountAvatar from './AccountAvatar';
import { adminText, useAdminText } from "../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, UserRound, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import NotificationBell from './NotificationBell';
import HubTabs from './HubTabs';
import { useLocale } from '../contexts/LocaleContext';
import LanguageSwitcher from './LanguageSwitcher';

const cx = (...classes) => classes.filter(Boolean).join(' ');

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600';

function AccountMenu() {
  useAdminText();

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
        aria-label={adminText(t('admin.header.accountMenu'))}
        className={cx(
          'flex cursor-pointer items-center gap-2 rounded-full p-1 transition-colors hover:bg-paper sm:pe-2.5',
          open && 'bg-paper',
          focusRing,
        )}
      >
        <AccountAvatar user={user} />
        <ChevronDown
          aria-hidden="true"
          className={cx(
            'hidden h-4 w-4 text-mute transition-transform duration-200 motion-reduce:transition-none sm:block',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div
          id="account-menu"
          className="absolute end-0 top-full mt-2 w-64 rounded-xl border border-line bg-surface p-1.5 shadow-lg shadow-zinc-900/5"
        >
          <div className="flex items-center gap-3 px-2.5 py-2">
            <AccountAvatar user={user} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{name}</p>
              <p className="text-xs text-slate">{adminText(user?.role || 'user')}</p>
            </div>
          </div>

          <div className="my-1.5 border-t border-zinc-100" />

          <Link
            to="/profile"
            className={cx(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate transition-colors hover:bg-paper hover:text-ink',
              focusRing,
            )}
          >
            <UserRound aria-hidden="true" strokeWidth={1.75} className="h-4 w-4 text-mute" />
            {adminText('My profile')}
          </Link>
          <Link to="/security" className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate hover:bg-paper hover:text-ink">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-mute" />{adminText('Account security')}
          </Link>
          <button
            type="button"
            onClick={logout}
            className={cx(
              'group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-sm text-slate transition-colors hover:bg-red-50 hover:text-red-700',
              focusRing,
            )}
          >
            <LogOut
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-4 w-4 text-mute group-hover:text-red-600"
            />{t('admin.auto.log_out')}</button>
        </div>
      )}
    </div>
  );
}

export default function Header({ toggleSidebar }) {
  useAdminText();

  const { t } = useLocale();

  return (
    <header className="admin-header relative z-30 flex h-16 shrink-0 items-center gap-3 bg-surface px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label={adminText(t('admin.header.openNav'))}
        className={cx(
          '-ms-1.5 cursor-pointer rounded-lg p-1.5 text-slate transition-colors hover:bg-paper hover:text-ink md:hidden',
          focusRing,
        )}
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>

      <div className="admin-header-tabs"><HubTabs /></div>

      <LanguageSwitcher />
      <NotificationBell />
      <AccountMenu />
    </header>
  );
}
