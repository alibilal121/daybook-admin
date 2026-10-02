import { AlertTriangle, Loader2 } from 'lucide-react';
import useAdminCopy from '../../hooks/useAdminCopy';
import { Button, EmptyState } from './index';

export function LoadingState() {
  const copy = useAdminCopy();
  return <div role="status" className="flex items-center justify-center gap-3 rounded-xl border border-zinc-200 bg-white py-16 text-sm text-zinc-500">
    <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />
    {copy('admin.redesign.loading')}
  </div>;
}
export function ErrorState({ onRetry }) {
  const copy = useAdminCopy();
  return <div role="alert"><EmptyState icon={AlertTriangle} title={copy('admin.redesign.loadError')}
    description={copy('admin.redesign.loadErrorDescription')}
    action={<Button variant="secondary" onClick={onRetry}>{copy('admin.redesign.retry')}</Button>} /></div>;
}
export function Pagination({ page, totalPages, count, onPageChange }) {
  const copy = useAdminCopy();
  return <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-500">
    <span role="status">{copy('admin.redesign.results', { n: count })}</span>
    {totalPages > 1 && <nav aria-label={copy('admin.redesign.page', { page, total: totalPages })} className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>{copy('admin.redesign.previous')}</Button>
      <span>{copy('admin.redesign.page', { page, total: totalPages })}</span>
      <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>{copy('admin.redesign.next')}</Button>
    </nav>}
  </div>;
}
