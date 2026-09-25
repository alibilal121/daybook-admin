import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function GradesList() {
  const { t } = useLocale();
  const [stages, setStages] = useState([]);
  useEffect(() => { crud('stages').list().then(setStages).catch(() => {}); }, []);
  const stageOpts = stages.map(s => ({ value: s.id, label: s.name || s.code }));

  return (
    <CrudPage
      title={t('admin.auto.grades')}
      subtitle={t('admin.auto.grade_1_through_grade_12')}
      api={crud('grades')}
      filters={[{ key: 'stage_id', label: 'Filter by stage', options: stageOpts }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name', render: (r) => r.name || '—' },
        { key: 'rank_order', label: 'Order' },
        { key: 'is_exam_year', label: 'Exam', render: (r) => r.is_exam_year ? '✓' : '' },
      ]}
      fields={[
        { key: 'id', label: 'ID (e.g. grade-9)', type: 'text' },
        { key: 'stage_id', label: 'Stage', type: 'select', options: stageOpts },
        { key: 'code', label: 'Code (g1..g12)', type: 'text' },
        { key: 'rank_order', label: 'Order', type: 'number', default: 0 },
        { key: 'is_exam_year', label: 'Exam year (1/0)', type: 'number', default: 0 },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
      ]}
    />
  );
}
