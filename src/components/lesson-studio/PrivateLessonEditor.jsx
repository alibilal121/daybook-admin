import { adminText, useAdminText } from "../../i18n/adminText";
import {useState} from 'react';
import {buildPhysicsDocument} from '../../lib/physics-theme';
import {buildPdfMirrorDocument} from '../../lib/pdf-mirror-document';
function initial(content) {
 const mirror=content.blocks?.find(b=>b.props?.pdfMirror)?.props.pdfMirror;
 if(mirror)return {...mirror};
 if(content.layout?.theme==='physlab'){
  const doc=new DOMParser().parseFromString(buildPhysicsDocument(content,{},content.layout.physicsLessonId),'text/html');
  const css=[...doc.querySelectorAll('style')].map(n=>n.textContent).join('\n');
  const js='document.documentElement.dataset.ch='+JSON.stringify(doc.documentElement.dataset.ch)+';\n'+[...doc.querySelectorAll('script')].map(n=>n.textContent).join('\n');
  doc.querySelectorAll('style,script').forEach(n=>n.remove());
  return {title:doc.title,html:doc.body.innerHTML,css,js};
 }
 return {title:'Lesson',html:content.layout?.html && !content.layout?.theme?content.layout.html:'<main><h1>My lesson</h1><p>Edit this lesson here.</p></main>',css:content.layout?.theme?'':content.layout?.css||'',js:''};
}
export default function PrivateLessonEditor({content,onApply,onClose,ar}){
  useAdminText();

 const [source,setSource]=useState(()=>initial(content)),[tab,setTab]=useState('html'),[preview,setPreview]=useState(false);
 const apply=()=>{
  const original=content.privateSourceOriginal||{layout:content.layout||null,blocks:content.blocks||[]};
  const blocks=(content.blocks||[]).filter(b=>!b.props?.pdfMirror);
  blocks.push({id:'lesson-private-source',type:'paragraph',content:[{type:'text',text:''}],props:{pdfMirror:source}});
  onApply({...content,privateSourceOriginal:original,blocks,layout:{theme:'private-document',html:'<div data-pdf-mirror="arabic-literature"></div>',css:''}});
  onClose();
 };
 return <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3" role="dialog" aria-modal="true" aria-label={adminText("Private lesson code")}>
 <section className="flex max-h-[94vh] w-full max-w-6xl flex-col gap-3 rounded-xl bg-white p-5" dir={ar?'rtl':'ltr'}>
 <div className="flex justify-between gap-3"><h2 className="text-lg font-semibold">{ar?'كود خاص بهذا الدرس':adminText('Code for this lesson only')}</h2><button onClick={onClose}>{ar?'إغلاق':adminText('Close')}</button></div>
 <p className="text-sm text-zinc-600">{ar?'هذه نسخة مستقلة من HTML وCSS وJavaScript محفوظة لهذا الدرس فقط. التطبيق يحدّث المسودة؛ النشر من الاستوديو.':adminText('This independent HTML, CSS and JavaScript version is saved only with this lesson. Apply updates the draft; publish from the studio.')}</p>
 <p className="text-xs text-zinc-500">{ar?'النسخة الخاصة تستبدل عرض الدرس. اختبر الأسئلة والتفاعل قبل النشر. يمكن استعادة التصميم الأصلي.':adminText('The private version replaces the lesson display. Test questions and interactions before publishing. You can restore the original design.')}</p>
 <div className="flex flex-wrap gap-2">{['html','css','js'].map(k=><button key={k} onClick={()=>{setTab(k);setPreview(false)}} className={'rounded border px-4 py-2 '+(!preview&&tab===k?'bg-zinc-900 text-white':'')}>{k==='js'?adminText('JavaScript'):k.toUpperCase()}</button>)}<button onClick={()=>setPreview(!preview)} className="rounded border px-4 py-2">{ar?'معاينة':adminText('Preview')}</button></div>
 {preview?<iframe title={adminText("Private lesson preview")} sandbox="allow-scripts allow-modals" referrerPolicy="no-referrer" srcDoc={buildPdfMirrorDocument(source)} className="h-[55vh] w-full rounded border"/>:<textarea aria-label={adminText(tab+' private source')} dir="ltr" spellCheck={false} value={source[tab]||''} onChange={e=>setSource({...source,[tab]:e.target.value})} className="h-[55vh] w-full rounded bg-zinc-950 p-4 font-mono text-xs leading-6 text-white"/>}
 <div className="flex flex-wrap justify-end gap-3">{content.privateSourceOriginal&&<button onClick={()=>{const {privateSourceOriginal,...rest}=content;onApply({...rest,...privateSourceOriginal});onClose()}} className="rounded border px-4 py-2">{ar?'استعادة التصميم الأصلي':adminText('Restore original design')}</button>}<button onClick={apply} className="rounded bg-emerald-700 px-4 py-2 font-semibold text-white">{ar?'تطبيق على هذا الدرس فقط':adminText('Apply to this lesson only')}</button></div>
 </section></div>
}
