import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState } from 'react';
import { toast } from 'react-toastify';
import { X, Upload, FileText, Check, Loader2, AlertTriangle } from 'lucide-react';
import api from '../../../api/client';
import { useLocale } from '../../../contexts/LocaleContext';

export default function ImportModal({ onClose, onImported }) {
  useAdminText();

  const { t } = useLocale();
  const [json, setJson] = useState('');
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setJson(ev.target.result); validate(ev.target.result); };
    reader.readAsText(f);
  };

  const validate = (text) => {
    setError(adminText(null)); setParsed(null); setResult(null);
    try {
      const obj = JSON.parse(text);
      if (!obj.course) throw new Error('Missing "course" key at top level');
      if (!obj.course.name) throw new Error('Course must have a "name"');
      const units = obj.course.units || [];
      setParsed({
        name: obj.course.name,
        language: obj.course.language || 'Unknown',
        units: units.length,
        lessons: units.reduce((a, u) => a + (u.lessons || []).length, 0),
        exercises: units.reduce((a, u) =>
          a + (u.lessons || []).reduce((b, l) => b + (l.exercises || []).length, 0), 0),
      });
    } catch (err) {
      setError(adminText(err.message));
    }
  };

  const handleImport = async () => {
    if (!parsed) return toast.error(adminText(t('admin.studio.parseError')));
    setImporting(true);
    try {
      const obj = JSON.parse(json);
      const res = await api.post('/admin/learning/courses/import', obj);
      toast.success(adminText(t('admin.studio.importComplete')));
      setResult(res.data);
      onImported?.(res.data?.course_id);
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || t('admin.studio.createFailed')));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>

        <div className="p-5 border-b border-zinc-200 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
            <Upload size={18} />
          </span>
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-zinc-900">{t('admin.studio.importTitle')}</h3>
            <p className="text-xs text-zinc-500 mt-0.5">{t('admin.studio.importSubtitle')}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-zinc-100">
            <X size={16} className="text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                {t('admin.studio.chooseFile')}
              </label>
              <input type="file" accept=".json,application/json" onChange={handleFile} className="w-full text-sm" />
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <label className="block text-xs font-semibold text-zinc-700 mb-2">
                {t('admin.studio.orPasteJson')}
              </label>
              <textarea
                value={json}
                onChange={(e) => { setJson(e.target.value); validate(e.target.value); }}
                rows={14}
                placeholder={adminText("{\"course\": {\"name\": \"...\", \"units\": [...]}}")}
                className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-xs font-mono resize-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            {error && (
              <div className="rounded-xl border-2 border-rose-200 bg-rose-50 p-4">
                <div className="flex items-center gap-2 text-rose-800 font-semibold text-sm mb-1">
                  <AlertTriangle size={14} /> {t('admin.studio.parseError')}
                </div>
                <div className="text-xs text-rose-700">{error}</div>
              </div>
            )}

            {parsed && !result && (
              <div className="rounded-xl border border-zinc-200 bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800 mb-3">
                  <Check size={14} className="text-emerald-600" /> {t('admin.studio.previewHeader')}
                </div>
                <div className="space-y-2 text-sm">
                  <Row label={adminText(t('admin.studio.courseName'))} value={parsed.name} />
                  <Row label={adminText(t('admin.studio.language'))} value={parsed.language} />
                  <Row label={adminText(t('admin.studio.unitsHeader'))} value={parsed.units} />
                  <Row label={adminText(t('admin.studio.lessonsHeader'))} value={parsed.lessons} />
                  <Row label={adminText(t('admin.studio.exercisesCount', { n: '' }))} value={parsed.exercises} />
                </div>
                <button onClick={handleImport} disabled={importing}
                  className="w-full mt-5 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-lg font-semibold text-sm disabled:opacity-50">
                  {importing ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  {importing ? t('admin.studio.importing') : t('admin.studio.importCourse')}
                </button>
              </div>
            )}

            {result && (
              <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50 p-5">
                <div className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                  <Check size={16} /> {t('admin.studio.importComplete')}
                </div>
                <div className="text-sm text-emerald-700 space-y-1">
                  <div>{t('admin.studio.importCourseId')}: <code className="bg-white px-1.5 py-0.5 rounded">{result.course_id}</code></div>
                  <div>{result.units} · {result.lessons} · {result.exercises}</div>
                </div>
                <button onClick={onClose}
                  className="mt-4 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 h-9 rounded-lg text-xs font-semibold">
                  {t('admin.studio.done')}
                </button>
              </div>
            )}

            {!parsed && !error && (
              <div className="rounded-xl border-2 border-dashed border-zinc-200 bg-white p-10 text-center">
                <FileText size={28} className="mx-auto text-zinc-300 mb-3" />
                <p className="text-xs text-zinc-500">{t('admin.studio.uploadOrPaste')}</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function Row({ label, value }) {
  useAdminText();

  return (
    <div className="flex justify-between py-1.5 border-b border-zinc-100 last:border-0">
      <span className="text-xs text-zinc-500">{adminText(label)}</span>
      <span className="text-xs font-semibold text-zinc-800">{value}</span>
    </div>
  );
}
