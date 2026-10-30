import { useLocale } from '../../contexts/LocaleContext';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import {useEffect,useState} from 'react';
import {toast} from 'react-toastify';
import api from '../../api/client';
const states=['all','new','reviewing','accepted','duplicate','declined','rewarded'];
const field='w-full rounded-xl border border-line bg-white p-2 text-ink';
const parse=v=>{try{return JSON.parse(v||'null')}catch{return null}};
export default function Contributions(){
  useAdminText();

 const { lang } = useLocale();
 const [reviewError,setReviewError]=useState('');
 const [rows,setRows]=useState([]),[status,setStatus]=useState('new'),[search,setSearch]=useState(''),[selected,setSelected]=useState(null);
 const [messages,setMessages]=useState([]),[events,setEvents]=useState([]),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [review,setReview]=useState({status:'reviewing',note:'',issue_key:'',duplicate_of:''});
 const load=async()=>{setLoading(true);setError(adminText(''));try{const r=await api.get('/support/contributions/admin/list',{params:{status,search}});setRows(r.data);return r.data}catch(e){setError(adminText(e.response?.data?.error||'Could not load contributions'))}finally{setLoading(false)}};
 useEffect(()=>{load()},[status]);
 const choose=async r=>{setReviewError('');setSelected(r);setMessages([]);setEvents([]);setReview({status:r.status==='new'?'reviewing':r.status==='rewarded'?'accepted':r.status,note:r.review_note||'',issue_key:r.issue_key||'',duplicate_of:r.duplicate_of||''});try{const [m,e]=await Promise.all([api.get('/support/contributions/admin/'+r.id+'/messages'),api.get('/support/contributions/admin/'+r.id+'/events')]);setMessages(m.data);setEvents(e.data)}catch(e){toast.error(adminText(e.response?.data?.error||'Could not load details'))}};
 const save=async(reward=false)=>{if(!selected||busy)return;setReviewError('');if(!reward){if(!review.note.trim()){setReviewError(adminText('Add a message explaining your decision.'));return}if(review.status==='accepted'&&review.issue_key.trim().length<3){setReviewError(adminText('Enter an issue key with at least 3 characters.'));return}}if(reward&&!confirm(adminText('Grant this learner a 30-day Pro gift for this accepted contribution? Existing billing and membership time will be preserved.')))return;setBusy(true);try{await api.post('/support/contributions/admin/'+selected.id+(reward?'/reward':'/review'),reward?{}:review);toast.success(adminText(reward?'30-day Pro gift recorded':'Review saved and learner notified'));const refreshed=await api.get('/support/contributions/admin/list',{params:{status:'all',search:String(selected.id)}});const updated=refreshed.data.find(r=>r.id===selected.id);if(updated)await choose(updated);await load()}catch(e){const message=adminText(e.response?.data?.error||'Could not save');setReviewError(message);toast.error(message)}finally{setBusy(false)}};
 const ctx=parse(selected?.context_json),arName=o=>lang==='ar'?(o?.title_ar||o?.title_en||''):(o?.title_en||o?.title_ar||'');
 return <div>
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><PageTitle as="h1" className="text-2xl font-extrabold">{headingLabel(adminText("Contributions & Pro gifts"))}</PageTitle></div></div>
  <form className="mb-4 flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();load()}}><select className="rounded-xl border p-2" value={status} onChange={e=>setStatus(e.target.value)}>{states.map(s=><option key={s} value={s}>{adminText(s)}</option>)}</select><input className="rounded-xl border p-2" placeholder={adminText("Report ID, title or username")} value={search} onChange={e=>setSearch(e.target.value)}/><button className="rounded-xl border px-4" type="submit">{actionLabel(adminText("Search"))}</button></form>
  {error&&<p role="alert" className="mb-3 text-red-700">{error}</p>}
  <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
   <div className="max-h-[75vh] overflow-auto rounded-xl border bg-white">{loading?<p className="p-4">{adminText("Loading…")}</p>:!rows.length?<p className="p-4">{adminText("No contributions match.")}</p>:rows.map(r=><button key={r.id} disabled={busy} onClick={()=>choose(r)} className={'block w-full border-b p-4 text-start '+(selected?.id===r.id?'bg-emerald-50':'hover:bg-zinc-50')}><strong>#{r.id} · {r.title}</strong><p className="text-xs text-slate">{r.username} · {adminText(r.kind)} · {adminText(r.status)}</p><time className="text-xs text-slate">{new Date(r.created_at).toLocaleString()}</time></button>)}</div>
   <div className="rounded-xl border bg-white p-5">{!selected?<p>{adminText("Choose a contribution to review.")}</p>:<div className="space-y-4">
    <h2 className="text-xl font-bold">#{headingLabel(selected.id)} · {headingLabel(selected.title)}</h2><p>{selected.username}{adminText(" · User #")}{selected.user_id} · <strong>{adminText(selected.status)}</strong></p>
    {ctx&&<div className="rounded-xl bg-zinc-50 p-3 text-sm" dir="auto"><p>{ctx.book?.grade_ar||ctx.student?.grade_ar} {ctx.book?.grade_id===ctx.student?.grade_id?ctx.student?.branch_ar:null}</p><p><strong>{adminText("Book:")}</strong> {arName(ctx.book)}</p><p><strong>{adminText("Lesson:")}</strong> {arName(ctx.lesson)} · {ctx.lesson?.id}</p><a className="underline" href={'https://erydu.com/school/lessons/'+encodeURIComponent(selected.lesson_id)} target="_blank" rel="noreferrer">{adminText("Open lesson")}</a></div>}
    {selected.book_reference&&<p dir="auto"><strong>{adminText("Edition / book reference:")}</strong> {selected.book_reference}</p>}
    {selected.page_reference&&<p dir="auto"><strong>{adminText("Page / question:")}</strong> {selected.page_reference}</p>}
    {[['Description',selected.description],['Suggested solution',selected.proposal],['Evidence',selected.evidence]].map(([label,value])=><div key={label}><h3 className="font-bold">{adminText(label)}</h3><p dir="auto" className="whitespace-pre-wrap break-words text-sm">{value||'—'}</p></div>)}
    {messages.map(m=><div key={m.id} className="rounded-xl bg-zinc-100 p-3 text-sm"><strong>{m.from_learner?adminText('Learner'):adminText('Team')} · {new Date(m.created_at).toLocaleString()}</strong><p dir="auto" className="whitespace-pre-wrap">{m.body}</p></div>)}
    {selected.status!=='rewarded'&&<form className="space-y-3 border-t pt-4" onSubmit={e=>{e.preventDefault();save()}}>
     <label className="block">{adminText("Decision")}<select className={field} value={review.status} onChange={e=>setReview(v=>({...v,status:e.target.value}))}>{states.filter(s=>!['all','new','rewarded'].includes(s)).map(s=><option key={s} value={s}>{adminText(s)}</option>)}</select></label>
     <label className="block">{adminText("Message to the learner")}<textarea className={field} required rows={3} maxLength={4000} value={review.note} onChange={e=>setReview(v=>({...v,note:e.target.value}))}/><span className="text-xs text-slate">{adminText("Explain the decision or ask for missing details. The learner sees this message.")}</span></label>
     {review.status==='accepted'&&<label className="block">{adminText("Issue key")}<input className={field} required minLength={3} maxLength={120} dir="auto" placeholder={lang==='ar'?'درس-12:سؤال-3':'lesson-12:question-3'} value={review.issue_key} onChange={e=>setReview(v=>({...v,issue_key:e.target.value}))}/><span className="text-xs text-slate">{adminText("Arabic or English. Reuse this key for the same issue; one gift per key.")}</span></label>}
     {review.status==='duplicate'&&<label className="block">{adminText("Original report ID")}<input className={field} required type="number" min={1} value={review.duplicate_of} onChange={e=>setReview(v=>({...v,duplicate_of:e.target.value}))}/></label>}
     {reviewError&&<p role="alert" className="text-sm text-red-700">{reviewError}</p>}
     <button disabled={busy} className="rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white disabled:opacity-50">{actionLabel(adminText("Save review & notify learner"))}</button>
    </form>}
    {selected.status==='accepted'&&<div className="rounded-xl bg-emerald-50 p-4"><p className="mb-3 text-sm">{adminText("Grant once after verifying this is a real, useful, distinct contribution. Pro credit is separate from billing. Existing subscribers keep their gift until their membership ends.")}</p><button onClick={()=>save(true)} disabled={busy} className="rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white disabled:opacity-50">{actionLabel(adminText("Grant 30 days Pro"))}</button></div>}
    {selected.status==='rewarded'&&<p className="rounded-xl bg-emerald-50 p-4 font-bold">{adminText("🎁 30-day Pro gift recorded. This contribution cannot be rewarded again.")}</p>}
    <details><summary className="cursor-pointer font-bold">{adminText("Review history")}</summary>{events.map((e,i)=><p key={i} className="my-2 whitespace-pre-wrap text-xs">{adminText("Admin #")}{e.admin_id} · {e.action} · {new Date(e.created_at).toLocaleString()}<br/>{e.note}</p>)}</details>
   </div>}</div>
  </div>
 </div>;
}
