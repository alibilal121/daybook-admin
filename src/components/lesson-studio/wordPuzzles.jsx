import { adminText, useAdminText } from "../../i18n/adminText";
import React, { useMemo, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import {
  GameShell, Empty, Tile, PrimaryBtn, Stat,
  makeGame, useResult, sfx, themeOf,
  arr, nonEmpty, int, clamp, norm,
} from './gameKit';
import { buildWordSearch, buildCrossword } from './gameGenerators';

export const WordSearchBlock = makeGame(function WordSearch({ props, onAnswer, locked, replay, seed }) {
  useAdminText();

  const { t } = useLocale();
  const type = 'custom.wordSearch'; const theme = themeOf(type);
  const words = arr(props.words).filter(nonEmpty);
  const size = clamp(int(props.size, 10), 6, 16);
  const data = useMemo(() => buildWordSearch(words, size, seed, !!props.allowReverse), [words, size, seed, props.allowReverse]);
  const [first, setFirst] = useState(null);
  const [found, setFound] = useState(new Set());
  const [reveal, setReveal] = useState(false);
  const { result, finish } = useResult(onAnswer);
  if (!words.length) return <Empty type={type} text={adminText("Add 2+ words.")} />;

  const tap = (r, c) => {
    if (locked || result) return;
    if (!first) { setFirst([r, c]); sfx('tap'); return; }
    const a = `${first[0]},${first[1]}`; const b = `${r},${c}`;
    let hit = null;
    for (const p of data.placed) {
      if (found.has(p.key)) continue;
      const cells = p.cells.map(([rr, cc]) => `${rr},${cc}`);
      if ((cells[0] === a && cells[cells.length - 1] === b) || (cells[cells.length - 1] === a && cells[0] === b)) { hit = p; break; }
    }
    if (hit) {
      sfx('good');
      const next = new Set(found); next.add(hit.key); setFound(next);
      if (next.size === data.placed.length) finish(data.placed.length, data.placed.length);
    } else sfx('bad');
    setFirst(null);
  };

  const isFound = (r, c) => {
    for (const p of data.placed) if (found.has(p.key) && p.cells.some(([rr, cc]) => rr === r && cc === c)) return true;
    return false;
  };

  return (
    <GameShell type={type} title={adminText(props.title)} result={result} onRetry={replay}
      onReveal={result && result.ratio < 1 && !reveal ? () => setReveal(true) : null}
      stats={<Stat label={adminText(t('admin.auto.found'))}>{found.size}/{data.placed.length}</Stat>}
      footer={!locked && !result && <span className="text-sm text-zinc-500">{t('admin.auto.tap_first_letter_then_last')}</span>}>
      <div className="flex flex-wrap gap-2 mb-4" dir="auto">
        {words.map(w => {
          const p = data.placed.find(x => x.word === w);
          const isF = p && found.has(p.key);
          return <span key={w} className={`rounded-full px-2.5 py-1 text-xs font-bold ${isF ? 'bg-emerald-100 text-emerald-800 line-through' : 'bg-zinc-100 text-zinc-700'}`}>{w}</span>;
        })}
      </div>
      <div className="mx-auto inline-block rounded-xl border-2 border-zinc-200 bg-white p-2" dir={data.rtl ? 'rtl' : 'ltr'}>
        {data.grid.map((row, r) => (
          <div key={r} className="flex">
            {row.map((ch, c) => {
              const f = isFound(r, c);
              const isFirst = first && first[0] === r && first[1] === c;
              return (
                <button key={c} type="button" disabled={locked || !!result} onClick={() => tap(r, c)}
                  className={`grid h-8 w-8 place-items-center text-sm font-bold ${f ? 'bg-emerald-100 text-emerald-800' : isFirst ? 'bg-sky-200 text-sky-900' : 'hover:bg-zinc-100'}`}>
                  {ch}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </GameShell>
  );
}, 'WordSearchBlock');

export const CrosswordBlock = makeGame(function Crossword({ props, onAnswer, locked, replay }) {
  useAdminText();

  const { t } = useLocale();
  const type = 'custom.crossword'; const theme = themeOf(type);
  const entries = arr(props.entries).filter(e => e && nonEmpty(e.answer));
  const data = useMemo(() => buildCrossword(entries), [entries]);
  const [grid, setGrid] = useState({});
  const [reveal, setReveal] = useState(false);
  const { result, finish } = useResult(onAnswer);
  if (entries.length < 2) return <Empty type={type} text={adminText("Add 2+ words with clues.")} />;
  if (!data.words.length) return <Empty type={type} text={adminText("Words can't fit together.")} />;

  const check = () => {
    let good = 0, total = 0;
    for (const [k, v] of Object.entries(data.cells)) { total++; if (norm(grid[k] || '') === norm(v.letter)) good++; }
    finish(good, total);
  };
  const fill = (r, c) => {
    const want = data.cells[`${r},${c}`]?.letter;
    const got = grid[`${r},${c}`];
    if (!got) return null;
    if (norm(got) === norm(want)) return 'ok';
    return reveal ? 'miss' : 'bad';
  };
  return (
    <GameShell type={type} title={adminText(props.title)} result={result} onRetry={replay}
      onReveal={result && result.ratio < 1 && !reveal ? () => setReveal(true) : null}
      footer={!locked && !result && <PrimaryBtn theme={theme} onClick={check}>{t('admin.auto.check_answers')}</PrimaryBtn>}>
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="inline-block rounded-xl border-2 border-zinc-200 bg-white p-2" dir="ltr">
          {Array.from({ length: data.rows }, (_, r) => (
            <div key={r} className="flex">
              {Array.from({ length: data.cols }, (_, c) => {
                const cell = data.cells[`${r},${c}`];
                if (!cell) return <div key={c} className="h-8 w-8" />;
                const st = fill(r, c);
                const cls = st === 'ok' ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                  : st === 'bad' ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : st === 'miss' ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-zinc-300 text-zinc-900';
                return (
                  <div key={c} className="relative h-8 w-8 border-2">
                    <input type="text" maxLength={1} value={grid[`${r},${c}`] || ''}
                      disabled={locked || !!result}
                      onChange={e => setGrid(g => ({ ...g, [`${r},${c}`]: e.target.value.slice(-1).toUpperCase() }))}
                      className={`h-full w-full text-center text-sm font-bold uppercase outline-none ${cls}`} />
                    {cell.num ? <span className="absolute -left-0.5 -top-0.5 text-[8px] font-bold text-zinc-500">{cell.num}</span> : null}
                    {st === 'miss' && <span className="absolute inset-0 grid place-items-center text-[10px] text-amber-700">{cell.letter}</span>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <div>
            <div className="mb-2 text-xs font-bold uppercase text-zinc-500">{t('admin.auto.across')}</div>
            <ul className="space-y-1.5">{data.words.filter(w => w.d === 0).map(w => (
              <li key={w.num} className="flex gap-2 text-sm" dir="auto"><span className="w-6 font-bold text-zinc-500">{w.num}</span><span>{w.clue || `${w.len}${adminText(" letters")}`}</span></li>
            ))}</ul>
          </div>
          <div>
            <div className="mb-2 text-xs font-bold uppercase text-zinc-500">{t('admin.auto.down')}</div>
            <ul className="space-y-1.5">{data.words.filter(w => w.d === 1).map(w => (
              <li key={w.num} className="flex gap-2 text-sm" dir="auto"><span className="w-6 font-bold text-zinc-500">{w.num}</span><span>{w.clue || `${w.len}${adminText(" letters")}`}</span></li>
            ))}</ul>
          </div>
        </div>
      </div>
    </GameShell>
  );
}, 'CrosswordBlock');
