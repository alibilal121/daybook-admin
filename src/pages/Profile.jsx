import PageTitle from "../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../components/ui/labels";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { useLocale } from '../contexts/LocaleContext';
import { useAdminText } from '../i18n/adminText';
import AccountAvatar, { avatarSource } from '../components/AccountAvatar';
import ImageUploader from '../components/ImageUploader';
import api from '../api/client';

export default function Profile() {
  const tr = useAdminText();
  const { lang } = useLocale();
  const { user, updateUser, logout } = useAuth();
  const [original, setOriginal] = useState(null);
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [changing, setChanging] = useState(false);

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/admin/me/profile');
      setOriginal(data); setUsername(data.username || ''); setAvatar(data.avatar || '');
      updateUser(data);
    } catch { setError('Could not load profile'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const changed = original && (username !== original.username || avatar !== (original.avatar || ''));
  const save = async e => {
    e.preventDefault(); setSaving(true); setError('');
    const body = {};
    if (username !== original.username) body.username = username.trim();
    if (avatar !== (original.avatar || '')) body.avatar = avatar || null;
    try {
      const { data } = await api.put('/admin/me/profile', body);
      updateUser(data); setOriginal(data); setUsername(data.username); setAvatar(data.avatar || '');
      toast.success(tr('Profile saved'));
    } catch (e) { setError(e.response?.data?.error || 'Could not save profile'); }
    finally { setSaving(false); }
  };
  const changePassword = async e => {
    e.preventDefault();
    if (password.next !== password.confirm) return toast.error(tr('Passwords do not match'));
    setChanging(true);
    try {
      await api.post('/admin/me/profile/password', { current_password: password.current, new_password: password.next });
      toast.success(tr('Password changed successfully! Please login again.'));
      logout();
    } catch (e) { toast.error(tr(e.response?.data?.error || 'Failed to change password')); }
    finally { setChanging(false); }
  };
  if (loading) return <div role="status" className="admin-card flex items-center gap-2 p-6 text-slate"><Loader2 className="animate-spin" size={18} />{tr('Loading…')}</div>;

  return <div className="mx-auto max-w-4xl space-y-6 admin-profile">
    <div className="admin-page-heading"><PageTitle as="h1">{headingLabel(tr('My profile'))}</PageTitle></div>
    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-danger">{tr(error)} {!original && <button className="ms-3 underline" onClick={load}>{actionLabel(tr('Retry'))}</button>}</div>}
    {original && <>
      <div className="grid gap-5 md:grid-cols-2">
        <form onSubmit={save} className="admin-card space-y-5 p-5">
          <h2>{headingLabel(tr('Profile details'))}</h2>
          <ImageUploader value={avatarSource(avatar) || ''} onChange={setAvatar} variant="avatar" endpoint="/admin/me/profile/avatar" disabled={saving} />
          <label className="block text-sm font-medium">{tr('Display name')}
            <input className="mt-2 w-full" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} minLength={3} maxLength={50} required />
          </label>
          <button className="admin-primary-button" type="submit" disabled={!changed || saving}>
            {actionLabel(saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />)}{actionLabel(tr(saving ? 'Saving…' : 'Save changes'))}
          </button>
        </form>
        <section className="admin-card space-y-5 p-5">
          <h2>{headingLabel(tr('Account details'))}</h2>
          <dl className="space-y-4 text-sm">
            <div><dt className="text-slate">{tr('Email')}</dt><dd className="mt-1 break-all" dir="ltr">{original.email}</dd></div>
            <div><dt className="text-slate">{tr('Role')}</dt><dd className="mt-1">{tr(original.role)}</dd></div>
            {original.created_at && <div><dt className="text-slate">{tr('Joined')}</dt><dd className="mt-1">{new Date(original.created_at).toLocaleDateString(lang)}</dd></div>}
          </dl>
          <details className="border-t border-line pt-4">
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium"><KeyRound size={16} />{tr('Change password')}</summary>
            <form onSubmit={changePassword} className="mt-4 space-y-4">
              {[['current','Current password','current-password'],['next','New password','new-password'],['confirm','Confirm password','new-password']].map(([key,label,autocomplete]) => <label key={key} className="block text-sm">{tr(label)}<input className="mt-2 w-full" type="password" autoComplete={autocomplete} minLength={key === 'current' ? undefined : 15} value={password[key]} onChange={e => setPassword({ ...password, [key]: e.target.value })} required /></label>)}
              <button className="admin-primary-button" disabled={changing}>{actionLabel(tr(changing ? 'Changing...' : 'Change password'))}</button>
            </form>
          </details>
        </section>
      </div>
    </>}
  </div>;
}
