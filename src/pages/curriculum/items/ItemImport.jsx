import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { importPreview, importCommit } from '../../../api/curriculum';

const HINT = `Expected CSV headers (only the ones for your template need to be filled):

  lesson_id, template_code, code, difficulty,
  question_en, question_ar, question_ku,
  options_json, correct_index,
  text_en, text_ar, text_ku, blanks_json,
  left_json, right_json, pairs_json,
  categories_json, items_json,
  prompt_en, prompt_ar, prompt_ku, steps_json,
  title_en, title_ar, title_ku, duration_sec,
  explanation_en, explanation_ar, explanation_ku,
  skill_ids

JSON columns use standard JSON syntax. Multi-language: _ar / _ku fall back to _en if missing.`;

export default function ItemImport() {
  useAdminText();

  const { t } = useLocale();
  const nav = useNavigate();
  const [csv, setCsv] = useState('');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [commitResult, setCommitResult] = useState(null);

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsv(ev.target.result);
    reader.readAsText(f);
  };

  const doPreview = async () => {
    setLoading(true);
    setCommitResult(null);
    try {
      const r = await importPreview(csv);
      setPreview(r);
      toast.success(adminText(`${r.valid} valid · ${r.invalid} invalid`));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Preview failed'));
    } finally {
      setLoading(false);
    }
  };

  const doCommit = async () => {
    if (!preview || preview.invalid > 0) {
      if (!confirm(adminText(`There are ${preview?.invalid || 0} invalid rows. Import only the ${preview?.valid || 0} valid rows?`))) return;
    }
    setLoading(true);
    try {
      const r = await importCommit(csv);
      setCommitResult(r);
      toast.success(adminText(`Created ${r.created} items · ${r.failed} failed`));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Import failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl">
      

      <PageTitle as="h1" className="text-2xl font-extrabold text-ink mb-1">{headingLabel(t('admin.auto.bulk_item_import'))}</PageTitle>
      <p className="text-slate mb-6">{t('admin.auto.upload_a_csv_file_exported_from_excel_preview_before_committ')}</p>

      {!preview && !commitResult && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <label className="block text-sm font-bold mb-2">{t('admin.auto.csv_file')}</label>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} className="block w-full text-sm mb-4" />
          <p className="text-xs text-slate mb-4">{t('admin.auto.or_paste_csv_below')}</p>
          <textarea
            value={csv}
            onChange={e => setCsv(e.target.value)}
            rows={12}
            placeholder={adminText("lesson_id,template_code,code,...")}
            className="w-full p-3 rounded-xl border border-line font-mono text-xs mb-4"
          />
          <button
            onClick={doPreview}
            disabled={!csv.trim() || loading}
            className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-40"
          >
            {actionLabel(loading ? adminText('Validating…') : adminText('Validate'))}
          </button>
        </div>
      )}

      {preview && !commitResult && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-2xl border border-line p-4">
              <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.total')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-ink mt-1">{preview.total}</div>
            </div>
            <div className="bg-white rounded-2xl border border-emerald-300 p-4">
              <div className="text-xs font-bold text-emerald-700 uppercase">{t('admin.auto.valid')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-emerald-600 mt-1">{preview.valid}</div>
            </div>
            <div className="bg-white rounded-2xl border border-rose-300 p-4">
              <div className="text-xs font-bold text-rose-700 uppercase">{t('admin.auto.invalid')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-rose-600 mt-1">{preview.invalid}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-slate">
                <tr>
                  <th className="text-start px-4 py-2">{adminText("Row")}</th>
                  <th className="text-start px-4 py-2">{t('admin.auto.code')}</th>
                  <th className="text-start px-4 py-2">{t('admin.auto.status')}</th>
                  <th className="text-start px-4 py-2">{t('admin.auto.details')}</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map(r => (
                  <tr key={r.row} className="border-t border-line">
                    <td className="px-4 py-2 font-mono text-xs">{r.row}</td>
                    <td className="px-4 py-2 font-mono text-xs">{r.code || '—'}</td>
                    <td className="px-4 py-2">
                      {r.ok
                        ? <span className="bg-emerald-100 text-emerald-800 font-bold text-xs px-2 py-0.5 rounded">{adminText("OK")}</span>
                        : <span className="bg-rose-100 text-rose-800 font-bold text-xs px-2 py-0.5 rounded">{t('admin.auto.error')}</span>}
                    </td>
                    <td className="px-4 py-2 text-xs text-slate">
                      {r.ok ? adminText('Validated') : (r.errors || []).join(' · ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => { setPreview(null); setCsv(''); }}
              className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50"
            >{actionLabel(t('admin.auto.start_over'))}</button>
            <button
              onClick={doCommit}
              disabled={loading || preview.valid === 0}
              className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-40"
            >
              {actionLabel(loading ? adminText('Importing…') : `${adminText("Import ")}${preview.valid}${adminText(" items")}`)}
            </button>
          </div>
        </>
      )}

      {commitResult && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-xl font-extrabold mb-4">{headingLabel(t('admin.auto.import_complete'))}</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <div className="text-xs font-bold text-slate uppercase">{t('admin.auto.total')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-ink">{commitResult.total}</div>
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-700 uppercase">{t('admin.auto.created')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-emerald-600">{commitResult.created}</div>
            </div>
            <div>
              <div className="text-xs font-bold text-rose-700 uppercase">{t('admin.auto.failed')}</div>
              <div className="text-2xl font-extrabold tracking-tight text-rose-600">{commitResult.failed}</div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => { setPreview(null); setCommitResult(null); setCsv(''); }}
              className="h-10 px-5 rounded-xl border border-line font-bold text-ink hover:bg-zinc-50">{actionLabel(t('admin.auto.import_more'))}</button>
            <button onClick={() => nav('/curriculum/items')}
              className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">{actionLabel(t('admin.auto.view_item_bank'))}</button>
          </div>
        </div>
      )}

      <details className="mt-8 bg-zinc-50 rounded-2xl border border-line p-5">
        <summary className="cursor-pointer font-bold text-sm">{t('admin.auto.csv_format_reference')}</summary>
        <pre className="mt-3 text-xs whitespace-pre-wrap text-slate">{HINT}</pre>
      </details>
    </div>
  );
}
