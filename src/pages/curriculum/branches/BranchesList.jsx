import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function BranchesList() {
  const { t } = useLocale();
  const [grades, setGrades] = useState([]);
  useEffect(() => { crud('grades').list().then(setGrades).catch(() => {}); }, []);
  const gradeOpts = grades.map(g => ({ value: g.id, label: g.name || g.code }));

  return (
    <CrudPage
      title={t('admin.auto.branches')}
      subtitle={t('admin.auto.scientific_literary')}
      api={crud('branches')}
      filters={[{ key: 'grade_id', label: 'Filter by grade', options: gradeOpts }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'grade_id', label: 'Grade' },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name', render: (r) => r.name || '—' },
      ]}
      fields={[
        { key: 'id', label: 'ID', type: 'text' },
        { key: 'grade_id', label: 'Grade', type: 'select', options: gradeOpts },
        { key: 'code', label: 'Code (scientific/literary)', type: 'text' },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
      ]}
    />
  );
}
