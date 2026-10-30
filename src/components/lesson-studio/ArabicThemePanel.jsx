import { adminText, useAdminText } from "../../i18n/adminText";
import { useLocale } from '../../contexts/LocaleContext';
import { ARABIC_PARTS } from '../../lib/arabic-theme';
export default function ArabicThemePanel({active,onApply,onAdd}) {
  useAdminText();

  const {lang}=useLocale(), L=(en,ar)=>lang==='ar'?ar:en;
  return <section aria-label={adminText(L('Arabic Grammar theme','ثيم قواعد اللغة العربية'))} className="mb-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-2">
    <h2 className="px-1 py-1.5 text-sm font-semibold text-indigo-950">{L('Arabic Grammar theme','ثيم قواعد اللغة العربية')}</h2>
    <p className="px-1 pb-2 text-xs leading-6 text-indigo-900">{L('Amiri and Cairo · indigo ink and warm paper · editable grammar sections','الأميري والقاهرة · حبر نيلي وورق دافئ · أقسام نحوية قابلة للتحرير')}</p>
    <button type="button" onClick={onApply} disabled={active} className="mb-2 w-full rounded-lg border border-indigo-300 bg-white px-2 py-2 text-xs font-medium text-indigo-950 disabled:opacity-60">{active?L('Arabic theme active','الثيم العربي مفعل'):L('Use Arabic Grammar theme','استخدام ثيم قواعد العربية')}</button>
    <details className="mb-2 p-1 text-xs text-indigo-900"><summary className="cursor-pointer">{L('Arabic theme guide','طريقة استخدام الثيم العربي')}</summary><p className="mt-2 leading-6">{L('Choose a section, then edit its fields. Tables have editable rows and columns. Sentence analysis reveals the role, marker and reason for each word. Sentence experiments switch between authored variants. Existing quizzes and answers are preserved. Save a draft and preview before publishing.','اختر قسماً ثم حرر حقوله. الجداول تدعم الصفوف والأعمدة، والإعراب التفاعلي يكشف الموقع والعلامة والتعليل لكل كلمة، ومختبر الجملة يبدل بين صيغ مكتوبة مسبقاً. تبقى الاختبارات والإجابات الحالية محفوظة. احفظ المسودة وعاينها قبل النشر.')}</p></details>
    <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">{ARABIC_PARTS.map(part=><button type="button" key={part.role} onClick={()=>onAdd(part.role)} className="rounded-lg px-2 py-2 text-start text-xs text-indigo-950 hover:bg-indigo-100">+ {L(part.label,part.labelAr)}</button>)}</div>
  </section>;
}
