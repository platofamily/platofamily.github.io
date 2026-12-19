import { archive } from './archive';

// صفحات الأرشيف الفرعية — التعريف في ملف بيانات عشان البناء مايشيلهوش.
export const archivePages = [
  { id: 'leadership', title: 'القيادة الحالية', kind: 'lead' },
  { id: 'generations', title: 'الأجيال والقيادات', kind: 'shelf' },
  { id: 'identity', title: 'هويتنا', kind: 'prose', body: archive.identity },
  { id: 'impact', title: 'أثرنا في القسم', kind: 'prose', body: archive.impact },
  { id: 'media', title: 'ميديا PLATO', kind: 'albums' },
];

export const joinPages = [
  { id: 'contact', title: 'تواصل مع مقرر الأسرة' },
];
