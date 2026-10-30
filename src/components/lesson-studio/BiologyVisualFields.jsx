import { adminText, useAdminText } from "../../i18n/adminText";
import {validateBiologyTable} from '../../lib/biology-table';
const inputClass='block w-full min-w-0 rounded border border-teal-200 bg-white p-2 text-sm text-zinc-900';
const buttonClass='rounded border border-teal-500 bg-white px-2 py-1 text-sm text-teal-900';
const action=(text,onClick)=><button type="button" onClick={onClick} className={buttonClass}>{text}</button>;
function Field({label,value,onChange,multi=false}){
  useAdminText();

 const common={value:String(value??''),onChange:e=>onChange(e.target.value),className:inputClass,dir:'auto'};
 return <label className="block text-xs font-semibold">{adminText(label)}{multi?<textarea {...common} rows={3}/>:<input {...common}/>}</label>;
}
export function BiologyTableFields({value,onChange}) {
  useAdminText();

 const p=value||{},cols=p.tableColumns||[],rows=p.tableRows||[],set=(k,v)=>onChange({...p,[k]:v});
 const editCell=(i,j,v)=>set('tableRows',rows.map((r,n)=>n===i?cols.map((_,c)=>c===j?v:r[c]||''):r));
 const widths=p.tableWidths||[],errors=validateBiologyTable(p);
 return <fieldset className="space-y-2 rounded border p-2" dir="rtl"><legend>جدول الأحياء: الأعمدة مرتبة من اليمين لليسار</legend>
  <label className="block text-sm"><input type="checkbox" checked={!!p.tableHideHeader} onChange={e=>set('tableHideHeader',e.target.checked)}/> جدول بلا رأس</label>
  <div className="overflow-x-auto"><table className="min-w-[440px] border-collapse"><thead><tr>{cols.map((col,j)=><th className="border p-1" key={j}><Field label={adminText('العمود '+(j+1))} value={col} onChange={v=>set('tableColumns',cols.map((c,n)=>n===j?v:c))}/><label className="text-xs">العرض %<input type="number" min="1" max="100" value={widths[j]??''} className={inputClass} onChange={e=>{const next=cols.map((_,n)=>widths[n]||100/cols.length);next[j]=Number(e.target.value)||100/cols.length;set('tableWidths',next)}}/></label>{action('حذف عمود',()=>onChange({...p,tableColumns:cols.filter((_,n)=>n!==j),tableRows:rows.map(r=>r.filter((_,n)=>n!==j)),tableSpans:[],tableWidths:[]}))}</th>)}</tr></thead>
  <tbody>{rows.map((row,i)=><tr key={i}>{cols.map((_,j)=><td className="border p-1" key={j}><Field label={adminText('صف '+(i+1)+' عمود '+(j+1))} multi value={row[j]} onChange={v=>editCell(i,j,v)}/></td>)}<td>{action('حذف صف',()=>onChange({...p,tableRows:rows.filter((_,n)=>n!==i),tableSpans:[]}))}</td></tr>)}</tbody></table></div>
  <div className="flex flex-wrap gap-2">{action('إضافة صف',()=>set('tableRows',[...rows,cols.map(()=>'')]))}{action('إضافة عمود',()=>onChange({...p,tableColumns:[...cols,''],tableRows:rows.map(r=>[...r,'']),tableWidths:[],tableSpans:[]}))}{action('عرض تلقائي',()=>set('tableWidths',[]))}</div>
  <fieldset className="rounded border p-2"><legend>الخلايا المدمجة</legend>{(p.tableSpans||[]).map((s,i)=><div className="flex flex-wrap items-end gap-2" key={i}>{['row','col','rowSpan','colSpan'].map(k=><label key={k} className="text-xs">{({row:'الصف',col:'العمود',rowSpan:'عدد الصفوف',colSpan:'عدد الأعمدة'})[k]}<input type="number" min={k==='row'||k==='col'?0:1} value={s[k]??0} className="block w-16 rounded border p-1" onChange={e=>set('tableSpans',p.tableSpans.map((v,j)=>j===i?{...v,[k]:Number(e.target.value)}:v))}/></label>)}{action('حذف الدمج',()=>set('tableSpans',p.tableSpans.filter((_,j)=>j!==i)))}</div>)}{action('إضافة دمج',()=>set('tableSpans',[...(p.tableSpans||[]),{row:0,col:0,rowSpan:1,colSpan:2}]))}</fieldset>
  {errors.length>0&&<p role="alert" className="text-red-700">{errors.join('؛ ')}</p>}
 </fieldset>;
}
export default function BiologyVisualFields({block,onChange}) {
  useAdminText();

 const p=block.props||{},role=p.biologyRole;
 if(!role)return null;
 const set=(k,v)=>onChange({...block,props:{...p,[k]:v}}),answers=p.answerBlocks||[];
 const editAnswer=(i,data)=>set('answerBlocks',answers.map((a,j)=>i===j?{...a,...data}:a));
 const exp=p.experiment||{},setExp=(k,v)=>set('experiment',{...exp,[k]:v});
 return <div dir="rtl" className="space-y-3 rounded-lg border border-teal-300 bg-teal-50/40 p-3">
   <strong className="block text-teal-900">محرر الأحياء: {adminText(role)}</strong>
   <Field label="عنوان البلوك" value={p.biologyTitle} onChange={v=>set('biologyTitle',v)}/>
   <label className="text-xs">لون دلالي<select className={inputClass} value={p.biologyTone||'teal'} onChange={e=>set('biologyTone',e.target.value)}><option value="teal">أخضر علمي</option><option value="red">أحمر</option><option value="warning">تنبيه</option><option value="neutral">عادي</option></select></label>
   <Field label="صفحات المصدر (أرقام مفصولة بفاصلة)" value={(p.sourcePages||[]).join(',')} onChange={v=>set('sourcePages',v.split(/[,،]+/).map(t=>Number(t.trim())).filter(n=>Number.isInteger(n)&&n>0))}/>
   {['table','comparison'].includes(role)&&<BiologyTableFields value={p} onChange={n=>onChange({...block,props:n})}/>}
   {role==='question'&&<label className="block text-xs"><input type="checkbox" checked={!!p.biologyCollapsible} onChange={e=>set('biologyCollapsible',e.target.checked)}/> عرض الجواب عند فتح السؤال</label>}
   {role==='question'&&<fieldset className="space-y-3"><legend>جواب السؤال بجميع أجزائه</legend>{answers.map((a,i)=><section className="space-y-2 rounded border bg-white p-2" key={i}><p>جزء الجواب {i+1} ({adminText(a.type)})</p>
    {a.type==='text'&&<Field multi label="النص الأصلي" value={a.text} onChange={v=>editAnswer(i,{text:v})}/>}
    {a.type==='image'&&<><Field label="رابط القصاصة" value={a.url} onChange={v=>editAnswer(i,{url:v})}/><Field label="وصف بديل" value={a.alt} onChange={v=>editAnswer(i,{alt:v})}/><Field label="تعليق" value={a.caption} onChange={v=>editAnswer(i,{caption:v})}/></>}
    {a.type==='table'&&<BiologyTableFields value={a} onChange={v=>editAnswer(i,v)}/>}
    {action('حذف الجزء',()=>set('answerBlocks',answers.filter((_,j)=>i!==j)))}</section>)}
    <div className="flex flex-wrap gap-2">{['text','image','table'].map(t=>action('إضافة '+({text:'نص',image:'صورة',table:'جدول'})[t],()=>set('answerBlocks',[...answers,{type:t,...(t==='table'?{tableColumns:['',''],tableRows:[['','']],tableSpans:[]}:{})}])) )}</div>
    {answers.length===0&&<p role="alert">السؤال بلا جواب؛ لا تنشر.</p>}
   </fieldset>}
   {role==='diagram'&&<Field multi label="قائمة التسميات تحت الرسم (كل سطر تسمية)" value={(p.diagramLegend||[]).join('\n')} onChange={v=>set('diagramLegend',v.split('\n').map(x=>x.trim()).filter(Boolean))}/>}
   {role==='diagram'&&<fieldset className="space-y-2"><legend>الرسم العلمي الأصلي</legend><Field label="رابط القصاصة" value={p.diagramUrl} onChange={v=>set('diagramUrl',v)}/><Field label="وصف بديل" value={p.diagramAlt} onChange={v=>set('diagramAlt',v)}/>{(p.diagramLabels||[]).map((l,i)=><div key={i} className="rounded border p-2"><Field label="التسمية" value={l.text} onChange={v=>set('diagramLabels',p.diagramLabels.map((x,j)=>i===j?{...x,text:v}:x))}/>{['x','y'].map(k=><label className="text-xs" key={k}>{k} %<input className={inputClass} type="number" min="0" max="100" value={l[k]??0} onChange={e=>set('diagramLabels',p.diagramLabels.map((x,j)=>i===j?{...x,[k]:Number(e.target.value)}:x))}/></label>)}{action('حذف التسمية',()=>set('diagramLabels',p.diagramLabels.filter((_,j)=>i!==j)))}</div>)}{action('إضافة تسمية',()=>set('diagramLabels',[...(p.diagramLabels||[]),{text:'',x:50,y:50}]))}</fieldset>}
   {role==='experiment'&&<fieldset className="space-y-2"><legend>أجزاء التجربة</legend>{[['aim','الهدف'],['materials','الأدوات'],['steps','الخطوات'],['observations','الملاحظات'],['conclusion','الاستنتاج'],['precautions','الاحتياطات']].map(([k,label])=><Field key={k} multi label={adminText(label)} value={k==='steps'?(exp.steps||[]).join('\n'):exp[k]} onChange={v=>setExp(k,k==='steps'?v.split('\n').filter(Boolean):v)}/>)}</fieldset>}
   {['table','comparison','diagram','experiment'].includes(role)&&<Field multi label="تعليق الرسم/الجدول" value={p.biologyCaption} onChange={v=>set('biologyCaption',v)}/>}
  </div>;
}