import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { adventureApi } from '../../../api/adventure';

const REQ_TYPES = [
  { value: 'complete_gates_in_book',       label: 'Pass gates in a specific book' },
  { value: 'complete_gates',               label: 'Pass N gates (any book)' },
  { value: 'unlock_location',              label: 'Unlock Location (legacy)' },
  { value: 'complete_lessons_in_location', label: 'Complete Lessons in Location (legacy)' },
  { value: 'complete_lessons',             label: 'Complete N Lessons (legacy)' },
  { value: 'earn_xp',                      label: 'Earn XP' },
  { value: 'visit_location',               label: 'Visit Location' },
];

const STATUSES = ['draft', 'published', 'archived'];

const EMPTY = {
  id: '', code: '', title_en: '', title_ar: '', description_ar: '',
  location_id: '', requirement_json: { type: 'unlock_location', location_id: '' },
  reward_xp: 0, reward_gems: 0, reward_item_id: '',
  chain_order: 0, chain_group: 'main', status: 'draft',
};

export default function QuestsAdmin() {
  useAdminText();

  const { t } = useLocale();
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // {isNew, form}
  const [filter, setFilter] = useState('');
  const [books, setBooks] = useState([]);

  const load = async () => {
    try { setQuests(await adventureApi.listQuests()); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    adventureApi.listLocations()
      .then(rows => setBooks(rows.filter(r => r.grade_id && r.subject_id && r.status === 'published')))
      .catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const f = editing.form;
      if (editing.isNew) await adventureApi.createQuest(f);
      else               await adventureApi.updateQuest(f.id, f);
      toast.success(adminText(editing.isNew ? 'Quest created' : 'Quest updated'));
      setEditing(null);
      load();
    } catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
  };

  const remove = async (id) => {
    if (!confirm(adminText(`Delete ${id}?`))) return;
    try { await adventureApi.deleteQuest(id); toast.success(adminText('Deleted')); load(); }
    catch { toast.error(adminText('Failed')); }
  };

  const setF = (patch) => setEditing(ed => ({ ...ed, form: { ...ed.form, ...patch } }));
  const setReq = (patch) => setEditing(ed => ({
    ...ed,
    form: { ...ed.form, requirement_json: { ...ed.form.requirement_json, ...patch } },
  }));

  const filtered = filter
    ? quests.filter(q => (q.chain_group || '').toLowerCase().includes(filter.toLowerCase()))
    : quests;

  return (
    <div>
      

      <div className="flex justify-between items-center mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.adventure_quests'))}<span className="ml-3 text-sm font-normal text-slate">({quests.length}{adminText(" total)")}</span>
        </PageTitle>
        <div className="flex gap-2">
          <input
            placeholder={adminText("Filter by chain group…")}
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <button
            onClick={() => setEditing({ isNew: true, form: { ...EMPTY } })}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >{actionLabel(adminText(" + New Quest "))}</button>
        </div>
      </div>

      {editing && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="font-semibold mb-4">{editing.isNew ? adminText('Create Quest') : adminText('Edit Quest')}</h3>
          <form onSubmit={save} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={adminText(t('admin.auto.id_e_g_q_babylon_visitor'))} value={editing.form.id}
              disabled={!editing.isNew}
              onChange={e => setF({ id: e.target.value })}
              className="px-3 py-2 border rounded-lg disabled:bg-zinc-100" />
            <input required placeholder={adminText("Code (e.g. babylon_visitor)")} value={editing.form.code}
              onChange={e => setF({ code: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={adminText(t('admin.auto.title_english'))} value={editing.form.title_en}
              onChange={e => setF({ title_en: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.title_arabic'))} value={editing.form.title_ar}
              onChange={e => setF({ title_ar: e.target.value })}
              className="px-3 py-2 border rounded-lg" dir="rtl" />
            <textarea placeholder={adminText(t('admin.auto.description_arabic'))} value={editing.form.description_ar}
              onChange={e => setF({ description_ar: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} dir="rtl" />
            <input placeholder={adminText(t('admin.auto.location_id_e_g_loc_babylon'))} value={editing.form.location_id}
              onChange={e => setF({ location_id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={editing.form.requirement_json.type}
              onChange={e => setReq({ type: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              {REQ_TYPES.map(t => <option key={t.value} value={t.value}>{adminText(t.label)}</option>)}
            </select>
            {editing.form.requirement_json.type === 'complete_gates_in_book' && (
              <>
                <select
                  value={editing.form.requirement_json.book_id || ''}
                  onChange={e => setReq({ book_id: e.target.value })}
                  className="px-3 py-2 border rounded-lg md:col-span-2"
                >
                  <option value="">{adminText("— Select book —")}</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{adminText(b.title_ar || b.title_en || b.id)}</option>
                  ))}
                </select>
                <input type="number" placeholder={adminText(t('admin.auto.how_many_gates_to_pass'))} min="1"
                  value={editing.form.requirement_json.count || 1}
                  onChange={e => setReq({ count: +e.target.value })}
                  className="px-3 py-2 border rounded-lg" />
              </>
            )}
            {editing.form.requirement_json.type === 'complete_gates' && (
              <input type="number" placeholder={adminText(t('admin.auto.how_many_gates_to_pass_any_book'))} min="1"
                value={editing.form.requirement_json.count || 1}
                onChange={e => setReq({ count: +e.target.value })}
                className="px-3 py-2 border rounded-lg" />
            )}
            {editing.form.requirement_json.type === 'unlock_location' && (
              <input placeholder={adminText("Required location_id")} value={editing.form.requirement_json.location_id || ''}
                onChange={e => setReq({ location_id: e.target.value })}
                className="px-3 py-2 border rounded-lg" />
            )}
            {['complete_lessons_in_location','complete_lessons','earn_xp'].includes(editing.form.requirement_json.type) && (
              <input type="number" placeholder={adminText(t('admin.auto.count'))} value={editing.form.requirement_json.count || ''}
                onChange={e => setReq({ count: +e.target.value })}
                className="px-3 py-2 border rounded-lg" />
            )}
            <input type="number" placeholder={adminText(t('admin.auto.reward_xp'))} value={editing.form.reward_xp}
              onChange={e => setF({ reward_xp: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.reward_gems'))} value={editing.form.reward_gems}
              onChange={e => setF({ reward_gems: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.reward_item_id_optional'))} value={editing.form.reward_item_id}
              onChange={e => setF({ reward_item_id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText("Chain group (main, tutorial, …)")} value={editing.form.chain_group}
              onChange={e => setF({ chain_group: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.chain_order'))} value={editing.form.chain_order}
              onChange={e => setF({ chain_order: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={editing.form.status}
              onChange={e => setF({ status: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              {STATUSES.map(s => <option key={s} value={s}>{adminText(s)}</option>)}
            </select>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                {actionLabel(editing.isNew ? adminText('Create') : adminText('Save'))}
              </button>
              <button type="button" onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('admin.auto.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="bg-white rounded-2xl border border-line overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-slate text-start">
              <tr>
                <th className="px-4 py-3">{adminText("ID")}</th>
                <th className="px-4 py-3">{t('admin.auto.title_en')}</th>
                <th className="px-4 py-3">{t('admin.auto.title_ar')}</th>
                <th className="px-4 py-3">{t('admin.auto.chain')}</th>
                <th className="px-4 py-3 text-end">{t('admin.auto.reward')}</th>
                <th className="px-4 py-3">{t('admin.auto.status')}</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(q => (
                <tr key={q.id} className="border-t border-line hover:bg-zinc-50">
                  <td className="px-4 py-3 font-mono text-xs">{q.id}</td>
                  <td className="px-4 py-3 font-medium">{q.title_en}</td>
                  <td className="px-4 py-3" dir="rtl">{q.title_ar}</td>
                  <td className="px-4 py-3 text-xs text-slate">
                    {q.chain_group} #{q.chain_order}
                  </td>
                  <td className="px-4 py-3 text-end">
                    <span className="text-purple-700">+{q.reward_xp}{adminText(" XP")}</span>
                    <span className="ml-2 text-blue-700">+{q.reward_gems} 💎</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      q.status === 'published' ? 'bg-green-100 text-green-800'
                      : q.status === 'archived' ? 'bg-zinc-100 text-slate'
                      : 'bg-amber-100 text-amber-800'
                    }`}>{adminText(q.status)}</span>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button onClick={() => setEditing({ isNew: false, form: { ...q } })}
                      className="text-blue-600 hover:underline text-xs mr-3">{actionLabel(t('admin.auto.edit'))}</button>
                    <button onClick={() => remove(q.id)}
                      className="text-red-600 hover:underline text-xs">{actionLabel(t('admin.auto.delete'))}</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan="7" className="px-4 py-12 text-center text-slate">{t('admin.auto.no_quests')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
