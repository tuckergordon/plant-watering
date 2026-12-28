// Reads and saves check-offs in log.json on the repo's "data" branch.
// The repo is public, so everything saved here is too.
// Sign-in is Vercel Authentication, set to "All Deployments" in the project settings.
// Vercel fills in the repo's name at deploy time; GitHub redirects the old one after a rename.
const FILE = `https://api.github.com/repos/tuckergordon/${process.env.VERCEL_GIT_REPO_SLUG || 'plants'}/contents/log.json`;
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const fail = e => {
  console.error(e);
  return reply({ error: e.status === 401 || e.status === 403 || e.status === 404 ? 'github-token' : 'github' }, 502);
};

async function github(url, options = {}) {
  const r = await fetch(url, {
    ...options,
    cache: 'no-store',
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'plants' },
  });
  if (!r.ok) throw Object.assign(new Error(`GitHub answered ${r.status}`), { status: r.status });
  return r.json();
}

async function read() {
  const f = await github(`${FILE}?ref=data`);
  return { sha: f.sha, weeks: obj(JSON.parse(Buffer.from(f.content, 'base64').toString()).weeks) };
}

// Keeps only known fields, or returns null if there is nothing valid to save
function check(edits) {
  const out = {};
  for (const [k, v] of Object.entries(obj(edits))) {
    if (!/^\d{4}-\d\d-\d\d$/.test(k)) return null;
    const w = { plants: {} };
    for (const [n, s] of Object.entries(obj(obj(v).plants))) {
      if (!/^\d{1,3}$/.test(n) || !['watered', 'skipped', ''].includes(s)) return null;
      w.plants[n] = s;
    }
    if (v.note !== undefined) {
      if (typeof v.note !== 'string' || v.note.length > 20000) return null;
      w.note = v.note;
    }
    out[k] = w;
  }
  return Object.keys(out).length ? out : null;
}

// A page opened before the plants were renumbered would show and save the wrong ones, so it has to reload
const outdated = request => new URL(request.url).searchParams.get('v') !== '2';

export async function GET(request) {
  if (outdated(request)) return reply({ error: 'outdated' }, 409);
  try {
    return reply({ weeks: (await read()).weeks });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(request) {
  if (!['same-origin', null].includes(request.headers.get('sec-fetch-site'))) return reply({ error: 'forbidden' }, 403);
  if (outdated(request)) return reply({ error: 'outdated' }, 409);
  const edits = check((await request.json().catch(() => null))?.edits);
  if (!edits) return reply({ error: 'bad-request' }, 400);
  for (let tries = 0; ; tries++) {
    try {
      const { sha, weeks } = await read();
      for (const [k, e] of Object.entries(edits)) {
        const old = obj(weeks[k]);
        weeks[k] = { note: '', ...old, ...e, plants: { ...old.plants, ...e.plants } };
      }
      const sorted = Object.fromEntries(Object.entries(weeks).sort(([a], [b]) => (a < b ? -1 : 1)));
      const content = Buffer.from(JSON.stringify({ weeks: sorted }, null, 2) + '\n').toString('base64');
      await github(FILE, { method: 'PUT', body: JSON.stringify({ message: `Log plants for ${Object.keys(edits).join(', ')}`, branch: 'data', sha, content }) });
      return reply({ weeks: sorted });
    } catch (e) {
      if (e.status === 409 && tries < 3) continue; // another device saved first: reread and merge
      return fail(e);
    }
  }
}
