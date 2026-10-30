const rank = value => {
 const s=String(value||'').toUpperCase();
 const cefr=/\b([ABC])([12])\b/.exec(s);
 if(cefr)return ('ABC'.indexOf(cefr[1])*2+Number(cefr[2]))*10;
 const jp=/\bN([1-5])\b/.exec(s);if(jp)return (6-Number(jp[1]))*10;
 const numbered=/\b(?:HSK|TOPIK)\s*(\d+)/.exec(s);if(numbered)return Number(numbered[1])*10;
 if(/BEGINNER|مبتد/.test(s))return 10;
 if(/ELEMENTARY/.test(s))return 20;
 return 999;
};
export function groupCourses(courses,lang='en'){
 const groups=new Map();
 for(const c of courses){const key=String(c.language||'Other').trim().toLowerCase();if(!groups.has(key))groups.set(key,{key,language:c.language||'Other',language_ar:c.language_ar,icon:c.icon,courses:[]});groups.get(key).courses.push(c)}
 for(const group of groups.values())group.courses.sort((a,b)=>rank(a.level||a.name)-rank(b.level||b.name)||String(a.name).localeCompare(String(b.name),lang)||String(a.id).localeCompare(String(b.id)));
 return [...groups.values()].sort((a,b)=>(a.key==='multi')-(b.key==='multi')||String(lang==='ar'?(a.language_ar||a.language):a.language).localeCompare(String(lang==='ar'?(b.language_ar||b.language):b.language),lang));
}
export const courseLevelRank=rank;

export function courseLevelLabel(value,lang='en') {
 const s=String(value||'');
 return lang==='ar'?s.replace(/Beginner/gi,'للمبتدئين').replace(/Elementary/gi,'المستوى الأساسي').replace(/Intermediate/gi,'المتوسط').replace(/Advanced/gi,'المتقدم').replace(/All/gi,'جميع المستويات'):s;
}
