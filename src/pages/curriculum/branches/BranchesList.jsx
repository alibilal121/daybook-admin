import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function BranchesList() {
  useAdminText();

  const { t, lang } = useLocale();
  const ar = lang === 'ar';
  const [grades, setGrades] = useState([]);
  useEffect(() => { crud('grades').list().then(setGrades).catch(() => {}); }, []);
  const gradeOpts = grades.map(g => ({ value: g.id, label: g.name || g.code }));

  return (
    <CrudPage
      title={adminText(t('admin.auto.branches'))}
      subtitle={adminText(t('admin.auto.scientific_literary'))}
      api={crud('branches')}
      filters={[{ key: 'grade_id', label: 'Filter by grade', options: gradeOpts }]}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'grade_id', label: 'Grade' },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name', render: (r) => r.name || '—' },
        { key: 'is_active', label: ar ? 'الحالة' : 'Status', render: r => Number(r.is_active) === 0 ? (ar ? 'معطّل' : 'Disabled') : (ar ? 'مفعّل' : 'Active') },
      ]}
      fields={[
        { key: 'id', label: 'ID', type: 'text' },
        { key: 'grade_id', label: 'Grade', type: 'select', options: gradeOpts },
        { key: 'code', label: 'Code (scientific/literary)', type: 'text' },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
        { key: 'is_active', label: ar ? 'إتاحة الفرع للطلاب' : 'Available to students', type: 'select', default: 1, options: [{value:1,label:ar?'مفعّل':'Active'},{value:0,label:ar?'معطّل':'Disabled'}] },
      ]}
    />
  );
}
