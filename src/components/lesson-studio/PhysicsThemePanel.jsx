import { adminText, useAdminText } from "../../i18n/adminText";
import {PHYSICS_PARTS} from '../../lib/physics-theme';
export default function PhysicsThemePanel({content,onApply,onAdd,onChapter,onFirstLesson}){
  useAdminText();

 const active=content.layout?.theme==='physlab';
 return <section dir="rtl" className="mb-3 rounded-2xl border border-blue-300 bg-blue-50 p-3 text-blue-950 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-100" aria-label="ثيم الفيزياء PhysLab">
  <h2 className="font-bold"><b dir="ltr">{adminText("PhysLab")}</b> · مختبر الفيزياء</h2>
  <p className="my-2 text-xs leading-6">الثيم المعتمد: شبكة هندسية، ألوان الفصول، شخصية المختبر، بطاقات المفاهيم، دفتر الأجوبة والجداول ومؤشر التقدم. يتبع المظهر الفاتح والداكن للتطبيق.</p>
  <button type="button" className="mb-2 w-full rounded-lg border border-blue-400 bg-white px-2 py-2 text-xs text-blue-950 disabled:opacity-50" disabled={active} onClick={onApply}>{active?'ثيم PhysLab مفعّل':'تطبيق ثيم PhysLab على بلوكات الفيزياء'}</button>
  {active&&<><label className="mb-3 block text-xs font-bold">لون الفصل<select className="mt-1 w-full rounded border bg-white p-2 text-blue-950" value={content.layout.physicsChapter||1} onChange={e=>onChapter(Number(e.target.value))}><option value="1">الأول · أزرق</option><option value="2">الثاني · برتقالي</option><option value="3">الثالث · أخضر</option><option value="4">الرابع · بنفسجي</option></select></label><div className="grid grid-cols-2 gap-1">{PHYSICS_PARTS.map(([role,label])=><button key={role} type="button" className="rounded-lg border border-blue-200 bg-white p-2 text-xs text-blue-950 hover:bg-blue-100" onClick={()=>onAdd(role)}>+ {adminText(label)}</button>)}</div></>}
  <details className="mt-3 text-xs leading-6"><summary className="cursor-pointer font-bold">طريقة الاستخدام وإعادة الاستعمال</summary><ol className="list-decimal ps-4"><li>ابدأ بدرس فارغ، ثم فعّل الثيم وأضف عنواناً ومكوّنات من القائمة.</li><li>كل عنوان ونص وجواب وخلية جدول قابل للتحرير. اكتب كل خطوة جواب أو ملاحظة في سطر مستقل.</li><li>اختر تجربة تناسب المحتوى؛ محاكاة الشحنة نسبية ولا تفترض قيماً عددية من خارج الكتاب.</li><li>عاين، احفظ، ثم انشر. تفعيل الثيم لا ينشر الدرس تلقائياً.</li><li>هذا ثيم مشترك لكتب الفيزياء؛ تغيير ملف الألوان والمكوّنات ينعكس على الدروس التي تستخدمه.</li></ol><p>دليل الملفات والتطوير: <bdi dir="ltr">{adminText("docs/physics-theme.md")}</bdi></p></details>
  <details className="mt-3 text-xs leading-6"><summary className="cursor-pointer font-bold">أول درس من ملف مؤيد سليم</summary><p>المتسعة وتركيبها · صفحات PDF 11–13. يُنسخ إلى درس فارغ فقط لحماية أي محتوى موجود.</p><button type="button" disabled={Boolean(content.blocks?.length)} onClick={onFirstLesson} className="mt-2 w-full rounded border border-blue-400 bg-white p-2 text-blue-950 disabled:opacity-40">نسخ درس المتسعة إلى هذا الدرس الفارغ</button></details>
 </section>;
}
