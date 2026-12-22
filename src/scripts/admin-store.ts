/* تطبيق واحد للموقع: بيجمع كل التعديلات في ملف واحد وينشرها على GitHub. */
import { writePreview, clearPreview, fetchSiteData, type SiteData, emptyData } from './site-data';

const TOKEN_KEY = 'plato-admin-token';
const SETTINGS_KEY = 'plato-apps';
const FILE_PATH = 'public/data/site.json';

const lsGet = (k: string) => {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
};

export async function loadSite(): Promise<SiteData> {
  return await fetchSiteData();
}

export function previewSite(model: SiteData, path = '') {
  writePreview(model);
  const raw = document.documentElement.dataset.base || '/';
  const base = raw.endsWith('/') ? raw : `${raw}/`;
  window.open(`${base}${path.replace(/^\//, '')}`, '_blank', 'noopener');
}

export function endPreview() {
  clearPreview();
}

export type PublishResult = { ok: boolean; message: string };

export async function publishSite(model: SiteData): Promise<PublishResult> {
  const token = lsGet(TOKEN_KEY).trim();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };

  let apps: Record<string, string> = {};
  try {
    apps = JSON.parse(lsGet(SETTINGS_KEY) || '{}');
  } catch {
    apps = {};
  }
  const owner = apps.owner || 'platofamily';
  const repo = apps.repo || 'platofamily.github.io';
  const branch = apps.branch || 'main';
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${FILE_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  /* بنقرا الملف الحالي الأول وبعدين ندمج: أي مفتاح مش في المحرر (زي نصوص الواجهة
     وإعدادات الدخول) بيفضل زي ما هو، مش بيتمسح. */
  let current: Record<string, unknown> = {};
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    if (head.status === 200) {
      const meta = await head.json();
      if (typeof meta?.content === 'string') {
        current = JSON.parse(fromBase64Utf8(meta.content)) || {};
      }
    }
  } catch {
    current = {};
  }
  const payload = {
    ...emptyData,
    ...current,
    ...model,
    text: { ...((current.text as object) || {}), ...(model.text || {}) },
    pageText: { ...((current.pageText as object) || {}), ...((model as any).pageText || {}) },
  };
  const body = JSON.stringify(payload, null, 2);
  const bytes = new TextEncoder().encode(body);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  const content = btoa(bin);

  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    let sha = '';
    if (head.status === 200) {
      const meta = await head.json();
      sha = typeof meta?.sha === 'string' ? meta.sha : '';
    } else if (head.status === 401) {
      return { ok: false, message: 'التوكن غلط أو منتهي.' };
    } else if (head.status === 403) {
      return { ok: false, message: 'التوكن ملوش صلاحية Contents: Read and write على الريبو.' };
    }

    const putBody: Record<string, unknown> = {
      message: 'تحديث الموقع من لوحة الإدارة',
      content,
      branch,
    };
    if (sha) putBody.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (put.ok) {
      const done = await put.json().catch(() => null);
      const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
      return { ok: true, message: commit ? `اتنشر على الموقع. الكوميت ${commit}.` : 'اتنشر على الموقع.' };
    }
    return { ok: false, message: `فشل النشر (كود ${put.status}). جرّب تاني.` };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}

const PAGES_PATH = 'public/data/pages.json';

export async function publishPages(model: Record<string, unknown>): Promise<PublishResult> {
  const token = lsGet(TOKEN_KEY).trim();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };
  let apps: Record<string, string> = {};
  try {
    apps = JSON.parse(lsGet(SETTINGS_KEY) || '{}');
  } catch {
    apps = {};
  }
  const owner = apps.owner || 'platofamily';
  const repo = apps.repo || 'platofamily.github.io';
  const branch = apps.branch || 'main';
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${PAGES_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const body = JSON.stringify(model, null, 2);
  const bytes = new TextEncoder().encode(body);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  const content = btoa(bin);
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    let sha = '';
    if (head.status === 200) {
      const meta = await head.json();
      sha = typeof meta?.sha === 'string' ? meta.sha : '';
    }
    const putBody: Record<string, unknown> = { message: 'تحديث أقسام الموقع من لوحة الإدارة', content, branch };
    if (sha) putBody.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (put.ok) {
      const done = await put.json().catch(() => null);
      const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
      return { ok: true, message: commit ? `اتنشر. الكوميت ${commit}. الموقع بيتبني خلال دقيقة.` : 'اتنشر.' };
    }
    return { ok: false, message: `فشل النشر (كود ${put.status}).` };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}


const ALBUMS_PATH = 'public/data/albums.json';

export type AlbumVideo = { src: string; poster: string; title: string; note?: string };
export type Album = {
  id: string;
  title: string;
  date?: string;
  description?: string;
  cover: string;
  count?: string;
  photos?: string[];
  videos?: AlbumVideo[];
  href?: string;
  photosHeading?: string;
  videosHeading?: string;
};

function ghConfig() {
  const token = lsGet(TOKEN_KEY).trim();
  let apps: Record<string, string> = {};
  try {
    apps = JSON.parse(lsGet(SETTINGS_KEY) || '{}');
  } catch {
    apps = {};
  }
  return {
    token,
    owner: apps.owner || 'platofamily',
    repo: apps.repo || 'platofamily.github.io',
    branch: apps.branch || 'main',
  };
}

/** فك ترميز محتوى GitHub (base64) كنص UTF-8 صح — atob لوحده بيبوّظ العربي. */
function fromBase64Utf8(b64: string): string {
  const bin = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

/** كتابة ملف واحد في الريبو عبر Contents API (نص أو صورة base64). */
async function ghPut(path: string, contentB64: string, message: string): Promise<PublishResult> {
  const { token, owner, repo, branch } = ghConfig();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    let sha = '';
    if (head.status === 200) {
      const meta = await head.json();
      sha = typeof meta?.sha === 'string' ? meta.sha : '';
    } else if (head.status === 401) {
      return { ok: false, message: 'التوكن غلط أو منتهي.' };
    } else if (head.status === 403) {
      return { ok: false, message: 'التوكن ملوش صلاحية Contents: Read and write.' };
    }
    const putBody: Record<string, unknown> = { message, content: contentB64, branch };
    if (sha) putBody.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (!put.ok) return { ok: false, message: `فشل الرفع (كود ${put.status}) في ${path}.` };
    return { ok: true, message: 'تم' };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}

/** رفع ملف واحد (فيديو أو بوستر) على الريبو بنفس مسار الصور. */
export async function uploadAsset(path: string, base64: string, message: string): Promise<PublishResult> {
  return await ghPut(path, base64, message);
}

/** نشر الألبومات: الصور الأول وبعدها ملف البيانات، عشان الموقع ما يشاورش على صورة مش موجودة. */
export async function publishAlbums(albums: Album[], images: { path: string; base64: string }[]): Promise<PublishResult> {
  for (const img of images) {
    const res = await ghPut(img.path, img.base64, 'صورة ألبوم من لوحة الإدارة');
    if (!res.ok) return { ok: false, message: `الصور ما اترفعتش: ${res.message}` };
  }
  const body = JSON.stringify({ albums }, null, 2);
  const res = await ghPut(ALBUMS_PATH, toBase64(body), 'تحديث الألبومات من لوحة الإدارة');
  if (!res.ok) return res;
  return { ok: true, message: 'اتنشر. الموقع بيتبني خلال دقيقة.' };
}

/** قراءة الألبومات المنشورة (للمعاينة والتحرير). */
export async function fetchAlbums(): Promise<Album[]> {
  try {
    const raw = document.documentElement.dataset.base || '/';
    const base = raw.endsWith('/') ? raw : `${raw}/`;
    const res = await fetch(`${base}data/albums.json`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.albums) ? (data.albums as Album[]) : [];
  } catch {
    return [];
  }
}


/* ===== حالة التقديم (مفتوح / مغلق / قريبًا) ===== */
export type ApplySettings = { state: string; soonText: string; formUrl: string; opensAt: string; closesAt: string };

export async function fetchApply(): Promise<ApplySettings> {
  const fallback: ApplySettings = { state: 'closed', soonText: 'التقديم سيفتح قريبًا', formUrl: '', opensAt: '', closesAt: '' };
  try {
    const raw = document.documentElement.dataset.base || '/';
    const base = raw.endsWith('/') ? raw : `${raw}/`;
    const res = await fetch(`${base}data/site.json`, { cache: 'no-store' });
    if (!res.ok) return fallback;
    const data = await res.json();
    const a = data?.apply || {};
    return {
      state: a.state === 'open' || a.state === 'soon' ? a.state : 'closed',
      soonText: typeof a.soonText === 'string' && a.soonText.trim() ? a.soonText : fallback.soonText,
      formUrl: typeof a.formUrl === 'string' ? a.formUrl : '',
      opensAt: typeof a.opensAt === 'string' ? a.opensAt : '',
      closesAt: typeof a.closesAt === 'string' ? a.closesAt : '',
    };
  } catch {
    return fallback;
  }
}

const SITE_PATH = 'public/data/site.json';

/** تحديث حالة التقديم في site.json من غير ما يلمس باقي الملف. */
export async function publishApply(values: ApplySettings): Promise<PublishResult> {
  const { token, owner, repo, branch } = ghConfig();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${SITE_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    let sha = '';
    let data: any = {};
    if (head.status === 200) {
      const meta = await head.json();
      sha = typeof meta?.sha === 'string' ? meta.sha : '';
      if (typeof meta?.content === 'string') {
        try {
          data = JSON.parse(fromBase64Utf8(meta.content)) || {};
        } catch {
          data = {};
        }
      }
    } else if (head.status === 401) {
      return { ok: false, message: 'التوكن غلط أو منتهي.' };
    } else if (head.status === 403) {
      return { ok: false, message: 'التوكن ملوش صلاحية Contents: Read and write.' };
    }
    data.apply = { ...(data.apply || {}), ...values };
    const putBody: Record<string, unknown> = {
      message: 'تحديث حالة التقديم من لوحة الإدارة',
      content: toBase64(JSON.stringify(data, null, 2)),
      branch,
    };
    if (sha) putBody.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (!put.ok) return { ok: false, message: `فشل النشر (كود ${put.status}).` };
    const done = await put.json().catch(() => null);
    const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
    return { ok: true, message: commit ? `اتنشر. الكوميت ${commit}. الموقع بيتبني خلال دقيقة.` : 'اتنشر.' };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}

/** تعديل جزئي لملف site.json: بيدمج المفاتيح الجديدة جوه الملف المنشور من غير ما يمسح غيره. */
export async function publishSitePatch(patch: Record<string, unknown>): Promise<PublishResult> {
  const { token, owner, repo, branch } = ghConfig();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${SITE_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    let sha = '';
    let data: Record<string, any> = {};
    if (head.status === 200) {
      const meta = await head.json();
      sha = typeof meta?.sha === 'string' ? meta.sha : '';
      if (typeof meta?.content === 'string') {
        try {
          data = JSON.parse(fromBase64Utf8(meta.content)) || {};
        } catch {
          data = {};
        }
      }
    } else if (head.status === 401) {
      return { ok: false, message: 'التوكن غلط أو منتهي.' };
    } else if (head.status === 403) {
      return { ok: false, message: 'التوكن ملوش صلاحية Contents: Read and write.' };
    }
    for (const [key, value] of Object.entries(patch)) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        data[key] = { ...(data[key] || {}), ...(value as Record<string, unknown>) };
      } else {
        data[key] = value;
      }
    }
    const putBody: Record<string, unknown> = {
      message: 'تحديث نصوص الواجهة من لوحة الإدارة',
      content: toBase64(JSON.stringify(data, null, 2)),
      branch,
    };
    if (sha) putBody.sha = sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (!put.ok) return { ok: false, message: `فشل النشر (كود ${put.status}).` };
    const done = await put.json().catch(() => null);
    const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
    return { ok: true, message: commit ? `اتنشر. الكوميت ${commit}. الموقع بيتبني خلال دقيقة.` : 'اتنشر.' };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}

/* ---------- ألقاب القيادة: بتتكتب في المصدر نفسه ---------- */
const ROLES_PATH = 'src/data/roles.ts';

/** بيغيّر اللقبين في src/data/roles.ts ويسيب باقي الملف زي ما هو. */
export async function publishRoles(labels: { head: string; vice: string }): Promise<PublishResult> {
  const { token, owner, repo, branch } = ghConfig();
  if (!token) return { ok: false, message: 'محتاج التوكن الأول من تاب «النصوص».' };
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${ROLES_PATH}`;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const clean = (v: string) => v.replace(/\\/g, '').replace(/'/g, '').trim();
  try {
    const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
    if (head.status === 401) return { ok: false, message: 'التوكن غلط أو منتهي.' };
    if (head.status === 403) return { ok: false, message: 'التوكن ملوش صلاحية Contents.' };
    if (head.status !== 200) return { ok: false, message: 'مش لاقي ملف الأدوار في الريبو.' };
    const meta = await head.json();
    const text = fromBase64Utf8(String(meta.content || ''));
    const next = text
      .replace(/head:\s*'[^']*'/, `head: '${clean(labels.head)}'`)
      .replace(/vice:\s*'[^']*'/, `vice: '${clean(labels.vice)}'`);
    if (next === text) return { ok: false, message: 'مفيش تغيير في الألقاب.' };
    const putBody: Record<string, unknown> = { message: 'ألقاب القيادة من لوحة الإدارة', content: toBase64(next), branch };
    if (typeof meta.sha === 'string') putBody.sha = meta.sha;
    const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(putBody) });
    if (!put.ok) return { ok: false, message: `فشل النشر (كود ${put.status}).` };
    const done = await put.json().catch(() => null);
    const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
    return { ok: true, message: commit ? `اتنشرت الألقاب. الكوميت ${commit}.` : 'اتنشرت الألقاب.' };
  } catch {
    return { ok: false, message: 'مش قادر أوصل GitHub من المتصفح ده.' };
  }
}

/* ---------- كلمة مرور اللوحة ---------- */
const AUTH_PATH = 'public/data/admin-auth.json';

/** يقرا هاش كلمة المرور المنشور. لو الملف مش موجود بيرجع null والبوابة بتستخدم الهاش المدمج. */
export async function fetchPassHash(): Promise<string | null> {
  try {
    const raw = document.documentElement.dataset.base || '/';
    const base = raw.endsWith('/') ? raw : `${raw}/`;
    const res = await fetch(`${base}data/admin-auth.json`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.hash === 'string' && /^[0-9a-f]{64}$/.test(data.hash) ? data.hash : null;
  } catch {
    return null;
  }
}

/** بينشر هاش جديد لكلمة المرور بنفس التوكن وبنفس مسار النشر. */
export async function publishPassHash(hash: string): Promise<PublishResult> {
  if (!/^[0-9a-f]{64}$/.test(hash)) return { ok: false, message: 'الهاش مش صالح.' };
  const res = await ghPut(AUTH_PATH, toBase64(JSON.stringify({ hash }, null, 2)), 'تغيير كلمة مرور لوحة الإدارة');
  if (!res.ok) return res;
  return { ok: true, message: 'اتغيرت كلمة المرور. هتشتغل من أول دخول جاي بعد ما الموقع يتبني (دقيقة تقريبًا).' };
}
