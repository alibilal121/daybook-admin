import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import TranslationsField from './TranslationsField';

export default function CrudPage({ title, subtitle, api, columns, fields, filters = [] }) {
  useAdminText();

  const { t, lang } = useLocale();
  const [urlParams] = useSearchParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  // Seed filter state from URL params (used by sidebar drill-down links)
  const seedFromUrl = () => {
    const seed = {};
    for (const f of filters) {
      const v = urlParams.get(f.key);
      if (v) seed[f.key] = v;
    }
    return seed;
  };
  const [fv, setFv] = useState(seedFromUrl);

  // Re-seed whenever the URL filter params change
  useEffect(() => {
    const next = seedFromUrl();
    setFv(prev => {
      // Only update if something actually changed
      const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
      for (const k of keys) {
        if ((prev[k] || '') !== (next[k] || '')) return next;
      }
      return prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlParams.toString()]);

  const load = async () => {
    setLoading(true);
    try { setRows(await api.list(fv)); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Load failed')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [JSON.stringify(fv), lang]);

  const save = async (d) => {
    try {
      const isUpdate = d.id && rows.some(r => r.id === d.id);
      isUpdate ? await api.update(d.id, d) : await api.create(d);
      toast.success(adminText('Saved'));
      setEditing(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Save failed')); }
  };

  const remove = async (id) => {
    if (!confirm(adminText('Delete this item?'))) return;
    try { await api.remove(id); toast.success(adminText('Deleted')); load(); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Delete failed')); }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold text-ink">{headingLabel(title)}</PageTitle>
          
        </div>
        <button onClick={() => setEditing({})} className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">{actionLabel(adminText("+ New"))}</button>
      </div>

      {filters.length > 0 && (
        <div className="flex gap-3 mb-4">
          {filters.map(f => (
            <select key={f.key} value={fv[f.key] || ''} onChange={e => setFv({ ...fv, [f.key]: e.target.value })} className="h-10 px-3 rounded-xl border border-line bg-white">
              <option value="">{adminText(f.label)}</option>
              {(f.options || []).map(o => <option key={o.value} value={o.value}>{adminText(o.label)}</option>)}
            </select>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        {loading ? <div className="p-8 text-slate">{adminText("Loading…")}</div>
         : rows.length === 0 ? <div className="p-8 text-slate">{t('admin.auto.no_items_yet')}</div>
         : (
          <table className="w-full">
            <thead className="bg-zinc-50 text-xs uppercase text-slate">
              <tr>
                {columns.map(c => <th key={c.key} className="text-start px-4 py-3 font-bold">{adminText(c.label)}</th>)}
                <th className="w-32"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id} className="border-t border-line hover:bg-zinc-50">
                  {columns.map(c => <td key={c.key} className="px-4 py-3 text-sm text-ink">{c.render ? c.render(r) : (r[c.key] ?? '—')}</td>)}
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <button onClick={() => setEditing(r)} className="text-emerald-700 hover:underline text-sm font-medium me-3">{actionLabel(t('admin.auto.edit'))}</button>
                    <button onClick={() => remove(r.id)} className="text-red-600 hover:underline text-sm font-medium">{actionLabel(t('admin.auto.delete'))}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && <EditModal fields={fields} initial={editing} onCancel={() => setEditing(null)} onSave={save} />}
    </div>
  );
}

function EditModal({ fields, initial, onCancel, onSave }) {
  useAdminText();

  const { t } = useLocale();
  const [form, setForm] = useState(() => {
    const f = { ...initial };
    fields.forEach(field => { if (f[field.key] === undefined) f[field.key] = field.default ?? ''; });
    return f;
  });

  const submit = (e) => {
    e.preventDefault();
    const clean = { ...form };
    fields.forEach(field => {
      if (field.type === 'translations') return;
      if (field.type === 'number' && clean[field.key] !== '') clean[field.key] = Number(clean[field.key]);
      if (clean[field.key] === '') delete clean[field.key];
    });
    onSave(clean);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <form onSubmit={submit} onClick={e => e.stopPropagation()} className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-auto">
        <h2 className="text-xl font-extrabold text-ink mb-4">{headingLabel(initial.id ? adminText('Edit') : adminText('New'))}</h2>
        {!initial.id && (
          <div className="mb-4">
            <label className="block text-sm font-bold mb-1">{t('admin.auto.id_optional')}</label>
            <input type="text" value={form.id || ''} onChange={e => setForm({ ...form, id: e.target.value })} placeholder={adminText("auto if empty")} className="w-full h-10 px-3 rounded-xl border border-line" />
          </div>
        )}
        {fields.map(f => {
          // ── Translations field ──
          if (f.type === 'translations') {
            const tv = form.translations || {};
            const tvField = tv[f.field] || {};
            return (
              <TranslationsField
                key={`tv-${f.field}`}
                label={adminText(f.label)}
                fieldKey={f.field}
                value={tvField}
                multiline={f.multiline}
                onChange={(next) => setForm({
                  ...form,
                  translations: { ...tv, [f.field]: next }
                })}
              />
            );
          }
          // ── Flat field ──
          return (
            <div key={f.key} className="mb-4">
              <label className="block text-sm font-bold mb-1">{adminText(f.label)}</label>
              {f.type === 'select' ? (
                <select value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-line">
                  <option value="">—</option>
                  {(f.options || []).map(o => <option key={o.value} value={o.value}>{adminText(o.label)}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="w-full p-3 rounded-xl border border-line" rows={3} />
              ) : (
                <input type={f.type || 'text'} value={form[f.key] ?? ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} className="w-full h-10 px-3 rounded-xl border border-line" />
              )}
            </div>
          );
        })}
        <div className="flex gap-3 justify-end mt-6">
          <button type="button" onClick={onCancel} className="h-10 px-5 rounded-xl border border-line font-bold">{actionLabel(t('admin.auto.cancel'))}</button>
          <button type="submit" className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700">{actionLabel(t('admin.auto.save'))}</button>
        </div>
      </form>
    </div>
  );
}
