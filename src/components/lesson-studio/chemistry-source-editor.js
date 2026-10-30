import {getChemistrySourceTemplate} from '../../lib/chemistry-theme';

// Editor-only grouping. Original text slot indices remain the source of truth.
export function sourcePageSections(props){
 const texts=props.chemistryTexts||[],seen=new Set(),groups=[];
 const ids=value=>[...String(value||'').matchAll(/@@CHEM_TEXT_(\d+)@@/g)].map(m=>Number(m[1])).filter(i=>i<texts.length);
 if(typeof DOMParser==='undefined')return [{kind:'text',title:'النصوص',indices:texts.map((_,i)=>i)}];
 const doc=new DOMParser().parseFromString(getChemistrySourceTemplate(props)||props.chemistrySemanticTemplate||props.chemistryTemplate||'','text/html');
 const root=doc.querySelector('.source-page-flow,.source-page,.approved-content,.paper')||doc.body;
 const addText=(indices,title)=>{indices=indices.filter(i=>!seen.has(i));if(!indices.length)return;indices.forEach(i=>seen.add(i));groups.push({kind:'text',title,indices});};
 for(const child of root.children){
  const tables=[...(child.matches('table')?[child]:child.querySelectorAll('table'))];
  const tableIds=new Set(tables.flatMap(t=>ids(t.textContent)));
  const heading=child.matches('h1,h2,h3,h4')?child:child.querySelector('h1,h2,h3,h4');
  const headingText=ids(heading?.textContent).map(i=>texts[i]?.text||'').join(' ').trim();
  const indices=ids(child.textContent).filter(i=>!tableIds.has(i));
  const first=indices.map(i=>texts[i]?.text||'').join(' ').trim();
  addText(indices,headingText||first.slice(0,65)||'الشرح');
  for(const table of tables){
   const rows=[...table.rows].filter(r=>r.closest('table')===table).map(row=>[...row.cells].map(cell=>({indices:ids(cell.textContent),header:cell.tagName==='TH',colSpan:cell.colSpan,rowSpan:cell.rowSpan})));
   const indices=rows.flatMap(r=>r.flatMap(c=>c.indices)).filter(i=>!seen.has(i));
   if(!indices.length)continue;
   indices.forEach(i=>seen.add(i));groups.push({kind:'table',title:headingText||'جدول توضيحي',indices,rows});
  }
 }
 addText(texts.map((_,i)=>i),'نصوص إضافية في الصفحة');
 return groups;
}
