// Cliente local do Filosofia Viva (substitui o SDK do base44).
// Fala apenas com o backend proprio da DCG, no mesmo dominio (/api).
// Mantem a mesma superficie que o app ja usava: base44.auth, base44.entities,
// base44.integrations.Core e base44.appLogs.

const API = (import.meta.env && import.meta.env.VITE_API_BASE_URL) || '';
const TOKEN_KEY = 'filosofia_viva_token';

function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'dev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
}

function getToken() {
  if (typeof localStorage === 'undefined') return null;
  let t = localStorage.getItem(TOKEN_KEY);
  if (!t) {
    t = uuid();
    localStorage.setItem(TOKEN_KEY, t);
  }
  return t;
}

async function request(path, { method = 'GET', body, raw = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = 'Bearer ' + token;
  let payload;
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(API + path, { method, headers, body: payload });
  const text = await res.text();
  let data = null;
  if (text) { try { data = JSON.parse(text); } catch (_) { data = text; } }
  if (!res.ok) {
    const err = new Error((data && data.error) || res.statusText || 'erro de rede');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return raw ? data : data;
}

function makeEntity(name) {
  return {
    async list(order, limit) {
      const qs = new URLSearchParams();
      if (order) qs.set('sort', order);
      if (limit) qs.set('limit', String(limit));
      const q = qs.toString();
      const out = await request(`/api/entities/${name}${q ? '?' + q : ''}`);
      return Array.isArray(out) ? out : [];
    },
    async filter(query, options = {}) {
      const out = await request(`/api/entities/${name}/filter`, {
        method: 'POST',
        body: { query, sort: options.sort, limit: options.limit, skip: options.skip },
      });
      // O app usa o retorno como array e, em um ponto, como { items }.
      const arr = Array.isArray(out) ? out : (out && out.items) || [];
      arr.items = arr;
      return arr;
    },
    async create(data) {
      return request(`/api/entities/${name}`, { method: 'POST', body: { data } });
    },
    async update(id, data) {
      return request(`/api/entities/${name}/${encodeURIComponent(id)}`, { method: 'PUT', body: { data } });
    },
    async delete(id) {
      return request(`/api/entities/${name}/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}

const entityCache = {};
const entities = new Proxy({}, {
  get(_t, prop) {
    if (typeof prop !== 'string') return undefined;
    if (!entityCache[prop]) entityCache[prop] = makeEntity(prop);
    return entityCache[prop];
  },
});

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

const Core = {
  async InvokeLLM(params = {}) {
    const out = await request('/api/integrations/llm', { method: 'POST', body: params });
    return out && Object.prototype.hasOwnProperty.call(out, 'result') ? out.result : out;
  },
  async GenerateImage({ prompt } = {}) {
    return request('/api/integrations/image', { method: 'POST', body: { prompt } });
  },
  async UploadPublicFile({ file } = {}) {
    const data = await fileToBase64(file);
    return request('/api/integrations/upload', {
      method: 'POST',
      body: { name: file.name, type: file.type, data },
    });
  },
  async SendEmail(params = {}) {
    return request('/api/integrations/email', { method: 'POST', body: params });
  },
  async SendSMS(params = {}) {
    return request('/api/integrations/sms', { method: 'POST', body: params });
  },
  async ExtractDataFromUploadedFile(params = {}) {
    return request('/api/integrations/llm', {
      method: 'POST',
      body: { prompt: 'Extraia os dados do arquivo anexado e responda em JSON.', ...params },
    });
  },
};
Core.UploadFile = Core.UploadPublicFile;

const auth = {
  async me() {
    try {
      return await request('/api/auth/me');
    } catch (e) {
      if (e && (e.status === 401 || e.status === 403)) return null;
      throw e;
    }
  },
  async isAuthenticated() {
    const u = await auth.me().catch(() => null);
    return !!u;
  },
  logout() {
    try { localStorage.removeItem(TOKEN_KEY); } catch (_) {}
  },
  redirectToLogin() {
    // Sem tela de login: a identidade e do dispositivo. Nada a redirecionar.
    return undefined;
  },
};

export const base44 = {
  auth,
  entities,
  integrations: { Core },
  appLogs: {
    async logUserInApp() { return { ok: true }; },
  },
};

export default base44;
