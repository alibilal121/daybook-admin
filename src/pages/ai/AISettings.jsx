import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function AISettings() {
  const { t } = useLocale();
  const [settings, setSettings] = useState({
    provider: 'fallback',
    model: 'gpt-4o-mini',
    max_tokens: 2000,
    is_enabled: true,
    api_key: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    api.get('/admin/ai/settings').then(res => {
      setSettings({ ...res.data, api_key: '' });
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/admin/ai/settings', settings);
      toast.success('Settings saved');
      setSettings({ ...settings, api_key: '' });
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const test = async () => {
    setTesting(true);
    try {
      const res = await api.post('/admin/ai/test');
      toast.success(`Works! Provider: ${res.data.provider}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Test failed');
    } finally { setTesting(false); }
  };

  if (loading) return <div>Loading…</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/ai" className="hover:text-blue-600">{t('admin.auto.ai_studio')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('admin.auto.settings')}</span>
      </div>

      <PageTitle as="h2" className="mb-2">{t('admin.auto.ai_settings')}</PageTitle>
      <p className="text-sm text-slate mb-6">{t('admin.auto.without_an_api_key_the_built_in_fallback_generator_is_used_a')}</p>

      <div className="bg-white rounded-2xl border border-line p-6 max-w-2xl">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.provider')}</label>
            <select value={settings.provider}
              onChange={e => setSettings({ ...settings, provider: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg">
              <option value="fallback">{t('admin.auto.built_in_no_key_needed')}</option>
              <option value="openai">{t('admin.auto.openai_gpt')}</option>
              <option value="anthropic">{t('admin.auto.anthropic_claude')}</option>
            </select>
          </div>

          {settings.provider !== 'fallback' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  API Key {settings.key_length ? '(already saved)' : ''}
                </label>
                <input type="password" value={settings.api_key}
                  onChange={e => setSettings({ ...settings, api_key: e.target.value })}
                  placeholder={settings.key_length ? 'Leave blank to keep current' : 'sk-...'}
                  className="w-full px-3 py-2 border rounded-lg font-mono" />
                <p className="text-xs text-slate mt-1">{t('admin.auto.never_shared_stored_on_your_server_only')}</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.model')}</label>
                <input value={settings.model}
                  onChange={e => setSettings({ ...settings, model: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.max_tokens')}</label>
                <input type="number" value={settings.max_tokens}
                  onChange={e => setSettings({ ...settings, max_tokens: +e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={save} disabled={saving}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
            <button onClick={test} disabled={testing}
              className="bg-green-100 text-green-700 px-6 py-2 rounded-lg hover:bg-green-200 disabled:opacity-50">
              {testing ? 'Testing…' : '🧪 Test'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
