/* ملف البيانات الواحد: بيقراه البناء واللوحة والصفحات.
   المصدر: public/data/site.json. المعاينة بتتخزن في المتصفح تحت plato-preview. */

export type Generation = { id: string; yearFrom: string; yearTo?: string; head: string; vice: string; current?: boolean };
export type Member = { id: string; name: string; role: string };
export type SiteData = {
  generations: Generation[];
  members: Member[];
  text: Record<string, string>;
  apply: { state: string; openText?: string; soonText?: string; formUrl: string; opensAt: string; closesAt: string };
  albums: { id: string; title: string; cover: string; photos: string[] }[];
  events: { id: string; title: string; kind: string; count: string; href: string }[];
  /* فيلم الرئيسية: الملف والبوستر والسطر اللي تحته */
  video?: { url: string; poster?: string; caption?: string; light?: string };
  /* نص الصفحات المنشور من الإدارة: مسار الصفحة → مفتاح العنصر → النص */
  pageText?: Record<string, Record<string, string>>;
  /* النص اللي اتشال لما اتعمل التعديل: {صفحة: {مفتاح العنصر: النص القديم}} */
  pageTextOld?: Record<string, Record<string, string>>;
};

export const PREVIEW_KEY = 'plato-preview';

export const emptyData: SiteData = {
  generations: [],
  members: [],
  text: {},
  apply: { state: 'closed', openText: 'التقديم مفتوح حاليًا', soonText: 'التقديم سيفتح قريبًا', formUrl: '', opensAt: '', closesAt: '' },
  albums: [],
  events: [],
  pageText: {},
};

const baseUrl = () => {
  const raw = document.documentElement.dataset.base || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

export function readPreview(): SiteData | null {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? (data as SiteData) : null;
  } catch {
    return null;
  }
}

export function writePreview(data: SiteData) {
  try {
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(data));
  } catch {
    /* التخزين مقفول */
  }
}

export function clearPreview() {
  try {
    localStorage.removeItem(PREVIEW_KEY);
  } catch {
    /* التخزين مقفول */
  }
}

export async function fetchSiteData(): Promise<SiteData> {
  try {
    const res = await fetch(`${baseUrl()}data/site.json`, { cache: 'no-cache' });
    if (!res.ok) return emptyData;
    const data = await res.json();
    return { ...emptyData, ...data };
  } catch {
    return emptyData;
  }
}

/** المعاينة بتغلب المنشور، والمنشور بيغلب الأصل اللي في الصفحة. */
export async function resolveSiteData(): Promise<{ data: SiteData; preview: boolean }> {
  const preview = readPreview();
  if (preview) return { data: { ...emptyData, ...preview }, preview: true };
  return { data: await fetchSiteData(), preview: false };
}
