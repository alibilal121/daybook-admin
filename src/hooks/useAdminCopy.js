import { useCallback } from 'react';
import { useLocale } from '../contexts/LocaleContext';

const en = {
  overview: 'Overview', learning: 'Learning', people: 'People', commerce: 'Commerce',
  engagement: 'Engagement', system: 'System', allTools: 'All tools', searchTools: 'Find a tool…',
  learningDescription: 'Create language courses, school lessons, and teaching resources.',
  peopleDescription: 'Manage users, support learners, and moderate conversations.',
  commerceDescription: 'Review books, manage the catalogue, and track sales.',
  engagementDescription: 'Manage rewards, adventures, content pages, and communications.',
  systemDescription: 'Configure services, monitor the platform, and manage your agents.',
  noTools: 'No matching tools', noToolsDescription: 'Try another search or clear your filters.',
  noAccess: 'No tools available', noAccessDescription: 'No tools in this workspace are available for your account.',
  searchPages: 'Find a page…', mainNavigation: 'Main navigation', closeNavigation: 'Close navigation',
  clearSearch: 'Clear search', noPages: 'No pages match “{query}”.', matchingPages: 'Matching pages',
  usersDescription: 'Manage accounts, content roles, and staff assignments.',
  addWorker: 'Add worker', refresh: 'Refresh', retry: 'Try again', loading: 'Loading…',
  loadError: 'Unable to load this page', loadErrorDescription: 'Try again. If the problem continues, contact an administrator.',
  searchUsers: 'Search by name or email…', allRoles: 'All roles', user: 'User',
  teacher: 'Teacher', developer: 'Developer', admin: 'Admin', results: '{n} results',
  noUsers: 'No matching users', noUsersDescription: 'Try a different name, email, or role.',
  allBooks: 'All books', pendingReview: 'Pending review', booksDescription: 'Browse books across all publication states.',
  pendingDescription: 'Review submitted books awaiting approval.',
  searchBooks: 'Search by title or creator…', allStatuses: 'All statuses', draft: 'Draft',
  pending: 'Pending', published: 'Published', rejected: 'Rejected', archived: 'Archived',
  title: 'Title', creator: 'Creator', subject: 'Grade / subject', lessons: 'Lessons',
  price: 'Price', status: 'Status', updated: 'Updated', submitted: 'Submitted',
  actions: 'Actions', review: 'Review', open: 'Open', free: 'Free',
  noBooks: 'No books found', noBooksDescription: 'Try another title, creator, or status.',
  noPending: 'No books awaiting review', noPendingDescription: 'New submissions will appear here.',
  booksLimit: 'Showing up to 500 books, ordered by most recently updated. Select a status to narrow the list.',
  previous: 'Previous', next: 'Next', page: 'Page {page} of {total}', showing: '{n} shown',
  languageCourses: 'Language courses', schoolCurriculum: 'School curriculum',
  learnerTools: 'Learner tools', chatTools: 'Chat & moderation', aiTools: 'AI tools',
  marketplace: 'Marketplace', payments: 'Payments', gameTools: 'Rewards & adventure',
  contentTools: 'Pages & communications', integrations: 'Integrations', monitoring: 'Settings & monitoring',
  agents: 'Agents', docs: 'Documentation', studio: 'Course studio', studioDescription: 'Organize courses, units, and lessons in one workspace.',
  unsavedLeave: 'You have unsaved changes. Leave this lesson without saving?',
};
const ar = {
  overview: 'نظرة عامة', learning: 'التعلّم', people: 'المستخدمون', commerce: 'المتجر والمبيعات',
  engagement: 'التفاعل', system: 'النظام', allTools: 'جميع الأدوات', searchTools: 'ابحث عن أداة…',
  learningDescription: 'أنشئ دورات اللغات والدروس المدرسية والموارد التعليمية.',
  peopleDescription: 'أدر المستخدمين وتابع المتعلّمين والمحادثات.',
  commerceDescription: 'راجع الكتب وأدر الكتالوج وتابع المبيعات.',
  engagementDescription: 'أدر المكافآت والمغامرات وصفحات المحتوى والتواصل.',
  systemDescription: 'اضبط الخدمات وراقب المنصة وأدر الوكلاء.',
  noTools: 'لا توجد أدوات مطابقة', noToolsDescription: 'جرّب بحثاً آخر أو امسح عوامل التصفية.',
  noAccess: 'لا توجد أدوات متاحة', noAccessDescription: 'لا توجد أدوات متاحة لحسابك في هذه المساحة.',
  searchPages: 'ابحث عن صفحة…', mainNavigation: 'التنقل الرئيسي', closeNavigation: 'إغلاق القائمة',
  clearSearch: 'مسح البحث', noPages: 'لا توجد صفحات تطابق «{query}».', matchingPages: 'الصفحات المطابقة',
  usersDescription: 'أدر الحسابات وأدوار المحتوى وتكليفات فريق العمل.',
  addWorker: 'إضافة موظف', refresh: 'تحديث', retry: 'إعادة المحاولة', loading: 'جارٍ التحميل…',
  loadError: 'تعذّر تحميل الصفحة', loadErrorDescription: 'أعد المحاولة. إذا استمرت المشكلة، تواصل مع مسؤول النظام.',
  searchUsers: 'ابحث بالاسم أو البريد الإلكتروني…', allRoles: 'جميع الأدوار', user: 'مستخدم',
  teacher: 'معلّم', developer: 'مطوّر', admin: 'مسؤول', results: '{n} نتيجة',
  noUsers: 'لا يوجد مستخدمون مطابقون', noUsersDescription: 'جرّب اسماً أو بريداً أو دوراً آخر.',
  allBooks: 'جميع الكتب', pendingReview: 'بانتظار المراجعة', booksDescription: 'تصفّح الكتب في جميع حالات النشر.',
  pendingDescription: 'راجع الكتب المقدّمة والتي تنتظر الموافقة.',
  searchBooks: 'ابحث بعنوان الكتاب أو اسم المؤلف…', allStatuses: 'جميع الحالات', draft: 'مسودة',
  pending: 'بانتظار المراجعة', published: 'منشور', rejected: 'مرفوض', archived: 'مؤرشف',
  title: 'العنوان', creator: 'المؤلف', subject: 'الصف / المادة', lessons: 'الدروس',
  price: 'السعر', status: 'الحالة', updated: 'آخر تحديث', submitted: 'تاريخ التقديم',
  actions: 'الإجراءات', review: 'مراجعة', open: 'فتح', free: 'مجاني',
  noBooks: 'لا توجد كتب', noBooksDescription: 'جرّب عنواناً أو مؤلفاً أو حالة أخرى.',
  noPending: 'لا توجد كتب تنتظر المراجعة', noPendingDescription: 'ستظهر الطلبات الجديدة هنا.',
  booksLimit: 'يُعرض حتى 500 كتاب مرتّبة حسب آخر تحديث. اختر حالة لتضييق القائمة.',
  previous: 'السابق', next: 'التالي', page: 'الصفحة {page} من {total}', showing: 'المعروض: {n}',
  languageCourses: 'دورات اللغات', schoolCurriculum: 'المناهج المدرسية',
  learnerTools: 'أدوات المتعلّمين', chatTools: 'المحادثات والإشراف', aiTools: 'أدوات الذكاء الاصطناعي',
  marketplace: 'المتجر', payments: 'المدفوعات', gameTools: 'المكافآت والمغامرات',
  contentTools: 'الصفحات والتواصل', integrations: 'الخدمات المتصلة', monitoring: 'الإعدادات والمراقبة',
  agents: 'الوكلاء', docs: 'التوثيق', studio: 'استوديو الدورات', studioDescription: 'نظّم الدورات والوحدات والدروس في مساحة واحدة.',
  unsavedLeave: 'لديك تغييرات غير محفوظة. هل تريد مغادرة الدرس دون حفظها؟',
};
export default function useAdminCopy() {
  const { t, lang } = useLocale();
  return useCallback((key, vars) => {
    const remote = t(key, vars);
    if (remote !== key) return remote;
    const name = key.replace('admin.redesign.', '');
    let value = (lang === 'ar' ? ar[name] : null) || en[name] || key;
    for (const [name, replacement] of Object.entries(vars || {})) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
  }, [t, lang]);
}
