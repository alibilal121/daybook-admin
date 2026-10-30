// Display labels only: curriculum identifiers and request values stay unchanged.
const stages = {
 kg: 'رياض الأطفال', kindergarten: 'رياض الأطفال',
 primary: 'الابتدائية', intermediate: 'المتوسطة',
 preparatory: 'الإعدادية', secondary: 'الثانوية', vocational: 'المهني'
};
const vocational = ['الأول المهني', 'الثاني المهني', 'الثالث المهني'];
export function curriculumLabel(item, key, lang) {
 const ar = lang === 'ar';
 const localized = ar
   ? (item.name_ar || item.title_ar)
   : (item.name_en || item.title_en);
 const raw = String(localized || item.name || item.title || item.code || item.id || '');
 if (!ar) return raw;
 if (/[\u0600-\u06ff]/.test(raw)) return raw;
 const code = String(item.code || raw).trim().toLowerCase();
 if (key === 'stage') return stages[raw.trim().toLowerCase()] || stages[code] || raw;
 if (key === 'grade') {
   const voc = /^(?:voc|vocational)[ _-]?([1-3])$/.exec(code) || /^(?:voc|vocational)[ _-]?([1-3])$/i.exec(raw);
   if (voc) return vocational[Number(voc[1]) - 1];
   const grade = /^(?:g|grade)[ _-]?(\d{1,2})$/i.exec(code) || /^(?:g|grade)[ _-]?(\d{1,2})$/i.exec(raw);
   if (grade) return 'الصف ' + Number(grade[1]);
 }
 return raw;
}
