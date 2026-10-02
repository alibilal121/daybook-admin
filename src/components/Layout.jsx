import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { VenetianMask } from 'lucide-react';
import '@fontsource-variable/lexend';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { featureForPath } from '../config/routeFeatures';

const ROOT_STYLE = {
  fontFamily: "'Lexend Variable', ui-sans-serif, system-ui, sans-serif",
  // Fits mobile browser toolbars; browsers without dvh ignore this and use h-screen.
  height: '100dvh',
};

export default function Layout({ children, fullHeight = false }) {
  const { t, isRtl } = useLocale();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isImpersonating, stopImpersonation, user, features } = useAuth();
  const { pathname } = useLocation();

  // Close the mobile drawer whenever the page changes (links, back button, redirects).
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  // Feature guard - redirect to dashboard if this route needs a feature
  // the user doesn't have. Backend also enforces (403), so bypassing this
  // in DevTools won't leak any data.
  const requiredFeature = featureForPath(pathname);
  const canAccess =
    !requiredFeature              ? true
    : features === null           ? null
    : features === 'all'          ? true
    : Array.isArray(features) && features.includes(requiredFeature) ? true
    : false;

  if (canAccess === null) return null;
  if (canAccess === false) return <Navigate to="/" replace />;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="flex h-screen overflow-hidden bg-zinc-100 text-zinc-900 antialiased"
      style={ROOT_STYLE}
    >
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Header toggleSidebar={() => setSidebarOpen((isOpen) => !isOpen)} />

        {isImpersonating && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 sm:px-6 lg:px-8">
            <VenetianMask
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-4 w-4 shrink-0 text-amber-600"
            />
            <p className="min-w-0 flex-1">
              You�re impersonating <span className="font-semibold">{user?.username}</span>
              {user?.email && <span className="text-amber-700"> ({user.email})</span>}
            </p>
            <button
              type="button"
              onClick={stopImpersonation}
              className="cursor-pointer rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              {t('admin.layout.stopImpersonating')}
            </button>
          </div>
        )}

        <main className={fullHeight ? "flex min-h-0 flex-1 flex-col overflow-hidden" : "min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8"}>{children}</main>
      </div>
    </div>
  );
}