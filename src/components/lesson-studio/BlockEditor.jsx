import { adminText, useAdminText } from "../../i18n/adminText";
import ArabicBlockFields from './ArabicBlockFields';
import IslamicBlockFields from './IslamicBlockFields';
import BiologyVisualFields from './BiologyVisualFields';
import { getText, setText } from './blockTypes';
import { useLocale } from '../../contexts/LocaleContext';
import UploadButton from './UploadButton';
import RichText from './RichText';
import { GAME_META } from './gameBlockSchema';

const API_BASE = 'https://realtime.erydu.com';
const absolute = (url) => !url ? '' : (url.startsWith('http') ? url : API_BASE + url);

function GameField({ field, value, onChange }) {
  useAdminText();

  const { t } = useLocale();
  const cls = 'w-full px-3 py-2 border border-zinc-200 rounded text-sm';
  const mono = cls + ' font-mono';
  switch (field.kind) {
    case 'text':
      return <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={adminText(field.label)} className={cls} />;
    case 'textarea':
      return <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={field.rows || 3} className={cls} />;
    case 'number':
      return <input type="number" value={value ?? 0} onChange={(e) => onChange(+e.target.value)} min={field.min} max={field.max} className={cls} />;
    case 'toggle':
      return <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4" /><span className="text-zinc-600">{adminText(field.label)}</span></label>;
    case 'select':
      return <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={cls}>{(field.options || []).map(([v, l]) => <option key={v} value={v}>{adminText(l)}</option>)}</select>;
    case 'lines': {
      const v = Array.isArray(value) ? value.join('\n') : (value || '');
      return <textarea value={v} onChange={(e) => onChange(e.target.value.split('\n').filter(Boolean))} rows={field.rows || 4} placeholder={adminText(t('admin.auto.one_per_line'))} className={mono} />;
    }
    case 'image':
      return <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={adminText(t('admin.auto.image_url'))} className={mono} />;
    case 'list':
    case 'points':
      return <textarea value={JSON.stringify(value || (field.kind === 'points' ? [] : []), null, 2)}
        onChange={(e) => { try { onChange(JSON.parse(e.target.value)); } catch {} }}
        rows={6} placeholder={adminText(t('admin.auto.json_edit_carefully'))} className={mono} />;
    default:
      return <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} className={cls} />;
  }
}

function GameBlockEditor({ block, updateProps }) {
  useAdminText();

  const { t } = useLocale();
  const meta = GAME_META[block.type];
  if (!meta) return null;
  return (
    <div className="space-y-3">
      <div className="text-xs text-zinc-500 italic bg-zinc-50 rounded p-2">
        {meta.icon} {adminText(meta.label)}{adminText(" — fill in the fields below ")}</div>
      {(meta.fields || []).map((f) => (
        <div key={f.key}>
          <label className="text-[11px] font-medium text-zinc-600 block mb-1">{adminText(f.label)}{f.optional ? '' : ''}</label>
          <GameField field={f} value={block.props?.[f.key]} onChange={(v) => updateProps({ [f.key]: v })} />
        </div>
      ))}
      {(!meta.fields || !meta.fields.length) && (
        <p className="text-xs text-zinc-500">{t('admin.auto.no_editable_fields')}</p>
      )}
    </div>
  );
}

export default function BlockEditor({ block, arabicTheme = false, islamicTheme = false, islamicTopics = [], islamicQuestions = [], index, total, onChange, onMove, onDelete }) {
  useAdminText();

  const { t } = useLocale();
  const update = (patch) => onChange({ ...block, ...patch });
  const updateProps = (patch) => update({ props: { ...block.props, ...patch } });

  return (
    <div data-islamic-role={islamicTheme ? block.props?.islamicRole : undefined} className={'group relative rounded-xl border border-zinc-200 bg-white p-4 mb-3' + (islamicTheme ? ' islamic-block-editor' : '')}>
      <div className="absolute -left-9 top-3 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button type="button" disabled={index === 0} onClick={() => onMove(-1)}
          className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-xs font-bold hover:bg-zinc-50 disabled:opacity-30">↑</button>
        <button type="button" disabled={index === total - 1} onClick={() => onMove(1)}
          className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-xs font-bold hover:bg-zinc-50 disabled:opacity-30">↓</button>
        <button type="button" onClick={onDelete}
          className="w-7 h-7 rounded-lg bg-white border border-zinc-200 text-xs font-bold text-red-600 hover:bg-red-50">×</button>
      </div>

      <div className="text-[10px] uppercase tracking-wider text-zinc-500 mb-2">
        {block.type.replace('custom.', '')}
      </div>

      {arabicTheme && ['heading', 'paragraph'].includes(block.type) && <ArabicBlockFields block={block} onChange={onChange} />}
      {islamicTheme && ['heading', 'paragraph'].includes(block.type) && <IslamicBlockFields block={block} onChange={onChange} topics={islamicTopics} questions={islamicQuestions} />}
      {!!block.props?.biologyRole && block.type === 'paragraph' && <BiologyVisualFields block={block} onChange={onChange} />}

      {block.type === 'heading' && (
        <div className="flex gap-2">
          <select value={block.props?.level || 1} onChange={(e) => updateProps({ level: +e.target.value })}
            className="px-2 py-1 border border-zinc-200 rounded text-sm">
            <option value={1}>H1</option><option value={2}>H2</option><option value={3}>H3</option>
          </select>
          <div className="flex-1">
            <RichText
              value={getText(block)}
              onChange={(t) => onChange(setText(block, t))}
              placeholder={adminText(t('admin.auto.heading_text'))}
              rows={1}
              size={(block.props?.level || 1) === 1 ? 'xl' : (block.props?.level || 1) === 2 ? 'lg' : 'md'}
            />
          </div>
        </div>
      )}

      {block.type === 'paragraph' && !['table','comparison','formula','diagram','parsing','experiment'].includes(block.props?.arabicRole) && !['table','comparison','formula','diagram'].includes(block.props?.islamicRole) && !['table','comparison','diagram','experiment'].includes(block.props?.biologyRole) && (
        <RichText
          value={getText(block)}
          onChange={(t) => onChange(setText(block, t))}
          placeholder={adminText(t('admin.auto.write_text'))}
          rows={4}
          size="md"
        />
      )}

      {block.type === 'custom.image' && (
        <div className="space-y-2">
          <UploadButton
            accept="image/*"
            label={adminText(t('admin.auto.upload_image'))}
            onUploaded={(d) => updateProps({ url: d.url })}
          />
          <input type="text" value={block.props?.url || ''} onChange={(e) => updateProps({ url: e.target.value })}
            placeholder={adminText(t('admin.auto.image_url_api_uploads_images_or_https'))}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm font-mono" />
          <input type="text" value={block.props?.caption || ''} onChange={(e) => updateProps({ caption: e.target.value })}
            placeholder={adminText(t('admin.auto.caption_optional'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm" />
          {block.props?.url && (
            <img src={absolute(block.props.url)} alt={adminText(block.props.caption || '')}
              className="max-h-48 rounded border border-zinc-200" onError={(e) => { e.target.style.display = 'none'; }} />
          )}
        </div>
      )}

      {block.type === 'custom.video' && (
        <div className="space-y-2">
          <UploadButton
            accept="video/*"
            label={adminText(t('admin.auto.upload_video'))}
            onUploaded={(d) => updateProps({ url: d.url })}
          />
          <input type="text" value={block.props?.url || ''} onChange={(e) => updateProps({ url: e.target.value })}
            placeholder={adminText(t('admin.auto.video_url'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm font-mono" />
          <input type="text" value={block.props?.caption || ''} onChange={(e) => updateProps({ caption: e.target.value })}
            placeholder={adminText(t('admin.auto.caption_optional'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm" />
          {block.props?.url && (
            <video src={absolute(block.props.url)} controls className="max-h-64 rounded border border-zinc-200 w-full" />
          )}
        </div>
      )}

      {block.type === 'custom.audio' && (
        <div className="space-y-2">
          <UploadButton
            accept="audio/*"
            label={adminText(t('admin.auto.upload_audio'))}
            onUploaded={(d) => updateProps({ url: d.url })}
          />
          <input type="text" value={block.props?.url || ''} onChange={(e) => updateProps({ url: e.target.value })}
            placeholder={adminText(t('admin.auto.audio_url'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm font-mono" />
          <input type="text" value={block.props?.caption || ''} onChange={(e) => updateProps({ caption: e.target.value })}
            placeholder={adminText(t('admin.auto.caption_optional'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm" />
          {block.props?.url && <audio src={absolute(block.props.url)} controls className="w-full" />}
        </div>
      )}

      {block.type === 'custom.exercise' && (
        <input type="text" value={block.props?.exercise_id || ''} onChange={(e) => updateProps({ exercise_id: e.target.value })}
          placeholder={adminText(t('admin.auto.exercise_id_from_item_bank'))} className="w-full px-3 py-2 border border-zinc-200 rounded text-sm font-mono" />
      )}

      {block.type === 'custom.callout' && (
        <div className="space-y-2">
          <select value={block.props?.kind || 'tip'} onChange={(e) => updateProps({ kind: e.target.value })}
            className="px-2 py-1 border border-zinc-200 rounded text-sm">
            <option value="tip">{adminText("💡 Tip")}</option>
            <option value="info">{adminText("ℹ️ Info")}</option>
            <option value="warning">{adminText("⚠️ Warning")}</option>
          </select>
          <textarea value={block.props?.text || ''} onChange={(e) => updateProps({ text: e.target.value })}
            placeholder={adminText(t('admin.auto.callout_text'))} rows={2}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm" />
        </div>
      )}

      {/* ── True / False ── */}
      {block.type === 'custom.trueFalse' && (
        <div className="space-y-2">
          <textarea
            value={block.props?.question || ''}
            onChange={(e) => updateProps({ question: e.target.value })}
            placeholder="Question — e.g. ٢ أكبر من ١"
            rows={2}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-500">{t('admin.auto.answer')}</span>
            <button
              type="button"
              onClick={() => updateProps({ answer: true })}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium border ' +
                (block.props?.answer === true
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50')}
            >{adminText(" ✓ True ")}</button>
            <button
              type="button"
              onClick={() => updateProps({ answer: false })}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium border ' +
                (block.props?.answer === false
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50')}
            >{adminText(" ✗ False ")}</button>
          </div>
          <input
            type="text"
            value={block.props?.explanation || ''}
            onChange={(e) => updateProps({ explanation: e.target.value })}
            placeholder={adminText("Explanation (shown after answering) — optional")}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
        </div>
      )}

      {/* ── Matching ── */}
      {block.type === 'custom.matching' && (
        <div className="space-y-3">
          <input
            type="text"
            value={block.props?.title || ''}
            onChange={(e) => updateProps({ title: e.target.value })}
            placeholder="Instructions (optional) — e.g. طابق الرقم مع اسمه"
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <div className="space-y-2">
            {(block.props?.pairs || []).map((pair, pi) => (
              <div key={pi} className="flex items-center gap-2">
                <input
                  type="text"
                  value={pair.left || ''}
                  onChange={(e) => {
                    const next = [...(block.props.pairs || [])];
                    next[pi] = { ...next[pi], left: e.target.value };
                    updateProps({ pairs: next });
                  }}
                  placeholder={adminText(t('admin.auto.left'))}
                  className="flex-1 px-2 py-1.5 border border-zinc-200 rounded text-sm"
                />
                <span className="text-zinc-400 text-sm">↔</span>
                <input
                  type="text"
                  value={pair.right || ''}
                  onChange={(e) => {
                    const next = [...(block.props.pairs || [])];
                    next[pi] = { ...next[pi], right: e.target.value };
                    updateProps({ pairs: next });
                  }}
                  placeholder={adminText(t('admin.auto.right'))}
                  className="flex-1 px-2 py-1.5 border border-zinc-200 rounded text-sm"
                />
                <button
                  type="button"
                  onClick={() => updateProps({
                    pairs: (block.props.pairs || []).filter((_, i) => i !== pi),
                  })}
                  className="px-2 py-1.5 rounded text-xs text-rose-600 hover:bg-rose-50"
                  aria-label={adminText(t('admin.auto.remove_pair'))}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => updateProps({
              pairs: [...(block.props.pairs || []), { left: '', right: '' }],
            })}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >{adminText(" + Add pair ")}</button>
        </div>
      )}

      {/* ── Flashcards ── */}
      {block.type === 'custom.flashcards' && (
        <div className="space-y-3">
          <input
            type="text"
            value={block.props?.title || ''}
            onChange={(e) => updateProps({ title: e.target.value })}
            placeholder={adminText(t('admin.auto.title_optional'))}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <div className="space-y-2">
            {(block.props?.cards || []).map((card, ci) => (
              <div key={ci} className="flex items-center gap-2">
                <input
                  type="text"
                  value={card.front || ''}
                  onChange={(e) => {
                    const next = [...(block.props.cards || [])];
                    next[ci] = { ...next[ci], front: e.target.value };
                    updateProps({ cards: next });
                  }}
                  placeholder={adminText(t('admin.auto.front'))}
                  className="flex-1 px-2 py-1.5 border border-zinc-200 rounded text-sm"
                />
                <span className="text-zinc-400 text-sm">→</span>
                <input
                  type="text"
                  value={card.back || ''}
                  onChange={(e) => {
                    const next = [...(block.props.cards || [])];
                    next[ci] = { ...next[ci], back: e.target.value };
                    updateProps({ cards: next });
                  }}
                  placeholder={adminText(t('admin.auto.back'))}
                  className="flex-1 px-2 py-1.5 border border-zinc-200 rounded text-sm"
                />
                <button
                  type="button"
                  onClick={() => updateProps({
                    cards: (block.props.cards || []).filter((_, i) => i !== ci),
                  })}
                  className="px-2 py-1.5 rounded text-xs text-rose-600 hover:bg-rose-50"
                  aria-label={adminText(t('admin.auto.remove_card'))}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => updateProps({
              cards: [...(block.props.cards || []), { front: '', back: '' }],
            })}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >{adminText(" + Add card ")}</button>
        </div>
      )}

      {/* ── Quiz ── */}
      {block.type === 'custom.quiz' && (
        <div className="space-y-3">
          <textarea
            value={block.props?.question || ''}
            onChange={(e) => updateProps({ question: e.target.value })}
            placeholder={adminText(t('admin.auto.question'))}
            rows={2}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <div className="space-y-2">
            <div className="text-xs text-zinc-500">{adminText("Options — click ○ to mark correct")}</div>
            {(block.props?.options || []).map((opt, oi) => (
              <div key={oi} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateProps({ answerIndex: oi })}
                  className={'w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ' +
                    (block.props?.answerIndex === oi
                      ? 'border-emerald-500 bg-emerald-500 text-white text-xs'
                      : 'border-zinc-300 hover:border-zinc-400')}
                  aria-label={adminText(t('admin.auto.mark_correct'))}
                >
                  {block.props?.answerIndex === oi && '✓'}
                </button>
                <input
                  type="text"
                  value={opt || ''}
                  onChange={(e) => {
                    const next = [...(block.props.options || [])];
                    next[oi] = e.target.value;
                    updateProps({ options: next });
                  }}
                  placeholder={adminText(`Option ${oi + 1}`)}
                  className="flex-1 px-2 py-1.5 border border-zinc-200 rounded text-sm"
                />
                <button
                  type="button"
                  disabled={(block.props.options || []).length <= 2}
                  onClick={() => {
                    const next = (block.props.options || []).filter((_, i) => i !== oi);
                    updateProps({
                      options: next,
                      answerIndex: Math.min(block.props.answerIndex, next.length - 1),
                    });
                  }}
                  className="px-2 py-1.5 rounded text-xs text-rose-600 hover:bg-rose-50 disabled:opacity-30"
                  aria-label={adminText(t('admin.auto.remove_option'))}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => updateProps({
              options: [...(block.props.options || []), ''],
            })}
            className="text-xs font-medium text-emerald-700 hover:underline"
          >{adminText(" + Add option ")}</button>
          <input
            type="text"
            value={block.props?.explanation || ''}
            onChange={(e) => updateProps({ explanation: e.target.value })}
            placeholder={adminText("Explanation (shown after answering) — optional")}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
        </div>
      )}

      {/* Writing */}
      {block.type === 'custom.writing' && (
        <div className="space-y-3">
          <textarea
            value={block.props?.prompt || ''}
            onChange={(e) => updateProps({ prompt: e.target.value })}
            placeholder={adminText(t('admin.auto.prompt_what_should_the_student_write'))}
            rows={2}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <input
            type="text"
            value={block.props?.hint || ''}
            onChange={(e) => updateProps({ hint: e.target.value })}
            placeholder={adminText(t('admin.auto.hint_optional'))}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <input
            type="text"
            value={block.props?.sample || ''}
            onChange={(e) => updateProps({ sample: e.target.value })}
            placeholder={adminText(t('admin.auto.sample_answer_shown_after_submit'))}
            className="w-full px-3 py-2 border border-zinc-200 rounded text-sm"
          />
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] text-zinc-500 block mb-1">{t('admin.auto.min_length')}</label>
              <input
                type="number"
                value={block.props?.minLength ?? 2}
                onChange={(e) => updateProps({ minLength: +e.target.value || 1 })}
                className="w-full px-2 py-1.5 border border-zinc-200 rounded text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-500 block mb-1">{t('admin.auto.max_length')}</label>
              <input
                type="number"
                value={block.props?.maxLength ?? 80}
                onChange={(e) => updateProps({ maxLength: +e.target.value || 80 })}
                className="w-full px-2 py-1.5 border border-zinc-200 rounded text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-500 block mb-1">{t('admin.auto.rows')}</label>
              <input
                type="number"
                value={block.props?.rows ?? 3}
                onChange={(e) => updateProps({ rows: +e.target.value || 3 })}
                className="w-full px-2 py-1.5 border border-zinc-200 rounded text-sm"
              />
            </div>
          </div>
        </div>
      )}

            {GAME_META[block.type] && (
              <div className="border-t border-zinc-200 pt-3 mt-2">
                <GameBlockEditor block={block} updateProps={updateProps} />
              </div>
            )}

            {block.type === 'divider' && <hr className="border-zinc-200" />}
    </div>
  );
}
