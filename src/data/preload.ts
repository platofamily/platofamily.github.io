/* إعدادات شاشة الدخول: بتتقرأ وقت البناء من public/data/site.json */
import fs from 'node:fs';
import path from 'node:path';

const FILE = path.join(process.cwd(), 'public', 'data', 'site.json');

export function loadPreload(): { gate: boolean; gateLabel: string } {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))?.preload || {};
    return {
      gate: raw.gate === true,
      gateLabel: typeof raw.gateLabel === 'string' && raw.gateLabel.trim() ? raw.gateLabel.trim() : 'ادخل',
    };
  } catch {
    return { gate: false, gateLabel: 'ادخل' };
  }
}
