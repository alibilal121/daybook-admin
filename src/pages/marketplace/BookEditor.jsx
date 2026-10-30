import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Edit3, FileText, Layers, Send } from 'lucide-react';
import api from '../../api/client';
import { getBookFull, submitMyBook, updateMyBook, mediaUrl } from '../../api/marketplace';
import ImageUploader from '../../components/ImageUploader';
import { toast } from 'react-toastify';

const GAME_TYPES = ['catcher', 'snake', 'cannon'];

export default function BookEditor() {
  useAdminText();

  const { t } = useLocale();
  const { id } = useParams();
  const nav = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeUnitId, setActiveUnitId] = useState(null);
  const [showNewUnit, setShowNewUnit] = useState(false);
  const [newUnit, setNewUnit] = useState({ title_ar: '', title_en: '' });
  const [showNewLesson, setShowNewLesson] = useState(false);
  const [newLesson, setNewLesson] = useState({ title_ar: '', title_en: '', game_type: 'catcher' });
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    getBookFull(id)
      .then(b => {
        setBook(b);
        if (!activeUnitId && b.units && b.units.length) setActiveUnitId(b.units[0].id);
      })
      .catch(() => toast.error(adminText('Failed to load book')))
      .finally(() => setLoading(false));
  };
  useEffect(load, [id]);

  const addUnit = async () => {
    if (!newUnit.title_ar.trim()) return toast.error(adminText('Arabic title required'));
    setBusy(true);
    try {
      const res = await api.post('/admin/marketplace/units', {
        book_id: id, title_ar: newUnit.title_ar, title_en: newUnit.title_en || null,
        rank_order: (book.units?.length || 0) + 1,
      });
      toast.success(adminText('Unit added'));
      setShowNewUnit(false); setNewUnit({ title_ar: '', title_en: '' });
      setActiveUnitId(res.data.id);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const deleteUnit = async (unitId, title) => {
    if (!confirm(adminText(`Delete unit "${title}"? Lessons will be unassigned.`))) return;
    try {
      await api.delete(`/admin/marketplace/units/${unitId}`);
      toast.success(adminText('Deleted'));
      if (activeUnitId === unitId) setActiveUnitId(null);
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const addLesson = async () => {
    if (!newLesson.title_ar.trim()) return toast.error(adminText('Arabic title required'));
    if (!activeUnitId && !confirm(adminText('No unit selected — lesson will be added without a unit. Continue?'))) return;
    setBusy(true);
    try {
      await api.post('/admin/marketplace/lessons', {
        book_id: id, unit_id: activeUnitId || null,
        title_ar: newLesson.title_ar, title_en: newLesson.title_en || null,
        game_type: newLesson.game_type || 'catcher',
        rank_order: 1,
      });
      toast.success(adminText('Lesson added'));
      setShowNewLesson(false);
      setNewLesson({ title_ar: '', title_en: '', game_type: 'catcher' });
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  const deleteLesson = async (lessonId, title) => {
    if (!confirm(adminText(`Delete lesson "${title}"?`))) return;
    try { await api.delete(`/admin/marketplace/lessons/${lessonId}`); toast.success(adminText('Deleted')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  const handleCoverChange = async (url) => {
    try {
      await updateMyBook(id, { cover_url: url });
      setBook(b => ({ ...b, cover_url: url }));
      toast.success(adminText(url ? 'Cover saved' : 'Cover removed'));
    } catch (e) { toast.error(adminText('Failed to save cover')); }
  };

  const handleSubmit = async () => {
    if (!confirm(adminText('Submit this book for admin review? You won\'t be able to edit until it\'s approved or rejected.'))) return;
    setBusy(true);
    try {
      await submitMyBook(id);
      toast.success(adminText('Submitted for review'));
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;
  if (!book) return <div className="p-8 text-rose-600">{t('admin.auto.book_not_found')}</div>;

  const activeUnit = book.units?.find(u => u.id === activeUnitId);
  const lessons = activeUnit?.lessons || [];

  return (
    <div>
      <Link to="/marketplace/books" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 mb-4">
        <ArrowLeft size={14} />{t('admin.auto.all_books')}</Link>

      <div className="flex justify-between items-start mb-6">
        <div>
          <PageTitle contextual as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(book.title_ar)}</PageTitle>
          {book.title_en && <div className="text-zinc-500">{book.title_en}</div>}
          <div className="text-xs text-zinc-400 mt-1 font-mono">{book.id}</div>
        </div>
        <div className="flex gap-2">
          <Link to={`/marketplace/review/${id}`} className="text-xs px-3 py-2 rounded-lg border hover:bg-zinc-50">{t('admin.auto.preview_verify')}</Link>
          {book.status === 'draft' && (
            <button onClick={handleSubmit} disabled={busy}
              className="text-xs px-3 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 inline-flex items-center gap-1">
              <Send size={12} />{actionLabel(t('admin.auto.submit_for_review'))}</button>
          )}
        </div>
      </div>

      {/* Cover upload */}
      <div className="mb-6 flex flex-col md:flex-row items-start gap-5 bg-white rounded-xl border border-zinc-200 p-4">
        <ImageUploader
          value={mediaUrl(book.cover_url)}
          onChange={handleCoverChange}
          variant="cover"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm mb-1">{t('admin.auto.book_cover')}</h3>
          <p className="text-xs text-zinc-500 leading-relaxed">{adminText(" Upload a 3:4 cover image (e.g. 600×800). It appears on the storefront grid, book detail page, and search results. ")}</p>
          <p className="text-xs text-zinc-400 mt-2">{t('admin.auto.png_or_jpg_up_to_5_mb')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Units sidebar */}
        <div className="bg-white rounded-xl border border-zinc-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Layers size={14} />{adminText(" Units")}</h3>
            <button onClick={() => setShowNewUnit(true)} className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1">
              <Plus size={12} />{actionLabel(adminText(" Add "))}</button>
          </div>
          {(!book.units || book.units.length === 0) ? (
            <div className="text-xs text-zinc-400 italic py-4">{t('admin.auto.no_units_yet')}</div>
          ) : (
            <ul className="space-y-1">
              {book.units.map(u => (
                <li key={u.id}>
                  <button
                    onClick={() => setActiveUnitId(u.id)}
                    className={`w-full text-start px-3 py-2 rounded-lg text-sm flex items-center justify-between group ${
                      activeUnitId === u.id ? 'bg-blue-50 text-blue-900 font-medium' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <span className="truncate">{u.rank_order}. {u.title_ar}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteUnit(u.id, u.title_ar); }}
                      className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-700"
                    ><Trash2 size={12} /></button>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Lessons panel */}
        <div className="md:col-span-2 bg-white rounded-xl border border-zinc-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <FileText size={14} />
              {activeUnit ? `${adminText("Lessons in \"")}${activeUnit.title_ar}"` : adminText('All lessons')}
            </h3>
            <button onClick={() => setShowNewLesson(true)} className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1">
              <Plus size={12} />{actionLabel(t('admin.auto.add_lesson'))}</button>
          </div>

          {lessons.length === 0 ? (
            <div className="text-xs text-zinc-400 italic py-8 text-center">{adminText(" No lessons ")}{activeUnit ? adminText('in this unit') : ''}{adminText(" yet ")}</div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs uppercase tracking-wider text-zinc-500 border-b">
                  <th className="py-2">{t('admin.auto.title')}</th>
                  <th className="py-2">{t('admin.auto.game')}</th>
                  <th className="py-2">{t('admin.auto.status')}</th>
                  <th className="py-2">{t('admin.auto.content')}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {lessons.map(l => (
                  <tr key={l.id} className="hover:bg-zinc-50">
                    <td className="py-2.5 font-medium">{l.title_ar}{l.title_en && <div className="text-xs text-zinc-400">{l.title_en}</div>}</td>
                    <td className="py-2.5"><span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100">{l.game_type || '—'}</span></td>
                    <td className="py-2.5 text-xs">
                      <span className={l.status === 'published' ? 'text-emerald-600' : 'text-amber-600'}>{adminText(l.status)}</span>
                    </td>
                    <td className="py-2.5 text-xs text-zinc-500">
                      {l.content_size > 0 ? `${Math.round(l.content_size/1024)}${adminText("kb")}` : adminText('empty')}
                    </td>
                    <td className="py-2.5 text-end">
                      <Link
                        to={`/marketplace/lessons/${l.id}/content`}
                        className="text-xs px-3 py-1 rounded-lg bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-1"
                      >
                        <Edit3 size={11} />{adminText(" Edit ")}</Link>
                      <button onClick={() => deleteLesson(l.id, l.title_ar)} className="ml-2 text-rose-500 hover:text-rose-700"><Trash2 size={12} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* New unit modal */}
      {showNewUnit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNewUnit(false)}>
          <div className="bg-white rounded-xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-3">{t('admin.auto.new_unit')}</h3>
            <input value={newUnit.title_ar} onChange={e => setNewUnit({...newUnit, title_ar: e.target.value})}
              placeholder={adminText("Arabic title *")} className="w-full border rounded-lg p-2 text-sm mb-2" />
            <input value={newUnit.title_en} onChange={e => setNewUnit({...newUnit, title_en: e.target.value})}
              placeholder={adminText(t('admin.auto.english_title'))} className="w-full border rounded-lg p-2 text-sm mb-4" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowNewUnit(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
              <button onClick={addUnit} disabled={busy} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50">
                {actionLabel(busy ? adminText('Adding…') : adminText('Add unit'))}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New lesson modal */}
      {showNewLesson && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNewLesson(false)}>
          <div className="bg-white rounded-xl max-w-sm w-full p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold mb-3">{t('admin.auto.new_lesson')}</h3>
            <input value={newLesson.title_ar} onChange={e => setNewLesson({...newLesson, title_ar: e.target.value})}
              placeholder={adminText("Arabic title *")} className="w-full border rounded-lg p-2 text-sm mb-2" />
            <input value={newLesson.title_en} onChange={e => setNewLesson({...newLesson, title_en: e.target.value})}
              placeholder={adminText(t('admin.auto.english_title'))} className="w-full border rounded-lg p-2 text-sm mb-2" />
            <label className="block text-xs font-medium text-zinc-600 mb-1 mt-3">{t('admin.auto.game_type')}</label>
            <select value={newLesson.game_type} onChange={e => setNewLesson({...newLesson, game_type: e.target.value})}
              className="w-full border rounded-lg p-2 text-sm mb-4">
              {GAME_TYPES.map(g => <option key={g} value={g}>{adminText(g)}</option>)}
            </select>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowNewLesson(false)} className="px-4 py-2 rounded-lg border text-sm">{actionLabel(t('admin.auto.cancel'))}</button>
              <button onClick={addLesson} disabled={busy} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-700 disabled:opacity-50">
                {actionLabel(busy ? adminText('Adding…') : adminText('Add lesson'))}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
