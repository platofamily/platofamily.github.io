/* يرسم «لمحة الأجيال» و«القيادات والأجيال» من ملف البيانات المنشور أو من المعاينة. */
import { resolveSiteData, type Generation } from './site-data';
import { roles } from '../data/roles';

/* السنوات بتترسم هنا في المتصفح، فبنحوّل أرقامها لعربي-هندي هنا (arify بيشتغل على البيلد بس) */
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const ar = (v: string) => String(v || '').replace(/[0-9]/g, (d) => AR_DIGITS[+d]);

const yearHtml = (g: any) =>
  g.yearTo
    ? `<span class="yrs" dir="ltr"><bdi>${esc(ar(g.yearFrom))}</bdi><span class="yrs__waw">–</span><bdi>${esc(ar(g.yearTo))}</bdi></span>`
    : `<bdi>${esc(ar(g.yearFrom || ''))}</bdi>`;

const esc = (s: string) =>
  (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function renderGenerations() {
  const list = document.querySelector('#timeline .lin');
  const headYear = document.querySelector('.shelf-hero__year');
  const headNames = document.querySelector('.shelf-hero__names');
  if (!list) return;

  const { data, preview } = await resolveSiteData();
  const gens: Generation[] = (data.generations || []).filter((g) => g && (g.yearFrom || g.head));
  if (!gens.length) return;
  const rows = [...gens].reverse();

  if (list) {
    /* نفس قاعدة الإطار: اللي كان نائب بقى مقرر في الجيل اللي بعده */
    const passes = (i: number) => i + 1 < rows.length && rows[i].head === rows[i + 1].vice;
    list.innerHTML = rows
      .map(
        (g, i) =>
          `<li class="lin__row${g.current ? ' is-current' : ''}${passes(i) ? ' is-pass' : ''}${i === rows.length - 1 ? ' is-base' : ''}"><span class="lin__node" aria-hidden="true"></span><span class="lin__year">${yearHtml(
            g
          )}</span><span class="lin__person">${i === rows.length - 1 ? '<span class="lin__base">الأساس</span>' : ''}<b>${esc(g.head)}</b><small>${roles.head}</small></span><span class="lin__person lin__person--vice"><b>${esc(
            g.vice
          )}</b><small>${roles.vice}</small></span>${passes(i) ? '<span class="lin__pass">بقى مقرر</span>' : ''}</li>`
      )
      .join('');
  }

  const current = gens.find((g) => g.current) || gens[gens.length - 1];
  if (current && headYear && headNames) {
    headYear.innerHTML = yearHtml(current);
    headNames.textContent = `${current.head} — ${current.vice}`;
  }

  if (preview) {
    const bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.textContent = 'معاينة — التعديلات دي لسه مش منشورة';
    document.body.appendChild(bar);
    document.body.classList.add('is-preview');
  }
}

void renderGenerations();
