// Audio do Filosofia Viva: narracao (voz do navegador) e musica ambiente propria.
// Sem dependencias externas. Tudo controlado pelo usuario.

const MUSIC_KEY = 'filosofia_music_on';
const VOL_KEY = 'filosofia_music_vol';

let musicEl = null;
let voices = [];
let activeToken = null;
let seq = 0;
const listeners = new Set();

function emit() {
  const t = activeToken;
  listeners.forEach((l) => { try { l(t); } catch (_) {} });
}

export function onSpeechChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

// ---------- Narracao ----------
export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

function loadVoices() {
  if (!speechSupported()) return [];
  const v = window.speechSynthesis.getVoices() || [];
  if (v.length) voices = v;
  return voices;
}

if (typeof window !== 'undefined' && speechSupported()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function pickVoice() {
  const list = loadVoices();
  if (!list.length) return null;
  const pt = list.filter((x) => /^pt/i.test(x.lang || ''));
  return pt.find((x) => /pt[-_]br/i.test(x.lang)) || pt[0] || list.find((x) => /portugu/i.test(x.name)) || null;
}

export function speak(text, { onEnd } = {}) {
  if (!speechSupported() || !text) return null;
  window.speechSynthesis.cancel();
  const token = ++seq;
  activeToken = token;
  const u = new window.SpeechSynthesisUtterance(String(text));
  u.lang = 'pt-BR';
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang || 'pt-BR'; }
  u.rate = 0.98;
  u.pitch = 1.0;
  u.volume = 1.0;
  u.onend = () => { if (activeToken === token) activeToken = null; emit(); onEnd && onEnd(); };
  u.onerror = () => { if (activeToken === token) activeToken = null; emit(); onEnd && onEnd(); };
  window.speechSynthesis.speak(u);
  emit();
  return token;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
  activeToken = null;
  emit();
}

export function getActiveToken() {
  return activeToken;
}

// ---------- Musica ----------
export function getMusic() {
  if (typeof window === 'undefined') return null;
  if (!musicEl) {
    musicEl = new Audio('/audio/ambient.wav');
    musicEl.loop = true;
    musicEl.preload = 'auto';
    let vol = 0.35;
    try { const s = localStorage.getItem(VOL_KEY); if (s != null) vol = Number(s); } catch (_) {}
    musicEl.volume = isFinite(vol) ? vol : 0.35;
  }
  return musicEl;
}

export function musicPreferred() {
  try { return localStorage.getItem(MUSIC_KEY) === '1'; } catch (_) { return false; }
}

export function playMusic() {
  const m = getMusic();
  if (!m) return;
  m.play().then(() => { try { localStorage.setItem(MUSIC_KEY, '1'); } catch (_) {} }).catch(() => {});
}

export function pauseMusic() {
  const m = getMusic();
  if (m) m.pause();
}

export function setMusicEnabled(on) {
  if (on) {
    playMusic();
  } else {
    pauseMusic();
    try { localStorage.setItem(MUSIC_KEY, '0'); } catch (_) {}
  }
}

export function getMusicVolume() {
  const m = getMusic();
  return m ? m.volume : 0.35;
}

export function setMusicVolume(v) {
  const m = getMusic();
  if (m) m.volume = v;
  try { localStorage.setItem(VOL_KEY, String(v)); } catch (_) {}
}
