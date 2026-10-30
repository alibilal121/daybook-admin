import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function LessonsList() {
  useAdminText();

  const { t } = useLocale();
  const [units, setUnits] = useState([]);

  useEffect(() => {
    crud('units').list().then(setUnits).catch(() => {});
  }, []);

  const unitOpts = units.map(u => ({ value: u.id, label: u.title || u.code }));
  const statusOpts = [
    { value: 'draft',       label: 'Draft' },
    { value: 'in_review',   label: 'In review' },
    { value: 'approved',    label: 'Approved' },
    { value: 'published',   label: 'Published' },
    { value: 'archived',    label: 'Archived' },
  ];

  return (
    <CrudPage
      title={adminText(t('admin.auto.lessons'))}
      subtitle={adminText(t('admin.auto.lessons_inside_units'))}
      api={crud('lessons')}
      filters={[
        { key: 'unit_id', label: 'Filter by unit', options: unitOpts },
      ]}
      columns={[
        { key: 'id',      label: 'ID' },
        { key: 'unit_id', label: 'Unit' },
        { key: 'code',    label: 'Code' },
        { key: 'title',   label: 'Title', render: (r) => r.title || '—' },
        { key: '_actions', label: '', render: (r) => (
            <a href={`#/curriculum/lessons/${r.id}/content`}
               className="text-emerald-700 hover:underline text-xs font-semibold">{adminText("Edit content →")}</a>
          ) },
        { key: 'status',  label: 'Status' },
      ]}
      fields={[
        { key: 'id',      label: 'ID', type: 'text' },
        { key: 'unit_id', label: 'Unit', type: 'select', options: unitOpts },
        { key: 'code',    label: 'Code', type: 'text' },
        { key: 'estimated_minutes', label: 'Minutes', type: 'number', default: 10 },
        { key: 'rank_order', label: 'Order', type: 'number', default: 0 },
        { key: 'status',  label: 'Status', type: 'select', options: statusOpts, default: 'draft' },
        { type: 'translations', field: 'title', label: 'Title (per language)' },
        { type: 'translations', field: 'summary', label: 'Summary (per language)', multiline: true },
      ]}
    />
  );
}
