import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ArrowDown, ArrowUp, CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import api from '../../api/client';

const BASE = '/admin/ai/providers';
const PROVIDERS = [
  { id: 'deepseek', label: 'DeepSeek', defaultModel: 'deepseek-chat' },
  { id: 'gemini', label: 'Google Gemini', defaultModel: 'gemini-2.0-flash' },
  { id: 'claude', label: 'Anthropic Claude', defaultModel: 'claude-sonnet-4-5' },
];
const IDS = PROVIDERS.map(p => p.id);
const parseOrder = value => {
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (!Array.isArray(parsed)) return IDS;
    return [...new Set([...parsed.filter(p => IDS.includes(p)), ...IDS])];
  } catch {
    return IDS;
  }
};
const errorText = (error, fallback) => error?.response?.data?.error || fallback;

export default function AISettings() {
  useAdminText();

  const [settings, setSettings] = useState(null);
  const [order, setOrder] = useState(IDS);
  const [models, setModels] = useState({});
  const [keys, setKeys] = useState({});
  const [working, setWorking] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const refresh = useCallback(async () => {
    setLoadError('');
    try {
      const { data } = await api.get(BASE + '/settings');
      setSettings(data);
      setOrder(parseOrder(data.fallback_order));
      setModels(Object.fromEntries(PROVIDERS.map(p => [p.id, data[p.id + '_model'] || p.defaultModel])));
    } catch (error) {
      setLoadError(errorText(error, 'Could not load AI provider configuration.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const currentProvider = useMemo(
    () => order.find(id => settings?.[id + '_key_configured']) || null,
    [order, settings]
  );

  const move = (id, delta) => setOrder(old => {
    const next = [...old], idx = next.indexOf(id), to = idx + delta;
    if (idx < 0 || to < 0 || to >= next.length) return old;
    [next[idx], next[to]] = [next[to], next[idx]];
    return next;
  });

  const saveOrderAndModels = async () => {
    setWorking('preferences');
    try {
      await api.put(BASE + '/settings', {
        fallback_order: order,
        default_provider: order[0],
        ...Object.fromEntries(PROVIDERS.map(p => [p.id + '_model', models[p.id] || p.defaultModel])),
      });
      toast.success(adminText('Roleplay AI preferences saved'));
      await refresh();
    } catch (error) {
      toast.error(adminText(errorText(error, 'Could not save AI preferences')));
    } finally { setWorking(''); }
  };

  const saveKey = async id => {
    const key = keys[id]?.trim();
    if (!key || key.length < 10) {
      toast.error(adminText('Enter a valid provider API key first'));
      return;
    }
    setWorking('key-' + id);
    try {
      await api.post(BASE + '/keys/' + id, { key });
      setKeys(old => ({ ...old, [id]: '' }));
      toast.success(adminText('Encrypted provider key saved'));
      await refresh();
    } catch (error) {
      toast.error(adminText(errorText(error, 'Could not save API key')));
    } finally { setWorking(''); }
  };

  const testKey = async id => {
    setWorking('test-' + id);
    try {
      const { data } = await api.post(BASE + '/keys/' + id + '/test');
      if (data.success) toast.success(adminText('Provider responded successfully'));
      else toast.error(adminText(data.error || 'Provider test failed'));
    } catch (error) {
      toast.error(adminText(errorText(error, 'Provider test failed')));
    } finally { setWorking(''); }
  };

  const removeKey = async id => {
    if (!window.confirm('Remove the encrypted ' + id + ' key from the database? An environment-configured key, if present, remains available.')) return;
    setWorking('remove-' + id);
    try {
      await api.delete(BASE + '/keys/' + id);
      setKeys(old => ({ ...old, [id]: '' }));
      toast.success(adminText('Database key removed'));
      await refresh();
    } catch (error) {
      toast.error(adminText(errorText(error, 'Could not remove key')));
    } finally { setWorking(''); }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <div className="mb-2 text-xs text-zinc-500"><Link to="/roleplay-config" className="hover:text-emerald-700">{adminText("AI roleplay")}</Link>{adminText(" / Provider settings")}</div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <PageTitle as="h1" className="text-2xl font-semibold text-zinc-900">{headingLabel(adminText("AI Providers — Roleplay"))}</PageTitle>
            
          </div>
          <button type="button" onClick={refresh} disabled={Boolean(working)}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-sm hover:bg-zinc-50 disabled:opacity-50">
            <RefreshCw size={15} />{actionLabel(adminText(" Refresh "))}</button>
        </div>
      </div>

      {loadError && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{loadError}</div>}
      {loading ? <p className="text-sm text-zinc-500">{adminText("Loading provider settings…")}</p> : settings && (
        <>
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <ShieldCheck className="mt-0.5 shrink-0 text-emerald-700" size={20}/>
            <div className="text-sm text-emerald-950">
              <p className="font-semibold">{adminText("API keys stay on the server")}</p>
              <p className="mt-1">{adminText("The student app sends messages to Erydu. Erydu calls the first configured provider in the priority order below. Students never receive the provider key.")}</p>
              <p className="mt-2 font-medium">{adminText("Selected configured provider: ")}{PROVIDERS.find(p => p.id === currentProvider)?.label || adminText('None — add a provider key')}</p>
            </div>
          </div>

          <section className="rounded-xl border border-zinc-200 bg-white p-5">
            <h2 className="text-base font-semibold text-zinc-900">{headingLabel(adminText("Provider priority and models"))}</h2>
            <p className="mt-1 text-xs text-zinc-500">{adminText("The first provider with a configured key is used for Roleplay. Use the arrows to change priority, then save.")}</p>
            <div className="mt-4 space-y-3">
              {order.map((id, index) => {
                const provider = PROVIDERS.find(p => p.id === id);
                return (
                  <div key={id} className="flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 p-3">
                    <span className="w-5 text-center text-sm font-bold text-emerald-700">{index + 1}</span>
                    <div className="min-w-28 flex-1">
                      <span className="text-sm font-medium text-zinc-900">{adminText(provider.label)}</span>
                      <span className="ml-2 text-xs text-zinc-500">{settings[id + adminText('_key_configured')] ? adminText('Configured') : adminText('No key')}</span>
                    </div>
                    <label className="min-w-[175px] flex-[2]">
                      <span className="sr-only">{adminText(provider.label)}{adminText(" model")}</span>
                      <input value={models[id] || ''} onChange={e => setModels(s => ({ ...s, [id]: e.target.value }))}
                        autoComplete="off" className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm" />
                    </label>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => move(id, -1)} disabled={index === 0} aria-label={adminText('Move ' + provider.label + ' up')}
                        className="rounded-md border border-zinc-200 p-2 disabled:opacity-30"><ArrowUp size={16}/></button>
                      <button type="button" onClick={() => move(id, 1)} disabled={index === order.length - 1} aria-label={adminText('Move ' + provider.label + ' down')}
                        className="rounded-md border border-zinc-200 p-2 disabled:opacity-30"><ArrowDown size={16}/></button>
                    </div>
                  </div>
                );
              })}
            </div>
            <button type="button" onClick={saveOrderAndModels} disabled={Boolean(working)}
              className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
              {actionLabel(working === 'preferences' ? adminText('Saving…') : adminText('Save priority and models'))}
            </button>
          </section>

          <section className="space-y-3">
            <h2 className="text-base font-semibold text-zinc-900">{headingLabel(adminText("API credentials"))}</h2>
            {PROVIDERS.map(p => {
              const configured = Boolean(settings[p.id + '_key_configured']);
              return (
                <div key={p.id} className="rounded-xl border border-zinc-200 bg-white p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-zinc-900">{adminText(p.label)}</h3>
                    <span className={'inline-flex items-center gap-1 text-xs ' + (configured ? 'text-emerald-700' : 'text-zinc-500')}>
                      {configured && <CheckCircle2 size={14}/>}
                      {configured ? adminText('Configured (') + (settings[p.id + adminText('_key_source')] || adminText('server')) + ')' : adminText('Not configured')}
                    </span>
                  </div>
                  <label className="block text-xs font-medium text-zinc-600" htmlFor={'provider-key-' + p.id}>
                    {configured ? adminText('Replace existing API key') : adminText('Enter API key')}
                  </label>
                  <input id={'provider-key-' + p.id} type="password" autoComplete="new-password" spellCheck={false}
                    value={keys[p.id] || ''} onChange={e => setKeys(s => ({ ...s, [p.id]: e.target.value }))}
                    placeholder={adminText(configured ? 'Leave empty to keep existing key' : 'Paste provider API key')}
                    className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 font-mono text-sm" />
                  {configured && <p className="mt-1 text-xs text-zinc-500">{adminText("Existing key: ")}{settings[p.id + adminText('_key_masked')] || adminText('Saved securely')}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" disabled={Boolean(working) || !(keys[p.id]?.trim())} onClick={() => saveKey(p.id)}
                      className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{actionLabel(adminText("Save encrypted key"))}</button>
                    <button type="button" disabled={Boolean(working) || !configured} onClick={() => testKey(p.id)}
                      className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 disabled:opacity-50">
                      {actionLabel(working === adminText('test-') + p.id ? adminText('Testing…') : adminText('Test provider'))}
                    </button>
                    {configured && settings[p.id + adminText('_key_source')] === 'db' && (
                      <button type="button" disabled={Boolean(working)} onClick={() => removeKey(p.id)}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 disabled:opacity-50">{actionLabel(adminText("Remove stored key"))}</button>
                    )}
                  </div>
                </div>
              );
            })}
          </section>
          <p className="text-xs text-zinc-500">{adminText("Provider tests make a small live API request that may consume provider credits. Roleplay access limits, scenarios and learner progress are managed separately in ")}<Link to="/roleplay-config" className="font-semibold text-emerald-700 underline">{adminText("AI Roleplay Config")}</Link>.</p>
        </>
      )}
    </div>
  );
}
