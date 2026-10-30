import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {BookOpen,Layers,Users,GraduationCap,Activity,CheckCheck,Download,ClipboardCheck,GitBranch,ScrollText,Clapperboard,Gem,Sparkles} from 'lucide-react';
import {ResponsiveContainer,LineChart,Line,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid,PieChart,Pie,Cell,Legend} from 'recharts';
import {HeroCard,SmallCard,MiniCard,QuickLink} from '../../components/ui/DashboardCards';
import {useLocale} from '../../contexts/LocaleContext';
import PageTitle from '../../components/ui/PageTitle';
import {curriculumLabel} from '../../i18n/curriculumLabel';
import api from '../../api/client';
const colors=['#287568','#8db6a4','#c1d3c7','#e3b66c','#acb6af','#d3d9d4'];
const button='inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50';
function Panel({title,children,className=''}){return <section className={'min-w-0 rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 '+className}><h2 className="mb-4 text-sm font-semibold text-zinc-800">{title}</h2>{children}</section>}
function Table({columns,rows,empty}){return <div className="overflow-x-auto"><table className="w-full text-start text-sm"><thead><tr className="border-b border-zinc-200 text-xs text-zinc-500">{columns.map(c=><th key={c.key} className="whitespace-nowrap px-3 py-3 text-start font-medium">{c.label}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.id||i} className="border-b border-zinc-100 last:border-0">{columns.map(c=><td key={c.key} className="px-3 py-3 tabular-nums">{c.render?c.render(r):r[c.key]??'—'}</td>)}</tr>)}</tbody></table>{!rows.length&&<p className="py-6 text-center text-sm text-zinc-500">{empty}</p>}</div>}
export default function CurriculumOverview(){
 const {lang,isRtl}=useLocale(),ar=lang==='ar',tr=(en,a)=>ar?a:en;
 const [days,setDays]=useState(30),[report,setReport]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[retry,setRetry]=useState(0);
 useEffect(()=>{let live=true;setLoading(true);setError('');api.get('/admin/curriculum/overview/report',{params:{days}}).then(r=>{if(live)setReport(r.data)}).catch(()=>{if(live){setReport(null);setError('load')}}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[days,retry]);
 const name=(r,key='name')=>ar?(r[key+'_ar']||r[key+'_en']||r.code||r.id):(r[key+'_en']||r[key+'_ar']||r.code||r.id);
 const num=v=>v==null?'—':Number(v).toLocaleString(lang);
 const pct=v=>v==null?'—':num(v)+'%';
 const date=v=>new Date(v+'T12:00:00Z').toLocaleDateString(ar?'ar-IQ':'en',{month:'short',day:'numeric'});
 const status=s=>({published:tr('Published','منشور'),draft:tr('Draft','مسودة'),in_review:tr('In review','قيد المراجعة'),approved:tr('Approved','معتمد'),archived:tr('Archived','مؤرشف'),active:tr('Active','نشطة'),trial:tr('Trial','تجريبية'),inactive:tr('Inactive','غير نشطة')})[s]||s;
 const noData=tr('No recorded activity in this period.','لا يوجد نشاط مسجّل خلال هذه الفترة.');
 function download(){
  if(!report)return;
  const data=[[tr('School curriculum report','تقرير المناهج والمدارس'),report.start_date,report.end_date],[tr('Metric','المؤشر'),tr('Value','القيمة')]];
  for(const [key,label] of Object.entries({stages:tr('Stages','المراحل'),grades:tr('Grades','الصفوف'),branches:tr('Branches','الفروع'),subjects:tr('Subjects','المواد'),books:tr('Books / terms','الكتب / الفصول'),units:tr('Units','الوحدات'),lessons:tr('Lessons','الدروس'),published:tr('Published lessons','الدروس المنشورة'),schools:tr('Schools','المدارس'),classes:tr('Classes','الفصول الدراسية'),teachers:tr('Assigned teachers','المعلمون المكلّفون'),curriculum_students:tr('Curriculum profiles','ملفات الطلاب الدراسية'),enrolled_students:tr('Enrolled learners','الطلاب الملتحقون'),assessments:tr('Assessments','الاختبارات'),pending_reviews:tr('Pending written reviews','الإجابات المعلّقة')}))data.push([label,report.totals[key]]);
  data.push([], [tr('Period activity','نشاط الفترة')]);
  for(const [key,label] of Object.entries({completions:tr('Completions','إكمال الدروس'),active_learners:tr('Active learners','الطلاب النشطون'),passed:tr('Passed','اجتياز'),accuracy:tr('Average score %','متوسط النتيجة %'),xp:tr('XP earned','الخبرة المكتسبة'),gems:tr('Gems earned','الجواهر المكتسبة')}))data.push([label,report.activity[key]??'']);
  for(const [title,rows] of [[tr('Grades','الصفوف'),report.grades],[tr('Subjects','المواد'),report.subjects]]){
   data.push([], [title,tr('Lessons','الدروس'),tr('Published','المنشورة'),tr('Completions','الإكمال'),tr('Average score %','متوسط النتيجة %')]);
   rows.forEach(r=>data.push([name(r),r.lessons,r.published,r.completions,r.accuracy??'']));
  }
  data.push([], [tr('Schools','المدارس'),tr('Classes','الفصول'),tr('Teachers','المعلمون'),tr('Students','الطلاب'),tr('Completions','الإكمال')]);report.schools.forEach(r=>data.push([name(r),r.classes,r.teachers,r.students,r.completions]));
  data.push([], [tr('Date','التاريخ'),tr('Completions','الإكمال'),tr('Active learners','الطلاب النشطون')]);report.trend.forEach(r=>data.push([r.date,r.completions,r.learners]));
  const csv=data.map(row=>row.map(v=>{let s=String(v??'');if(/^[=+@\-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'})),a=document.createElement('a');a.href=url;a.download='school-report-'+report.start_date+'-'+report.end_date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 const totals=report?.totals,activity=report?.activity;
 const value=(obj,k)=>loading?'…':obj?.[k]??'—';
 const grades=(report?.grades||[]).map(r=>({...r,label:curriculumLabel(r,'grade',lang)}));
 const publication=(report?.publication||[]).map(r=>({name:status(r.status),value:Number(r.count)}));
 const gradeColumns=[{key:'label',label:tr('Grade','الصف')},{key:'books',label:tr('Books / terms','الكتب / الفصول')},{key:'lessons',label:tr('Lessons','الدروس')},{key:'published',label:tr('Published','المنشورة')},{key:'learners',label:tr('Curriculum profiles','ملفات الطلاب')},{key:'active_learners',label:tr('Active in period','النشطون في الفترة')},{key:'completions',label:tr('Completions','الإكمال')},{key:'accuracy',label:tr('Average score','متوسط النتيجة'),render:r=>pct(r.accuracy)}];
 return <div className="mx-auto max-w-6xl space-y-6" dir={isRtl?'rtl':'ltr'}>
  <PageTitle as="h1">{tr('School curriculum overview','نظرة عامة على المناهج والمدارس')}</PageTitle>
  <div className="flex flex-wrap items-center justify-between gap-3">
   <label className="flex items-center gap-2 text-sm text-zinc-600">{tr('Activity period','فترة النشاط')}<select className={button} value={days} onChange={e=>setDays(Number(e.target.value))}>{[7,30,90].map(n=><option key={n} value={n}>{ar?'آخر '+n+' يومًا':'Last '+n+' days'}</option>)}</select></label>
   <div className="flex flex-wrap items-center gap-3">{report&&!loading&&<span className="text-xs text-zinc-500">{date(report.start_date)} — {date(report.end_date)}</span>}<button type="button" className={button} onClick={download} disabled={!report||loading}><Download size={16}/>{tr('Export report','تصدير التقرير')}</button></div>
  </div>
  {error&&<div role="alert" className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700">{tr('Unable to load the report.','تعذّر تحميل التقرير.')} <button className={button} onClick={()=>setRetry(x=>x+1)}>{tr('Retry','إعادة المحاولة')}</button></div>}
  <div className="grid grid-cols-1 gap-3 md:grid-cols-6 auto-rows-fr" aria-busy={loading}>
   <HeroCard to="/curriculum/lessons" icon={Clapperboard} label={tr('Total lessons','إجمالي الدروس')} value={value(totals,'lessons')}/>
   <SmallCard icon={Users} label={tr('Active school learners','طلاب المدرسة النشطون')} value={value(activity,'active_learners')}/>
   <SmallCard icon={CheckCheck} label={tr('Lesson completions','الدروس المكتملة')} value={value(activity,'completions')}/>
   <SmallCard icon={Activity} label={tr('Average result','متوسط النتيجة')} value={loading?'…':pct(activity?.accuracy)}/>
   <SmallCard to="/curriculum/schools" icon={GraduationCap} label={tr('Active schools','المدارس النشطة')} value={value(totals,'active_schools')}/>
  </div>
  {loading?<div role="status" className="grid gap-3 sm:grid-cols-2">{[0,1,2,3].map(i=><div key={i} className="h-56 animate-pulse rounded-xl border border-zinc-200 bg-white"/>)}</div>:report&&<>
   <p className="text-xs leading-6 text-zinc-500">{tr('Activity and results follow the selected period. Content and enrollment counts are current totals. School enrollment is separate from learners who selected a school curriculum.','النشاط والنتائج للفترة المختارة. أعداد المحتوى والالتحاق إجمالية حاليّة. الالتحاق بمدرسة يختلف عن اختيار الطالب لمنهج دراسي.')}</p>
   <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {[[Layers,'stages','Stages','المراحل','/curriculum/stages'],[GraduationCap,'grades','Grades','الصفوف','/curriculum/grades'],[GitBranch,'branches','Branches','الفروع','/curriculum/branches'],[ScrollText,'subjects','Subjects','المواد','/curriculum/subjects'],[BookOpen,'books','Books / terms','الكتب / الفصول','/curriculum/terms'],[Layers,'units','Units','الوحدات','/curriculum/units'],[ClipboardCheck,'items','Question bank','بنك الأسئلة','/curriculum/items'],[ClipboardCheck,'assessments','Assessments','الاختبارات','/curriculum/assessments']].map(([icon,k,en,a,to])=><MiniCard key={k} icon={icon} to={to} label={tr(en,a)} value={Number(totals[k])}/>)}
   </div>
   <div className="grid gap-3 lg:grid-cols-2">
    <Panel title={tr('Lesson activity','نشاط الدروس')}>
     {Number(activity.completions)?<div className="h-64" dir="ltr"><ResponsiveContainer width="100%" height="100%"><LineChart data={report.trend} margin={{top:10,right:15,left:-20,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ed"/><XAxis dataKey="date" tickFormatter={date} tick={{fontSize:10}} minTickGap={32}/><YAxis allowDecimals={false} tick={{fontSize:10}}/><Tooltip labelFormatter={date}/><Legend/><Line type="monotone" dataKey="completions" name={tr('Completions','إكمال الدروس')} stroke={colors[0]} strokeWidth={2} dot={false}/><Line type="monotone" dataKey="learners" name={tr('Daily active learners','الطلاب النشطون يوميًا')} stroke={colors[1]} strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div>:<p className="py-24 text-center text-sm text-zinc-400">{noData}</p>}
    </Panel>
    <Panel title={tr('Lesson publication','حالة نشر الدروس')}><div className="h-64" dir="ltr"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={publication} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>{publication.map((r,i)=><Cell key={r.name} fill={colors[i%colors.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div><p className="text-center text-xs text-zinc-500">{num(totals.published)} / {num(totals.lessons)} {tr('published','منشور')}</p></Panel>
    <Panel title={tr('Content by grade','توزيع المحتوى حسب الصف')}><div className="h-80" dir="ltr"><ResponsiveContainer width="100%" height="100%"><BarChart data={grades} margin={{left:-20,right:10,bottom:50}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="label" tick={{fontSize:9}} angle={-35} textAnchor="end" interval={0}/><YAxis allowDecimals={false} tick={{fontSize:10}}/><Tooltip/><Bar dataKey="published" name={tr('Published','المنشورة')} fill={colors[0]} radius={[3,3,0,0]}/><Bar dataKey="lessons" name={tr('Total','الإجمالي')} fill={colors[2]} radius={[3,3,0,0]}/><Legend verticalAlign="top"/></BarChart></ResponsiveContainer></div></Panel>
    <Panel title={tr('Learner curriculum distribution','توزيع الطلاب حسب المنهج')}><div className="h-80" dir="ltr"><ResponsiveContainer width="100%" height="100%"><BarChart data={grades.filter(g=>Number(g.learners)>0)} layout="vertical" margin={{left:5,right:15}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" allowDecimals={false} tick={{fontSize:10}}/><YAxis type="category" dataKey="label" width={105} tick={{fontSize:10}}/><Tooltip/><Bar dataKey="learners" name={tr('Learners','الطلاب')} fill={colors[0]} radius={[0,3,3,0]}/></BarChart></ResponsiveContainer></div></Panel>
   </div>
   <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {[[Users,'curriculum_students','Curriculum profiles','ملفات الطلاب الدراسية'],[Users,'enrolled_students','School-enrolled learners','الطلاب الملتحقون بمدارس'],[Layers,'classes','Classes','الفصول الدراسية'],[GraduationCap,'teachers','Assigned teachers','المعلمون المكلّفون']].map(([icon,key,en,a])=><MiniCard key={key} icon={icon} label={tr(en,a)} value={Number(totals[key])}/>)}
   </div>
   <Panel title={tr('Grade coverage & performance','تغطية الصفوف وأداؤها')}><Table rows={grades} columns={gradeColumns} empty={noData}/></Panel>
   <Panel title={tr('Subject performance','أداء المواد')}><Table rows={report.subjects} empty={noData} columns={[{key:'name',label:tr('Subject','المادة'),render:r=>name(r)},{key:'lessons',label:tr('Lessons','الدروس')},{key:'published',label:tr('Published','المنشورة')},{key:'learners',label:tr('Active learners','الطلاب النشطون')},{key:'completions',label:tr('Completions','الإكمال')},{key:'accuracy',label:tr('Average result','متوسط النتيجة'),render:r=>pct(r.accuracy)}]}/></Panel>
   <Panel title={tr('Schools & classrooms','المدارس والفصول')}><p className="mb-3 text-xs text-zinc-500">{tr('Activity is attributed to current active enrollments; a learner may belong to more than one school.','النشاط منسوب للالتحاق النشط الحالي؛ قد ينتمي الطالب إلى أكثر من مدرسة.')}</p><Table rows={report.schools} empty={tr('No schools yet.','لا توجد مدارس بعد.')} columns={[{key:'name',label:tr('School','المدرسة'),render:r=><Link className="text-emerald-800 hover:underline" to={'/curriculum/schools/'+r.id}>{name(r)}</Link>},{key:'status',label:tr('Status','الحالة'),render:r=>status(r.status)},{key:'classes',label:tr('Classes','الفصول')},{key:'teachers',label:tr('Teachers','المعلمون')},{key:'students',label:tr('Learners','الطلاب')},{key:'completions',label:tr('Completions','الإكمال')},{key:'accuracy',label:tr('Average result','متوسط النتيجة'),render:r=>pct(r.accuracy)}]}/></Panel>
   <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
    <MiniCard icon={ClipboardCheck} label={tr('Submitted exams','الاختبارات المسلّمة')} value={Number(report.exams.submitted)}/>
    <MiniCard icon={Activity} label={tr('Exam average','متوسط الاختبارات')} value={pct(report.exams.accuracy)}/>
    <MiniCard icon={Sparkles} label={tr('XP earned','الخبرة المكتسبة')} value={Number(activity.xp)}/>
    <MiniCard icon={Gem} label={tr('Gems earned','الجواهر المكتسبة')} value={Number(activity.gems)}/>
   </div>
   <Panel title={tr('Most completed lessons','الدروس الأكثر إكمالًا')}><Table rows={report.top_lessons} empty={noData} columns={[{key:'title',label:tr('Lesson','الدرس'),render:r=><Link className="text-emerald-800 hover:underline" to={'/curriculum/lessons/'+encodeURIComponent(r.id)+'/content'}>{name(r,'title')}</Link>},{key:'completions',label:tr('Completions','الإكمال')},{key:'learners',label:tr('Learners','الطلاب')},{key:'accuracy',label:tr('Average result','متوسط النتيجة'),render:r=>pct(r.accuracy)}]}/></Panel>
   <Panel title={tr('Content follow-up','متابعة المحتوى')}><div className="grid grid-cols-2 gap-3 md:grid-cols-4"><MiniCard icon={ClipboardCheck} label={tr('Pending written answers','إجابات كتابية معلّقة')} value={Number(totals.pending_reviews)} to="/curriculum/written-reviews"/><MiniCard icon={BookOpen} label={tr('Unpublished lessons','دروس غير منشورة')} value={Number(totals.unpublished)} to="/curriculum/workflow"/><MiniCard icon={Layers} label={tr('Empty units','وحدات بلا دروس')} value={Number(totals.empty_units)} to="/curriculum/units"/><MiniCard icon={ClipboardCheck} label={tr('Published assessments','اختبارات منشورة')} value={Number(totals.published_assessments)} to="/curriculum/assessments"/></div></Panel>
   <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><QuickLink icon={ClipboardCheck} label={tr('Written reviews','المراجعات الكتابية')} to="/curriculum/written-reviews"/><QuickLink icon={BookOpen} label={tr('Content workflow','مراجعة ونشر المحتوى')} to="/curriculum/workflow"/><QuickLink icon={GraduationCap} label={tr('Browse schools','تصفّح المدارس')} to="/curriculum/schools"/><QuickLink icon={Clapperboard} label={tr('Lesson studio','استوديو الدروس')} to="/curriculum/studio"/></div>
  </>}
 </div>
}
