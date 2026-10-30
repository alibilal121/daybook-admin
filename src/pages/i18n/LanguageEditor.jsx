import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function LanguageEditor() {
  useAdminText();

  const { t } = useLocale();
  const { code } = useParams();
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | missing
  const [contextFilter, setContextFilter] = useState('all');
  const [dirty, setDirty] = useState({}); // key -> value

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/i18n/languages/${code}/translations`);
      setRows(res.data);
      setDirty({});
    } catch {
      toast.error(adminText('Failed to load translations'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [code]);

  const handleChange = (key, value) => {
    setDirty({ ...dirty, [key]: value });
  };

  const getValue = (row) => {
    if (dirty[row.key] !== undefined) return dirty[row.key];
    return row.value;
  };

  const hasChanges = Object.keys(dirty).length > 0;

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const translations = Object.entries(dirty).map(([key, value]) => ({
        key,
        value,
      }));
      const res = await api.put(`/admin/i18n/languages/${code}/translations`, {
        translations,
      });
      toast.success(adminText(`Saved ${res.data.saved} translations`));
      load();
    } catch {
      toast.error(adminText('Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  // Unique contexts for the dropdown
  const contexts = Array.from(new Set(rows.map(r => r.context || 'other'))).sort();

  const filteredRows = rows.filter((r) => {
    const matchFilter = filter === 'all' || (filter === 'missing' && r.isMissing);
    const matchContext = contextFilter === 'all'
      || (contextFilter === 'school' && (r.context || '').startsWith('school.'))
      || r.context === contextFilter;
    const matchSearch = !search ||
      r.key.toLowerCase().includes(search.toLowerCase()) ||
      (r.en || '').toLowerCase().includes(search.toLowerCase()) ||
      (getValue(r) || '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchContext && matchSearch;
  });

  // Group by context
  const grouped = {};
  for (const r of filteredRows) {
    const ctx = r.context || 'other';
    if (!grouped[ctx]) grouped[ctx] = [];
    grouped[ctx].push(r);
  }

  const missingCount = rows.filter((r) => r.isMissing && dirty[r.key] === undefined).length;
  const totalCount = rows.length;
  const filledCount = rows.filter((r) => getValue(r)).length;
  const completeness = totalCount > 0 ? Math.round((filledCount / totalCount) * 100) : 0;

  if (loading) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText(" Edit "))}{headingLabel(code.toUpperCase())}{headingLabel(adminText(" translations "))}</PageTitle>
          <p className="text-sm text-slate">
            {filledCount} / {totalCount}{adminText(" filled · ")}{completeness}{adminText("% complete ")}{missingCount > 0 && (
              <span className="text-rose-600 font-semibold ml-2">
                ({missingCount}{adminText(" missing) ")}</span>
            )}
          </p>
        </div>

        {hasChanges && (
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {actionLabel(saving
              ? adminText('Saving…')
              : `${adminText("💾 Save ")}${Object.keys(dirty).length}${adminText(" changes")}`)}
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder={adminText("Search keys or values…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[240px] px-3 py-2 border rounded-lg text-sm"
        />
        <select
          value={contextFilter}
          onChange={(e) => setContextFilter(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm bg-white"
        >
          <option value="all">{adminText(t('admin.langEditor.allContexts'))}</option>
          <option value="school">{adminText("📚 School curriculum only")}</option>
          {contexts.filter(c => !c.startsWith('school.')).map(c => (
            <option key={c} value={c}>{adminText(c)}</option>
          ))}
        </select>
        <div className="flex gap-1">
          {[
            { v: 'all', label: 'All keys' },
            { v: 'missing', label: 'Missing only' },
          ].map((f) => (
            <button
              key={f.v}
              onClick={() => setFilter(f.v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                filter === f.v
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 hover:bg-slate-200'
              }`}
            >
              {actionLabel(adminText(f.label))}
            </button>
          ))}
        </div>
      </div>

      {/* Warning banner */}
      {hasChanges && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-3 mb-6 text-sm text-amber-900">{adminText(" ⚠️ You have ")}<strong>{Object.keys(dirty).length}</strong>{adminText(" unsaved changes. Click ")}<strong>{t('admin.langEditor.saveChanges')}</strong>{adminText(" in the top right when done. ")}</div>
      )}

      {/* Grouped keys */}
      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-line border-2 border-dashed">
          <p className="text-zinc-400">{t('admin.auto.no_keys_match_your_filter')}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([context, items]) => (
            <div key={context} className="bg-white rounded-2xl border border-line overflow-hidden">
              <div className="px-5 py-3 bg-zinc-50 border-b">
                <h3 className="font-semibold text-sm uppercase tracking-wider text-slate">
                  {context} · {items.length}{adminText(" keys ")}</h3>
              </div>
              <table className="w-full text-sm">
                <thead className="text-start text-xs text-slate uppercase bg-zinc-50/50">
                  <tr>
                    <th className="px-5 py-2 w-56">{adminText("Key")}</th>
                    <th className="px-5 py-2 w-80">{t('admin.langEditor.english')}</th>
                    <th className="px-5 py-2">
                      {code.toUpperCase()}{adminText(" translation ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((row) => {
                    const value = getValue(row);
                    const isMissing = !value && !dirty[row.key];
                    return (
                      <tr
                        key={row.key}
                        className={
                          row.isMissing && dirty[row.key] === undefined
                            ? 'bg-rose-50/40'
                            : dirty[row.key] !== undefined
                            ? 'bg-amber-50/40'
                            : 'hover:bg-zinc-50'
                        }
                      >
                        <td className="px-5 py-3">
                          <code className="text-xs font-mono text-slate">
                            {row.key}
                          </code>
                        </td>
                        <td className="px-5 py-3 text-slate text-xs">
                          {row.en}
                        </td>
                        <td className="px-5 py-3">
                          <input
                            type="text"
                            value={value || ''}
                            onChange={(e) => handleChange(row.key, e.target.value)}
                            placeholder={adminText(isMissing ? '— missing —' : '')}
                            className={`w-full px-3 py-2 border rounded-lg text-sm ${
                              isMissing
                                ? 'border-rose-300 bg-white'
                                : dirty[row.key] !== undefined
                                ? 'border-amber-400 bg-white'
                                : 'border-line'
                            }`}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {hasChanges && (
        <div className="sticky bottom-4 mt-6 flex justify-end">
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-semibold shadow-lg disabled:opacity-50"
          >
            {actionLabel(saving
              ? adminText('Saving…')
              : `${adminText("💾 Save ")}${Object.keys(dirty).length}${adminText(" changes")}`)}
          </button>
        </div>
      )}
    </div>
  );
}
