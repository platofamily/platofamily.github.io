/* حالة التقديم: بتتقرأ وقت البناء من public/data/site.json (اللي لوحة الإدارة بتنشره). */
import fs from 'node:fs';
import path from 'node:path';

export type ApplyState = 'open' | 'closed' | 'soon';
export type ApplyInfo = { state: ApplyState; openText: string; soonText: string; formUrl: string; opensAt: string; closesAt: string };

const FILE = path.join(process.cwd(), 'public', 'data', 'site.json');

export function loadApply(): ApplyInfo {
  let raw: any = {};
  try {
    raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))?.apply || {};
  } catch {
    raw = {};
  }
  const state = raw.state === 'open' || raw.state === 'soon' ? raw.state : 'closed';
  return {
    state,
    openText: typeof raw.openText === 'string' && raw.openText.trim() ? raw.openText : 'التقديم مفتوح حاليًا',
    soonText: typeof raw.soonText === 'string' && raw.soonText.trim() ? raw.soonText : 'التقديم سيفتح قريبًا',
    formUrl: typeof raw.formUrl === 'string' ? raw.formUrl.trim() : '',
    opensAt: typeof raw.opensAt === 'string' ? raw.opensAt : '',
    closesAt: typeof raw.closesAt === 'string' ? raw.closesAt : '',
  };
}
