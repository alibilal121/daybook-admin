import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, RefreshCw, Search } from 'lucide-react';
import { getBooks, getPending } from '../../api/marketplace';
import { useLocale } from '../../contexts/LocaleContext';
import useAdminCopy from '../../hooks/useAdminCopy';
import { Badge, Button, EmptyState, Input, PageHeader, Select } from '../../components/ui';
import { ErrorState, LoadingState, Pagination } from '../../components/ui/ListStates';
import { filterBooks, paginate } from '../../lib/adminLists';

const STATUS_TONES = { draft: 'zinc', pending: 'amber', published: 'emerald', rejected: 'red', archived: 'zinc' };
const STATUSES = Object.keys(STATUS_TONES);
export default function BookList({ pendingOnly = true }) {
  const copy = useAdminCopy();
  const { lang } = useLocale();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(false);
    const request = pendingOnly ? getPending() : getBooks(status ? { status } : {});
    request.then(rows => {
      if (!Array.isArray(rows)) throw new Error('Invalid book list response');
      if (alive) { setBooks(rows); setPage(1); }
    }).catch(() => { if (alive) { setError(true); setBooks([]); } })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [pendingOnly, status, refresh]);

  const filtered = useMemo(() => filterBooks(books, query), [books, query]);
  const pagination = paginate(filtered, page);
  const titleKey = pendingOnly ? 'pendingReview' : 'allBooks';
  const date = value => {
    if (!value) return '—';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString(lang);
  };
  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageHeader title={copy(`admin.redesign.${titleKey}`)}
        description={copy(`admin.redesign.${pendingOnly ? 'pendingDescription' : 'booksDescription'}`)}
        actions={<Button variant="secondary" disabled={loading} onClick={() => setRefresh(value => value + 1)}>
          <RefreshCw aria-hidden="true" className="h-4 w-4" />{copy('admin.redesign.refresh')}
        </Button>} />
      <nav aria-label={copy('admin.redesign.marketplace')} className="mb-6 flex gap-1 border-b border-zinc-200">
        {[['/marketplace/books', 'allBooks', !pendingOnly], ['/marketplace/pending', 'pendingReview', pendingOnly]].map(([to, label, current]) => (
          <Link key={to} to={to} aria-current={current ? 'page' : undefined}
            className={`border-b-2 px-4 py-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${current ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`}>
            {copy(`admin.redesign.${label}`)}
          </Link>
        ))}
      </nav>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-zinc-400" />
          <Input value={query} onChange={event => { setQuery(event.target.value); setPage(1); }}
            className="ps-9" aria-label={copy('admin.redesign.searchBooks')} placeholder={copy('admin.redesign.searchBooks')} />
        </div>
        {!pendingOnly && <Select value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}
          aria-label={copy('admin.redesign.status')}>
          <option value="">{copy('admin.redesign.allStatuses')}</option>
          {STATUSES.map(value => <option key={value} value={value}>{copy(`admin.redesign.${value}`)}</option>)}
        </Select>}
      </div>
      {loading ? <LoadingState /> : error ? <ErrorState onRetry={() => setRefresh(value => value + 1)} /> :
        filtered.length === 0 ? <EmptyState icon={BookOpen}
          title={copy(`admin.redesign.${pendingOnly && !query.trim() ? 'noPending' : 'noBooks'}`)}
          description={copy(`admin.redesign.${pendingOnly && !query.trim() ? 'noPendingDescription' : 'noBooksDescription'}`)} /> : (
          <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">
            <table className="w-full min-w-[760px] text-start text-sm">
              <caption className="sr-only">{copy(`admin.redesign.${titleKey}`)}</caption>
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-500">
                <tr>{['title', 'creator', 'subject', pendingOnly ? 'price' : 'lessons', 'status', pendingOnly ? 'submitted' : 'updated', 'actions'].map(key => (
                  <th key={key} scope="col" className="px-4 py-3 text-start">{copy(`admin.redesign.${key}`)}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pagination.rows.map(book => {
                  const title = (lang === 'ar' ? book.title_ar : book.title_en) || book.title_ar || book.title_en || String(book.id);
                  const alternate = lang === 'ar' ? book.title_en : book.title_ar;
                  const needsReview = book.status === 'pending';
                  return <tr key={book.id} className="hover:bg-zinc-50">
                    <td className="max-w-xs px-4 py-4"><span className="block font-medium text-zinc-900">{title}</span>
                      {alternate && alternate !== title && <span className="mt-1 block text-xs text-zinc-500">{alternate}</span>}
                    </td>
                    <td className="px-4 py-4 text-zinc-600">{book.creator_name || '—'}</td>
                    <td className="px-4 py-4 text-zinc-600">{book.grade_name || '—'} · {book.subject_name || '—'}</td>
                    <td className="px-4 py-4 tabular-nums">{pendingOnly ?
                      Number(book.is_free) ? copy('admin.redesign.free') : `${Number(book.price || 0).toLocaleString(lang)} ${book.currency || ''}` :
                      book.lesson_count ?? '—'}</td>
                    <td className="px-4 py-4"><Badge tone={STATUS_TONES[book.status] || 'zinc'}>
                      {STATUSES.includes(book.status) ? copy(`admin.redesign.${book.status}`) : book.status || '—'}
                    </Badge></td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-zinc-500">{date(pendingOnly ? book.submitted_at : book.updated_at)}</td>
                    <td className="px-4 py-4"><Link to={needsReview ? `/marketplace/review/${book.id}` : `/marketplace/books/${book.id}/view`}
                      aria-label={`${copy(`admin.redesign.${needsReview ? 'review' : 'open'}`)}: ${title}`}
                      className="inline-flex rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600">
                      {copy(`admin.redesign.${needsReview ? 'review' : 'open'}`)}
                    </Link></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        )}
      {!loading && !error && <Pagination page={pagination.page} totalPages={pagination.totalPages}
        count={filtered.length} onPageChange={setPage} />}
      {!pendingOnly && !loading && !error && books.length >= 500 &&
        <p className="mt-3 text-xs text-zinc-500">{copy('admin.redesign.booksLimit')}</p>}
    </div>
  );
}
