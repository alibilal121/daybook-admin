import { adminText, useAdminText } from "../../i18n/adminText";
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

// Shared top-level navigation for the Hear it library and staff-only pipeline.
// These are route links so each screen keeps its URL and independent state.
export default function HearItTabs({ actions }) {
  useAdminText();

  const { user } = useAuth();
  const canManagePipeline = user?.role === 'admin' || user?.role === 'developer';
  const linkClass = ({ isActive }) =>
    'inline-flex shrink-0 items-center border-b-2 px-4 py-3 text-sm font-semibold transition-colors ' +
    (isActive
      ? 'border-emerald-600 text-emerald-800'
      : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-900');

  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200">
    <nav aria-label={adminText("Hear it sections")} className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
      <NavLink to="/learning/clips" end className={linkClass}>{adminText("Clip library")}</NavLink>
      {canManagePipeline && (
        <NavLink to="/learning/clip-pipeline" className={linkClass}>{adminText("Clip Pipeline")}</NavLink>
      )}
    </nav>
    {actions && <div className="flex shrink-0 items-center pb-1">{actions}</div>}
    </div>
  );
}
