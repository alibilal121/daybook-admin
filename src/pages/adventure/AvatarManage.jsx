import { PageTitle } from '../../components/ui';
import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { adventureApi } from '../../api/adventure';

const INPUT = 'w-full border border-zinc-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-emerald-500';

const emptyBase = () => ({
  code: '', title_ar: '', title_en: '', sprite_url: '', preview_url: '',
  frame_count: 4, animations_json: null, is_free: true, is_published: true, sort_order: 0,
});

const emptyCos = () => ({
  code: '', layer_type: 'hair', title_ar: '', title_en: '',
  sprite_url: '', preview_url: '', unlock_price_gems: 0, unlock_xp: 0,
  is_default: false, is_published: true, sort_order: 0,
  season_from: null, season_to: null, description_ar: '', description_en: '',
});

export default function AvatarManage() {
  const [tab, setTab] = useState('bases');
  const [bases, setBases] = useState([]);
  const [cosmetics, setCosmetics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const reload = async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([
        adventureApi.listBasesAdmin(),
        adventureApi.listCosmeticsAdmin(),
      ]);
      setBases(b || []);
      setCosmetics(c || []);
    } catch (e) {
      toast.error('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  const saveBase = async (data) => {
    try {
      if (data.id) await adventureApi.updateBase(data.id, data);
      else await adventureApi.createBase(data);
      toast.success('Saved');
      setEditing(null);
      reload();
    } catch (e) {
      toast.error(e?.response?.data?.error || e.message);
    }
  };

  const saveCos = async (data) => {
    try {
      if (data.id) await adventureApi.updateCosmetic(data.id, data);
      else await adventureApi.createCosmetic(data);
      toast.success('Saved');
      setEditing(null);
      reload();
    } catch (e) {
      toast.error(e?.response?.data?.error || e.message);
    }
  };

  const del = async (kind, id) => {
    if (!window.confirm('Delete this item? This cannot be undone.')) return;
    try {
      if (kind === 'bases') await adventureApi.deleteBase(id);
      else await adventureApi.deleteCosmetic(id);
      toast.success('Deleted');
      reload();
    } catch (e) {
      toast.error(e?.response?.data?.error || e.message);
    }
  };

  const toggle = async (kind, id) => {
    try {
      if (kind === 'bases') await adventureApi.togglePublishBase(id);
      else await adventureApi.togglePublishCosmetic(id);
      reload();
    } catch (e) {
      toast.error(e?.response?.data?.error || e.message);
    }
  };

  if (loading) return <div className="p-8 text-zinc-400 text-sm">Loading…</div>;

  const rows = tab === 'bases' ? bases : cosmetics;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1">Avatar shop</PageTitle>
          <p className="text-sm text-zinc-500 mt-1">Manage avatar bases and cosmetics.</p>
        </div>
        <button
          onClick={() => setEditing({ kind: tab, data: tab === 'bases' ? emptyBase() : emptyCos() })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
        >
          <Plus size={14} /> New {tab === 'bases' ? 'base' : 'cosmetic'}
        </button>
      </div>

      <div className="flex gap-1 mb-4 border-b border-zinc-200">
        {[
          { k: 'bases', label: `Bases (${bases.length})` },
          { k: 'cosmetics', label: `Cosmetics (${cosmetics.length})` },
        ].map(({ k, label }) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 ${
              tab === k
                ? 'text-emerald-700 border-emerald-600'
                : 'text-zinc-500 border-transparent hover:text-zinc-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Code</th>
              <th className="text-left px-3 py-2 font-medium">Title</th>
              {tab === 'cosmetics' && <th className="text-left px-3 py-2 font-medium">Layer</th>}
              {tab === 'cosmetics' && <th className="text-right px-3 py-2 font-medium">Gems</th>}
              {tab === 'cosmetics' && <th className="text-right px-3 py-2 font-medium">XP</th>}
              <th className="text-center px-3 py-2 font-medium">Published</th>
              <th className="text-right px-3 py-2 font-medium">Sort</th>
              <th className="text-right px-3 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                <td className="px-3 py-2 font-mono text-xs text-zinc-600">{r.code}</td>
                <td className="px-3 py-2 text-zinc-800">{r.title_en || r.title_ar}</td>
                {tab === 'cosmetics' && (
                  <td className="px-3 py-2 text-zinc-500 text-xs">{r.layer_type}</td>
                )}
                {tab === 'cosmetics' && (
                  <td className="px-3 py-2 text-right tabular-nums">{r.unlock_price_gems || 0}</td>
                )}
                {tab === 'cosmetics' && (
                  <td className="px-3 py-2 text-right tabular-nums">{r.unlock_xp || 0}</td>
                )}
                <td className="px-3 py-2 text-center">
                  <button
                    onClick={() => toggle(tab, r.id)}
                    className={`inline-flex items-center justify-center w-7 h-7 rounded-lg ${
                      r.is_published
                        ? 'text-emerald-600 hover:bg-emerald-50'
                        : 'text-zinc-400 hover:bg-zinc-100'
                    }`}
                    title={r.is_published ? 'Published — click to unpublish' : 'Draft — click to publish'}
                  >
                    {r.is_published ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                </td>
                <td className="px-3 py-2 text-right tabular-nums text-zinc-500">{r.sort_order}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    onClick={() => setEditing({ kind: tab, data: { ...r } })}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-zinc-500 hover:text-emerald-700 hover:bg-emerald-50 mr-1"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => del(tab, r.id)}
                    className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-12 text-center text-zinc-400">
                  No {tab} yet. Click "New" to create one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditModal
          kind={editing.kind}
          data={editing.data}
          onClose={() => setEditing(null)}
          onSave={editing.kind === 'bases' ? saveBase : saveCos}
        />
      )}
    </div>
  );
}

function EditModal({ kind, data, onClose, onSave }) {
  const [form, setForm] = useState(data);
  const isBase = kind === 'bases';
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-zinc-200">
          <h2 className="text-sm font-semibold text-zinc-800">
            {data.id ? 'Edit' : 'New'} {isBase ? 'base' : 'cosmetic'}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-700">
            <X size={16} />
          </button>
        </div>

        <div className="p-4 grid grid-cols-2 gap-3">
          <Field label="Code">
            <input className={INPUT} value={form.code || ''} onChange={(e) => set('code', e.target.value)} />
          </Field>

          {!isBase && (
            <Field label="Layer type">
              <select
                className={INPUT}
                value={form.layer_type || 'hair'}
                onChange={(e) => set('layer_type', e.target.value)}
              >
                {['hair', 'outfit_top', 'outfit_bottom', 'accessory', 'held_item'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Title AR">
            <input className={INPUT} value={form.title_ar || ''} onChange={(e) => set('title_ar', e.target.value)} />
          </Field>

          <Field label="Title EN">
            <input className={INPUT} value={form.title_en || ''} onChange={(e) => set('title_en', e.target.value)} />
          </Field>

          <Field label="Sprite URL" className="col-span-2">
            <input className={INPUT} value={form.sprite_url || ''} onChange={(e) => set('sprite_url', e.target.value)} />
          </Field>

          <Field label="Preview URL" className="col-span-2">
            <input className={INPUT} value={form.preview_url || ''} onChange={(e) => set('preview_url', e.target.value)} />
          </Field>

          {isBase && (
            <Field label="Frame count">
              <input
                type="number"
                className={INPUT}
                value={form.frame_count ?? 4}
                onChange={(e) => set('frame_count', Number(e.target.value))}
              />
            </Field>
          )}

          {!isBase && (
            <>
              <Field label="Unlock price (gems)">
                <input
                  type="number"
                  className={INPUT}
                  value={form.unlock_price_gems ?? 0}
                  onChange={(e) => set('unlock_price_gems', Number(e.target.value))}
                />
              </Field>
              <Field label="Unlock price (XP)">
                <input
                  type="number"
                  className={INPUT}
                  value={form.unlock_xp ?? 0}
                  onChange={(e) => set('unlock_xp', Number(e.target.value))}
                />
              </Field>
            </>
          )}

          <Field label="Sort order">
            <input
              type="number"
              className={INPUT}
              value={form.sort_order ?? 0}
              onChange={(e) => set('sort_order', Number(e.target.value))}
            />
          </Field>

          <Field label="Published">
            <label className="inline-flex items-center gap-2 mt-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={!!form.is_published}
                onChange={(e) => set('is_published', e.target.checked)}
                className="rounded"
              />
              <span className="text-sm text-zinc-600">{form.is_published ? 'Visible' : 'Draft'}</span>
            </label>
          </Field>

          {isBase && (
            <Field label="Free for everyone">
              <label className="inline-flex items-center gap-2 mt-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.is_free}
                  onChange={(e) => set('is_free', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-600">{form.is_free ? 'Free' : 'Locked'}</span>
              </label>
            </Field>
          )}

          {!isBase && (
            <Field label="Default (owned by all)">
              <label className="inline-flex items-center gap-2 mt-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!form.is_default}
                  onChange={(e) => set('is_default', e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-600">{form.is_default ? 'Yes' : 'No'}</span>
              </label>
            </Field>
          )}
        </div>

        <div className="flex justify-end gap-2 p-4 border-t border-zinc-200 bg-zinc-50">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm text-zinc-600 hover:text-zinc-900"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(form)}
            className="px-4 py-1.5 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <div className="text-xs text-zinc-500 mb-1">{label}</div>
      {children}
    </label>
  );
}
