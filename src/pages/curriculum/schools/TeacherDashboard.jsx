import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../../api/client';

export default function TeacherDashboard() {
  useAdminText();

  const { t } = useLocale();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    api.get('/teacher/classes')
      .then(r => setClasses(r.data))
      .catch(e => setErr(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate">{adminText("Loading…")}</div>;
  if (err) return <div className="p-8 text-rose-600">{err}</div>;

  return (
    <div className="p-8 max-w-5xl">
      <PageTitle as="h1" className="text-2xl font-extrabold text-ink mb-1">{headingLabel(t('admin.auto.my_classes'))}</PageTitle>
      

      {classes.length === 0 ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-line text-center">
          <div className="text-5xl mb-3">📭</div>
          <div className="font-bold text-ink">{t('admin.auto.no_classes_assigned')}</div>
          <p className="text-sm text-slate mt-2">{t('admin.auto.ask_your_school_admin_to_assign_you_to_a_class')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map(c => (
            <Link key={c.id} to={`/curriculum/classes/${c.id}`}
              className="bg-white rounded-2xl border border-line p-5 hover:border-emerald-400 transition block">
              <div className="font-extrabold text-ink text-lg">{c.name}</div>
              <div className="text-sm text-slate mt-1">{c.school_name} · {c.grade_id}</div>
              <div className="text-xs text-slate mt-3">
                {c.student_count}{adminText(" student")}{c.student_count === 1 ? '' : 's'}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
