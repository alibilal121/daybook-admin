import {useEffect,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ClipboardCheck,LoaderCircle} from 'lucide-react';
import {useLocale} from '../../../contexts/LocaleContext';
import {workflowApi} from '../../../api/workflow';
import {toast} from 'react-toastify';
export default function PendingReview(){
 const {lang}=useLocale(),ar=lang==='ar',tr=(e,a)=>ar?a:e;
 const [params,setParams]=useSearchParams(),filter=['item','lesson','assessment'].includes(params.get('type'))?params.get('type'):'all';
 const [rows,setRows]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(false),[acting,setActing]=useState(null),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setLoading(true);setError(false);workflowApi.pending(lang).then(r=>{if(live)setRows(r)}).catch(()=>{if(live)setError(true)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[lang,retry]);
 const labels={all:tr('All content','كل المحتوى'),item:tr('Questions','الأسئلة'),lesson:tr('Lessons','الدروس'),assessment:tr('Assessments','الاختبارات')};
 const path=r=>r.entity_type==='lesson'?'/curriculum/lessons/'+encodeURIComponent(r.id)+'/content':r.entity_type==='assessment'?'/curriculum/assessments/'+encodeURIComponent(r.id):'/curriculum/items/'+encodeURIComponent(r.id);
 async function act(action,row){
  let comment=null;
  if(action==='reject'){comment=window.prompt(tr('Reason for returning this content?','ما سبب إعادة المحتوى للتعديل؟'));if(comment===null)return;if(!comment.trim()){toast.error(tr('Enter a reason.','أدخل سبب الإعادة.'));return}}
  setActing(row.entity_type+':'+row.id);
  try{await workflowApi[action](row.entity_type||'item',row.id,comment);toast.success(tr('Review saved.','تم حفظ المراجعة.'));setRetry(x=>x+1)}
  catch(e){toast.error(e.response?.data?.error||tr('Unable to save review.','تعذّر حفظ المراجعة.'))}
  finally{setActing(null)}
 }
 const visible=rows.filter(r=>filter==='all'||r.entity_type===filter);
 return <div className="mx-auto max-w-6xl space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <label className="text-sm text-zinc-600">{tr('Content type','نوع المحتوى')} <select value={filter} onChange={e=>setParams(e.target.value==='all'?{}:{type:e.target.value})} className="ms-2 rounded-lg border border-zinc-200 bg-white px-3 py-2">{Object.entries(labels).map(([v,label])=><option key={v} value={v}>{label}</option>)}</select></label>
   <Link to="/curriculum/workflow" className="text-sm text-emerald-800 hover:underline">{tr('Back to content status','العودة إلى حالة المحتوى')}</Link>
  </div>
  <section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
   {loading?<p role="status" className="p-8 text-sm text-zinc-500">{tr('Loading…','جارٍ التحميل…')}</p>:error?<div role="alert" className="p-6 text-sm text-red-700">{tr('Unable to load review queue.','تعذّر تحميل قائمة المراجعة.')} <button className="ms-3 underline" onClick={()=>setRetry(x=>x+1)}>{tr('Retry','إعادة المحاولة')}</button></div>:!visible.length?<div className="p-12 text-center text-zinc-500"><ClipboardCheck className="mx-auto mb-3 text-emerald-700" size={28}/>{tr('No content awaiting review.','لا يوجد محتوى بانتظار المراجعة.')}</div>:<table className="w-full text-sm"><thead className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500"><tr>{[tr('Type','النوع'),tr('Code','الرمز'),tr('Title','العنوان'),tr('Submitted','تاريخ الإرسال'),tr('Actions','الإجراءات')].map(label=><th key={label} className="p-3 text-start">{label}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.entity_type+':'+r.id} className="border-b border-zinc-100 last:border-0">
    <td className="p-3">{labels[r.entity_type||'item']}</td><td className="p-3 text-xs text-zinc-500"><bdi>{r.code||r.id}</bdi></td><td className="p-3"><Link className="font-medium text-emerald-800 hover:underline" to={path(r)}><bdi>{r.title||r.code}</bdi></Link></td><td className="p-3 text-xs text-zinc-500">{r.updated_at?new Date(r.updated_at).toLocaleString(lang):'—'}</td>
    <td className="whitespace-nowrap p-3"><button disabled={!!acting} onClick={()=>act('reject',r)} className="me-4 text-red-700 hover:underline disabled:opacity-50">{tr('Return for edits','إعادة للتعديل')}</button><button disabled={!!acting} onClick={()=>act('approve',r)} className="inline-flex items-center gap-2 font-medium text-emerald-800 hover:underline disabled:opacity-50">{acting===r.entity_type+':'+r.id&&<LoaderCircle size={14} className="animate-spin"/>}{tr('Approve','اعتماد')}</button></td>
   </tr>)}</tbody></table>}
  </section>
 </div>
}
