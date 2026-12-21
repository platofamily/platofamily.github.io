import { sections } from './site';
import { generations } from './content';
import { loadAlbums } from './albums';

/* سنوات الأجيال بتظهر بالأرقام العربية على الصفحة، فبتتكتب كده في البحث */
const arDigits = (s: string) => s.replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/* k = مفتاح المدخل لما أكتر من مدخل بيوصل لنفس الوجهة (صف جيل، ألبوم، فيديو).
   النص بيتجاب بالمفتاح، فكل مدخل بياخد مقتطفه هو مش مقتطف الصفحة. */
export type SearchEntry = { t: string; s: string; h: string; k?: string };

// فهرس البحث يُبنى وقت البناء، ويُحمَّل عند أول بحث.
const rawIndex: SearchEntry[] = [
  { t: 'الرئيسية', s: 'PLATO', h: '/' },
  { t: 'قسم الفلسفة', s: 'أقسام الموقع', h: '/philosophy' },
  { t: 'الشُّعبة العامة', s: 'قسم الفلسفة', h: '/philosophy#general' },
  { t: 'شُعبة تاريخ العلوم وفلسفتها', s: 'قسم الفلسفة', h: '/philosophy#science' },
  { t: 'شُعبة فلسفة السياسة', s: 'قسم الفلسفة', h: '/philosophy#politics' },
  { t: 'اتعرف علينا', s: 'أقسام الموقع', h: '/about' },
  { t: 'بنعمل ايه', s: 'أقسام الموقع', h: '/work' },
  { t: 'الندوات العلمية', s: 'بنعمل ايه', h: '/work#seminars' },
  { t: 'الورش التدريبية', s: 'بنعمل ايه', h: '/work#workshops' },
  { t: 'التعاون مع اتحاد الطلاب والكليات', s: 'بنعمل ايه', h: '/work#union' },
  { t: 'الرحلات', s: 'بنعمل ايه', h: '/work#trips' },
  { t: 'الإيفنتات', s: 'بنعمل ايه', h: '/work#events' },
  { t: 'إفطار الفلاسفة السنوي', s: 'بنعمل ايه', h: '/work#iftar' },
  { t: 'أرشيف PLATO', s: 'أقسام الموقع', h: '/archive' },
  { t: 'القيادة الحالية', s: 'أرشيف PLATO', h: '/archive#shelf' },
  { t: 'القيادات والأجيال', s: 'أرشيف PLATO', h: '/archive#timeline' },
  { t: 'هويتنا', s: 'أرشيف PLATO', h: '/archive#identity' },
  { t: 'أثرنا في القسم', s: 'أرشيف PLATO', h: '/archive#impact' },
  { t: 'ميديا PLATO', s: 'أرشيف PLATO', h: '/archive/media' },
  { t: 'خليك معانا', s: 'أقسام الموقع', h: '/join' },
  { t: 'تواصل مع مقرر الأسرة', s: 'خليك معانا', h: '/join/contact' },
  { t: 'الصفحة مش موجودة', s: 'PLATO', h: '/404' },
  { t: 'آخر الأنشطة', s: 'بنعمل ايه', h: '/work#activities' },
  { t: 'أرقام', s: 'الرئيسية', h: '/#numbers' },
  ...sections.flatMap((s) => s.children.map((c) => ({ t: c.label, s: s.label, h: c.href }))),
  /* كل صف في سجل الأجيال مدخل لوحده */
  ...generations.map((g, i) => ({ t: arDigits(g.year), s: 'القيادات والأجيال', h: '/archive#timeline', k: `gen:${i}` })),
  /* كل ألبوم وكل فيديو في الميديا مدخل لوحده — من نفس مصدر صفحة الميديا */
  ...loadAlbums().map((a) => ({ t: a.title, s: 'ميديا PLATO', h: '/archive/media', k: `alb:${a.id}` })),
  ...loadAlbums().flatMap((a) =>
    (a.videos || []).map((v, j) => ({ t: arDigits(v.title), s: 'ميديا PLATO', h: '/archive/media', k: `vid:${a.id}:${j}` })),
  ),
];

/* فهرس الموقع بيضم صفحات الموقع بس: اللينكات الخارجية مش صفحات،
   وصفحة 404 مش وجهة تتنقر من البحث. */
const seen = new Set<string>();
export const searchIndex: SearchEntry[] = rawIndex.filter((entry) => {
  if (/^https?:/i.test(entry.h) || entry.h === '/404') return false;
  /* المدخل المكتوب فوق بيفضل على المدخل المولّد لنفس الوجهة،
     لكن المدخلات المولّدة (k) بتفضل كلها: صف جيل لكل جيل، وألبوم لكل ألبوم. */
  const key = entry.k ? `${entry.h}|${entry.k}` : entry.h;
  if (!entry.k && seen.has(entry.h)) return false;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});
