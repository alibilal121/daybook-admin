import { adminText, useAdminText } from "../../i18n/adminText";
import chemLabData from '../../lib/chemlab-labs-data.json';

const CHAPTER_NAMES={1:'الفصل الأول',2:'الفصل الثاني',3:'الفصل الثالث',4:'الفصل الرابع'};
const templates=[];
const seen=new Set();
Object.entries(chemLabData||{}).forEach(([lessonId,lesson])=>{
 (lesson?.experiments||[]).forEach((experiment,index)=>{
  const id=String(experiment.id||lessonId+':'+index);
  if(seen.has(id))return;
  seen.add(id);
  templates.push({...experiment,id,lessonId,lessonTitle:lesson.title||'',chapter:Number(lesson.chapter)||1,pages:experiment.pages||lesson.pages||[]});
 });
});
function sourcePages(value){
 if(Array.isArray(value))return value.join('، ');
 return value==null?'':String(value);
}
export default function ChemistryExperimentFields({props,onChange}){
  useAdminText();

 const selected=templates.find(item=>item.id===props.chemistryLabTemplate);
 const input='mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 text-sm text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600';
 return <div className="my-3 rounded-xl border border-purple-200 bg-white p-3" dir="rtl">
  <label className="block text-xs font-semibold text-zinc-800">قالب التجربة<select className={input} value={props.chemistryLabTemplate||''} onChange={event=>{
   const template=templates.find(item=>item.id===event.target.value);
   onChange({chemistryLabTemplate:event.target.value,...(template?{chemistryTitle:template.title||template.lessonTitle}:{} )});
  }}><option value="">اختر تجربة من المكتبة</option>{[1,2,3,4].map(chapter=>{
   const items=templates.filter(item=>item.chapter===chapter);
   return items.length?<optgroup key={chapter} label={adminText(CHAPTER_NAMES[chapter])}>{items.map(item=><option key={item.id} value={item.id}>{adminText(item.title||item.lessonTitle)}{adminText(item.lessonTitle&&item.title!==item.lessonTitle?' · '+item.lessonTitle:'')}</option>)}</optgroup>:null;
  })}</select></label>
  {selected&&<div className="mt-3 rounded-lg border border-purple-200 bg-white p-3 text-xs leading-6 text-zinc-700"><strong className="block text-purple-900">{selected.title||selected.lessonTitle}</strong><span>{selected.lessonTitle}</span>{sourcePages(selected.pages)&&<p>المصدر: صفحات PDF {sourcePages(selected.pages)}</p>}</div>}
  {!selected&&<p className="mt-2 text-xs leading-6 text-zinc-600">اختر تجربة مرتبطة بموضوع الدرس. يحتفظ القالب بعلاقاته العلمية وبياناته المصدرية؛ يمكنك تعديل عنوانه وإضافة إرشادات دون كتابة كود.</p>}
 </div>;
}
