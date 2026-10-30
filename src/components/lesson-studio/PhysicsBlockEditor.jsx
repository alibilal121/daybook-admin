import { adminText, useAdminText } from "../../i18n/adminText";
import PhysicsSourceEditor from './PhysicsSourceEditor';
import {PHYSICS_PARTS} from '../../lib/physics-theme';
const inputClass='w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100';
export default function PhysicsBlockEditor({block,index,total,onChange,onMove,onDelete,physicsBook}){
  useAdminText();

 if(block.props?.physicsRole==='sourceItem')return <PhysicsSourceEditor {...{block,index,total,onChange,onMove,onDelete,physicsBook}}/>;
 const p=block.props||{},role=p.physicsRole,put=(key,value)=>onChange({...block,props:{...p,[key]:value}});
 const field=(label,key,multi=false)=><label className="mb-3 block text-xs font-semibold">{adminText(label)}{multi?<textarea className={inputClass} rows={4} value={p[key]||''} onChange={e=>put(key,e.target.value)}/>:<input className={inputClass} value={p[key]||''} onChange={e=>put(key,e.target.value)}/>}</label>;
 const lines=(label,key)=><label className="mb-3 block text-xs font-semibold">{adminText(label)}<textarea className={inputClass} rows={4} value={(p[key]||[]).join('\n')} onChange={e=>put(key,e.target.value.split('\n'))}/></label>;
 const cell=(r,c,value)=>{const rows=(p.rows||[]).map(row=>[...row]);rows[r][c]=value;put('rows',rows)};
 return <section dir="rtl" className="mb-3 rounded-xl border border-blue-200 bg-white p-3 text-zinc-900 dark:border-blue-900 dark:bg-zinc-900 dark:text-zinc-100">
  <header className="mb-3 flex flex-wrap items-center gap-2"><strong className="flex-1 text-sm">{PHYSICS_PARTS.find(x=>x[0]===role)?.[1]||'الفيزياء'} · {index+1}</strong><button type="button" disabled={index===0} onClick={()=>onMove(-1)} aria-label="نقل للأعلى">↑</button><button type="button" disabled={index===total-1} onClick={()=>onMove(1)} aria-label="نقل للأسفل">↓</button><button type="button" onClick={onDelete} className="text-xs text-red-600">حذف</button></header>
  {field('العنوان / السؤال','title')}
  {['intro','definition','notes','formula','experiment','labV2','history'].includes(role)&&field('النص','text',true)}
  {role==='intro'&&<>{field('رمز الكمية','symbol')}{field('اسم الكمية / الوحدة','unit')}</>}
  {role==='formula'&&field('القانون · يُعرض من اليسار إلى اليمين','formula')}
  {role==='notes'&&lines('النقاط · كل نقطة بسطر مستقل','items')}
  {role==='question'&&<>{lines('خطوات جواب الكتاب · كل خطوة بسطر مستقل','answer')}{field('شارة السؤال','year')}{lines('سنوات الوزارة · كل سنة بسطر','years')}</>}
  {role==='table'&&<><div className="overflow-x-auto"><table className="w-full"><thead><tr>{(p.headers||[]).map((v,c)=><th key={c}><input aria-label={adminText('عنوان العمود '+(c+1))} className={inputClass} value={v} onChange={e=>put('headers',p.headers.map((h,i)=>i===c?e.target.value:h))}/></th>)}</tr></thead><tbody>{(p.rows||[]).map((row,r)=><tr key={r}>{(p.headers||[]).map((_,c)=><td key={c}><textarea rows={3} aria-label={adminText('صف '+(r+1)+' عمود '+(c+1))} className={inputClass} value={row[c]||''} onChange={e=>cell(r,c,e.target.value)}/></td>)}<td><button type="button" onClick={()=>put('rows',p.rows.filter((_,i)=>i!==r))} aria-label={adminText('حذف صف '+(r+1))}>×</button></td></tr>)}</tbody></table></div><div className="my-2 flex flex-wrap gap-3 text-xs"><button type="button" onClick={()=>put('rows',[...(p.rows||[]),(p.headers||[]).map(()=> '')])}>+ صف</button><button type="button" onClick={()=>onChange({...block,props:{...p,headers:[...(p.headers||[]),''],rows:(p.rows||[]).map(row=>[...row,''])}})}>+ عمود</button><button type="button" disabled={(p.headers||[]).length<=1} onClick={()=>onChange({...block,props:{...p,headers:p.headers.slice(0,-1),rows:(p.rows||[]).map(row=>row.slice(0,-1))}})}>− العمود الأخير</button></div>{field('توضيح مصدر الجدول','caption')}</>}
  {role==='experiment'&&<label className="mb-3 block text-xs font-semibold">التجربة<select className={inputClass} value={p.experiment||'conductor'} onChange={e=>put('experiment',e.target.value)}><option value="conductor">الشحنة والجهد · موصل منفرد</option><option value="plates">شحن المتسعة ومكوّناتها</option></select></label>}
  {role==='labV2'&&<label className="mb-3 block text-xs font-semibold">المختبر<select className={inputClass} value={p.experiment||'geometry'} onChange={e=>put('experiment',e.target.value)}>{[['force','القوة المغناطيسية'],['motion','القوة الدافعة الحركية'],['geometry','العوامل المؤثرة في السعة'],['dielectric','العازل والبطارية'],['connections','ربط المتسعات'],['flux','الفيض المغناطيسي'],['induction','قانون فراداي'],['self','الحث الذاتي والطاقة'],['ac','التيار المتناوب وفرق الطور'],['resonance','الرنين']].map(([id,t])=><option key={id} value={id}>{adminText(t)}</option>)}</select></label>}
  {role==='diagram'&&lines('أسماء أنواع المتسعات','items')}
  {role==='quiz'&&<>{lines('الخيارات · كل خيار بسطر','options')}<label className="mb-3 block text-xs font-semibold">رقم الجواب الصحيح<input type="number" min="1" max={(p.options||[]).length} className={inputClass} value={Number(p.answerIndex||0)+1} onChange={e=>put('answerIndex',Math.max(0,Math.min((p.options||[]).length-1,Number(e.target.value)-1)))}/></label>{field('تفسير الجواب','explanation',true)}</>}
  <label className="block text-xs">رقم صفحة PDF<input className={inputClass} type="number" min="1" max="10000" value={p.page||''} onChange={e=>put('page',Number(e.target.value)||null)}/></label>
 </section>;
}
