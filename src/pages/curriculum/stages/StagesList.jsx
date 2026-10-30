import { curriculumLabel } from '../../../i18n/curriculumLabel';
import { adminText, useAdminText } from "../../../i18n/adminText";
import CrudPage from '../_shared/CrudPage';
import { useLocale } from '../../../contexts/LocaleContext';
import { crud } from '../../../api/curriculum';

export default function StagesList() {
  useAdminText();

  const { t, lang } = useLocale();
  return (
    <CrudPage
      title={adminText(t('admin.auto.stages'))}
      subtitle={adminText(t('admin.auto.primary_middle_secondary'))}
      api={crud('stages')}
      columns={[
        { key: 'id', label: 'ID' },
        { key: 'code', label: 'Code' },
        { key: 'name', label: 'Name', render: (r) => curriculumLabel(r, 'stage', lang) || '—' },
        { key: 'rank_order', label: 'Order' },
      ]}
      fields={[
        { key: 'id', label: 'ID (e.g. stage-primary)', type: 'text' },
        { key: 'code', label: 'Code', type: 'text' },
        { key: 'rank_order', label: 'Order', type: 'number', default: 0 },
        { type: 'translations', field: 'name', label: 'Name (per language)' },
      ]}
    />
  );
}
