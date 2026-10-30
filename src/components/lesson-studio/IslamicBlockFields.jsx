import { adminText, useAdminText } from "../../i18n/adminText";
import IslamicVisualFields from './IslamicVisualFields';
import { useState } from 'react';
import { loadVerseAudio, sameWordCount } from './quranImport';
import { parseTimings, recitationWords } from './quranTiming';
import { useLocale } from '../../contexts/LocaleContext';
import { ISLAMIC_PARTS, makeIslamicBlock } from '../../lib/islamic-theme';

export default function IslamicBlockFields({ block, onChange, topics = [], questions = [] }) {
  useAdminText();

  const { lang } = useLocale();
  const [loading, setLoading] = useState(false), [message, setMessage] = useState('');
  const label = (en, ar) => lang === 'ar' ? ar : en;
  const p = block.props || {}, role = p.islamicRole || 'text';
  const set = (key, value) => onChange({ ...block, props: { ...p, [key]: value } });
  const field = (key, en, ar) => (
    <label key={key} className="block text-xs text-amber-900">
      <span className="mb-1 block">{label(en, ar)}</span>
      <input aria-label={adminText(label(en, ar))} value={p[key] || ''} onChange={e => set(key, e.target.value)} className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm" />
    </label>
  );
  return (
    <div className="mb-3 space-y-3 rounded-lg border border-amber-200 bg-amber-50/60 p-3">
      <label className="block text-xs font-medium text-amber-900">
        <span className="mb-1 block">{label('Islamic section style', 'نوع القسم الإسلامي')}</span>
        <select aria-label={adminText(label('Islamic section style', 'نوع القسم الإسلامي'))} value={role} onChange={e => onChange(makeIslamicBlock(e.target.value, type => ({ ...block, type, props: { ...p } })))} className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm">
          {ISLAMIC_PARTS.map(part => <option key={part.role} value={part.role}>{adminText(lang === 'ar' ? part.labelAr : part.label)}</option>)}
        </select>
      </label>
      <IslamicVisualFields block={block} onChange={onChange} />
      {role!=='hero' && <div className="space-y-2 border-t border-amber-200 pt-3">
        <label className="block text-xs">{label('Topic section','قسم الموضوع')}<select aria-label={adminText(label('Topic section','قسم الموضوع'))} value={p.islamicTopicId || topics[0]?.id || ''} onChange={e=>{const topic=topics.find(t=>t.id===e.target.value);onChange({...block,props:{...p,islamicTopicId:e.target.value,islamicTopicTitle:topic?.title || ''}});}} className="mt-1 w-full rounded border p-2">{topics.map(t=><option key={t.id} value={t.id}>{adminText(t.title)}</option>)}</select></label>
        {field('islamicTopicTitle','Topic title','عنوان الموضوع')}
        <button type="button" className="rounded border border-teal-500 px-2 py-1 text-xs" onClick={()=>onChange({...block,props:{...p,islamicTopicId:'topic-'+Date.now().toString(36),islamicTopicTitle:label('New topic','موضوع جديد')}})}>{label('Start a new topic section here','بدء قسم موضوع جديد هنا')}</button>
        {role!=='qaGroup' && <label className="block text-xs">{label('Answer belongs to question','الإجابة تتبع السؤال')}<select aria-label={adminText(label('Answer belongs to question','الإجابة تتبع السؤال'))} value={p.islamicParentGroup || ''} onChange={e=>set('islamicParentGroup',e.target.value)} className="mt-1 w-full rounded border p-2"><option value="">{adminText(label('Outside a question','خارج السؤال'))}</option>{questions.filter(q=>q.props?.islamicTopicId===p.islamicTopicId).map(q=><option key={q.id} value={q.id}>{adminText(q.content?.[0]?.text || q.id)}</option>)}</select></label>}
      </div>}
      {role==='callout' && <label className="flex gap-2 text-xs"><input type="checkbox" checked={!!p.visualExpandable} onChange={e=>set('visualExpandable',e.target.checked)}/>{label('Expandable note with arrow','ملاحظة قابلة للفتح بسهم')}</label>}
      {['qaGroup','callout'].includes(role) && <label className="flex gap-2 text-xs"><input type="checkbox" checked={!!p.islamicOpen} onChange={e=>set('islamicOpen',e.target.checked)}/>{label('Open initially','مفتوح عند بدء الدرس')}</label>}
      {role === 'verse' && <div className="space-y-3">
        {field('quranReference','Surah:verse (e.g. 18:13)','السورة:الآية (مثل 18:13)')}
        <button type="button" disabled={loading} className="rounded-lg bg-teal-800 px-3 py-2 text-xs text-white disabled:opacity-50" onClick={async () => {
          setLoading(true); setMessage('');
          try {
            const v = await loadVerseAudio(p.quranReference || '', p.quranReciterId || 7);
            const text = block.content?.[0]?.text || '';
            // Preserve authored text; author confirms that its words match the reference.
            if (text.trim() && !sameWordCount(text, v.words)) throw new Error(label('Words differ. Use the Quran import panel for matching text and audio.', 'الكلمات مختلفة. استخدم استيراد السورة لإضافة النص المطابق للصوت.'));
            onChange({ ...block, props: { ...p, ...v.props }, content: text.trim() ? block.content : [{ type: 'text', text: v.text }] });
            setMessage(label('Loaded. Check the reference and preview the word timing.', 'تم التحميل. تأكد من مرجع الآية وعاين توقيت الكلمات.'));
          } catch (e) { setMessage(e.message); } finally { setLoading(false); }
        }}>{label('Load Alafasy recitation and timings', 'تحميل تلاوة العفاسي وتوقيت الكلمات')}</button>
        {field('quranAudioUrl','Recording URL (HTTPS)','رابط التسجيل (HTTPS)')}{field('quranReciterName','Reciter name','اسم القارئ')}
        <label className="block text-xs text-amber-900">{label('Word timings JSON: [word number, start ms, end ms]', 'توقيت الكلمات JSON: [رقم الكلمة، بداية ملي ثانية، نهاية ملي ثانية]')}<textarea aria-label={adminText(label('Word timings JSON','توقيت الكلمات JSON'))} className="mt-1 w-full rounded-lg border border-amber-200 p-2 font-mono text-xs" dir="ltr" rows="3" value={typeof p.quranTimings === 'string' ? p.quranTimings : JSON.stringify(p.quranTimings || [])} onChange={e => set('quranTimings', e.target.value)} /></label>
        {p.quranTimings && !parseTimings(p.quranTimings, recitationWords(block.content?.[0]?.text).length).length && <p role="alert" className="text-xs text-red-700">{label('No valid word timings. Playback works without highlighting.', 'لا توجد توقيتات صالحة. الصوت يعمل بدون تتبع الكلمات.')}</p>}
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={!!p.quranAutoAdvance} onChange={e => set('quranAutoAdvance', e.target.checked)} />{label('Continue to next recitation', 'الانتقال للتلاوة التالية')}</label>
        <p className="text-xs" role="status">{message}</p>
      </div>}
      {role === 'hero'  && <div className="grid gap-3 sm:grid-cols-2">{field('islamicBadge','Subject and grade','المادة والمرحلة')}{field('islamicSubtitle','Subtitle','العنوان الفرعي')}{field('islamicAuthor','Teacher','المدرس')}{field('islamicExam','Exam information','معلومات الامتحان')}</div>}
      {['intro','question','notes','summary'].includes(role) && field('islamicTitle',role === 'question' ? adminText('Question') : adminText('Section title'),role === 'question' ? 'السؤال' : 'عنوان القسم')}
      {['section','question'].includes(role) && field('islamicNumber','Number (blank = automatic)','الرقم (فارغ = تلقائي)')}
      {role === 'section' && field('islamicPage','Page or section label','رقم الصفحة أو وصف القسم')}
      {role === 'question' && field('islamicExam','Exam tag (optional)','وسم الامتحان (اختياري)')}
      {['intro','question','notes'].includes(role) && <label className="flex items-center gap-2 text-xs text-amber-900"><input type="checkbox" checked={!!p.islamicOpen} onChange={e => set('islamicOpen', e.target.checked)} />{label('Open initially','مفتوح عند بدء الدرس')}</label>}
      {['question','notes'].includes(role) && <p className="text-xs text-amber-800">{label('Write each answer or note on its own line in the text block below.','اكتب كل إجابة أو ملاحظة بسطر مستقل في البلوك النصي أدناه.')}</p>}
    </div>
  );
}
