import { PageTitle } from '../../components/ui';
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { crud } from '../../api/curriculum';

export default function CurriculumOverview() {
  const { t } = useLocale();
  const [stats, setStats] = useState({
    stages: 0, grades: 0, branches: 0, subjects: 0,
    terms: 0, units: 0, lessons: 0,
  });

  useEffect(() => {
    Promise.all([
      crud('stages').list(), crud('grades').list(),
      crud('branches').list(), crud('subjects').list(),
      crud('terms').list(), crud('units').list(), crud('lessons').list(),
    ]).then(([st, gr, br, su, te, un, le]) => {
      setStats({
        stages: st.length, grades: gr.length, branches: br.length,
        subjects: su.length, terms: te.length, units: un.length, lessons: le.length,
      });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Stages',   n: stats.stages,   to: '/curriculum/stages',   color: '#3B82F6' },
    { label: 'Grades',   n: stats.grades,   to: '/curriculum/grades',   color: '#10B981' },
    { label: 'Branches', n: stats.branches, to: '/curriculum/branches', color: '#8B5CF6' },
    { label: 'Subjects', n: stats.subjects, to: '/curriculum/subjects', color: '#F59E0B' },
    { label: 'Terms',    n: stats.terms,    to: '/curriculum/terms',    color: '#EF4444' },
    { label: 'Units',    n: stats.units,    to: '/curriculum/units',    color: '#06B6D4' },
    { label: 'Lessons',  n: stats.lessons,  to: '/curriculum/lessons',  color: '#EC4899' },
  ];

  return (
    <div className="p-8">
      <PageTitle as="h1" className="mb-1">{t('admin.auto.school_curriculum')}</PageTitle>
      <p className="text-slate mb-8">{t('admin.auto.iraqi_k_12_grades_subjects_skills_items_mock_exams')}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(c => (
          <Link key={c.label} to={c.to} className="bg-white rounded-2xl border border-line p-5 hover:border-emerald-500 transition">
            <div className="text-xs uppercase text-slate font-bold tracking-wide">{c.label}</div>
            <div className="text-2xl font-extrabold tracking-tight mt-2" style={{ color: c.color }}>{c.n}</div>
          </Link>
        ))}
      </div>

      <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
        <div className="text-xs uppercase text-emerald-700 font-bold mb-2">{t('admin.auto.quick_start')}</div>
        <ol className="text-sm text-emerald-900 space-y-1 list-decimal list-inside">
          <li>Add a <Link to="/curriculum/stages" className="underline">{t('admin.auto.stage')}</Link> (Primary / Middle / Secondary)</li>
          <li>Add <Link to="/curriculum/grades" className="underline">{t('admin.auto.grades')}</Link> for each stage (g1..g12)</li>
          <li>Add <Link to="/curriculum/subjects" className="underline">{t('admin.auto.subjects')}</Link> (Math, Arabic, English…)</li>
          <li>Create <Link to="/curriculum/terms" className="underline">{t('admin.auto.terms')}</Link> per (grade, subject)</li>
          <li>Add <Link to="/curriculum/units" className="underline">{t('admin.auto.units')}</Link> inside each term</li>
          <li>Add <Link to="/curriculum/lessons" className="underline">{t('admin.auto.lessons')}</Link> inside each unit</li>
        </ol>
      </div>
    </div>
  );
}
