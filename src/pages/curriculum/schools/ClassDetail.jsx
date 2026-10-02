import { PageTitle } from '../../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { schoolsApi } from '../../../api/schools';

export default function ClassDetail() {
  const { t } = useLocale();
  const { id } = useParams();
  const [cls, setCls] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUser, setNewUser] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const c = await schoolsApi.getClass(id);
      setCls(c);
      setProgress(await schoolsApi.classProgress(id));
    } catch { toast.error('Load failed'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const enroll = async () => {
    if (!newUser.trim()) return;
    setBusy(true);
    try {
      await schoolsApi.enroll(id, newUser.trim());
      toast.success('Enrolled');
      setNewUser('');
      load();
    } catch (e) { toast.error(e.response?.data?.error || 'Enroll failed'); }
    finally { setBusy(false); }
  };

  const unenroll = async (enrollmentId, username) => {
    if (!confirm(`Remove ${username} from this class?`)) return;
    try { await schoolsApi.unenroll(enrollmentId); toast.success('Removed'); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  if (loading) return <div className="p-8 text-slate">Loading…</div>;
  if (!cls) return <div className="p-8 text-slate">{t('admin.auto.class_not_found')}</div>;

  return (
    <div className="p-8 max-w-5xl">
      <div className="text-sm text-slate mb-4">
        <Link to="/curriculum/schools" className="hover:text-emerald-600">{t('admin.auto.schools')}</Link>
        <span className="mx-2">/</span>
        <Link to={`/curriculum/schools/${cls.school_id}`} className="hover:text-emerald-600">{cls.school_name}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{cls.name}</span>
      </div>

      <PageTitle as="h1" className="mb-1">{cls.name}</PageTitle>
      <p className="text-slate mb-8">
        {cls.grade_id} · {cls.students?.length || 0} student{(cls.students?.length || 0) === 1 ? '' : 's'}
        {cls.teacher_username && ' · teacher ' + cls.teacher_username}
      </p>

      {/* Enroll form */}
      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{t('admin.auto.enroll_a_student')}</h2>
        <div className="flex gap-2">
          <input type="text" value={newUser} onChange={e => setNewUser(e.target.value)}
            placeholder="user ID, email, or username"
            className="flex-1 h-10 px-3 rounded-xl border border-line text-sm" />
          <button onClick={enroll} disabled={busy || !newUser.trim()}
            className="h-10 px-5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 disabled:opacity-40">
            {busy ? 'Adding…' : 'Enroll'}
          </button>
        </div>
      </div>

      {/* Student list with progress */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <table className="w-full">
          <thead className="bg-zinc-50 text-xs uppercase text-slate">
            <tr>
              <th className="text-start px-4 py-3 font-bold">{t('admin.auto.student')}</th>
              <th className="text-end px-4 py-3 font-bold">{t('admin.auto.attempts')}</th>
              <th className="text-end px-4 py-3 font-bold">{t('admin.auto.accuracy')}</th>
              <th className="text-end px-4 py-3 font-bold">{t('admin.auto.mastered')}</th>
              <th className="text-end px-4 py-3 font-bold">{t('admin.auto.touched')}</th>
              <th className="w-24"></th>
            </tr>
          </thead>
          <tbody>
            {(cls.students || []).map((s, i) => {
              const p = progress.find(x => x.user_id === s.user_id) || {};
              return (
                <tr key={s.enrollment_id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium text-ink">{s.username}</div>
                    <div className="text-xs text-slate">{s.email}</div>
                  </td>
                  <td className="px-4 py-3 text-end text-xs font-mono">{p.total_attempts || 0}</td>
                  <td className="px-4 py-3 text-end text-xs font-mono">
                    <span className={`font-bold ${(p.accuracy || 0) >= 70 ? 'text-emerald-600' : (p.accuracy || 0) >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>
                      {p.accuracy || 0}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end text-xs font-mono">{p.skills_mastered || 0}</td>
                  <td className="px-4 py-3 text-end text-xs font-mono text-slate">{p.skills_touched || 0}</td>
                  <td className="px-4 py-3 text-end">
                    <button onClick={() => unenroll(s.enrollment_id, s.username)}
                      className="text-rose-600 hover:underline text-xs">{t('admin.auto.remove')}</button>
                  </td>
                </tr>
              );
            })}
            {(cls.students || []).length === 0 && (
              <tr><td colSpan="6" className="p-8 text-center text-slate">{t('admin.auto.no_students_enrolled_yet')}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
