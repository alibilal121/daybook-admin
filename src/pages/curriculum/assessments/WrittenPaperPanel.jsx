import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import api from '../../../api/client';
import { toast } from 'react-toastify';
const base = '/admin/curriculum/assessments';

export default function WrittenPaperPanel({ assessmentId }) {
  useAdminText();

  const [config, setConfig] = useState(null);
  const [paperText, setPaperText] = useState('');
  const [reviews, setReviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = async () => {
    try {
      const [c,r] = await Promise.all([api.get(`${base}/${assessmentId}/written-paper`),api.get(`${base}/${assessmentId}/written-reviews`)]);
      setConfig(c.data);setPaperText(c.data ? JSON.stringify(c.data.paper,null,2) : '');setReviews(r.data);setError(adminText(''));
    } catch(e) {setError(adminText(e.response?.data?.error || 'تعذر تحميل إعدادات الامتحان الكتابي'));}
  };
  useEffect(() => { load(); }, [assessmentId]);
  if (error) return <section className="mb-6 rounded-xl border border-rose-200 p-5 text-rose-700">{error}<button className="ms-3 underline" onClick={load}>إعادة المحاولة</button></section>;
  if (!config) return null;
  const save = async () => {
    setBusy(true);
    try {const paper = JSON.parse(paperText);await api.put(`${base}/${assessmentId}/written-paper`,{...config,paper});toast.success(adminText('تم حفظ إعدادات الامتحان الكتابي'));await load();}
    catch(e){toast.error(adminText(e.response?.data?.error || e.message));}finally{setBusy(false);}
  };
  return <section dir="rtl" className="mb-6 space-y-5 rounded-2xl border border-line bg-white p-6 text-start">
    <PageTitle as="h2" className="text-lg font-bold">الامتحان الكتابي: الذكاء الاصطناعي والمراجعة البشرية</PageTitle>
    <p className="text-sm leading-loose text-slate">الورقة الأصلية متاحة للطالب. لإتاحة التصحيح الآلي: راجع نص الأسئلة والحركات، وأدخل الجواب المرجعي في reference لكل سؤال، وحدد points وanswer_count حسب الورقة، ثم اجعل verified يساوي true. لا يستطيع الذكاء الاصطناعي العمل بمرجع غير مكتمل. إجابات الطالب تبقى محفوظة عند إيقافه أو تعذره.</p>
    <div className="flex flex-wrap gap-5">
      <label className="flex items-center gap-2"><input type="checkbox" checked={!!config.ai_enabled} onChange={e=>setConfig({...config,ai_enabled:e.target.checked})} />تفعيل ملاحظات الذكاء الاصطناعي</label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={!!config.human_required} onChange={e=>setConfig({...config,human_required:e.target.checked})} />اشتراط المراجعة البشرية للدرجة النهائية</label>
    </div>
    <label className="block text-sm font-bold">معرّف كتاب المتجر (اختياري؛ اتركه فارغاً لكتاب المنهج)
      <input value={config.marketplace_book_id || ''} onChange={e=>setConfig({...config,marketplace_book_id:e.target.value || null})} className="mt-2 h-10 w-full rounded-lg border border-line px-3 font-mono" dir="ltr" />
    </label>
    <details><summary className="cursor-pointer font-semibold">تحرير الأسئلة والأجوبة المرجعية وتوزيع الدرجات</summary>
      <textarea value={paperText} onChange={e=>setPaperText(e.target.value)} rows={18} className="mt-3 w-full rounded-xl border border-line p-3 font-mono text-sm" dir="ltr" spellCheck={false} />
    </details>
    <button disabled={busy} onClick={save} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-40">{actionLabel(busy?'جارٍ الحفظ…':'حفظ إعدادات التصحيح')}</button>
    <div className="border-t border-line pt-5">
      <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">إجابات الطلاب للمراجعة ({reviews.length})</h3><button onClick={load} className="text-sm underline">تحديث</button></div>
      {!reviews.length && <p className="text-sm text-slate">لا توجد إجابات مسلّمة حتى الآن.</p>}
      <div className="space-y-4">{reviews.map(r=><Review key={`${r.attempt_id}:${r.version}`} review={r} aiEnabled={!!config.ai_enabled} reload={load} />)}</div>
    </div>
  </section>;
}
function Review({review:r,aiEnabled,reload}) {
  useAdminText();

  const [score,setScore]=useState(r.human?.score ?? r.ai?.score ?? '');
  const [feedback,setFeedback]=useState(r.human?.feedback || '');
  const [busy,setBusy]=useState(false);
  const humanSave=async()=>{
    setBusy(true);try{await api.put(`${base}/written-reviews/${r.attempt_id}`,{score,feedback,version:r.version});toast.success(adminText('تم اعتماد المراجعة البشرية'));await reload();}catch(e){toast.error(adminText(e.response?.data?.error || 'فشل الحفظ'));}finally{setBusy(false);}
  };
  const aiRetry=async()=>{
    setBusy(true);try{await api.post(`${base}/written-reviews/${r.attempt_id}/ai`);toast.success(adminText('تم إعداد الملاحظات التدريبية'));await reload();}catch(e){toast.error(adminText(e.response?.data?.error || 'تعذر التقييم'));}finally{setBusy(false);}
  };
  return <details className="rounded-xl border border-line p-4">
    <summary className="cursor-pointer font-semibold">طالب #{r.user_id} — {r.status==='reviewed'?'تمت المراجعة':'بانتظار المراجعة'}{adminText(" — AI: ")}{r.ai_status}</summary>
    {(r.paper.source_images?.length?r.paper.source_images:[r.paper.source_image].filter(Boolean)).map((url,i)=><a key={url} href={url} target="_blank" rel="noopener noreferrer" className="my-3 block text-sm text-emerald-700 underline">عرض الورقة الأصلية للمراجعة ({i+1})</a>)}
    {r.paper.groups.map(g=><div key={g.id} className="mb-4"><h4 className="font-bold">{g.title}</h4>{g.questions.map(q=><div key={q.id} className="mt-3 rounded-lg bg-zinc-50 p-3">
      <p className="whitespace-pre-wrap font-semibold">{q.text}</p><p className="mt-2 whitespace-pre-wrap leading-loose">{r.responses[q.id] || 'لم تتم الإجابة'}</p>
      {q.reference && <details className="mt-2"><summary className="cursor-pointer text-sm">الجواب المرجعي</summary><p className="mt-2 whitespace-pre-wrap">{q.reference}</p></details>}
    </div>)}</div>)}
    {r.ai && <div className="my-4 rounded-lg bg-amber-50 p-3"><p className="font-bold">تقدير الذكاء الاصطناعي: {r.ai.score}/100</p>{r.ai.feedback.map(f=><p key={f.id} className="mt-2 whitespace-pre-wrap">{f.question}: {f.points}/{f.max_points} — {f.feedback}</p>)}</div>}
    <label className="block text-sm font-bold">الدرجة المعتمدة من 100<input type="number" min="0" max="100" step="0.25" value={score} onChange={e=>setScore(e.target.value)} className="ms-3 h-10 w-24 rounded-lg border border-line px-3" /></label>
    <label className="mt-3 block text-sm font-bold">تعليق المراجع البشري<textarea value={feedback} onChange={e=>setFeedback(e.target.value)} rows={4} className="mt-2 w-full rounded-lg border border-line p-3" /></label>
    <div className="mt-3 flex flex-wrap gap-3"><button disabled={busy} onClick={humanSave} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-40">اعتماد الدرجة والملاحظات</button>
      <button disabled={busy || !aiEnabled} onClick={aiRetry} className="rounded-lg border border-line px-4 py-2 text-sm disabled:opacity-40">تقييم بالذكاء الاصطناعي</button></div>
  </details>;
}
