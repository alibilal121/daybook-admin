import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function CourseImport() {
  useAdminText();

  const { t } = useLocale();
  const nav = useNavigate();
  const [json, setJson] = useState('');
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setJson(ev.target.result);
      validate(ev.target.result);
    };
    reader.readAsText(f);
  };

  const validate = (text) => {
    setError(adminText(null));
    setParsed(null);
    setResult(null);
    try {
      const obj = JSON.parse(text);
      if (!obj.course) throw new Error('Missing "course" key at top level');
      if (!obj.course.name) throw new Error('Course must have a "name"');
      setParsed({
        name: obj.course.name,
        language: obj.course.language || 'Unknown',
        units: (obj.course.units || []).length,
        lessons: (obj.course.units || []).reduce((a, u) => a + (u.lessons || []).length, 0),
        exercises: (obj.course.units || []).reduce((a, u) =>
          a + (u.lessons || []).reduce((b, l) => b + (l.exercises || []).length, 0), 0),
      });
    } catch (err) {
      setError(adminText(err.message));
    }
  };

  const handleImport = async () => {
    if (!parsed) return toast.error(adminText('Fix errors first'));
    setImporting(true);
    try {
      const obj = JSON.parse(json);
      const res = await api.post('/admin/learning/courses/import', obj);
      toast.success(adminText(`Imported! ${res.data.units} units · ${res.data.lessons} lessons · ${res.data.exercises} exercises`));
      setResult(res.data);
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Import failed'));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      

      <div className="mb-6">
        <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText("📥 Import Course"))}</PageTitle>
        <p className="text-sm text-slate">{t('admin.auto.upload_a_json_file_exported_from_another_daybook_instance_or')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: input */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-line p-5">
            <label className="block text-sm font-semibold text-ink mb-2">{adminText(" 1. Choose JSON file ")}</label>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFile}
              className="w-full text-sm"
            />
          </div>

          <div className="bg-white rounded-2xl border border-line p-5">
            <label className="block text-sm font-semibold text-ink mb-2">{t('admin.auto.or_paste_json')}</label>
            <textarea
              value={json}
              onChange={(e) => { setJson(e.target.value); validate(e.target.value); }}
              rows={12}
              placeholder={adminText("{\"course\": {\"name\": \"...\", \"units\": [...]}}")}
              className="w-full px-3 py-2 border rounded-lg text-xs font-mono"
            />
          </div>
        </div>

        {/* Right: preview + action */}
        <div className="space-y-4">
          {error && (
            <div className="bg-rose-50 border-2 border-rose-200 rounded-lg p-4">
              <div className="text-rose-800 font-semibold mb-1">{adminText("❌ Parse error")}</div>
              <div className="text-sm text-rose-700">{error}</div>
            </div>
          )}

          {parsed && (
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-semibold text-ink mb-3">{adminText(" ✅ Preview ")}</div>
              <div className="space-y-2 text-sm">
                <Row label={adminText(t('admin.auto.course_name'))} value={parsed.name} />
                <Row label={adminText(t('admin.auto.language'))} value={parsed.language} />
                <Row label={adminText(t('admin.auto.units'))} value={parsed.units} />
                <Row label={adminText(t('admin.auto.lessons'))} value={parsed.lessons} />
                <Row label={adminText(t('admin.auto.exercises'))} value={parsed.exercises} />
              </div>

              <button
                onClick={handleImport}
                disabled={importing}
                className="w-full mt-5 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg font-semibold disabled:opacity-50"
              >
                {actionLabel(importing ? adminText('Importing…') : adminText('✨ Import Course'))}
              </button>
            </div>
          )}

          {result && (
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-5">
              <div className="font-semibold text-green-800 mb-2">{adminText("🎉 Import complete")}</div>
              <div className="text-sm text-green-700 space-y-1">
                <div>{adminText("Course ID: ")}<code className="bg-white px-1.5 py-0.5 rounded">{result.course_id}</code></div>
                <div>{result.units}{adminText(" units · ")}{result.lessons}{adminText(" lessons · ")}{result.exercises}{adminText(" exercises")}</div>
              </div>
              <button
                onClick={() => nav(`/learning/courses/${result.course_id}`)}
                className="mt-4 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg font-semibold"
              >{actionLabel(adminText(" Open Course → "))}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  useAdminText();

  return (
    <div className="flex justify-between py-1.5 border-b border-line last:border-0">
      <span className="text-slate">{adminText(label)}</span>
      <span className="font-semibold text-ink">{value}</span>
    </div>
  );
}
