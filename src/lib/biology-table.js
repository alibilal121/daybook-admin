// Biology table fields use the Arabic reading order (column zero is rightmost).
export function normalizedWidths(columns=[],widths=[]) {
 if(!Array.isArray(widths)||widths.length!==columns.length||!widths.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>0))return [];
 const sum=widths.reduce((a,b)=>a+b,0);return widths.map(n=>100*n/sum);
}
export function layoutTable(rows=[],columns=[],spans=[]) {
 const hidden=Array.from({length:rows.length},()=>Array(columns.length).fill(false)),roots=new Map(),errors=[];
 (Array.isArray(spans)?spans:[]).forEach((s,i)=>{
  const {row,col,rowSpan=1,colSpan=1}=s||{};
  if(![row,col,rowSpan,colSpan].every(Number.isInteger)||row<0||col<0||rowSpan<1||colSpan<1||row+rowSpan>rows.length||col+colSpan>columns.length){errors.push('invalid span #'+(i+1));return}
  if(rowSpan===1&&colSpan===1)return;
  for(let y=row;y<row+rowSpan;y++)for(let x=col;x<col+colSpan;x++)if(hidden[y][x]||roots.has(y+':'+x)){errors.push('overlapping span #'+(i+1));return}
  roots.set(row+':'+col,{rowSpan,colSpan});
  for(let y=row;y<row+rowSpan;y++)for(let x=col;x<col+colSpan;x++)hidden[y][x]=true;
  hidden[row][col]=false;
 });return {hidden,roots,errors};
}
export function validateBiologyTable(p={}) {
 const c=p.tableColumns||[],r=p.tableRows||[],e=[];
 if(!Array.isArray(c)||c.length===0)e.push('missing columns');
 if(!Array.isArray(r))e.push('missing rows');
 else r.forEach((x,i)=>{if(!Array.isArray(x)||x.length!==c.length)e.push('invalid row '+i)});
 if(Array.isArray(r)&&Array.isArray(c))e.push(...layoutTable(r,c,p.tableSpans||[]).errors);
 return e;
}