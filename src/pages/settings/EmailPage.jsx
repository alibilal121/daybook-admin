import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import {
  Mail, Send, Save, Loader2, CheckCircle2, XCircle, RefreshCw,
  AlertTriangle, Inbox, FileCode, RotateCcw, Eye,
} from 'lucide-react';
import api from '../../api/client';

const TYPES = [
  { key: 'welcomeEnabled', label: 'Welcome email', desc: 'Sent after signup' },
  { key: 'passwordResetEnabled', label: 'Password reset', desc: 'Forgot-password link' },
  { key: 'passwordChangedEnabled', label: 'Password changed', desc: 'Security notice after reset' },
  { key: 'streakReminderEnabled', label: 'Streak reminder', desc: 'Keep-the-streak nudge' },
];

export default function EmailPage() {
  useAdminText();

  const { t } = useLocale();
  const [tab, setTab] = useState('settings');
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-8 lg:py-8">
      <div className="mb-6">
        <PageTitle as="h1" className="text-2xl font-semibold tracking-tight text-zinc-900">{headingLabel(t('admin.auto.email'))}</PageTitle>
        
      </div>

      <div className="mb-6 flex gap-1 border-b border-zinc-200">
        {[
          { id: 'settings', label: 'Settings', icon: Mail },
          { id: 'templates', label: 'Templates', icon: FileCode },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700'
            }`}
          >
            <t.icon className="h-4 w-4" strokeWidth={2} />
            {actionLabel(adminText(t.label))}
          </button>
        ))}
      </div>

      {tab === 'settings' ? <SettingsTab /> : <TemplatesTab />}
    </div>
  );
}

// ═══════════════════════════════════════════════════
// SETTINGS TAB (same as before)
// ═══════════════════════════════════════════════════
function SettingsTab() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [log, setLog] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingLog, setLoadingLog] = useState(false);
  const [pass, setPass] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, stRes] = await Promise.all([
        api.get('/admin/email/settings'),
        api.get('/admin/email/stats'),
      ]);
      setS(sRes.data);
      setStats(stRes.data);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Failed to load email settings'));
    } finally {
      setLoading(false);
    }
  };

  const loadLog = async () => {
    setLoadingLog(true);
    try {
      const r = await api.get('/admin/email/log?limit=50');
      setLog(Array.isArray(r.data) ? r.data : []);
    } catch {
      toast.error(adminText('Failed to load log'));
    } finally {
      setLoadingLog(false);
    }
  };

  useEffect(() => { load(); loadLog(); }, []);

  const update = (patch) => setS((cur) => ({ ...cur, ...patch }));

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...s };
      if (pass) payload.smtpPass = pass;
      else delete payload.smtpPass;
      const r = await api.put('/admin/email/settings', payload);
      setS(r.data.settings);
      setPass('');
      toast.success(adminText('Settings saved'));
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const sendTest = async () => {
    setTesting(true);
    try {
      const r = await api.post('/admin/email/test', {});
      if (r.data?.sent) toast.success(adminText(`Test sent to ${r.data.to}`));
      else if (r.data?.skipped) toast.warn(adminText(`Skipped: ${r.data.reason || 'unknown'}`));
      else toast.error(adminText(r.data?.error || 'Test failed'));
      loadLog();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Test failed'));
    } finally {
      setTesting(false);
    }
  };

  if (loading || !s) {
    return <div className="py-12 text-center text-sm text-zinc-400">{adminText("Loading…")}</div>;
  }

  const inputCls = "h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

  return (
    <div>
      {/* Header actions */}
      <div className="mb-6 flex flex-wrap justify-end gap-2">
        <button
          onClick={sendTest}
          disabled={testing || !s.smtpHost}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLabel(testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />)}{actionLabel(adminText(" Send test "))}</button>
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {actionLabel(saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />)}
          {actionLabel(saving ? adminText('Saving…') : adminText('Save changes'))}
        </button>
      </div>

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: 'Total sends', value: stats.total },
            { label: 'Delivered', value: stats.sent, tone: 'emerald' },
            { label: 'Failed', value: stats.failed, tone: 'rose' },
            { label: 'Last 24h', value: stats.last24 },
          ].map((k) => (
            <div key={k.label} className="rounded-xl border border-zinc-200 bg-white p-4">
              <div className="text-xs text-zinc-500">{adminText(k.label)}</div>
              <div className={`mt-1 text-2xl font-semibold tabular-nums ${
                k.tone === 'emerald' ? 'text-emerald-700'
                : k.tone === 'rose' ? 'text-rose-700'
                : 'text-zinc-900'
              }`}>{k.value ?? 0}</div>
            </div>
          ))}
        </div>
      )}

      <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-5">
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${s.enabled ? 'bg-emerald-50' : 'bg-zinc-100'}`}>
              <Mail className={`h-5 w-5 ${s.enabled ? 'text-emerald-700' : 'text-zinc-500'}`} strokeWidth={2} />
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-900">{t('admin.auto.email_sending')}</div>
              <div className="mt-0.5 text-xs text-zinc-500">
                {s.enabled ? adminText('Emails are being sent.') : adminText('All outgoing email is paused.')}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={!!s.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="h-5 w-5 cursor-pointer accent-emerald-600"
          />
        </label>
      </div>

      <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.smtp_configuration'))}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.smtp_host')}</label>
            <input className={inputCls} value={s.smtpHost || ''} onChange={(e) => update({ smtpHost: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.port')}</label>
            <input type="number" className={inputCls} value={s.smtpPort || 587} onChange={(e) => update({ smtpPort: parseInt(e.target.value, 10) || 587 })} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.username')}</label>
            <input className={inputCls} value={s.smtpUser || ''} onChange={(e) => update({ smtpUser: e.target.value })} />
          </div>
          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700">{adminText(" Password ")}{s.smtpPassSet && <span className="text-[10px] font-normal text-emerald-700">{t('admin.auto.already_set')}</span>}
            </label>
            <input
              type="password"
              className={inputCls}
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder={adminText(s.smtpPassSet ? 'Leave blank to keep current' : 'SMTP password')}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.from_address')}</label>
            <input className={inputCls} value={s.smtpFrom || ''} onChange={(e) => update({ smtpFrom: e.target.value })} />
          </div>
          <div className="md:col-span-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
              <input
                type="checkbox"
                checked={!!s.smtpSecure}
                onChange={(e) => update({ smtpSecure: e.target.checked })}
                className="h-4 w-4 cursor-pointer accent-emerald-600"
              />{t('admin.auto.use_tls_ssl_secure_connection')}</label>
          </div>
        </div>
      </div>

      <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="mb-4 text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.email_types'))}</h2>
        <div className="space-y-2">
          {TYPES.map((t) => (
            <label
              key={t.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-100 px-4 py-3 transition-colors hover:bg-zinc-50"
            >
              <div>
                <div className="text-sm font-medium text-zinc-900">{adminText(t.label)}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{adminText(t.desc)}</div>
              </div>
              <input
                type="checkbox"
                checked={!!s[t.key]}
                onChange={(e) => update({ [t.key]: e.target.checked })}
                className="h-5 w-5 cursor-pointer accent-emerald-600"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3">
          <h2 className="text-sm font-semibold text-zinc-900">{headingLabel(t('admin.auto.recent_sends'))}</h2>
          <button
            onClick={loadLog}
            disabled={loadingLog}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingLog ? 'animate-spin' : ''}`} />{actionLabel(adminText(" Refresh "))}</button>
        </div>
        {log.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Inbox className="mx-auto h-8 w-8 text-zinc-300" strokeWidth={1.5} />
            <p className="mt-2 text-xs text-zinc-500">{t('admin.auto.no_emails_sent_yet')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50/60 text-start text-xs font-medium uppercase tracking-wide text-zinc-500">
                <tr>
                  <th className="px-4 py-2.5">{t('admin.auto.status')}</th>
                  <th className="px-4 py-2.5">{adminText("To")}</th>
                  <th className="px-4 py-2.5">{t('admin.auto.subject')}</th>
                  <th className="px-4 py-2.5">{t('admin.auto.type')}</th>
                  <th className="px-4 py-2.5 text-end">{t('admin.auto.sent')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {log.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-zinc-50/60">
                    <td className="px-4 py-2.5">
                      {row.status === 'sent' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />{adminText(" Sent ")}</span>
                      ) : row.status === 'failed' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700" title={adminText(row.error || '')}>
                          <XCircle className="h-3.5 w-3.5" />{adminText(" Failed ")}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500">
                          <AlertTriangle className="h-3.5 w-3.5" />{t('admin.auto.skipped')}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-zinc-700">{row.to_email}</td>
                    <td className="max-w-xs truncate px-4 py-2.5 text-xs text-zinc-700">{row.subject}</td>
                    <td className="px-4 py-2.5 text-xs text-zinc-500">{adminText(row.type)}</td>
                    <td className="px-4 py-2.5 text-end text-xs tabular-nums text-zinc-400">
                      {new Date(row.sent_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// TEMPLATES TAB
// ═══════════════════════════════════════════════════
function TemplatesTab() {
  useAdminText();

  const { t } = useLocale();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState(null);
  const [tpl, setTpl] = useState(null);
  const [loadingTpl, setLoadingTpl] = useState(false);
  const [subject, setSubject] = useState('');
  const [htmlBody, setHtmlBody] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);

  const loadList = async () => {
    setLoading(true);
    try {
      const r = await api.get('/admin/email/templates');
      const arr = Array.isArray(r.data) ? r.data : [];
      setList(arr);
      if (!selectedType && arr.length > 0) {
        setSelectedType(arr[0].type);
      }
    } catch {
      toast.error(adminText('Failed to load templates'));
    } finally {
      setLoading(false);
    }
  };

  const loadTpl = async (type) => {
    setLoadingTpl(true);
    try {
      const r = await api.get(`/admin/email/templates/${type}`);
      setTpl(r.data);
      setSubject(r.data.subject || '');
      setHtmlBody(r.data.htmlBody || '');
      setEnabled(!!r.data.enabled);
      setPreview(null);
    } catch {
      toast.error(adminText('Failed to load template'));
    } finally {
      setLoadingTpl(false);
    }
  };

  useEffect(() => { loadList(); }, []);
  useEffect(() => { if (selectedType) loadTpl(selectedType); }, [selectedType]);

  const save = async () => {
    if (!tpl) return;
    setSaving(true);
    try {
      const r = await api.put(`/admin/email/templates/${tpl.type}`, {
        subject, htmlBody, enabled,
      });
      setTpl(r.data.template);
      toast.success(adminText('Template saved'));
      loadList();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!tpl) return;
    if (!confirm(adminText('Reset this template to the default design?'))) return;
    try {
      const r = await api.post(`/admin/email/templates/${tpl.type}/reset`);
      setTpl(r.data.template);
      setSubject(r.data.template.subject);
      setHtmlBody(r.data.template.htmlBody);
      setEnabled(true);
      toast.success(adminText('Template reset'));
      loadList();
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Reset failed'));
    }
  };

  const doPreview = async () => {
    if (!tpl) return;
    setPreviewing(true);
    try {
      const r = await api.post(`/admin/email/templates/${tpl.type}/preview`, {
        subject, htmlBody,
      });
      setPreview(r.data);
    } catch (e) {
      toast.error(adminText(e.response?.data?.error || 'Preview failed'));
    } finally {
      setPreviewing(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-zinc-400">{adminText("Loading templates…")}</div>;
  }

  const inputCls = "h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";
  const textareaCls = "w-full rounded-lg border border-zinc-200 bg-white p-3 font-mono text-xs leading-relaxed text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_1fr]">
      {/* Sidebar */}
      <div className="rounded-xl border border-zinc-200 bg-white p-2">
        {list.map((t) => (
          <button
            key={t.type}
            onClick={() => setSelectedType(t.type)}
            className={`flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-lg px-3 py-2.5 text-start transition-colors ${
              selectedType === t.type
                ? 'bg-emerald-50 text-emerald-800'
                : 'text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <span className="text-sm font-medium">{t.type.replace(/_/g, ' ')}</span>
            <span className="text-[11px] text-zinc-500">
              {t.enabled ? adminText('Enabled') : adminText('Disabled')} · {t.subject.slice(0, 30)}
            </span>
          </button>
        ))}
      </div>

      {/* Editor */}
      <div>
        {loadingTpl || !tpl ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center text-sm text-zinc-400">{adminText(" Loading… ")}</div>
        ) : (
          <>
            {/* Toolbar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => setEnabled(e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-emerald-600"
                  />{t('admin.auto.enabled')}</label>
                <span className="text-[11px] text-zinc-400">{adminText(" Last updated: ")}{new Date(tpl.updatedAt).toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={doPreview}
                  disabled={previewing}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50"
                >
                  {actionLabel(previewing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Eye className="h-3.5 w-3.5" />)}{actionLabel(adminText(" Preview "))}</button>
                <button
                  onClick={reset}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />{actionLabel(t('admin.auto.reset'))}</button>
                <button
                  onClick={save}
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                >
                  {actionLabel(saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />)}{actionLabel(adminText(" Save "))}</button>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.subject')}</label>
                <input className={inputCls} value={subject} onChange={(e) => setSubject(e.target.value)} />
              </div>

              {tpl.availableVars?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <div className="mb-2 text-xs font-medium text-amber-900">{t('admin.auto.available_variables')}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {tpl.availableVars.map((v) => (
                      <button
                        key={v.name}
                        onClick={() => { navigator.clipboard.writeText(`{${v.name}}`); toast.success(adminText(`Copied {${v.name}}`)); }}
                        title={adminText(v.desc)}
                        className="inline-flex cursor-pointer items-center rounded-md border border-amber-300 bg-white px-2 py-1 font-mono text-[11px] text-amber-800 transition-colors hover:bg-amber-100"
                      >
                        {actionLabel(`{${v.name}}`)}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] text-amber-800">{t('admin.auto.click_to_copy_use_these_anywhere_in_the_subject_or_html')}</p>
                </div>
              )}

              <div className="rounded-xl border border-zinc-200 bg-white p-4">
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">{t('admin.auto.html_body')}</label>
                <textarea
                  className={textareaCls}
                  rows={20}
                  value={htmlBody}
                  onChange={(e) => setHtmlBody(e.target.value)}
                  spellCheck={false}
                />
              </div>

              {preview && (
                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="text-xs font-medium text-zinc-700">{t('admin.auto.preview')}</div>
                    <button
                      onClick={() => setPreview(null)}
                      className="text-xs text-zinc-500 hover:text-zinc-700"
                    >{actionLabel(adminText(" Close "))}</button>
                  </div>
                  <div className="mb-2 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
                    <strong>{t('admin.auto.subject')}</strong> {preview.subject}
                  </div>
                  <iframe
                    title={adminText(t('admin.auto.email_preview'))}
                    srcDoc={preview.html}
                    className="h-[600px] w-full rounded-lg border border-zinc-200 bg-white"
                    sandbox=""
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
