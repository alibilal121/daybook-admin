import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import useAdminCopy from '../hooks/useAdminCopy';
import { NAV_SECTIONS, getVisibleNav, navLabel, matchesNavQuery } from '../components/navConfig';
import { PageHeader, Input, EmptyState } from '../components/ui';

export default function Workspace() {
  const { workspace } = useParams();
  const { features, user } = useAuth();
  const copy = useAdminCopy();
  const [query, setQuery] = useState('');
  const definition = NAV_SECTIONS.find(section => section.id === workspace && section.collapsible);
  const section = getVisibleNav(features, user?.role).find(section => section.id === workspace);
  const groups = useMemo(() => {
    const result = new Map();
    for (const item of section?.items || []) {
      if (!matchesNavQuery(item, section, query, copy)) continue;
      if (!result.has(item.toolGroup)) result.set(item.toolGroup, []);
      result.get(item.toolGroup).push(item);
    }
    return [...result.entries()];
  }, [section, query, copy]);
  if (!definition) return <Navigate to="/" replace />;
  const Icon = definition.icon;
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title={navLabel(definition, copy)} description={copy(definition.descriptionKey)} />
      <div className="relative mb-8 max-w-lg">
        <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-zinc-400" />
        <Input value={query} onChange={event => setQuery(event.target.value)}
          aria-label={copy('admin.redesign.searchTools')} placeholder={copy('admin.redesign.searchTools')}
          className="h-10 ps-9" />
      </div>
      {features === null ? <p role="status">{copy('admin.redesign.loading')}</p> :
        groups.length === 0 ? <EmptyState icon={Icon}
          title={copy(`admin.redesign.${section ? 'noTools' : 'noAccess'}`)}
          description={copy(`admin.redesign.${section ? 'noToolsDescription' : 'noAccessDescription'}`)} /> :
        <div className="grid gap-8 lg:grid-cols-2">
          {groups.map(([group, items]) => (
            <section key={group} className="min-w-0">
              <h2 className="mb-3 text-sm font-semibold text-zinc-500">{copy(`admin.redesign.${group}`)}</h2>
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
                {items.map(item => (
                  <Link key={item.to} to={item.to}
                    className="group flex min-h-14 items-center justify-between gap-3 border-b border-zinc-100 px-5 py-3 text-sm font-medium text-zinc-800 transition-colors last:border-0 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600">
                    <span>{navLabel(item, copy)}</span>
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-zinc-400 rtl:-rotate-90" />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>}
    </div>
  );
}
