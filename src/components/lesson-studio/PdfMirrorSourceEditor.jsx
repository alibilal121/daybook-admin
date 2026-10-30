import { adminText, useAdminText } from "../../i18n/adminText";
import {useState} from 'react';
import {useLocale} from '../../contexts/LocaleContext';
export default function PdfMirrorSourceEditor({source,onChange}){
  useAdminText();

 const[tab,setTab]=useState('html');const{lang}=useLocale(),L=(en,ar)=>lang==='ar'?ar:en;
 return <section className="mt-5 rounded-xl border bg-white p-4" aria-label={adminText(L('Literature HTML source','مصدر HTML للأدب'))}>
 <h2 className="text-lg font-semibold">{L('Literature book — HTML, CSS and JavaScript','كتاب الأدب — HTML وCSS وJavaScript')}</h2>
 <p className="my-3 text-sm leading-7 text-zinc-600">{L('Edit the actual HTML text, poetry, questions and table cells directly, then preview and save. CSS controls their appearance; JavaScript controls navigation. Images are illustrations only.','عدّل النصوص والقصائد والأسئلة وخلايا الجداول داخل HTML مباشرة، ثم عاين واحفظ. يتحكم CSS في تنسيقها وJavaScript في التنقل. الصور للرسوم التوضيحية فقط.')}</p>
 <div className="mb-3 flex gap-2" role="tablist" aria-label={adminText(L('Source language','لغة المصدر'))}>{['html','css','js'].map(k=><button key={k} type="button" role="tab" aria-selected={tab===k} onClick={()=>setTab(k)} className={'rounded border px-4 py-2 text-sm '+(tab===k?'bg-slate-900 text-white':'bg-white text-slate-900')}>{k==='js'?adminText('JavaScript'):k.toUpperCase()}</button>)}</div>
 <label className="block text-xs text-zinc-500">{tab==='js'?adminText('JavaScript'):tab.toUpperCase()}<textarea aria-label={adminText(tab==='js'?'JavaScript source':tab.toUpperCase()+' source')} spellCheck={false} dir="ltr" value={source[tab]||''} onChange={e=>onChange({...source,[tab]:e.target.value})} className="mt-2 min-h-[600px] w-full rounded border bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-100"/></label>
 </section>;
}
