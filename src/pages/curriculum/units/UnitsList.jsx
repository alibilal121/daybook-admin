import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import CrudPage from '../_shared/CrudPage';
import { crud } from '../../../api/curriculum';

export default function UnitsList() {
  useAdminText();

  const { t } = useLocale();
  const [terms, setTerms] = useState([]);

  useEffect(() => {
    crud('terms').list().then(setTerms).catch(() => {});
  }, []);

  const termOpts = terms.map(t => ({ value: t.id, label: t.name || t.code }));
  const statusOpts = [
    { value: 'draft',     label: 'Draft' },
    { value: 'in_review', label: 'In review' },
    { value: 'approved',  label: 'Approved' },
    { value: 'published', label: 'Published' },
    { value: 'archived',  label: 'Archived' },
  ];

  return (
    <CrudPage
      title={adminText(t('admin.auto.units'))}
      subtitle={adminText(t('admin.auto.units_inside_terms'))}
      api={crud('units')}
      filters={[
        { key: 'term_id', label: 'Filter by term', options: termOpts },
      ]}
      columns={[
        { key: 'id',         label: 'ID' },
        { key: 'term_id',    label: 'Term' },
        { key: 'code',       label: 'Code' },
        { key: 'title',      label: 'Title', render: (r) => r.title || '—' },
        { key: 'rank_order', label: 'Order' },
      ]}
      fields={[
        { key: 'id',         label: 'ID', type: 'text' },
        { key: 'term_id',    label: 'Term', type: 'select', options: termOpts },
        { key: 'code',       label: 'Code (u1)', type: 'text' },
        { key: 'rank_order', label: 'Order', type: 'number', default: 0 },
        { key: 'status',     label: 'Status', type: 'select', options: statusOpts, default: 'draft' },
        { type: 'translations', field: 'title', label: 'Title (per language)' },
      ]}
    />
  );
}
