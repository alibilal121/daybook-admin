import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Plus, BookOpen, Layers, FileText, Loader2, Search, Eye, EyeOff,
  Upload, Image as ImageIcon,
} from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { Button, Input, PageHeader } from '../ui';
import useAdminCopy from '../../hooks/useAdminCopy';

export default function StudioHome({ onSelect, onNewCourse, onImport, onMedia, refreshKey = 0 }) {
  const { t } = useLocale();
  const copy = useAdminCopy();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/admin/learning/courses')
      .then(r => setCourses(r.data || []))
      .catch(() => toast.error(t('admin.studio.loadingCourses')))
      .finally(() => setLoading(false));
  }, [refreshKey, t]);

  const filtered = courses.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (c.name || '').toLowerCase().includes(q)
      || (c.language || '').toLowerCase().includes(q)
      || (c.level || '').toLowerCase().includes(q);
  });

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-zinc-50/50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">

        <PageHeader title={copy('admin.redesign.studio')} description={copy('admin.redesign.studioDescription')}
          actions={<>
            <Button variant="secondary" onClick={onImport}><Upload aria-hidden="true" size={15} />{t('admin.studio.import')}</Button>
            <Button variant="secondary" onClick={onMedia}><ImageIcon aria-hidden="true" size={15} />{t('admin.studio.media')}</Button>
            <Button onClick={onNewCourse}><Plus aria-hidden="true" size={15} />{t('admin.studio.newCourse')}</Button>
          </>} />
        <div className="relative mb-6 max-w-md">
          <Search aria-hidden="true" size={15} className="pointer-events-none absolute start-3 top-2.5 text-zinc-400" />
          <Input value={search} onChange={event => setSearch(event.target.value)} className="ps-9"
            aria-label={t('admin.studio.search')} placeholder={t('admin.studio.search')} />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
            <Loader2 size={14} className="animate-spin mr-2" /> {t('admin.studio.loadingCourses')}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-zinc-200 rounded-2xl bg-white">
            <BookOpen size={28} className="mx-auto text-zinc-300 mb-3" />
            <p className="text-sm text-zinc-500">
              {search ? t('admin.studio.noMatch') : t('admin.studio.noCourses')}
            </p>
            {!search && (
              <button
                onClick={onNewCourse}
                className="mt-3 inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
              >
                <Plus size={13} /> {t('admin.studio.createFirst')}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map(c => (
              <button
                key={c.id}
                onClick={() => onSelect({ type: 'course', id: c.id, data: c })}
                className="group text-start bg-white rounded-xl border border-zinc-200 p-4 hover:border-emerald-300 hover:bg-emerald-50/20 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="text-3xl">{c.icon || '📘'}</div>
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    c.is_published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-zinc-100 text-zinc-500'
                  }`}>
                    {c.is_published ? <Eye size={9} /> : <EyeOff size={9} />}
                    {c.is_published ? t('admin.studio.published') : t('admin.studio.draft')}
                  </span>
                </div>
                <div className="font-semibold text-zinc-800 truncate">{c.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {c.language || 'Language'} · {c.level || 'Level'}
                </div>
                <div className="flex items-center gap-3 mt-3 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Layers size={10} /> {t('admin.studio.unitsCount', { n: c.unit_count ?? 0 })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FileText size={10} /> {t('admin.studio.lessonsCount', { n: c.lesson_count ?? 0 })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
