// النصوص المنقولة حرفياً من ملحق المواصفات.
export const tagline = 'إحنا مش مجرد أسرة طلابية. إحنا PLATO.';

export const sidebarQuote = ['من يهتم، يسأل.', 'ومن يسأل، يبدأ.', 'ومن يبدأ، يصل.'];

export const footer = {
  line1: 'الموقع الرسمي لأسرة PLATO',
  line2: 'أُنشئ الموقع في فترة مقرر الأسرة شهد وليد، ونائب مقرر الأسرة زياد محمد',
  line3: 'تحت إشراف رائد الأسرة د. نهى عبد العزيز يوسف',
  rightsBefore: 'حقوق الملكية والنشر والتعديل محفوظة لمقرر الأسرة للعام الجامعي 2025/2026 ',
  rightsName: 'شهد وليد',
  current: 'القيادة الحالية 2026/2027 — شروق طارق ومعاذ أيمن',
};

// رفّ الأجيال — الملحق د.
export type Generation = { year: string; head: string; vice: string; current?: boolean };
export const generations: Generation[] = [
  { year: '2015/2016 و 2016/2017', head: 'مارجريت ميلاد', vice: 'ميار أشرف' },
  { year: '2017/2018', head: 'إبراهيم كمال', vice: 'محمود طلب' },
  { year: '2018/2019', head: 'محمود طلب', vice: 'محمد ناصر' },
  { year: '2019/2020 و 2020/2021', head: 'محمد ناصر', vice: 'عبد الرحمن بدر' },
  { year: '2021/2022', head: 'عبد الرحمن حسن', vice: 'هاجر محمد' },
  { year: '2022/2023', head: 'أحمد محمد عبد الله', vice: 'مهند صلاح' },
  { year: '2023/2024', head: 'أحمد محمد عبد الله', vice: 'محمد السيد' },
  { year: '2024/2025', head: 'يوسف صبري', vice: 'منار رضا' },
  { year: '2025/2026', head: 'شهد وليد', vice: 'زياد محمد' },
  { year: '2026/2027', head: 'شروق طارق', vice: 'معاذ أيمن', current: true },
];

export const leadership = { year: '2026/2027', head: 'شروق طارق', vice: 'معاذ أيمن' };

// آخر الأنشطة — العناوين من الملحق ب، والأعداد من الملحق ب وخريطة الأصول.
export type Activity = {
  title: string;
  kind: string;
  count: string;
  href: string;
  tone: 'red' | 'gray' | 'gold';
};
export const activities: Activity[] = [
  {
    title: 'إفطار الفلاسفة السنوي',
    kind: 'فعالية سنوية',
    count: '١٤ صورة و٥ فيديوهات',
    href: '/work#iftar',
    tone: 'gold',
  },
  {
    title: 'الفعاليات والإيفنتات المميزة لأسرة PLATO',
    kind: 'ألبوم',
    count: '٢١ صورة',
    href: '/work#events',
    tone: 'red',
  },
  {
    title: 'رحلة الفيوم',
    kind: 'رحلة',
    count: '٢ صورة',
    href: '/archive/media',
    tone: 'gray',
  },
];

// أرقام الصفحة الرئيسية. كلها محسوبة من البيانات وقت البناء.
export const foundingYear = 2015;
// عدد الإفطارات: المواصفات تقول «يُحسب من عدد ألبومات الإفطار»، وخريطة الأصول فيها ألبوم واحد
// مختلط لكل السنوات، والنص يقول 8 إفطارات متتالية. الرقم مأخوذ من النص، ويُستبدل بعدد
// الألبومات لو انقسمت الألبومات لكل سنة.
export const iftarCount = 8;
export const shubabCount = 3;
export const studyYears = 4;

// خليك معانا — كروت الصفحة والمجموعات.
export type Card = { title: string; href: string; tone: string };
export const followCards: Card[] = [
  { title: 'الصفحة الرسمية للأسرة', href: 'https://facebook.com/profile.php?id=61555999348153', tone: 'red' },
  { title: 'جروب المستوى الأول', href: 'https://facebook.com/groups/861883486916900', tone: 'gray' },
  { title: 'جروب المستوى الثاني', href: 'https://facebook.com/groups/1067812702210021', tone: 'gold' },
  { title: 'جروب المستوى الثالث', href: 'https://facebook.com/groups/844581291197090', tone: 'red' },
  { title: 'جروب المستوى الرابع', href: 'https://facebook.com/groups/6992914364093530', tone: 'gray' },
];
