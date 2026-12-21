// إعدادات الموقع ومسارات الأقسام. كل النصوص هنا منقولة من ملف المواصفات حرفياً.
const RAW_BASE = import.meta.env.BASE_URL || '/';
export const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
// أصل الموقع الكامل (بيتغيّر من astro.config.mjs: site)
export const site = (import.meta.env.SITE || 'https://platofamily.github.io').replace(/\/$/, '');

export type NavLeaf = { label: string; href: string };
export type NavSection = { label: string; href: string; children: NavLeaf[] };

// روابط القسم ١٢ من المواصفات.
export const links = {
  facebookPage: 'https://facebook.com/profile.php?id=61555999348153',
  group1: 'https://facebook.com/groups/861883486916900',
  group2: 'https://facebook.com/groups/1067812702210021',
  group3: 'https://facebook.com/groups/844581291197090',
  group4: 'https://facebook.com/groups/6992914364093530',
};

export const sections: NavSection[] = [
  {
    label: 'قسم الفلسفة',
    href: '/philosophy',
    children: [
      { label: 'اعرف القسم اللي يناسبك', href: '/philosophy#matcher' },
      { label: 'طبيعة الدراسة', href: '/philosophy#nature' },
      { label: 'نظام الدراسة والتشعب', href: '/philosophy#system' },
      { label: 'الشُّعبة العامة', href: '/philosophy#general' },
      { label: 'شُعبة تاريخ العلوم وفلسفتها', href: '/philosophy#science' },
      { label: 'شُعبة فلسفة السياسة', href: '/philosophy#politics' },
      { label: 'حساب التقديرات والـGPA', href: '/philosophy#grades' },
      { label: 'الحكماء السبعة', href: '/philosophy/sages' },
    ],
  },
  {
    label: 'اتعرف علينا',
    href: '/about',
    children: [
      { label: 'الاسم والحكاية', href: '/about#name' },
      { label: 'إحنا مين', href: '/about#who' },
      { label: 'النظام الإداري', href: '/about#system' },
      { label: 'طموحنا', href: '/about#ambition' },
      { label: 'واعدنا من أول يوم لحد التخرج', href: '/about#promise' },
    ],
  },
  {
    label: 'بنعمل ايه',
    href: '/work',
    children: [
      { label: 'الندوات العلمية', href: '/work#seminars' },
      { label: 'تنظيم الامتحانات', href: '/work#exams' },
      { label: 'الورش التدريبية', href: '/work#workshops' },
      { label: 'التعاون مع اتحاد الطلاب والكليات', href: '/work#union' },
      { label: 'الرحلات', href: '/work#trips' },
      { label: 'الإيفنتات', href: '/work#events' },
      { label: 'إفطار الفلاسفة السنوي', href: '/work#iftar' },
    ],
  },
  {
    label: 'أرشيف PLATO',
    href: '/archive',
    children: [
      { label: 'هويتنا', href: '/archive#identity' },
      { label: 'أثرنا في القسم', href: '/archive#impact' },
      { label: 'ميديا PLATO', href: '/archive/media' },
    ],
  },
  {
    label: 'خليك معانا',
    href: '/join',
    children: [
      { label: 'الصفحة الرسمية للأسرة', href: links.facebookPage },
      { label: 'جروب المستوى الأول', href: links.group1 },
      { label: 'جروب المستوى الثاني', href: links.group2 },
      { label: 'جروب المستوى الثالث', href: links.group3 },
      { label: 'جروب المستوى الرابع', href: links.group4 },
      { label: 'التقديمات لأسرة PLATO', href: '/apply' },
      { label: 'تواصل مع مقرر الأسرة', href: '/join/contact' },
    ],
  },
];

// «القيادات»: عنصر تنقل مستقل بيوصل لبلوك القيادة اللي موجود في الأرشيف
// (القيادة الحالية + القيادات والأجيال). مفيش صفحة جديدة ومفيش نص جديد.
export const leadershipNav: NavSection = {
  label: 'القيادات',
  href: '/archive#shelf',
  children: [
    { label: 'القيادة الحالية', href: '/archive#shelf' },
    { label: 'القيادات والأجيال', href: '/archive#timeline' },
  ],
};
export const leadershipHashes = ['#shelf', '#timeline'];

const archiveAt = sections.findIndex((s) => s.label === 'أرشيف PLATO');

// ترتيب التنقل: «القيادات» بين «بنعمل ايه» و«أرشيف PLATO»، والباقي زي ما هو.
export const navSections: NavSection[] = [
  ...sections.slice(0, archiveAt),
  leadershipNav,
  ...sections.slice(archiveAt),
];

// الشريط السفلي: القائمة مفصولة بصرياً، وبعدها عناصر التنقل بالترتيب.
export const bottomBar = [
  { label: 'القائمة', href: '#menu', icon: 'menu' },
  { label: 'الرئيسية', href: '/', icon: 'home' },
  { label: 'احنا مين', href: '/about', icon: 'who' },
  { label: 'بنعمل ايه', href: '/work', icon: 'work' },
  { label: 'ميديا PLATO', href: '/archive/media', icon: 'media' },
  { label: 'خليك معانا وكون جزء من أسرتنا', href: '/join', icon: 'join' },
];


// التقديمات: مفتوحة/مغلقة بالتواريخ. لا تواريخ متفق عليها بعد، فالحالة الهادئة هي الافتراضية.
export const season = {
  mode: 'quiet' as 'open' | 'upcoming' | 'quiet',
  applicationsOpen: false,
  closesAt: null as string | null,
};

export const buildDate = new Date();
