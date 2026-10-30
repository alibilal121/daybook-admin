import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';
import { adventureApi } from '../../api/adventure';
import RiderSprite from './RiderSprite';
import { BROOMRIDER_VARIANTS } from './engine/broomrider.js';

const RIDERS = Object.values(BROOMRIDER_VARIANTS);

// ═══════════════════════════════════════════════════════════════════════
//  Cosmetic → renderer style maps (mirrors the web AvatarCustomize.jsx)
// ═══════════════════════════════════════════════════════════════════════
const HAIR_STYLES = {
  'hair-curly': { type: 'bushy',      primary: '#4A2E1F', secondary: '#2E1A10' },
  'hair-short': { type: 'sweep',      primary: '#2B1E17', secondary: '#1A120D' },
  // legacy web keys
  'cos-hair-1': { type: 'messy',      primary: '#2B1E17', secondary: '#1A120D' },
  'cos-hair-2': { type: 'sweep',      primary: '#3B2418', secondary: '#241209' },
  'cos-hair-3': { type: 'high-bun',   primary: '#5C3A22', secondary: '#3E2513' },
  'cos-hair-4': { type: 'twin-tails', primary: '#2A1810', secondary: '#1A0C06' },
  'cos-hair-5': { type: 'ponytail',   primary: '#6B3B22', secondary: '#4A2814' },
  'cos-hair-6': { type: 'hat',        primary: '#8B2E2E', secondary: '#5C1E1E' },
  'cos-hair-7': { type: 'bushy',      primary: '#4A2E1F', secondary: '#2E1A10' },
  'cos-hair-8': { type: 'leaf-crown', primary: '#5C3A22', secondary: '#3E2513' },
};

const TOP_STYLES = {
  'top-hoodie': { primary: '#8B2E2E', secondary: '#5C1E1E', trim: '#F0CE86', cape: null },
  'top-royal':  { primary: '#5C3A88', secondary: '#3E2558', trim: '#F7DCA0', cape: '#3E2558' },
  'top-tee':    { primary: '#4A7AB5', secondary: '#2E4E7E', trim: '#F0CE86', cape: null },
  // legacy web keys
  'cos-top-1': { primary: '#4A7AB5', secondary: '#2E4E7E', trim: '#F0CE86', cape: null },
  'cos-top-2': { primary: '#8B4A8B', secondary: '#5C2E5C', trim: '#F7DCA0', cape: '#6B2E6B' },
  'cos-top-3': { primary: '#C4765A', secondary: '#7A3A22', trim: '#F0CE86', cape: '#8B3A1A' },
  'cos-top-4': { primary: '#3E8C82', secondary: '#1F4F4C', trim: '#F0CE86', cape: null },
  'cos-top-5': { primary: '#C06A3E', secondary: '#7A3A22', trim: '#F7DCA0', cape: '#8B4A22' },
  'cos-top-6': { primary: '#5C6BC0', secondary: '#2E3A7E', trim: '#F0CE86', cape: '#3E4A9E' },
};

const BOTTOM_STYLES = {
  'bot-jeans': { primary: '#4A6BA8', secondary: '#2E4577' },
  'bot-skirt': { primary: '#8B4A8B', secondary: '#5C2E5C' },
};

const ACCESSORY_STYLES = {
  'acc-glasses': { type: 'glasses' },
  'acc-hat':     { type: 'hat', primary: '#8B2E2E' },
};

function hairFor(code) { return HAIR_STYLES[code] || null; }
function topFor(code)  { return TOP_STYLES[code]  || null; }
function bottomFor(code) { return BOTTOM_STYLES[code] || null; }
function accessoryFor(code) { return ACCESSORY_STYLES[code] || null; }

// ═══════════════════════════════════════════════════════════════════════

const LAYER_META = {
  hair:          { label: 'Hair',       example: 'boy'  },
  outfit_top:    { label: 'Tops',       example: 'boy'  },
  outfit_bottom: { label: 'Bottoms',    example: 'boy'  },
  accessory:     { label: 'Accessories', example: 'boy' },
  held_item:     { label: 'Held items', example: 'boy'  },
};

export default function AvatarsList() {
  useAdminText();

  const { t } = useLocale();
  const [cosmetics, setCosmetics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adventureApi.listCosmetics()
      .then(setCosmetics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-zinc-400 text-sm">{adminText("Loading…")}</div>;

  const byLayer = cosmetics.reduce((acc, c) => {
    (acc[c.layer_type] ||= []).push(c);
    return acc;
  }, {});

  return (
    <div className="max-w-6xl">

      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
        <PageTitle as="h1" className="text-2xl font-bold tracking-tight text-zinc-900">
          {headingLabel(t('admin.auto.avatars_cosmetics'))}
        </PageTitle>
          <Link
            to="/adventure/avatars/manage"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700"
          >
            <Plus size={14} />{adminText(" Manage ")}</Link>
        </div>
        <p className="text-sm text-zinc-500 mt-1">
          {t('admin.auto.character_bases_and_shop_items')}
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════
         BROOMRIDER ARCHETYPES — the 3 real characters
         ═══════════════════════════════════════════════════════ */}
      <Section
        title={adminText("Broomrider archetypes")}
        count={RIDERS.length}
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-10">
        {RIDERS.map((rider) => (
          <div
            key={rider.id}
            className="bg-white rounded-xl border border-zinc-200 p-5 hover:border-zinc-300 transition-colors"
          >
            <div className="flex items-center justify-center h-48 rounded-lg bg-gradient-to-br from-zinc-50 to-zinc-100 mb-4">
              <RiderSprite
                code="boy"
                variant={rider.id}
                width={200}
                height={130}
                scale={1.3}
                speed={0.3}
                title={adminText(rider.label)}
              />
            </div>
            <div className="text-center">
              <div className="font-semibold text-zinc-900">{adminText(rider.label)}</div>
              <div className="text-xs text-zinc-500 font-mono mt-1">{rider.id}</div>
              {rider.blurb && (
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed px-2">
                  {rider.blurb}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════════════
         COSMETICS — real character wearing each cosmetic
         ═══════════════════════════════════════════════════════ */}
      {Object.entries(byLayer).map(([layer, items]) => {
        const meta = LAYER_META[layer] || { label: layer };
        return (
          <div key={layer}>
            <Section title={adminText(meta.label)} count={items.length} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
              {items.map((c) => (
                <CosmeticCard key={c.id} cosmetic={c} layer={layer} />
              ))}
            </div>
          </div>
        );
      })}

    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
//  Cosmetic card — renders the actual character wearing the item
// ═══════════════════════════════════════════════════════════════════════
function CosmeticCard({ cosmetic, layer }) {
  useAdminText();

  const { t } = useLocale();

  // Compose the params for the renderer based on which layer this is
  const props = {
    code: 'boy',
    variant: 'seeker',
    width: 140,
    height: 90,
    scale: 0.95,
    speed: 0.15,
    staticFrame: false,
  };

  if (layer === 'hair')            props.hair = hairFor(cosmetic.code);
  else if (layer === 'outfit_top') props.top = topFor(cosmetic.code);
  else if (layer === 'outfit_bottom') props.bottom = bottomFor(cosmetic.code);
  else if (layer === 'accessory')  props.accessory = accessoryFor(cosmetic.code);

  const isFree = Number(cosmetic.unlock_price_gems) === 0;

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-3 hover:border-zinc-300 transition-colors">
      <div className="flex items-center justify-center h-28 rounded-lg bg-gradient-to-br from-zinc-50 to-zinc-100 mb-2 overflow-hidden">
        <RiderSprite {...props} />
      </div>

      <div className="text-center">
        <div className="font-semibold text-xs text-zinc-900 truncate">
          {cosmetic.title_en || cosmetic.title_ar || cosmetic.code}
        </div>
        {cosmetic.title_ar && cosmetic.title_en && (
          <div className="text-[10px] text-zinc-400 truncate mt-0.5" dir="rtl">
            {cosmetic.title_ar}
          </div>
        )}

        <div className="mt-2 flex items-center justify-center gap-1.5">
          {isFree ? (
            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">{adminText(" FREE ")}</span>
          ) : (
            <span className="inline-block px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold">
              {cosmetic.unlock_price_gems}{adminText(" gems ")}</span>
          )}
          {cosmetic.is_default === 1 && (
            <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">{adminText(" DEFAULT ")}</span>
          )}
        </div>

        <div className="text-[10px] text-zinc-400 font-mono mt-1.5 truncate">
          {cosmetic.code}
        </div>
      </div>
    </div>
  );
}

function Section({ title, subtitle, count }) {
  useAdminText();

  return (
    <div className="mb-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
          {headingLabel(title)}
          {headingLabel(typeof count === 'number' && (
            <span className="text-zinc-400 font-normal normal-case ms-2">({count})</span>
          ))}
        </h2>
      </div>
      {subtitle && <p className="text-xs text-zinc-400 mt-1">{adminText(subtitle)}</p>}
    </div>
  );
}
