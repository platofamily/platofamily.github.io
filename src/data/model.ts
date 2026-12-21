/* موديل المحتوى: بيتقرا من public/data/pages.json وقت البناء. */
import fs from 'node:fs';
import path from 'node:path';
/* موديل المحتوى: كل صفحة قائمة أقسام، وكل قسم له نوع بيرسم نفسه. */
import { about } from './about';
import { archive } from './archive';
import { activities, followCards, iftarCount, shubabCount, studyYears, foundingYear, tagline, sidebarQuote } from './content';
import { covers, exams, events as eventsMedia, fayoum, outings, ramadan as iftarPhotos, videos } from './media';
import { philosophy } from './philosophy';
import { season, buildDate } from './site';
import { teamGenerations } from './team';
import { slogans } from './slogans';
import { work } from './work';
import type { Section as SectionDef } from './sections';
import { SAGES_HOME } from './sages';

const yearsServing = buildDate.getFullYear() - foundingYear;

const albumImg = (t: string) =>
  /إيفنت/.test(t) ? eventsMedia.cover : /خروج/.test(t) ? outings.cover : /فيوم/.test(t) ? fayoum.cover : /رمضان|إفطار/.test(t) ? iftarPhotos.cover : exams.cover;

const ORDER = ['الإيفنتات', 'تنظيم الامتحانات', 'الخروجات', 'رحلة الفيوم', 'إفطار الفلاسفة السنوي', 'لقطات PLATO'];

const philosophyIcons = ['book', 'flask', 'scales'];
const philosophyIds = ['general', 'science', 'politics'];
const philosophyTones = ['red', 'gold', 'gray'];

const aboutSections: SectionDef[] = [
  { id: 'slogan', type: 'slogan', sloganId: 'about' },
  ...about.sections.map((s) => ({
    id: s.id,
    type: 'textBlock' as const,
    anchor: s.id,
    heading: s.title,
    paragraphs: s.blocks.map((b) => ({ text: b.text, q: b.type === 'q' })),
    sectionClass: s.id === 'who' ? 'sec about__sec about__sec--wide' : 'sec about__sec',
  })),
  { id: 'closing', type: 'finale', text: about.closing },
];

const workSections: SectionDef[] = [
  // مقدمة «بنعمل ايه» أول حاجة في الصفحة، زي ما هي في نص الأسرة
  {
    id: 'intro',
    type: 'textBlock',
    anchor: 'intro',
    sectionClass: 'sec sec--flush',
    wrapClass: 'wrap work-intro',
    q: work.intro.q,
    proseClass: 'prose prose--lead',
    paragraphs: work.intro.body.map((p) => (typeof p === 'string' ? { text: p } : p)),
  },
  /* الترتيب: أكاديمي (الندوات) ← تعليمي (الامتحانات والورش) ← تنظيمي (الاتحاد) ← ترفيهي (الرحلات والإيفنتات والإفطار) */
  { id: 'stages', type: 'stageList', stages: work.sections.filter((s) => s.id === 'seminars').map((s) => ({ id: s.id, title: s.title, paragraphs: s.paragraphs, blocks: s.blocks })) },
  { id: 'exams', type: 'examMosaic', anchor: 'exams', heading: 'تنظيم الامتحانات', photos: exams.album.slice(0, 1), total: exams.album.length },
  { id: 'slogan', type: 'slogan', sloganId: 'work' },
  { id: 'stages', type: 'stageList', stages: work.sections.filter((s) => s.id !== 'seminars').map((s) => ({ id: s.id, title: s.title, paragraphs: s.paragraphs, blocks: s.blocks })) },
  { id: 'activities', type: 'latestList', anchor: 'activities', heading: 'آخر الأنشطة', items: activities },
];

const philosophySections: SectionDef[] = [
  { id: 'slogan', type: 'slogan', sloganId: 'philosophy' },
  /* طبيعة الدراسة أول حاجة القارئ يشوفها، والماتشر بعدها بيساعد مش بيقفل الطريق */
  { id: 'nature', type: 'natureBlock', anchor: 'nature', label: 'طبيعة الدراسة', line: philosophy.introLine },
  { id: 'matcher', type: 'branchMatcher' },
  {
    id: 'system',
    type: 'textBlock',
    anchor: 'system',
    heading: 'نظام الدراسة والتشعب',
    paragraphs: [{ text: philosophy.note }],
    proseClass: 'prose prose--note',
    single: true,
  },
  {
    id: 'shubab',
    type: 'posterGrid',
    anchor: 'shubab',
    cards: philosophy.sections.map((s, i) => ({
      id: philosophyIds[i],
      tone: philosophyTones[i],
      icon: philosophyIcons[i],
      title: s.title,
      nature: s.nature,
      work: s.work,
      workLabel: philosophy.workTitle,
    })),
  },
  { id: 'grades', type: 'grades', anchor: 'grades', heading: 'حساب التقديرات والـGPA' },
];

const archiveSections: SectionDef[] = [
  { id: 'slogan', type: 'slogan', sloganId: 'archive' },
  {
    id: 'shelf',
    type: 'shelfHero',
    anchor: 'shelf',
    heading: 'القيادة الحالية',
    label: 'القيادة الحالية',
    year: archive.leadership.year,
    head: archive.leadership.head,
    vice: archive.leadership.vice,
    items: teamGenerations,
  },
  {
    id: 'intro',
    type: 'textBlock',
    anchor: 'intro',
    sectionClass: 'sec sec--flush',
    proseClass: 'prose prose--lead',
    firstClass: 'prose__first',
    paragraphs: archive.intro.map((t) => ({ text: t })),
  },
  { id: 'timeline', type: 'generations', anchor: 'timeline', heading: 'القيادات والأجيال', items: teamGenerations, note: archive.generationsNote },
  { id: 'identity', type: 'textBlock', anchor: 'identity', heading: 'هويتنا', paragraphs: archive.identity.map((t) => ({ text: t })) },
  { id: 'thanks', type: 'pullQuote', anchor: 'thanks', text: archive.thanks, mark: true },
  { id: 'impact', type: 'textBlock', anchor: 'impact', heading: 'أثرنا في القسم', paragraphs: archive.impact.map((t) => ({ text: t })) },
  { id: 'media', type: 'mosaic', anchor: 'media', heading: 'ميديا PLATO', items: archive.albums.filter((a) => !('mediaOnly' in a)) },
  { id: 'closing', type: 'textBlock', anchor: 'closing', paragraphs: archive.closing.map((t) => ({ text: t })) },
];

const joinSections: SectionDef[] = [
  { id: 'page', type: 'cardGrid', anchor: 'page', flush: true, cards: followCards.map((c, i) => ({ ...c, image: [covers.page, ...covers.levels][i] ?? covers.page })) },
  {
    id: 'contact',
    type: 'contactList',
    anchor: 'contact',
    heading: 'تواصل مع مقرر الأسرة',
    items: [
      { label: 'واتساب', value: '+20 127 457 4555', href: 'https://wa.me/201274574555', ltr: true, copy: '+201274574555', icon: 'whatsapp' },
      { label: 'فيسبوك', value: 'شهد وليد', href: 'https://facebook.com/shahd.walid.911062', icon: 'facebook' },
    ],
  },
];

const applySections: SectionDef[] = [
  {
    id: 'apply',
    type: 'applyBlock',
    title: 'التقديمات لأسرة PLATO',
    line: 'جاهز تبدأ رحلتك معانا؟ استنى مواعيد فتح التقديم لأسرة PLATO قريبًا.',
    shareTitle: 'التقديمات لأسرة PLATO',
    open: season.applicationsOpen,
    closedText: 'التقديم واقف دلوقتي.',
  },
];

const mediaSections: SectionDef[] = [
  {
    id: 'albums',
    type: 'albumGrid',
    flush: true,
    items: (() => {
      const rank = (t: string) => {
        const i = ORDER.indexOf(t);
        return i < 0 ? 99 : i;
      };
      return archive.albums
        .filter((a) => !('hidden' in a))
        .slice()
        .sort((a, b) => rank(a.title) - rank(b.title))
        .map((a) => ({
          title: a.title,
          count: a.count,
          cover: 'cover' in a && (a as any).cover ? (a as any).cover : albumImg(a.title),
        }));
    })(),
  },
  {
    id: 'philosophers',
    type: 'albumGrid',
    heading: 'إفطار الفلاسفة السنوي',
    items: [
      { title: 'صور', count: '١٤ صورة', cover: iftarPhotos.album[0], href: '#philosophers-photos' },
      { title: 'فيديوهات', count: '٥ فيديوهات', cover: iftarPhotos.album[3], href: '#philosophers-videos' },
    ],
  },
  { id: 'philosophers-photos', type: 'photoFlow', heading: 'صور', photos: iftarPhotos.album },
  { id: 'philosophers-videos', type: 'videoBlock', heading: 'فيديوهات', videos: videos.filter((v) => v.id.startsWith('iftar')) },
  { id: 'laqatat', type: 'videoBlock', heading: 'لقطات PLATO', videos: videos.filter((v) => v.id.startsWith('laqatat')) },
];


const homeSections: SectionDef[] = [
  {
    id: 'numbers',
    type: 'numbers',
    anchor: 'numbers',
    heading: 'أرقام',
    items: [
      { value: yearsServing, label: 'سنة بنخدم قسم الفلسفة' },
      { value: iftarCount, label: 'إفطارات PLATO السنوية' },
      { value: shubabCount, label: 'شُعب' },
      { value: studyYears, label: 'سنين دراسة' },
    ],
  },
  { id: 'oath', type: 'pullLines', label: 'كلمة الأسرة', lines: ['من يهتم، يسأل.', 'ومن يسأل، يبدأ.', 'ومن يبدأ، يصل.'] },
  { id: 'hero', type: 'hero', tagline, secondary: { label: 'قدّم معانا', href: '/apply' } },
  { id: 'browse', type: 'browseCta', label: 'ابدأ التصفح في الموقع', href: '/philosophy' },
  { id: 'season', type: 'seasonBar', href: '/apply', label: 'قدّم معانا' },
  {
    id: 'doors',
    type: 'doors',
    label: 'أقسام الموقع',
    doors: [
      { title: 'قسم الفلسفة', href: '/philosophy' },
      { title: 'اتعرف علينا', href: '/about' },
      { title: 'بنعمل ايه', href: '/work' },
      { title: 'القيادات', href: '/archive#shelf' },
      { title: 'أرشيف PLATO', href: '/archive' },
      { title: 'خليك معانا', href: '/join', join: true },
    ],
  },
  { ...SAGES_HOME, id: 'sages', anchor: 'sages' },
];

export const PAGES: Record<string, SectionDef[]> = {
  home: homeSections,
  about: aboutSections,
  work: workSections,
  philosophy: philosophySections,
  archive: archiveSections,
  join: joinSections,
  apply: applySections,
  media: mediaSections,
};

const FILE = path.join(process.cwd(), 'public', 'data', 'pages.json');

function fromFile(): Record<string, SectionDef[]> | null {
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? (data as Record<string, SectionDef[]>) : null;
  } catch {
    return null;
  }
}

const withSlogans = (list: SectionDef[]) =>
  list.map((sec) => {
    if (sec.type !== 'slogan') return sec;
    const s = (slogans as any)[(sec as any).sloganId];
    return s ? { ...sec, text: s.text, by: s.by } : sec;
  });

for (const k of Object.keys(PAGES)) PAGES[k] = withSlogans(PAGES[k]);

export const DEFAULT_PAGES = PAGES;
export const MODEL: Record<string, SectionDef[]> = fromFile() ?? PAGES;
