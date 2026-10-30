const sources = {
 learning:['Language learning','تعلّم اللغات'],
 'learning.lesson.complete':['Language lesson completed','إكمال درس لغات'],
 'learning.achievement':['Learning achievements','إنجازات التعلّم'],
 'learning.achievement.reward':['Achievement reward','مكافأة إنجاز'],
 'learning.review':['Vocabulary review','مراجعة المفردات'],
 'learning.review.correct':['Correct vocabulary review','إجابة مراجعة صحيحة'],
 'school.lesson':['School lessons','الدروس المدرسية'],
 'school.lesson.complete':['School lesson completed','إكمال درس مدرسي'],
 'school.lesson.task':['School activities','الأنشطة المدرسية'],
 'school.task.correct':['Correct school activity','إجابة نشاط مدرسي صحيحة'],
 adventure:['Adventure','المغامرة'],
 'adventure.finish':['Adventure completed','إكمال مغامرة'],
 'adventure.reward':['Adventure reward','مكافأة مغامرة'],
 'adventure.quest':['Adventure quests','مهام المغامرة'],
 'adventure.quest.reward':['Adventure quest reward','مكافأة مهمة مغامرة'],
 'adventure.avatar':['Avatar customization','تخصيص الشخصية'],
 'adventure.cosmetic.purchase':['Cosmetic purchase','شراء عنصر تجميلي'],
 side_quest:['Side quests','المهام الجانبية'],
 'side_quest.complete':['Side quest completed','إكمال مهمة جانبية'],
 roleplay:['Roleplay','محادثة الأدوار'],
 'roleplay.session.complete':['Roleplay session completed','إكمال جلسة محادثة'],
 radio:['Radio','الإذاعة'],
 'radio.episode.complete':['Radio episode completed','إكمال حلقة إذاعية'],
 'admin.gamification':['Admin adjustments','تعديلات الإدارة'],
 'admin.gems.set':['Gem adjustment','تعديل الجواهر'],
 'gamification.purchase':['Store purchase','شراء من المتجر'],
 'gamification.streak_repair':['Streak repair','إصلاح السلسلة'],
 test:['Testing','الاختبارات التقنية'],
 'test.phase_a':['Test transaction','معاملة اختبار'],
 unknown:['Other','أخرى']
};
export function economySourceLabel(value, lang='en') {
 const pair = sources[value];
 return pair ? pair[lang==='ar'?1:0] : lang==='ar'?'مصدر آخر':'Other source';
}
export function economyCurrencyLabel(value, lang='en') {
 if(value==='xp')return lang==='ar'?'نقاط خبرة':'XP';
 if(value==='gems')return lang==='ar'?'جواهر':'gems';
 return lang==='ar'?'نقاط':'points';
}
