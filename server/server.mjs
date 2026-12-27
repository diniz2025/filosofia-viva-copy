// Filosofia Viva — backend proprio da DCG (substitui o base44).
// Node puro (http + node:sqlite). Sem dependencias externas.
// Responsabilidades: identidade do dispositivo, CRUD de entidades,
// ponte de IA (OpenRouter) e upload de arquivos.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = Number(process.env.PORT || 3210);
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = process.env.FILO_DATA_DIR || '/opt/dcg/filosofia-viva-api';
const UPLOAD_DIR = path.join(ROOT, 'uploads');
const DB_FILE = path.join(ROOT, 'data.sqlite');
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = process.env.FILO_MODELO || 'deepseek/deepseek-v4.1-flash';
const IMAGE_MODEL = process.env.FILO_IMAGE_MODEL || 'openrouter/auto';
const KEY = process.env.OPENROUTER_API_KEY || '';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT,
    full_name TEXT,
    role TEXT DEFAULT 'user',
    created_date TEXT
  );
  CREATE TABLE IF NOT EXISTS entities (
    name TEXT NOT NULL,
    id TEXT NOT NULL,
    user_id TEXT,
    data TEXT NOT NULL,
    created_date TEXT,
    updated_date TEXT,
    PRIMARY KEY (name, id)
  );
  CREATE INDEX IF NOT EXISTS idx_entities_user ON entities(name, user_id, created_date);
`);

const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

// ---------- helpers HTTP ----------
function send(res, status, body, headers = {}) {
  const payload = body === undefined ? '' : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    ...headers,
  });
  res.end(payload);
}
function readJson(req, limit = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (d) => {
      raw += d;
      if (raw.length > limit) { reject(new Error('payload grande demais')); req.destroy(); }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch (e) { reject(new Error('json invalido')); }
    });
    req.on('error', reject);
  });
}

// ---------- usuarios (identidade por dispositivo) ----------
function ensureUser(token) {
  if (!token || typeof token !== 'string' || token.length < 8) return null;
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(token);
  if (row) return row;
  const user = { id: token, email: null, full_name: 'Visitante', role: 'user', created_date: now() };
  db.prepare('INSERT INTO users (id, email, full_name, role, created_date) VALUES (?,?,?,?,?)')
    .run(user.id, user.email, user.full_name, user.role, user.created_date);
  return user;
}
function publicUser(u) {
  return { id: u.id, email: u.email, full_name: u.full_name, role: u.role, created_date: u.created_date };
}
function tokenFrom(req) {
  const h = req.headers['authorization'] || '';
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : null;
}

// ---------- entidades ----------
function rowToObj(r) {
  const data = JSON.parse(r.data);
  return { ...data, id: r.id, created_date: r.created_date, updated_date: r.updated_date };
}
function sortRows(rows, order) {
  if (!order) return rows;
  const desc = String(order).startsWith('-');
  const key = String(order).replace(/^-/, '');
  return rows.sort((a, b) => {
    const va = a[key], vb = b[key];
    if (va === vb) return 0;
    const r = va > vb ? 1 : -1;
    return desc ? -r : r;
  });
}
function listEntities(name, userId, { query = {}, sort, limit, skip } = {}) {
  const rows = db.prepare('SELECT * FROM entities WHERE name = ? AND user_id = ?').all(name, userId);
  let objs = rows.map(rowToObj);
  for (const [k, v] of Object.entries(query || {})) {
    objs = objs.filter((o) => o[k] === v);
  }
  objs = sortRows(objs, sort);
  if (skip) objs = objs.slice(Number(skip));
  if (limit) objs = objs.slice(0, Number(limit));
  return objs;
}
function getEntity(name, id, userId) {
  const r = db.prepare('SELECT * FROM entities WHERE name = ? AND id = ?').get(name, id);
  if (!r || r.user_id !== userId) return null;
  return rowToObj(r);
}
function createEntity(name, userId, data) {
  const id = data.id || uid();
  const created = now();
  const obj = { ...data, id };
  delete obj.created_date; delete obj.updated_date;
  db.prepare('INSERT INTO entities (name, id, user_id, data, created_date, updated_date) VALUES (?,?,?,?,?,?)')
    .run(name, id, userId, JSON.stringify(obj), created, created);
  return { ...obj, created_date: created, updated_date: created };
}
function updateEntity(name, id, userId, patch) {
  const cur = getEntity(name, id, userId);
  if (!cur) return null;
  const merged = { ...cur, ...patch, id };
  delete merged.created_date; delete merged.updated_date;
  const updated = now();
  db.prepare('UPDATE entities SET data = ?, updated_date = ? WHERE name = ? AND id = ?')
    .run(JSON.stringify(merged), updated, name, id);
  return { ...merged, created_date: cur.created_date, updated_date: updated };
}
function deleteEntity(name, id, userId) {
  const cur = getEntity(name, id, userId);
  if (!cur) return false;
  db.prepare('DELETE FROM entities WHERE name = ? AND id = ?').run(name, id);
  return true;
}

// ---------- IA ----------
function extractJson(text) {
  if (typeof text !== 'string') return text;
  let t = text.trim();
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(t);
  if (fence) t = fence[1].trim();
  try { return JSON.parse(t); } catch (_) {}
  const first = t.search(/[[{]/);
  const lastObj = t.lastIndexOf('}');
  const lastArr = t.lastIndexOf(']');
  const last = Math.max(lastObj, lastArr);
  if (first >= 0 && last > first) {
    try { return JSON.parse(t.slice(first, last + 1)); } catch (_) {}
  }
  return null;
}
async function callLLM({ prompt, response_json_schema, add_context_from_internet, temperature }) {
  if (!KEY) throw new Error('sem chave de IA configurada');
  const messages = [];
  if (response_json_schema) {
    messages.push({
      role: 'system',
      content: 'Voce responde SEMPRE em portugues do Brasil e SEMPRE com um unico objeto JSON valido, sem texto fora do JSON e sem cercas de codigo. O JSON deve seguir exatamente o schema pedido pelo usuario.',
    });
  }
  messages.push({ role: 'user', content: String(prompt || '') });
  const body = {
    model: MODEL,
    messages,
    temperature: typeof temperature === 'number' ? temperature : 0.7,
    max_tokens: 8000,
  };
  if (response_json_schema) {
    body.response_format = { type: 'json_object' };
    body.messages[1] = {
      role: 'user',
      content: `${prompt}\n\nResponda apenas com JSON valido que siga este schema:\n${JSON.stringify(response_json_schema)}`,
    };
  }
  if (add_context_from_internet) body.plugins = [{ id: 'web', max_results: 5 }];

  const r = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', 'X-Title': 'Filosofia Viva DCG' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180000),
  });
  const txt = await r.text();
  if (!r.ok) throw new Error(`openrouter ${r.status}: ${txt.slice(0, 200)}`);
  const j = JSON.parse(txt);
  const msg = j.choices?.[0]?.message || {};
  let content = msg.content;
  if (Array.isArray(content)) content = content.map((p) => (typeof p === 'string' ? p : p.text || '')).join('\n');
  if (content == null) content = msg.reasoning || '';
  if (response_json_schema) {
    const parsed = extractJson(content);
    if (parsed && typeof parsed === 'object') return parsed;
    throw new Error('a IA nao retornou JSON valido');
  }
  return typeof content === 'string' ? content : String(content ?? '');
}

function svgPlaceholder(prompt) {
  const label = String(prompt || 'conceito filosofico').slice(0, 60).replace(/[<>&]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1565A8"/><stop offset="1" stop-color="#D97638"/></linearGradient></defs><rect width="1024" height="768" fill="url(#g)"/><text x="512" y="370" font-family="Georgia,serif" font-size="46" fill="#fff" text-anchor="middle">Filosofia Viva</text><text x="512" y="430" font-family="Georgia,serif" font-size="26" fill="#f5efe6" text-anchor="middle">${label}</text></svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}

async function generateImage(prompt) {
  // 1) tenta o modelo de imagem do OpenRouter
  if (KEY) {
    try {
      const r = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', 'X-Title': 'Filosofia Viva DCG' },
        body: JSON.stringify({
          model: IMAGE_MODEL,
          messages: [{ role: 'user', content: `Gere uma ilustracao artistica e limpa para: ${prompt}` }],
          modalities: ['image', 'text'],
          max_tokens: 1000,
        }),
        signal: AbortSignal.timeout(120000),
      });
      const j = await r.json();
      const img = j.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      if (img) return img;
    } catch (_) { /* segue para fallback */ }
  }
  // 2) fallback: serviço publico de geracao de imagem
  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=768&nologo=true`;
    const r = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (r.ok) {
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length > 1000) {
        const fname = `img-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.jpg`;
        fs.writeFileSync(path.join(UPLOAD_DIR, fname), buf);
        return `/uploads/${fname}`;
      }
    }
  } catch (_) {}
  // 3) ultimo recurso: placeholder local
  return svgPlaceholder(prompt);
}

function saveBase64File(name, type, b64) {
  const clean = String(name || 'arquivo').replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  const ext = path.extname(clean) || '';
  const fname = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const buf = Buffer.from(String(b64 || '').replace(/^data:[^,]+,/, ''), 'base64');
  fs.writeFileSync(path.join(UPLOAD_DIR, fname), buf);
  return `/uploads/${fname}`;
}

// ---------- servidor ----------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;

  if (req.method === 'OPTIONS') return send(res, 204, undefined);

  try {
    if (p === '/api/health') return send(res, 200, { ok: true, model: MODEL, service: 'filosofia-viva-api' });

    // uploads
    if (req.method === 'GET' && p.startsWith('/uploads/')) {
      const f = path.join(UPLOAD_DIR, path.basename(p));
      if (!fs.existsSync(f)) return send(res, 404, { error: 'nao encontrado' });
      const ext = path.extname(f).toLowerCase();
      const ctype = ext === '.png' ? 'image/png' : ext === '.svg' ? 'image/svg+xml' : ext === '.webp' ? 'image/webp' : ext === '.gif' ? 'image/gif' : ext === '.pdf' ? 'application/pdf' : 'image/jpeg';
      res.writeHead(200, { 'Content-Type': ctype, 'Cache-Control': 'public, max-age=31536000' });
      return fs.createReadStream(f).pipe(res);
    }

    // identidade
    if (p === '/api/auth/me' && req.method === 'GET') {
      const u = ensureUser(tokenFrom(req));
      if (!u) return send(res, 401, { error: 'sem identidade' });
      return send(res, 200, publicUser(u));
    }

    const user = ensureUser(tokenFrom(req));
    if (!user) return send(res, 401, { error: 'sem identidade' });

    // entidades
    let m = /^\/api\/entities\/([A-Za-z0-9_]+)$/.exec(p);
    if (m && req.method === 'GET') {
      const list = listEntities(m[1], user.id, { sort: url.searchParams.get('sort'), limit: url.searchParams.get('limit'), skip: url.searchParams.get('skip') });
      return send(res, 200, list);
    }
    if (m && req.method === 'POST') {
      const body = await readJson(req);
      return send(res, 200, createEntity(m[1], user.id, body.data ?? body));
    }
    let m2 = /^\/api\/entities\/([A-Za-z0-9_]+)\/filter$/.exec(p);
    if (m2 && req.method === 'POST') {
      const body = await readJson(req);
      const items = listEntities(m2[1], user.id, { query: body.query || {}, sort: body.sort, limit: body.limit, skip: body.skip });
      return send(res, 200, items);
    }
    let m3 = /^\/api\/entities\/([A-Za-z0-9_]+)\/([A-Za-z0-9_-]+)$/.exec(p);
    if (m3 && req.method === 'PUT') {
      const body = await readJson(req);
      const out = updateEntity(m3[1], m3[2], user.id, body.data ?? body);
      if (!out) return send(res, 404, { error: 'nao encontrado' });
      return send(res, 200, out);
    }
    if (m3 && req.method === 'DELETE') {
      const ok = deleteEntity(m3[1], m3[2], user.id);
      return send(res, 200, { ok });
    }

    // integracoes
    if (p === '/api/integrations/llm' && req.method === 'POST') {
      const body = await readJson(req);
      const out = await callLLM(body);
      return send(res, 200, { result: out });
    }
    if (p === '/api/integrations/image' && req.method === 'POST') {
      const body = await readJson(req);
      const urlOut = await generateImage(body.prompt || 'conceito filosofico');
      return send(res, 200, { url: urlOut });
    }
    if (p === '/api/integrations/upload' && req.method === 'POST') {
      const body = await readJson(req);
      const fileUrl = saveBase64File(body.name, body.type, body.data);
      return send(res, 200, { file_url: fileUrl });
    }
    if (p === '/api/integrations/email' && req.method === 'POST') return send(res, 200, { ok: true, note: 'email nao configurado' });
    if (p === '/api/integrations/sms' && req.method === 'POST') return send(res, 200, { ok: true, note: 'sms nao configurado' });
    if (p === '/api/applogs' && req.method === 'POST') return send(res, 200, { ok: true });

    return send(res, 404, { error: 'rota inexistente', path: p });
  } catch (e) {
    console.error(now(), String(e).slice(0, 300));
    return send(res, 502, { error: String(e.message || e).slice(0, 300) });
  }
});

server.listen(PORT, HOST, () => console.log(`filosofia-viva-api em http://${HOST}:${PORT} (modelo ${MODEL})`));
