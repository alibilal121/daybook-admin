import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ClipboardCheck,FileText,CheckCheck,BookOpen,Archive} from 'lucide-react';
import {HeroCard,SmallCard} from '../../../components/ui/DashboardCards';
import {useLocale} from '../../../contexts/LocaleContext';
import {workflowApi} from '../../../api/workflow';
import PageTitle from '../../../components/ui/PageTitle';
export default function WorkflowDashboard(){
 const {lang}=useLocale(),ar=lang==='ar',tr=(e,a)=>ar?a:e;
 const [data,setData]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(false),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setLoading(true);setError(false);workflowApi.dashboard().then(d=>{if(live)setData(d)}).catch(()=>{if(live)setError(true)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[retry]);
 const statuses=[['draft',tr('Draft','مسودة')],['in_review',tr('In review','قيد المراجعة')],['approved',tr('Approved','معتمد')],['published',tr('Published','منشور')],['archived',tr('Archived','مؤرشف')]];
 const groups=[['items','item',tr('Question bank','بنك الأسئلة'),'/curriculum/items'],['lessons','lesson',tr('Lessons','الدروس'),'/curriculum/lessons'],['assessments','assessment',tr('Assessments','الاختبارات'),'/curriculum/assessments']];
 const sum=status=>groups.reduce((n,[k])=>n+Number(data?.[k]?.[status]||0),0),v=status=>loading?'…':error?'—':sum(status);
 return <div className="mx-auto max-w-6xl space-y-6">
  <PageTitle as="h1">{tr('Content workflow','مراجعة ونشر المحتوى')}</PageTitle>
  {error&&<div role="alert" className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-700">{tr('Unable to load workflow.','تعذّر تحميل سير العمل.')} <button className="ms-3 underline" onClick={()=>setRetry(x=>x+1)}>{tr('Retry','إعادة المحاولة')}</button></div>}
  <div className="grid grid-cols-1 gap-3 md:grid-cols-6 auto-rows-fr" aria-busy={loading}>
   <HeroCard icon={ClipboardCheck} label={tr('Awaiting review','بانتظار المراجعة')} value={loading?'…':error?'—':Number(data?.pending_total||0)} to="/curriculum/workflow/pending"/>
   <SmallCard icon={FileText} label={tr('Drafts','المسودات')} value={v('draft')}/>
   <SmallCard icon={CheckCheck} label={tr('Approved','المعتمد')} value={v('approved')}/>
   <SmallCard icon={BookOpen} label={tr('Published','المنشور')} value={v('published')}/>
   <SmallCard icon={Archive} label={tr('Archived','المؤرشف')} value={v('archived')}/>
  </div>
  {!loading&&!error&&<section className="overflow-x-auto rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
   <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-semibold text-zinc-800">{tr('Content status','حالة المحتوى')}</h2><Link to="/curriculum/workflow/pending" className="text-sm font-medium text-emerald-800 hover:underline">{tr('Open review queue','فتح قائمة المراجعة')}</Link></div>
   <table className="w-full text-sm"><thead className="border-b border-zinc-200 text-xs text-zinc-500"><tr><th className="p-3 text-start">{tr('Content','المحتوى')}</th>{statuses.map(([k,label])=><th key={k} className="p-3 text-center">{label}</th>)}</tr></thead><tbody>{groups.map(([key,type,label,to])=><tr key={key} className="border-b border-zinc-100 last:border-0"><td className="p-3"><Link to={to} className="font-medium text-emerald-800 hover:underline">{label}</Link></td>{statuses.map(([status])=><td key={status} className="p-3 text-center tabular-nums">{status==='in_review'&&Number(data[key]?.[status])>0?<Link className="font-semibold text-emerald-800 underline" to={'/curriculum/workflow/pending?type='+type}>{data[key][status]}</Link>:Number(data[key]?.[status]||0)}</td>)}</tr>)}</tbody></table>
  </section>}
 </div>
}
