import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, AlertTriangle, BookOpen } from 'lucide-react';
import { getBookFull, verifyBook, approveBook, rejectBook } from '../../api/marketplace';
import { toast } from 'react-toastify';

export default function BookReview() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const [book, setBook] = useState(null);
  const [verify, setVerify] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([getBookFull(id), verifyBook(id)])
      .then(([b, v]) => { setBook(b); setVerify(v); })
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const handleApprove = async () => {
    if (!confirm(adminText('Approve and publish this book? Lessons will be published.'))) return;
    setBusy(true);
    try {
      await approveBook(id, {});
      toast.success(adminText('Approved'));
      nav('/marketplace/pending');
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error(adminText('Reason required'));
    setBusy(true);
    try {
      await rejectBook(id, rejectReason);
      toast.success(adminText('Rejected'));
      nav('/marketplace/pending');
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!book) return <div className="p-8 text-rose-600">{t('admin.auto.book_not_found')}</div>;

  const lessons = (book.units || []).flatMap(u => u.lessons || []);

  return (
    <div>
      <Link to="/marketplace/pending" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-4">
        <ArrowLeft size={14} />{t('admin.auto.back_to_pending')}</Link>

      <div className="flex justify-between items-start mb-6">
        <div>
          <PageTitle contextual as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(book.title_ar)}</PageTitle>
          {book.title_en && <div className="text-zinc-500">{book.title_en}</div>}
          <div className="text-sm text-zinc-500 mt-2">{adminText(" by ")}<span className="font-medium text-zinc-900">{book.creator_name}</span>
            {book.grade_name && <> · {book.grade_name}</>}
            {book.subject_name && <> · {book.subject_name}</>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowReject(true)}
            disabled={busy}
            className="px-4 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-50 inline-flex items-center gap-2"
          >
            <XCircle size={16} />{actionLabel(adminText(" Reject "))}</button>
          <button
            onClick={handleApprove}
            disabled={busy || !verify?.ready}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-2"
            title={adminText(!verify?.ready ? 'Fix verification problems first' : '')}
          >
            <CheckCircle size={16} />{actionLabel(t('admin.auto.approve_publish'))}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-zinc-200 p-5">
            <h3 className="font-semibold mb-3">{t('admin.auto.description')}</h3>
            <div className="text-sm text-zinc-600 whitespace-pre-wrap">{book.description_ar || book.description_en || <span className="italic text-zinc-400">{t('admin.auto.no_description')}</span>}</div>
            <div className="mt-4 flex items-center gap-4 text-sm">
              <span className="text-zinc-500">{t('admin.auto.price')}</span>
              <span className="font-semibold">{book.is_free ? adminText('Free') : Number(book.price) <= 0 ? adminText('Pro-only') : `${Number(book.price).toLocaleString()} ${book.currency}`}</span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200 p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><BookOpen size={16} />{adminText(" Content (")}{book.units?.length || 0}{adminText(" units, ")}{lessons.length}{adminText(" lessons)")}</h3>
            {book.units?.length === 0 ? (
              <div className="text-sm text-zinc-400 italic">{t('admin.auto.no_units_yet')}</div>
            ) : (
              <div className="space-y-3">
                {book.units.map(u => (
                  <div key={u.id} className="border border-zinc-100 rounded-lg p-3">
                    <div className="font-medium text-sm mb-2">{u.rank_order}. {u.title_ar}</div>
                    <ul className="text-xs text-zinc-500 space-y-1 ml-4">
                      {(u.lessons || []).map(l => (
                        <li key={l.id} className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${l.content_size > 0 ? 'bg-emerald-500' : 'bg-zinc-300'}`} />
                          {l.title_ar}
                          <span className="text-zinc-400">· {l.game_type || adminText('no game')} · {(l.content_size || 0) > 0 ? `${Math.round(l.content_size/1024)}${adminText("kb")}` : adminText('no content')}</span>
                        </li>
                      ))}
                      {(!u.lessons || u.lessons.length === 0) && <li className="italic text-zinc-400">{t('admin.auto.no_lessons_in_this_unit')}</li>}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className={`rounded-xl border p-5 ${verify?.ready ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
            <div className="flex items-center gap-2 mb-3">
              {verify?.ready ? <CheckCircle size={18} className="text-emerald-600" /> : <AlertTriangle size={18} className="text-amber-600" />}
              <h3 className="font-semibold">{verify?.ready ? adminText('Ready to publish') : adminText('Not ready')}</h3>
            </div>
            {verify?.problems?.length > 0 ? (
              <ul className="text-xs space-y-1 text-amber-800">
                {verify.problems.map((p, i) => <li key={i}>• {p}</li>)}
              </ul>
            ) : (
              <div className="text-xs text-emerald-800">{t('admin.auto.all_checks_passed')}</div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-zinc-200 p-5 text-sm space-y-2">
            <h3 className="font-semibold mb-2">{t('admin.auto.metadata')}</h3>
            <div className="flex justify-between"><span className="text-zinc-500">{adminText("ID")}</span><span className="font-mono text-xs">{book.id}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.status')}</span><span className="font-medium">{adminText(book.status)}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.lessons')}</span><span className="tabular-nums">{verify?.lesson_count || 0}</span></div>
            <div className="flex justify-between"><span className="text-zinc-500">{t('admin.auto.created')}</span><span>{new Date(book.created_at).toLocaleDateString()}</span></div>
          </div>
        </div>
      </div>

      {showReject && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowReject(false)}>
          <div className="bg-white rounded-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-3">{t('admin.auto.reject_book')}</h3>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder={adminText("Explain what needs fixing…")}
              className="w-full border rounded-lg p-3 text-sm h-32"
            />
            <div className="flex gap-2 mt-4 justify-end">
              <button onClick={() => setShowReject(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
              <button onClick={handleReject} disabled={busy} className="px-4 py-2 rounded-lg bg-rose-600 text-white text-sm hover:bg-rose-700 disabled:opacity-50">
                {actionLabel(busy ? adminText('Rejecting…') : adminText('Reject'))}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
