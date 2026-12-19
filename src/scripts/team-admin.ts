/* محرّر «الأجيال» في لوحة الإدارة: يقرا public/data/team.json وينشره على GitHub. */

type Generation = { id: string; year: string; head: string; vice: string; current?: boolean };
type Team = { generations: Generation[]; members: { id: string; name: string; role: string }[] };

const TOKEN_KEY = 'plato-admin-token';
const SETTINGS_KEY = 'plato-apps';
const FILE_PATH = 'public/data/team.json';

const lsGet = (k: string) => {
  try {
    return localStorage.getItem(k) || '';
  } catch {
    return '';
  }
};

export function teamEditor() {
  const rowsEl = document.getElementById('team-rows');
  const statusEl = document.getElementById('team-status');
  if (!rowsEl) return;

  const raw = document.documentElement.dataset.base || '/';
  const BASE = raw.endsWith('/') ? raw : `${raw}/`;

  let team: Team = { generations: [], members: [] };

  const say = (msg: string, state: '' | 'ok' | 'err' = '') => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    if (state) statusEl.dataset.state = state;
    else delete statusEl.dataset.state;
  };

  const uid = () => `g${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;

  function field(g: Generation, label: string, key: 'year' | 'head' | 'vice', dir = 'auto') {
    const lab = document.createElement('label');
    lab.className = 'admin__field admin__field--row';
    const span = document.createElement('span');
    span.textContent = label;
    const input = document.createElement('input');
    input.type = 'text';
    input.dir = dir;
    input.value = g[key] || '';
    input.addEventListener('input', () => {
      (g as any)[key] = input.value;
    });
    lab.appendChild(span);
    lab.appendChild(input);
    return lab;
  }

  function row(g: Generation, i: number) {
    const wrap = document.createElement('div');
    wrap.className = 'admin__row';
    wrap.dataset.id = g.id;
    wrap.appendChild(field(g, 'السنة', 'year', 'ltr'));
    wrap.appendChild(field(g, 'مقرر الأسرة', 'head'));
    wrap.appendChild(field(g, 'نائب مقرر الأسرة', 'vice'));

    const tools = document.createElement('div');
    tools.className = 'admin__rowtools';

    const cur = document.createElement('label');
    cur.className = 'admin__check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = !!g.current;
    box.addEventListener('change', () => {
      g.current = box.checked;
      if (box.checked) team.generations.forEach((other) => { if (other.id !== g.id) other.current = false; });
      render();
    });
    const curTxt = document.createElement('span');
    curTxt.textContent = 'الجيل الحالي';
    cur.appendChild(box);
    cur.appendChild(curTxt);

    const up = document.createElement('button');
    up.type = 'button';
    up.className = 'btn btn--ghost admin__mini';
    up.textContent = '↑';
    up.disabled = i === 0;
    up.addEventListener('click', () => {
      const j = team.generations.findIndex((x) => x.id === g.id);
      if (j > 0) {
        [team.generations[j - 1], team.generations[j]] = [team.generations[j], team.generations[j - 1]];
        render();
      }
    });

    const down = document.createElement('button');
    down.type = 'button';
    down.className = 'btn btn--ghost admin__mini';
    down.textContent = '↓';
    down.disabled = i === team.generations.length - 1;
    down.addEventListener('click', () => {
      const j = team.generations.findIndex((x) => x.id === g.id);
      if (j >= 0 && j < team.generations.length - 1) {
        [team.generations[j + 1], team.generations[j]] = [team.generations[j], team.generations[j + 1]];
        render();
      }
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn--ghost admin__mini admin__mini--del';
    del.textContent = 'حذف';
    del.addEventListener('click', () => {
      team.generations = team.generations.filter((x) => x.id !== g.id);
      render();
    });

    tools.appendChild(cur);
    tools.appendChild(up);
    tools.appendChild(down);
    tools.appendChild(del);
    wrap.appendChild(tools);
    return wrap;
  }

  function render() {
    if (!rowsEl) return;
    rowsEl.innerHTML = '';
    if (!team.generations.length) {
      rowsEl.innerHTML = '<p class="admin__status">مفيش أجيال. اضغط «إضافة جيل».</p>';
      return;
    }
    const head = document.createElement('div');
    head.className = 'admin__rowhead';
    ['السنة', 'مقرر الأسرة', 'نائب مقرر الأسرة', 'ترتيب'].forEach((t) => {
      const sp = document.createElement('span');
      sp.textContent = t;
      head.appendChild(sp);
    });
    rowsEl.appendChild(head);
    team.generations.forEach((g, i) => rowsEl.appendChild(row(g, i)));
  }

  async function load(force = false) {
    if (force || !team.generations.length) {
      rowsEl.innerHTML = '<p class="admin__status">جاري التحميل…</p>';
      try {
        const res = await fetch(`${BASE}data/team.json`, { cache: 'no-cache' });
        const data = await res.json();
        team = {
          generations: Array.isArray(data.generations) ? data.generations : [],
          members: Array.isArray(data.members) ? data.members : [],
        };
      } catch {
        say('تعذّر تحميل ملف الأجيال.', 'err');
        team = { generations: [], members: [] };
      }
    }
    render();
  }

  async function push() {
    const token = lsGet(TOKEN_KEY).trim();
    if (!token) {
      say('محتاج التوكن الأول من تاب «المحتوى».', 'err');
      return;
    }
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
    const body = JSON.stringify({ generations: team.generations, members: team.members }, null, 2);
    const bytes = new TextEncoder().encode(body);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
    const content = btoa(bin);

    say('بننشر على GitHub…');
    try {
      const head = await fetch(`${api}?ref=${encodeURIComponent(branch)}`, { headers, cache: 'no-store' });
      let sha = '';
      if (head.status === 200) {
        const meta = await head.json();
        sha = typeof meta?.sha === 'string' ? meta.sha : '';
      } else if (head.status === 401) {
        say('التوكن غلط أو منتهي.', 'err');
        return;
      } else if (head.status === 403) {
        say('التوكن ملوش صلاحية Contents: Read and write على الريبو.', 'err');
        return;
      }
      const payload: Record<string, unknown> = {
        message: 'تحديث الأجيال من لوحة الإدارة',
        content,
        branch,
      };
      if (sha) payload.sha = sha;
      const put = await fetch(api, { method: 'PUT', headers, body: JSON.stringify(payload) });
      if (put.ok) {
        const done = await put.json().catch(() => null);
        const commit = typeof done?.commit?.sha === 'string' ? done.commit.sha.slice(0, 7) : '';
        say(commit ? `اتنشر. الكوميت ${commit}. الموقع بيتبني خلال دقيقة تقريبًا.` : 'اتنشر.', 'ok');
        return;
      }
      say(`فشل النشر (كود ${put.status}). جرّب تاني.`, 'err');
    } catch {
      say('مش قادر أوصل GitHub من المتصفح ده.', 'err');
    }
  }

  document.getElementById('team-add')?.addEventListener('click', () => {
    team.generations.push({ id: uid(), year: '', head: '', vice: '' });
    render();
  });
  document.getElementById('team-reload')?.addEventListener('click', () => void load(true));
  document.getElementById('team-push')?.addEventListener('click', () => void push());
  window.addEventListener('plato:team-open', () => void load());

  void load();
}
