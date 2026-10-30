import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function SubjectsList() {
  useAdminText();

  const { t } = useLocale();
  const [stages, setStages] = useState([]);
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    crud('stages').list().then(setStages).catch(() => {});
    crud('grades').list().then(setGrades).catch(() => {});
  }, []);

  const stageOpts = stages.map(s => ({ value: s.id, label: s.name || s.code }));
  const gradeOpts = grades.map(g => ({ value: g.id, label: g.name || g.code }));

  return (
    <CrudPage
      title={adminText(t('admin.auto.subjects'))}
      subtitle={adminText(t('admin.auto.subjects_available_across_grades'))}
      api={crud('subjects')}
      filters={[
        { key: 'stage_id', label: 'Filter by stage', options: stageOpts },
        { key: 'grade_id', label: 'Filter by grade', options: gradeOpts },
      ]}
      columns={[
        { key: 'id',   label: 'ID' },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name', render: (r) => r.name || '—' },
        { key: 'color', label: 'Color', render: (r) => r.color ? (
          <span style={{
            display: 'inline-block',
            width: 14, height: 14, borderRadius: 4,
            background: r.color,
            border: '1px solid rgba(0,0,0,0.1)',
            verticalAlign: 'middle',
          }} />
        ) : '—' },
      ]}
      fields={[
        { key: 'id',    label: 'ID (e.g. sub-arabic)', type: 'text' },
        { key: 'code',  label: 'Code (e.g. arabic)',   type: 'text' },
        { key: 'color', label: 'Color (hex, e.g. #10B981)', type: 'text' },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
      ]}
    />
  );
}
