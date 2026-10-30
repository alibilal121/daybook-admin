import { groupCourses, courseLevelLabel } from '../../lib/courseGroups';
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  Plus, BookOpen, Layers, FileText, Loader2, Search, Eye, EyeOff,
  Upload, Image as ImageIcon,
} from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';

export default function StudioHome({ onSelect, onNewCourse, onImport, onMedia, refreshKey = 0 }) {
  useAdminText();

  const { t, lang } = useLocale();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/admin/learning/courses')
      .then(r => setCourses(r.data || []))
      .catch(() => toast.error(adminText(t('admin.studio.loadingCourses'))))
      .finally(() => setLoading(false));
  }, [refreshKey, t]);

  const filtered = courses.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (c.name || '').toLowerCase().includes(q) || (c.name_ar || '').toLowerCase().includes(q) || adminText(c.name || '').toLowerCase().includes(q) || (c.name_ar || '').toLowerCase().includes(q)
      || (c.language || '').toLowerCase().includes(q)
      || (c.level || '').toLowerCase().includes(q);
  });

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-50/50 p-6">
      <div className="max-w-5xl mx-auto">

        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
              <BookOpen size={20} className="text-emerald-600" />
              {t('admin.studio.yourCourses')}
            </h1>

          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={13} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={adminText(t('admin.studio.search'))}
                className="h-9 ps-8 pe-3 w-48 border border-zinc-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
            <button
              onClick={onImport}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50"
            >
              <Upload size={13} /> {t('admin.studio.import')}
            </button>
            <button
              onClick={onMedia}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50"
            >
              <ImageIcon size={13} /> {t('admin.studio.media')}
            </button>
            <button
              onClick={onNewCourse}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <Plus size={13} /> {t('admin.studio.newCourse')}
            </button>
          </div>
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
          <div className="space-y-6">
            {groupCourses(filtered,lang).map(group => <section key={group.key}>
              <h2 className="mb-3 flex items-center gap-3 text-base font-semibold text-zinc-800"><span className="text-2xl" aria-hidden="true">{group.icon || '📘'}</span>{lang === 'ar' ? (group.language_ar || (group.key === 'multi' ? 'لغات متعددة' : adminText(group.language))) : group.language}<span className="text-xs font-normal text-zinc-400">{group.courses.length} {lang === 'ar' ? 'مستوى' : 'levels'}</span></h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.courses.map(c => (
              <button
                key={c.id}
                onClick={() => onSelect({ type: 'course', id: c.id, data: c })}
                className="group text-start bg-white rounded-xl border border-zinc-200 p-4 hover:border-emerald-300 hover:bg-emerald-50/20 transition"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="rounded-lg bg-zinc-50 px-2 py-1 text-sm font-semibold text-emerald-800">{courseLevelLabel(c.level,lang) || adminText('Level')}</span>
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                    c.is_published
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-zinc-100 text-zinc-500'
                  }`}>
                    {c.is_published ? <Eye size={9} /> : <EyeOff size={9} />}
                    {c.is_published ? t('admin.studio.published') : t('admin.studio.draft')}
                  </span>
                </div>
                <div className="font-semibold text-zinc-800 truncate">{lang === 'ar' ? (c.name_ar || adminText(c.name)) : c.name}</div>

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
            </section>)}
          </div>
        )}

      </div>
    </div>
  );
}
