// بيانات الأجيال والأعضاء — ملف واحد بيقراه البناء ولوحة الإدارة.
// المصدر: public/data/team.json (نفس الملف اللي اللوحة بتكتبه على GitHub).
import fs from 'node:fs';
import path from 'node:path';

export type Generation = { id: string; yearFrom: string; yearTo?: string; head: string; vice: string; current?: boolean };
export type Member = { id: string; name: string; role: string };
export type TeamData = { generations: Generation[]; members: Member[] };

const FILE = path.join(process.cwd(), 'public', 'data', 'team.json');

function load(): TeamData {
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    const data = JSON.parse(raw);
    return {
      generations: Array.isArray(data.generations) ? data.generations : [],
      members: Array.isArray(data.members) ? data.members : [],
    };
  } catch {
    return { generations: [], members: [] };
  }
}

const data = load();

export const teamGenerations: Generation[] = data.generations;
export const teamMembers: Member[] = data.members;
export const teamData: TeamData = data;
