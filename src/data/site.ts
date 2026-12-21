// إعدادات الموقع ومسارات الأقسام. كل النصوص هنا منقولة من ملف المواصفات حرفياً.
import fs from 'node:fs';
import path from 'node:path';
const RAW_BASE = import.meta.env.BASE_URL || '/';
export const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : `${RAW_BASE}/`;
// أصل الموقع الكامل (بيتغيّر من astro.config.mjs: site)
export const site = (import.meta.env.SITE || 'https://platofamily.github.io').replace(/\/$/, '');

export type NavLeaf = { label: string; href: string; children?: NavLeaf[] };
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
      { label: 'بنعمل إيه', href: '/work' },
      { label: 'النظام الإداري', href: '/about#system' },
      { label: 'طموحنا', href: '/about#ambition' },
      { label: 'واعدنا من أول يوم لحد التخرج', href: '/about#promise' },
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
    label: 'خليك معانا وكون جزء من أسرتنا',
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
  label: 'القيادات والأجيال',
  href: '/archive#shelf',
  children: [
    { label: 'القيادة الحالية', href: '/archive#shelf' },
    { label: 'القيادات السابقة والأجيال', href: '/archive#timeline' },
  ],
};
export const leadershipHashes = ['#shelf', '#timeline'];

const archiveAt = sections.findIndex((s) => s.label === 'أرشيف PLATO');

/* ترتيب التنقل بييجي من public/data/site.json لو موجود (navOrder)،
   وبيرجع للترتيب المكتوب هنا لو مش موجود. الإدارة بتكتب فيه بسهمين. */
type NavOrder = { sections?: string[]; children?: Record<string, string[]> };

const readNavOrder = (): NavOrder => {
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'site.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return (data && data.navOrder) || {};
  } catch {
    return {};
  }
};

const orderBy = <T>(items: T[], keyOf: (item: T) => string, order?: string[]): T[] => {
  if (!order || !order.length) return items;
  const at = new Map(order.map((href, i) => [href, i]));
  /* الفرز مستقر: اللي مش مذكور في الترتيب بيفضل في مكانه في الآخر */
  return [...items].sort((a, b) => {
    const ia = at.has(keyOf(a)) ? (at.get(keyOf(a)) as number) : Number.MAX_SAFE_INTEGER;
    const ib = at.has(keyOf(b)) ? (at.get(keyOf(b)) as number) : Number.MAX_SAFE_INTEGER;
    return ia - ib;
  });
};

const navOrder = readNavOrder();

/* الهيكل كله من ملف البيانات: الأقسام وأسماؤها وترتيبها وترتيب ما تحتها.
   الكود هنا fallback بس لو الملف مافيهوش هيكل. */
const readNavTree = (): NavSection[] | null => {
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'site.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const tree = data && data.nav;
    if (!Array.isArray(tree) || !tree.length) return null;
    return tree as NavSection[];
  } catch {
    return null;
  }
};

const tree = readNavTree();

export const navSections: NavSection[] = tree
  ? tree
  : orderBy(
      [...sections.slice(0, archiveAt), leadershipNav, ...sections.slice(archiveAt)],
      (section) => section.href,
      navOrder.sections,
    ).map((section) => ({
      ...section,
      children: orderBy(section.children, (child) => child.href, (navOrder.children || {})[section.href]),
    }));

// الشريط السفلي: القائمة مفصولة بصرياً، وبعدها عناصر التنقل بالترتيب.
export const bottomBar = [
  { label: 'القائمة', href: '#menu', icon: 'menu' },
  { label: 'الرئيسية', href: '/', icon: 'home' },
  { label: 'إحنا مين', href: '/about', icon: 'who' },
  { label: 'بنعمل إيه', href: '/work', icon: 'work' },
  { label: 'ميديا PLATO', href: '/archive/media', icon: 'media' },
  { label: 'خليك معانا وكون جزء من أسرتنا', href: '/join', icon: 'join' },
];


// التقديمات: مفتوحة/مغلقة بالتواريخ. لا تواريخ متفق عليها بعد، فالحالة الهادئة هي الافتراضية.
/* حالة الموسم من ملف البيانات (seasonMode)، والكود fallback. */
const readSeasonMode = (): 'open' | 'closed' | 'upcoming' | 'quiet' => {
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'site.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const mode = data && data.seasonMode;
    return mode === 'open' || mode === 'closed' || mode === 'upcoming' ? mode : 'quiet';
  } catch {
    return 'quiet';
  }
};

export const season = {
  mode: readSeasonMode() as 'open' | 'closed' | 'upcoming' | 'quiet',
  applicationsOpen: false,
  closesAt: null as string | null,
};

/* فيديو الصفحة الرئيسية: المكان محجوز من دلوقتي، فلو الفيديو نزل الصفحة مش هتتحرك.
   البيانات في site.json → video: { url, poster } */
const readVideo = (): { url: string; poster?: string } | null => {
  try {
    const file = path.join(process.cwd(), 'public', 'data', 'site.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const v = data && data.video;
    if (v && typeof v.url === 'string' && v.url.trim()) {
      return { url: v.url.trim(), poster: typeof v.poster === 'string' ? v.poster : undefined };
    }
  } catch {
    /* مفيش ملف: مفيش فيديو */
  }
  return null;
};

export const video = readVideo();

export const buildDate = new Date();
