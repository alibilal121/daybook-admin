import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function TermsList() {
  useAdminText();

  const { t } = useLocale();
  const [stages, setStages] = useState([]);
  const [grades, setGrades] = useState([]);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    crud('stages').list().then(setStages).catch(() => {});
    crud('grades').list().then(setGrades).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
  }, []);

  const stageOpts = stages.map(s => ({ value: s.id, label: s.name || s.code }));
  const gradeOpts = grades.map(g => ({ value: g.id, label: g.name || g.code }));
  const subjectOpts = subjects.map(s => ({ value: s.id, label: s.name || s.code }));
  const statusOpts = [
    { value: 'draft',     label: 'Draft' },
    { value: 'in_review', label: 'In review' },
    { value: 'approved',  label: 'Approved' },
    { value: 'published', label: 'Published' },
    { value: 'archived',  label: 'Archived' },
  ];

  return (
    <CrudPage
      title={adminText(t('admin.auto.terms'))}
      subtitle={adminText(t('admin.auto.terms_inside_grades_and_subjects'))}
      api={crud('terms')}
      filters={[
        { key: 'stage_id',   label: 'Filter by stage',   options: stageOpts },
        { key: 'grade_id',   label: 'Filter by grade',   options: gradeOpts },
        { key: 'subject_id', label: 'Filter by subject', options: subjectOpts },
      ]}
      columns={[
        { key: 'id',         label: 'ID' },
        { key: 'grade_id',   label: 'Grade' },
        { key: 'subject_id', label: 'Subject' },
        { key: 'code',       label: 'Code' },
        { key: 'name',       label: 'Name', render: (r) => r.name || '—' },
      ]}
      fields={[
        { key: 'id',         label: 'ID', type: 'text' },
        { key: 'grade_id',   label: 'Grade',   type: 'select', options: gradeOpts },
        { key: 'subject_id', label: 'Subject', type: 'select', options: subjectOpts },
        { key: 'code',       label: 'Code (term1)', type: 'text' },
        { key: 'status',     label: 'Status', type: 'select', options: statusOpts, default: 'draft' },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
      ]}
    />
  );
}
