// RoV Academy console: page logic (was an inline <script> in index.html; external so the CSP
// can forbid inline script). Loaded as a module by index.html.
import './app.css';

// Same-origin by default; live mode needs the page and /api on one origin.
const API_BASE_URL = '';
const API_OVERRIDE_KEY = 'rov_console_api_base_url';
const PREFS_KEY = 'rov_console_prefs_v2';
const MAX_ACCOUNTS = 10;

const ICONS = {
  'home': '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  'key-round': '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  'gift': '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  'history': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  'settings': '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  'activity': '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'refresh-cw': '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  'log-in': '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
  'square': '<rect width="14" height="14" x="5" y="5" rx="2"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'check-circle': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  'sparkles': '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
  'book-open': '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  'external-link': '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'save': '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  'file-up': '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M12 12v6"/><path d="m15 15-3-3-3 3"/>',
  'copy': '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'terminal': '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'info': '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
};

const TAB_ICON_MAP = {
  home: 'home',
  login: 'key-round',
  rewards: 'gift',
  history: 'history',
  settings: 'settings',
};

function svgIcon(name, cls = 'w-4 h-4') {
  const inner = ICONS[name] || ICONS['info'];
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

function hydrateIcons() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    const name = el.getAttribute('data-icon');
    if (name && ICONS[name]) el.innerHTML = svgIcon(name, 'w-full h-full');
  });
  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    const tab = btn.getAttribute('data-nav-tab');
    const slot = btn.querySelector('.nav-icon');
    if (slot && TAB_ICON_MAP[tab]) slot.innerHTML = svgIcon(TAB_ICON_MAP[tab], 'w-5 h-5');
  });
}

// ================= PURE HELPERS =================
function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function maskUsername(username) {
  const s = String(username || '').trim();
  if (!s) return '-';
  if (s.length <= 3) return `${s[0]}••`;
  if (s.length <= 5) return `${s.slice(0, 2)}•••${s.slice(-1)}`;
  return `${s.slice(0, 3)}••••${s.slice(-2)}`;
}

function calcQuizPercent(answered, total) {
  const t = Number(total) || 0;
  const a = Number(answered) || 0;
  if (t <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((a / t) * 100)));
}

function summarizeExchangeResults(items) {
  const list = Array.isArray(items) ? items : [];
  const successCount = list.filter((x) => String(x.status || '').toUpperCase() === 'SUCCESS').length;
  return { successCount, totalCount: list.length };
}

function parseCredentialLines(rawText, dedupe = true) {
  const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const valid = [];
  const seen = new Set();
  let invalidCount = 0;
  let duplicateCount = 0;
  lines.forEach((line) => {
    // Split at the leftmost separator, so a password may contain any of them.
    let sepIdx = -1;
    for (const sep of ['|', ':', ';', '\t']) {
      const idx = line.indexOf(sep);
      if (idx > 0 && (sepIdx === -1 || idx < sepIdx)) sepIdx = idx;
    }
    if (sepIdx <= 0) { invalidCount += 1; return; }
    const username = line.slice(0, sepIdx).trim();
    const password = line.slice(sepIdx + 1).trim();
    if (!username || !password) { invalidCount += 1; return; }
    const key = username.toLowerCase();
    if (dedupe && seen.has(key)) { duplicateCount += 1; return; }
    seen.add(key);
    valid.push({ username, password });
  });
  return { valid, invalidCount, duplicateCount, totalLines: lines.length };
}

// A malformed %-escape must not throw out of a click handler.
function safeDecode(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

// Same rules as parseAccountLines in src/utils/consoleLogic.ts: keep the two in step.
function parseAccountLines(rawText) {
  const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const valid = [];
  const seen = new Set();
  lines.forEach((line, idx) => {
    let username = '';
    let token = '';
    let rest = line;
    // A | inside a callback URL is part of the URL, not a user|token separator.
    const sep = line.indexOf('|');
    const named = sep >= 0 && !/^https?:\/\/|access_token=/i.test(line.slice(0, sep));
    if (named) {
      username = line.slice(0, sep).trim();
      rest = line.slice(sep + 1).trim();
    }
    if (/^https?:\/\/|access_token=/i.test(rest)) {
      const m = rest.match(/[?&#]access_token=([^&#\s]+)/i) || rest.match(/access_token=([^&#\s]+)/i);
      if (m && m[1]) token = safeDecode(m[1]);
    } else if (named || rest.length >= 16) {
      token = rest;
    }
    if (token && token.length >= 8 && !seen.has(token)) {
      seen.add(token);
      valid.push({ username: username || `rov_tok_${idx + 1}`, token });
    }
  });
  return valid;
}

// Only this page's own origin works: the CSP blocks others, the server refuses them and the login cookie stays here.
// Returns '' for an empty value, the origin when it is this page's, or null when the URL must not be used.
function normalizeApiBase(raw) {
  const s = String(raw || '').trim().replace(/\/+$/, '');
  if (!s) return '';
  try {
    if (new URL(s).origin === location.origin) return location.origin;
  } catch {}
  return null;
}

function getActiveApiBaseUrl() {
  let saved = '';
  try { saved = localStorage.getItem(API_OVERRIDE_KEY) || ''; } catch {}
  const fromSaved = normalizeApiBase(saved);
  if (fromSaved) return fromSaved;
  return normalizeApiBase(API_BASE_URL) || '';
}

function buildApiUrl(path, overrideBase) {
  let base = getActiveApiBaseUrl();
  if (overrideBase != null) {
    base = normalizeApiBase(overrideBase);
    if (base === null) throw new Error(`API URL ต้องเป็นโฮสต์เดียวกับหน้านี้ (${location.origin})`);
  }
  return `${base}${path}`;
}

function loadPrefs() {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch { return {}; }
}
function savePrefs(patch) {
  try {
    const merged = { ...loadPrefs(), ...patch };
    localStorage.setItem(PREFS_KEY, JSON.stringify(merged));
  } catch {}
}

function formatShortThaiTime(ts) {
  const d = new Date(ts || Date.now());
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm} ${hh}:${min}`;
}

function formatClock(ts) {
  return new Date(ts || Date.now()).toLocaleTimeString('th-TH', { hour12: false });
}

function maskToken(tok) {
  const s = String(tok || '');
  if (!s) return '-';
  if (s.length <= 16) return `${s.slice(0, 4)}••••${s.slice(-4)}`;
  return `${s.slice(0, 10)}••••••••${s.slice(-6)}`;
}

// ================= STATE =================
const prefs = loadPrefs();
const state = {
  demoMode: typeof prefs.demo_mode === 'boolean' ? prefs.demo_mode : true,
  streamMode: 'demo',
  activeTab: ['home', 'login', 'rewards', 'history', 'settings'].includes(prefs.last_tab) ? prefs.last_tab : 'home',
  mainSubtab: 'status',
  resultTab: 'exchange',
  loginMode: 'single',
  historyFilter: 'ALL',
  logOpen: Boolean(prefs.log_open),
  logs: [],
  accounts: [],
  activeAccountId: '',
  quiz: {
    running: false,
    step: 3, // 1..4
    headline: 'รอทำแบบทดสอบ',
    refCode: '7df8f847',
    answered: 0,
    total: 96,
    remainingAccounts: 0,
  },
  roundSummary: {
    timestamp: '23/11 05:15',
    answeredDelta: 96,
    silverDelta: 480,
    goldDelta: 96,
    rewardsDelta: 2,
    totalSilver: 2480,
    totalGold: 596,
    answeredToday: 96,
    answeredTotal: 96,
  },
  latestExchangeResults: [],
  rewardsCatalog: [],
  rewardsConfig: {
    auto_exchange: typeof prefs.auto_exchange === 'boolean' ? prefs.auto_exchange : true,
    skip_if_insufficient: true,
    budget_silver: 2400,
    budget_gold: 500,
    selected_ids: ['rw_skin_ticket', 'rw_exp_2x_1d', 'rw_hero_box'],
  },
  history: [],
  extractedTokens: [],
  loginFetching: false,
  loginFetchProgress: null,
  captchaAlert: { required: false, message: '' },
  systemConfig: {
    concurrency: 3,
    start: '08:00',
    end: '23:00',
  },
  webhooks: {
    discord: '',
    tgToken: '',
    tgChat: '',
  },
  siteUser: null, // website account on the server (live mode)
};

let pollTimer = null;
// The server may be down only for a while (a phone killed the app that runs it, a restart): keep
// trying, and try at once when the page is shown again, so the console recovers without a reload.
const RECONNECT_MS = 5000;
const DETAILS_RETRY_MS = 30000;
let reconnectTimer = null;
let pollInFlight = false;
let quizTimer = null;
let confirmCb = null;
let jobStartInFlight = false;
// Bumped on every demo/live switch and session end; an async step that finds it changed drops its result.
let modeGen = 0;
const MAX_HISTORY = 200;
const MAX_EXTRACTED_TOKENS = 50;
const LIVE_POLL_MS = 2500;
// Live mode: the queue backend. Accounts removed on this page stay on the server.
const hiddenAccounts = new Set();
// Jobs from imports on this page: the reply has no account name, so the account is unhidden once its job is listed.
const importedJobIds = new Set();
const liveKeys = new Map();
const quizTotals = new Map();
let liveJobsSig = '';

function seedDemoData() {
  const now = Date.now();
  state.accounts = [
    {
      account_id: 'acc_demo_01',
      username: 'demo_player01',
      status: 'READY',
      selected: true,
      token: 'demo_rov_tok_7df8f847_99a1',
      updated_at: now - 120000,
      last_error: '',
    },
  ];
  state.activeAccountId = 'acc_demo_01';

  state.quiz = {
    running: false,
    step: 3,
    headline: 'รอทำแบบทดสอบ',
    refCode: '7df8f847',
    answered: 40,
    total: 96,
    remainingAccounts: 1,
  };

  state.roundSummary = {
    timestamp: '23/11 05:15',
    answeredDelta: 96,
    silverDelta: 480,
    goldDelta: 96,
    rewardsDelta: 2,
    totalSilver: 2480,
    totalGold: 596,
    answeredToday: 96,
    answeredTotal: 96,
  };

  state.latestExchangeResults = [
    { reward_id: 'rw_skin_ticket', name: 'ตั๋วสุ่มสกิน', cost: 300, currency: 'SILVER', status: 'SUCCESS' },
    { reward_id: 'rw_exp_2x_1d', name: 'บัตร EXP x2 (1 วัน)', cost: 120, currency: 'SILVER', status: 'SUCCESS' },
    { reward_id: 'rw_hero_box', name: 'กล่องสุ่มฮีโร่', cost: 200, currency: 'GOLD', status: 'INSUFFICIENT' },
  ];

  state.rewardsCatalog = [
    { reward_id: 'rw_skin_ticket', name: 'ตั๋วสุ่มสกิน', cost: 300, currency: 'SILVER', stock: 12 },
    { reward_id: 'rw_exp_2x_1d', name: 'บัตร EXP x2 (1 วัน)', cost: 120, currency: 'SILVER', stock: 30 },
    { reward_id: 'rw_hero_box', name: 'กล่องสุ่มฮีโร่', cost: 200, currency: 'GOLD', stock: 8 },
    { reward_id: 'rw_rune_box_lv3', name: 'กล่องรูนระดับ 3 (สุ่ม)', cost: 200, currency: 'SILVER', stock: 45 },
    { reward_id: 'rw_skin_coupon_50', name: 'คูปองส่วนลดสกิน 50', cost: 120, currency: 'GOLD', stock: 9 },
    { reward_id: 'rw_arcana_frag', name: 'เศษรูน Arcane x500', cost: 80, currency: 'SILVER', stock: 120 },
  ];

  state.history = [
    {
      ref: '#7df8f847',
      username: 'demo_player01',
      status: 'SUCCESS',
      timestamp: now - 300000,
      detail: 'ตอบคำถาม 96/96 · +480 Silver · +96 Gold · แลกสำเร็จ 2/3',
    },
    {
      ref: '#4ac10e92',
      username: 'demo_player01',
      status: 'SUCCESS',
      timestamp: now - 86400000,
      detail: 'ตอบคำถาม 96/96 · +480 Silver · +96 Gold · แลกสำเร็จ 3/3',
    },
    {
      ref: '#1b993d20',
      username: 'Nakroth_Smurf',
      status: 'FAILED',
      timestamp: now - 95400000,
      detail: 'CAPTCHA_REQUIRED — กรุณาล็อกอินใหม่',
    },
  ];

  state.captchaAlert = { required: false, message: '' };
  state.rewardsConfig.selected_ids = ['rw_skin_ticket', 'rw_exp_2x_1d', 'rw_hero_box'];
}

// ================= LOGGING & TOASTS =================
function addLog(level, message) {
  state.logs.push({ ts: Date.now(), level: String(level || 'INFO').toUpperCase(), message: String(message || '') });
  if (state.logs.length > 200) state.logs.shift();
  renderLogs();
}

function renderLogs() {
  const countEl = document.getElementById('live-log-count');
  const bodyEl = document.getElementById('live-log-body');
  const chevEl = document.getElementById('live-log-chevron');
  if (!countEl || !bodyEl) return;
  countEl.textContent = `${state.logs.length}`;
  bodyEl.classList.toggle('hidden', !state.logOpen);
  if (chevEl) chevEl.classList.toggle('rotate-180', state.logOpen);
  if (!state.logs.length) {
    bodyEl.innerHTML = '<div class="text-zinc-500">ยังไม่มีบันทึกการทำงาน</div>';
    return;
  }
  bodyEl.innerHTML = state.logs.slice().reverse().map((l) => {
    const cls = l.level === 'SUCCESS' ? 'text-emerald-400' : l.level === 'WARN' ? 'text-amber-300' : l.level === 'ERROR' ? 'text-red-400' : 'text-violet-300';
    return `<div class="flex gap-2 leading-relaxed"><span class="text-zinc-500 shrink-0">${escapeHtml(formatClock(l.ts))}</span><span class="${cls} shrink-0">[${escapeHtml(l.level)}]</span><span class="text-zinc-200 break-words">${escapeHtml(l.message)}</span></div>`;
  }).join('');
}

function showToast(message, type = 'info') {
  const wrap = document.getElementById('toast-container');
  if (!wrap) return;
  const border = type === 'success' ? 'border-emeraldok/40' : type === 'warning' ? 'border-gold/40' : type === 'error' ? 'border-garena/50' : 'border-accent/40';
  const iconName = type === 'success' ? 'check-circle' : type === 'warning' || type === 'error' ? 'alert-triangle' : 'info';
  const iconCls = type === 'success' ? 'text-emerald-400' : type === 'warning' ? 'text-amber-300' : type === 'error' ? 'text-red-400' : 'text-violet-300';
  const el = document.createElement('div');
  el.className = `pointer-events-auto rounded-xl bg-[#14141b]/95 backdrop-blur border ${border} px-3.5 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm text-zinc-100 shadow-xl`;
  el.innerHTML = `${svgIcon(iconName, `w-4 h-4 shrink-0 ${iconCls}`)}<span class="min-w-0 break-words">${escapeHtml(message)}</span>`;
  wrap.appendChild(el);
  addLog(type === 'warning' ? 'WARN' : type.toUpperCase(), message);
  setTimeout(() => { el.remove(); }, 3400);
}

function openConfirm(title, desc, onConfirm) {
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-desc').textContent = desc;
  confirmCb = onConfirm;
  const m = document.getElementById('confirm-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}
function closeConfirm() {
  const m = document.getElementById('confirm-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
  confirmCb = null;
}

async function copyText(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(msg, 'success');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch {}
    ta.remove();
    showToast(copied ? msg : 'ไม่สามารถคัดลอกได้', copied ? 'success' : 'warning');
  }
}

// ================= API LAYER =================
async function apiRequest(path, options = {}, overrideBase) {
  const { headers, timeoutMs = 15000, ...rest } = options;
  let res;
  try {
    res = await fetch(buildApiUrl(path, overrideBase), {
      ...rest,
      headers: { 'Content-Type': 'application/json', ...(headers || {}) },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err && (err.name === 'TimeoutError' || err.name === 'AbortError')) throw new Error(`หมดเวลารอ server (${Math.round(timeoutMs / 1000)} วินาที)`);
    throw err;
  }
  const ct = res.headers.get('content-type') || '';
  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    let code = '';
    try { if (ct.includes('application/json')) { const j = await res.json(); errMsg = j.error || j.message || errMsg; code = j.status || ''; } } catch {}
    // `answered`: the server handled the request (below 500), so repeating it is a new action.
    throw Object.assign(new Error(errMsg), { httpStatus: res.status, code, answered: res.status < 500 });
  }
  if (!ct.includes('application/json')) throw new Error('เซิร์ฟเวอร์ไม่ได้ตอบกลับเป็น JSON');
  return res.json();
}

// ================= RENDERERS =================
function renderHeader() {
  const modeText = state.demoMode ? 'DEMO_MODE' : 'LIVE_API';
  let label = 'Demo Mode';
  let cls = 'text-gold';
  if (!state.demoMode) {
    if (state.streamMode === 'polling') { label = `เชื่อมต่อ server (ทุก ${LIVE_POLL_MS / 1000}s)`; cls = 'text-emerald-400'; }
    else if (state.streamMode === 'signin') { label = 'ต้องล็อกอินเว็บไซต์'; cls = 'text-amber-400'; }
    else { label = 'ไม่สามารถเชื่อมต่อ API'; cls = 'text-red-400'; }
  }
  document.getElementById('header-conn-mode').textContent = modeText;
  document.getElementById('mobile-conn-mode').textContent = modeText;
  const hS = document.getElementById('header-stream-status');
  const mS = document.getElementById('mobile-stream-status');
  hS.textContent = label; hS.className = cls;
  mS.textContent = label; mS.className = cls;
  document.getElementById('mobile-ref-badge').textContent = `#${state.quiz.refCode}`;

  const btn = document.getElementById('demo-mode-toggle');
  const track = document.getElementById('demo-switch-track');
  const thumb = document.getElementById('demo-switch-thumb');
  btn.setAttribute('aria-checked', String(state.demoMode));
  track.className = `relative inline-flex h-4 w-7 rounded-full transition-colors ${state.demoMode ? 'bg-gold' : 'bg-zinc-700'}`;
  thumb.className = `inline-block h-3 w-3 rounded-full bg-white shadow transform translate-y-0.5 transition-transform ${state.demoMode ? 'translate-x-3.5' : 'translate-x-0.5'}`;
}

function renderAccountsStrip() {
  const countEl = document.getElementById('account-pool-count');
  const rowEl = document.getElementById('account-chips-row');
  const selectAllBtn = document.getElementById('toggle-select-all-btn');
  // The server keeps no account limit; the cap applies to demo mode only.
  countEl.textContent = state.demoMode ? `${state.accounts.length}/${MAX_ACCOUNTS}` : `${state.accounts.length}`;

  const selectedCount = state.accounts.filter((a) => a.selected).length;
  selectAllBtn.textContent = selectedCount > 0 && selectedCount === state.accounts.length ? 'ไม่เลือกเลย' : 'เลือกทั้งหมด';

  const addChip = `
    <button type="button" id="chip-add-account-btn" class="min-h-[42px] px-3.5 rounded-full border border-dashed border-white/25 hover:border-accent/60 bg-white/[0.02] hover:bg-accent/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors">
      ${svgIcon('plus', 'w-3.5 h-3.5')}
      <span>เพิ่มบัญชี</span>
    </button>
  `;

  const chipsHtml = state.accounts.map((acc) => {
    const masked = escapeHtml(maskUsername(acc.username));
    const initial = escapeHtml((acc.username || '?').charAt(0).toUpperCase());
    const isActive = acc.account_id === state.activeAccountId;
    const statusColor = acc.status === 'READY' ? 'bg-gold' : acc.status === 'RUNNING' || acc.status === 'QUEUED' ? 'bg-cyanbtn' : acc.status === 'NEED_LOGIN' || acc.status === 'FAILED' ? 'bg-garena' : 'bg-emeraldok';
    return `
      <div class="min-h-[42px] pl-1.5 pr-2 rounded-full border ${isActive ? 'border-garena/55 bg-garena/[0.08]' : 'border-white/15 bg-obsidian'} inline-flex items-center gap-2 shrink-0 transition-colors">
        <button type="button" data-toggle-acc="${escapeHtml(acc.account_id)}" aria-label="เลือกบัญชี ${masked}" class="w-6 h-6 rounded-full flex items-center justify-center transition-colors ${acc.selected ? 'bg-emeraldok text-slate-950' : 'border border-zinc-600 text-transparent hover:border-zinc-400'}">
          ${svgIcon('check', 'w-3.5 h-3.5')}
        </button>
        <button type="button" data-focus-acc="${escapeHtml(acc.account_id)}" class="inline-flex items-center gap-1.5 text-left">
          <span class="w-6 h-6 rounded-full bg-zinc-700 text-[11px] font-bold text-white flex items-center justify-center">${initial}</span>
          <span class="w-2 h-2 rounded-full ${statusColor}"></span>
          <span class="text-xs font-mono font-medium text-white">${masked}</span>
        </button>
        <button type="button" data-remove-acc="${escapeHtml(acc.account_id)}" aria-label="ลบบัญชี ${masked}" class="w-6 h-6 rounded-full text-zinc-500 hover:text-red-300 hover:bg-garena/20 flex items-center justify-center transition-colors">
          ${svgIcon('x', 'w-3.5 h-3.5')}
        </button>
      </div>
    `;
  }).join('');

  rowEl.innerHTML = addChip + chipsHtml;

  const activeAcc = state.accounts.find((a) => a.account_id === state.activeAccountId) || state.accounts[0];
  const avatarEl = document.getElementById('active-account-avatar');
  const nameEl = document.getElementById('active-account-name');
  const subEl = document.getElementById('active-account-subtitle');
  if (activeAcc) {
    avatarEl.textContent = (activeAcc.username || '?').charAt(0).toUpperCase();
    nameEl.textContent = maskUsername(activeAcc.username);
    subEl.textContent = activeAcc.status === 'NEED_LOGIN' ? 'ต้องยืนยันตัวตน / ล็อกอินใหม่'
      : activeAcc.status === 'FAILED' ? `งานล่าสุดล้มเหลว: ${activeAcc.last_error || '-'}` : 'บัญชีที่กำลังใช้อยู่';
  } else {
    avatarEl.textContent = '+';
    nameEl.textContent = 'ยังไม่มีบัญชี';
    subEl.textContent = state.demoMode ? 'กดเพิ่มบัญชีเพื่อเข้าสู่ระบบ Garena' : 'นำเข้า access_token ที่แท็บเข้าสู่ระบบ';
  }
}

function renderHomeStatusCard() {
  const selectedCount = state.accounts.filter((a) => a.selected).length;
  document.getElementById('quiz-ref-code').textContent = `#${state.quiz.refCode}`;

  // Subtabs
  document.querySelectorAll('.main-subtab-btn').forEach((btn) => {
    const active = btn.getAttribute('data-main-subtab') === state.mainSubtab;
    btn.setAttribute('aria-selected', String(active));
    btn.className = `main-subtab-btn pb-3 border-b-2 text-sm inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${active ? 'border-violet-500 font-semibold text-white' : 'border-transparent font-medium text-zinc-400 hover:text-zinc-200'}`;
  });
  document.getElementById('subpanel-status').classList.toggle('hidden', state.mainSubtab !== 'status');
  document.getElementById('subpanel-config').classList.toggle('hidden', state.mainSubtab !== 'config');

  // 4-step stepper
  const step = state.quiz.step;
  const fillPct = step <= 1 ? 0 : step === 2 ? 33 : step === 3 ? 66 : 100;
  document.getElementById('stepper-line-fill').style.width = `${fillPct}%`;

  document.querySelectorAll('.step-node').forEach((node) => {
    const idx = Number(node.getAttribute('data-step-idx'));
    const circle = node.querySelector('.step-circle');
    const label = node.querySelector('.step-label');
    if (idx < step || (step === 4 && idx === 4)) {
      circle.className = 'step-circle w-8 h-8 rounded-full bg-emeraldok text-white text-xs font-bold flex items-center justify-center tabular-nums';
      label.className = 'step-label text-[10px] sm:text-[11px] font-medium text-emerald-400 text-center leading-tight whitespace-nowrap';
    } else if (idx === step) {
      circle.className = 'step-circle w-8 h-8 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center tabular-nums ring-4 ring-accent/20';
      label.className = 'step-label text-[10px] sm:text-[11px] font-semibold text-violet-300 text-center leading-tight whitespace-nowrap';
    } else {
      circle.className = 'step-circle w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 text-xs font-bold flex items-center justify-center tabular-nums';
      label.className = 'step-label text-[10px] sm:text-[11px] font-medium text-zinc-500 text-center leading-tight whitespace-nowrap';
    }
  });

  const iconEl = document.getElementById('quiz-status-icon');
  iconEl.innerHTML = svgIcon(state.quiz.running ? 'activity' : step === 4 ? 'check-circle' : 'clock', `w-5 h-5 ${state.quiz.running ? 'text-violet-300' : step === 4 ? 'text-emerald-400' : 'text-zinc-300'}`);
  document.getElementById('quiz-status-headline').textContent = state.quiz.headline;

  const progWrap = document.getElementById('quiz-progress-wrap');
  const showProg = state.quiz.running || (step === 4 && state.quiz.answered > 0);
  progWrap.classList.toggle('hidden', !showProg);
  const pct = calcQuizPercent(state.quiz.answered, state.quiz.total);
  document.getElementById('quiz-progress-bar').style.width = `${pct}%`;
  document.getElementById('quiz-progress-caption').textContent = `${pct}% · ${state.quiz.unitLabel || 'ตอบคำถาม'} ${state.quiz.answered}/${state.quiz.total}`;

  document.getElementById('quiz-idle-actions').classList.toggle('hidden', state.quiz.running);
  document.getElementById('quiz-running-actions').classList.toggle('hidden', !state.quiz.running);

  const startBtn = document.getElementById('start-all-quiz-btn');
  startBtn.disabled = selectedCount === 0 || jobStartInFlight;
  document.getElementById('start-all-quiz-label').textContent = `ตอบคำถาม ทุกบัญชี (${selectedCount})`;
  document.getElementById('quiz-running-title').textContent = state.demoMode
    ? `กำลังตอบ · เหลือ ${Math.max(1, state.quiz.remainingAccounts)} บัญชี`
    : `server กำลังทำ · เหลือ ${state.quiz.remainingAccounts} งาน`;
  const stopBtn = document.getElementById('stop-quiz-btn');
  stopBtn.disabled = !state.demoMode;
  stopBtn.title = state.demoMode ? '' : 'server ไม่มีคำสั่งหยุดงาน';
  stopBtn.classList.toggle('opacity-40', !state.demoMode);

  const capBanner = document.getElementById('home-captcha-banner');
  capBanner.classList.toggle('hidden', !state.captchaAlert.required);
  if (state.captchaAlert.message) {
    document.getElementById('home-captcha-text').textContent = state.captchaAlert.message;
  }

  // Inline reward options
  const selSet = new Set(state.rewardsConfig.selected_ids || []);
  document.getElementById('inline-config-count').textContent = `เลือก ${selSet.size} รายการ`;
  document.getElementById('inline-reward-options').innerHTML = state.rewardsCatalog.map((item) => {
    const checked = selSet.has(item.reward_id);
    const curColor = item.currency === 'GOLD' ? 'text-gold' : 'text-zinc-300';
    return `
      <label class="min-h-[52px] px-3.5 py-2.5 rounded-xl border ${checked ? 'border-accent/55 bg-accent/[0.08]' : 'bg-obsidian border-white/[0.08]'} flex items-center justify-between gap-3 cursor-pointer transition-colors">
        <span class="flex items-center gap-3 min-w-0">
          <input type="checkbox" data-toggle-reward="${escapeHtml(item.reward_id)}" ${checked ? 'checked' : ''} class="h-4 w-4 rounded accent-violet-500 shrink-0" />
          <span class="min-w-0">
            <span class="block text-sm font-medium text-white truncate">${escapeHtml(item.name)}</span>
            <span class="block text-[11px] font-mono ${curColor}">${escapeHtml(item.cost)} ${escapeHtml(item.currency)} · คงเหลือ ${escapeHtml(item.stock)}</span>
          </span>
        </span>
      </label>
    `;
  }).join('');
}

function renderRoundSummaryCard() {
  const s = state.roundSummary;
  document.getElementById('round-summary-time').textContent = s.timestamp;
  // null = not known (the server does not report the balance before a job), shown as a dash.
  const delta = (v) => (v == null ? '—' : `+${v}`);
  document.getElementById('stat-delta-answered').textContent = delta(s.answeredDelta);
  document.getElementById('stat-delta-silver').textContent = delta(s.silverDelta);
  document.getElementById('stat-delta-gold').textContent = delta(s.goldDelta);
  document.getElementById('stat-delta-rewards').textContent = delta(s.rewardsDelta);

  document.querySelectorAll('.result-tab-btn').forEach((btn) => {
    const active = btn.getAttribute('data-result-tab') === state.resultTab;
    btn.setAttribute('aria-selected', String(active));
    btn.className = `result-tab-btn min-h-[38px] px-2 sm:px-3.5 rounded-xl text-[11px] sm:text-sm inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors ${active ? 'font-semibold bg-accent border border-accent text-white' : 'font-medium bg-obsidian border border-white/10 text-zinc-300 hover:text-white'}`;
  });

  document.getElementById('result-panel-exchange').classList.toggle('hidden', state.resultTab !== 'exchange');
  document.getElementById('result-panel-points').classList.toggle('hidden', state.resultTab !== 'points');
  document.getElementById('result-panel-history').classList.toggle('hidden', state.resultTab !== 'history');

  const sum = summarizeExchangeResults(state.latestExchangeResults);
  document.getElementById('exchange-summary-badge').textContent = `สำเร็จ ${sum.successCount}/${sum.totalCount}`;
  document.getElementById('latest-exchange-list').innerHTML = state.latestExchangeResults.map((item) => {
    const st = String(item.status || '').toUpperCase();
    const ok = st === 'SUCCESS';
    const insuff = st === 'INSUFFICIENT';
    const statusText = item.statusText || (ok ? 'แลกสำเร็จ' : insuff ? 'แต้มไม่พอ' : 'แลกไม่สำเร็จ');
    const statusCls = ok ? 'text-emerald-400' : insuff ? 'text-amber-400' : 'text-red-400';
    // One background per branch: v4 orders color utilities differently from v3, so a second bg-* may lose.
    const rowBorder = ok ? 'bg-obsidian border-white/[0.08]' : insuff ? 'border-gold/30 bg-gold/[0.04]' : 'bg-obsidian border-garena/30';
    return `
      <div class="min-h-[48px] px-3.5 py-2.5 rounded-xl border ${rowBorder} flex items-center justify-between gap-2 text-xs sm:text-sm">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
          <span class="font-semibold text-white truncate">${escapeHtml(item.name)}</span>
          <span class="font-mono text-xs ${item.currency === 'GOLD' ? 'text-gold' : 'text-zinc-400'} tabular-nums">${escapeHtml(item.cost)} ${escapeHtml(item.currency === 'GOLD' ? 'Gold' : item.currency === 'SILVER' ? 'Silver' : '')}</span>
        </div>
        <span class="inline-flex items-center gap-1 font-semibold text-xs ${statusCls} whitespace-nowrap shrink-0">
          ${svgIcon(ok ? 'check-circle' : 'alert-triangle', 'w-3.5 h-3.5')}
          <span>${escapeHtml(statusText)}</span>
        </span>
      </div>
    `;
  }).join('');

  document.getElementById('total-silver-val').textContent = Number(s.totalSilver || 0).toLocaleString('en-US');
  document.getElementById('total-gold-val').textContent = Number(s.totalGold || 0).toLocaleString('en-US');
  document.getElementById('total-answered-val').textContent = `${s.answeredToday}/${s.answeredTotal}`;

  document.getElementById('result-panel-history').innerHTML = state.history.slice(0, 4).map((h) => {
    const badge = historyBadge(h.status);
    return `
      <div class="rounded-xl bg-obsidian border border-white/[0.07] px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
        <div class="min-w-0 space-y-0.5">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-white">${escapeHtml(maskUsername(h.username))}</span>
            <span class="font-mono text-zinc-500">${escapeHtml(h.ref || '')}</span>
          </div>
          <div class="text-zinc-400 truncate">${escapeHtml(h.detail || '')}</div>
        </div>
        <span class="font-mono font-semibold shrink-0 ${badge.cls}">${badge.text}</span>
      </div>
    `;
  }).join('');
}

function historyBadge(status) {
  const st = String(status || '').toUpperCase();
  if (st === 'SUCCESS') return { text: 'สำเร็จ', cls: 'text-emerald-400' };
  if (st === 'PARTIAL') return { text: 'บางส่วน', cls: 'text-amber-400' };
  return { text: 'ล้มเหลว', cls: 'text-red-400' };
}

function renderLoginTab() {
  // Live mode signs in to the server's website account; Garena passwords are never sent anywhere.
  const live = !state.demoMode;
  document.getElementById('site-auth-card').classList.toggle('hidden', !live);
  ['garena-login-heading', 'login-mode-switcher', 'garena-login-form', 'login-security-note'].forEach((id) => {
    document.getElementById(id).classList.toggle('hidden', live);
  });
  document.getElementById('token-import-note').classList.toggle('hidden', !live);
  document.getElementById('toggle-token-import-label').textContent = live ? 'นำเข้า access_token / OAuth URL เข้า server' : 'หรือวาง access_token / OAuth URL โดยตรง';
  if (live) {
    const signedIn = Boolean(state.siteUser);
    document.getElementById('site-login-form').classList.toggle('hidden', signedIn);
    document.getElementById('site-logout-btn').classList.toggle('hidden', !signedIn);
    document.getElementById('site-auth-status').textContent = signedIn
      ? `เข้าสู่ระบบเป็น ${state.siteUser.username}${state.siteUser.role === 'admin' ? ' (ผู้ดูแล)' : ''}`
      : 'ล็อกอินด้วยบัญชีที่ผู้ดูแล server สร้างให้ (ไม่ใช่บัญชี Garena)';
    document.getElementById('token-import-drawer').classList.toggle('hidden', !signedIn);
  }
  // Live mode keeps the token box open (it is the only way to add an account); demo keeps the toggle.
  document.getElementById('toggle-token-import-btn').classList.toggle('hidden', live);

  const running = live
    ? state.accounts.filter((a) => a.status === 'RUNNING').length
    : state.quiz.running ? Math.max(1, state.accounts.filter((a) => a.selected).length) : 0;
  const queued = state.accounts.filter((a) => a.status === 'QUEUED').length;
  document.getElementById('login-running-count').textContent = String(running);
  document.getElementById('login-queued-count').textContent = String(queued);

  const isBatch = state.loginMode === 'batch';
  document.getElementById('login-single-fields').classList.toggle('hidden', isBatch);
  document.getElementById('login-batch-fields').classList.toggle('hidden', !isBatch);
  document.querySelectorAll('.login-mode-btn').forEach((btn) => {
    const active = btn.getAttribute('data-login-mode') === state.loginMode;
    btn.setAttribute('aria-selected', String(active));
    btn.className = `login-mode-btn min-h-[42px] rounded-xl text-sm transition-colors ${active ? 'font-semibold bg-garena/15 border border-garena/55 text-red-100' : 'font-medium bg-obsidian border border-white/10 text-zinc-400 hover:text-white'}`;
  });
  document.getElementById('garena-submit-label').textContent = isBatch ? 'เข้าสู่ระบบและดึง Token ทั้งหมด' : 'เข้าสู่ระบบ Garena';
  document.getElementById('garena-submit-btn').disabled = state.loginFetching;
  document.getElementById('login-security-note').textContent = 'โหมด Demo: จำลองการลงชื่อเข้าใช้และสร้าง Token ตัวอย่างเท่านั้น ไม่ส่งรหัสผ่านออกภายนอก';

  const ta = document.getElementById('login-batch-textarea');
  const dd = document.getElementById('login-batch-dedupe');
  const p = parseCredentialLines(ta.value, dd.checked);
  const parts = [`พร้อมดึง <span class="text-emerald-400 font-semibold">${p.valid.length}</span>`];
  if (p.duplicateCount > 0) parts.push(`ซ้ำ <span class="text-amber-300 font-semibold">${p.duplicateCount}</span>`);
  parts.push(`ไม่ถูกต้อง <span class="${p.invalidCount > 0 ? 'text-red-400 font-semibold' : 'text-zinc-400'}">${p.invalidCount}</span>`);
  document.getElementById('login-batch-preview').innerHTML = parts.join(' · ');

  const prog = state.loginFetchProgress;
  const pBox = document.getElementById('login-fetch-progress');
  pBox.classList.toggle('hidden', !prog);
  if (prog) {
    document.getElementById('login-fetch-title').textContent = prog.title;
    document.getElementById('login-fetch-step').textContent = `ขั้น ${prog.step}/4`;
    document.getElementById('login-fetch-detail').textContent = prog.detail;
    document.querySelectorAll('#login-fetch-bars > div').forEach((bar, i) => {
      const n = i + 1;
      bar.className = `h-1.5 rounded-full ${prog.state === 'error' && n === prog.step ? 'bg-garena' : prog.state === 'success' || n < prog.step ? 'bg-emeraldok' : n === prog.step ? 'bg-accent' : 'bg-zinc-800'}`;
    });
  }

  const extCard = document.getElementById('extracted-tokens-card');
  extCard.classList.toggle('hidden', state.extractedTokens.length === 0);
  document.getElementById('extracted-count').textContent = String(state.extractedTokens.length);
  document.getElementById('extracted-tokens-list').innerHTML = state.extractedTokens.map((item, idx) => `
    <div class="p-3.5 flex items-center justify-between gap-3 text-xs">
      <div class="min-w-0 space-y-1">
        <div class="flex items-center gap-2">
          <span class="font-semibold text-white">${escapeHtml(item.username)}</span>
          <span class="font-mono ${item.status === 'SUCCESS' ? 'text-emerald-400' : 'text-amber-400'}">${escapeHtml(item.status === 'SUCCESS' ? 'สำเร็จ' : item.status)}</span>
        </div>
        <div class="font-mono text-zinc-400 truncate">${escapeHtml(item.revealed ? item.token : maskToken(item.token))}</div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" data-reveal-tok="${idx}" class="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 flex items-center justify-center">${svgIcon(item.revealed ? 'eye-off' : 'eye', 'w-3.5 h-3.5')}</button>
        <button type="button" data-copy-tok="${idx}" class="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 flex items-center justify-center">${svgIcon('copy', 'w-3.5 h-3.5')}</button>
      </div>
    </div>
  `).join('');
}

function renderRewardsTab() {
  const auto = Boolean(state.rewardsConfig.auto_exchange);
  document.getElementById('rewards-auto-toggle').setAttribute('aria-checked', String(auto));
  document.getElementById('rewards-auto-track').className = `relative inline-flex h-5 w-9 rounded-full transition-colors ${auto ? 'bg-gold' : 'bg-zinc-700'}`;
  document.getElementById('rewards-auto-thumb').className = `inline-block h-4 w-4 rounded-full bg-white shadow transform translate-y-0.5 transition-transform ${auto ? 'translate-x-4' : 'translate-x-0.5'}`;
  document.getElementById('budget-silver').value = String(state.rewardsConfig.budget_silver);
  document.getElementById('budget-gold').value = String(state.rewardsConfig.budget_gold);
  document.getElementById('skip-insufficient-checkbox').checked = Boolean(state.rewardsConfig.skip_if_insufficient);
  // The server's own plan (json/config.json) and the upstream's limits decide what is bought.
  ['budget-silver', 'budget-gold', 'skip-insufficient-checkbox'].forEach((id) => {
    const el = document.getElementById(id);
    el.disabled = !state.demoMode;
    el.title = state.demoMode ? '' : 'โหมด LIVE: server ใช้แผนใน json/config.json และโควตาของระบบปลายทาง';
  });

  const selSet = new Set(state.rewardsConfig.selected_ids || []);
  document.getElementById('rewards-catalog-grid').innerHTML = state.rewardsCatalog.map((item) => {
    const checked = selSet.has(item.reward_id);
    return `
      <label class="p-3.5 rounded-xl border ${checked ? 'border-gold/50 bg-gold/[0.05]' : 'bg-obsidian border-white/[0.08]'} flex items-start justify-between gap-3 cursor-pointer transition-colors">
        <div class="flex items-start gap-2.5 min-w-0">
          <input type="checkbox" data-toggle-reward="${escapeHtml(item.reward_id)}" ${checked ? 'checked' : ''} class="mt-0.5 h-4 w-4 rounded accent-amber-500 shrink-0" />
          <div class="min-w-0">
            <div class="text-sm font-semibold text-white truncate">${escapeHtml(item.name)}</div>
            <div class="text-xs font-mono ${item.currency === 'GOLD' ? 'text-gold' : 'text-zinc-400'}">${escapeHtml(item.cost)} ${escapeHtml(item.currency || '')}</div>
          </div>
        </div>
        <span class="text-[11px] font-mono text-zinc-500 shrink-0">เหลือ ${escapeHtml(item.stock)}</span>
      </label>
    `;
  }).join('');
}

function renderHistoryTab() {
  document.querySelectorAll('.hist-filter-btn').forEach((btn) => {
    const active = btn.getAttribute('data-hist-filter') === state.historyFilter;
    btn.className = `hist-filter-btn min-h-[34px] px-3 rounded-lg text-xs transition-colors ${active ? 'font-semibold bg-accent text-white' : 'font-medium bg-obsidian border border-white/10 text-zinc-400 hover:text-white'}`;
  });
  const list = state.history.filter((h) => state.historyFilter === 'ALL' || String(h.status || '').toUpperCase() === state.historyFilter);
  const container = document.getElementById('full-history-list');
  if (!list.length) {
    container.innerHTML = '<div class="py-8 text-center text-sm text-zinc-500">ไม่มีรายการประวัติในหมวดนี้</div>';
    return;
  }
  container.innerHTML = list.map((h) => {
    const badge = historyBadge(h.status);
    return `
      <div class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div class="min-w-0 space-y-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-semibold text-white">${escapeHtml(maskUsername(h.username))}</span>
            <span class="font-mono text-xs text-zinc-500">${escapeHtml(h.ref || '')}</span>
            <span class="font-mono text-xs text-zinc-500">${escapeHtml(formatShortThaiTime(h.timestamp))}</span>
          </div>
          <div class="text-xs text-zinc-400">${escapeHtml(h.detail || '')}</div>
        </div>
        <span class="font-mono text-xs font-semibold shrink-0 ${badge.cls}">${badge.text}</span>
      </div>
    `;
  }).join('');
}

function renderSettingsTab() {
  const saved = (() => { try { return normalizeApiBase(localStorage.getItem(API_OVERRIDE_KEY)) || ''; } catch { return ''; } })();
  const input = document.getElementById('api-url-input');
  if (document.activeElement !== input) input.value = saved;
  const active = getActiveApiBaseUrl();
  document.getElementById('api-url-active-badge').textContent = active ? `ใช้งานอยู่: ${active}` : 'ใช้งานอยู่: Same-Origin ("")';
  document.getElementById('concurrency-range').value = String(state.systemConfig.concurrency);
  document.getElementById('concurrency-val').textContent = String(state.systemConfig.concurrency);
  document.getElementById('tw-start').value = state.systemConfig.start;
  document.getElementById('tw-end').value = state.systemConfig.end;
}

function renderAll() {
  renderHeader();
  renderAccountsStrip();
  renderHomeStatusCard();
  renderRoundSummaryCard();
  renderLoginTab();
  renderRewardsTab();
  renderHistoryTab();
  renderSettingsTab();
  renderLogs();
}

function switchTab(tabId) {
  const valid = ['home', 'login', 'rewards', 'history', 'settings'];
  const target = valid.includes(tabId) ? tabId : 'home';
  state.activeTab = target;
  savePrefs({ last_tab: target });
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${target}`));
  document.querySelectorAll('.sidebar-nav-btn').forEach((b) => {
    const active = b.getAttribute('data-nav-tab') === target;
    b.className = `sidebar-nav-btn w-full min-h-[44px] px-3 py-2.5 rounded-xl flex items-center gap-3 text-sm transition-colors text-left ${active ? 'font-semibold bg-accent/15 text-violet-300' : 'font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04]'}`;
  });
  document.querySelectorAll('.mobile-nav-btn').forEach((b) => {
    const active = b.getAttribute('data-nav-tab') === target;
    b.className = `mobile-nav-btn h-full flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active ? 'text-violet-400' : 'text-zinc-400'}`;
  });
  if (window.scrollY > 80) window.scrollTo({ top: 0, behavior: 'auto' });
}

// ================= ACTIONS =================
function stopQuizTimer() {
  if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
}

// One of each picked reward per account, paid from one round budget and the balance on screen.
function runDemoExchange(accounts) {
  const cfg = state.rewardsConfig;
  const sum = state.roundSummary;
  const budget = { SILVER: cfg.budget_silver, GOLD: cfg.budget_gold };
  const items = state.rewardsCatalog.filter((r) => cfg.selected_ids.includes(r.reward_id));
  const results = accounts.flatMap((acc) => items.map((r) => {
    const totalKey = r.currency === 'GOLD' ? 'totalGold' : 'totalSilver';
    const ok = budget[r.currency] >= r.cost && sum[totalKey] >= r.cost;
    if (ok) { budget[r.currency] -= r.cost; sum[totalKey] -= r.cost; }
    return {
      account_id: acc.account_id,
      reward_id: r.reward_id,
      name: accounts.length > 1 ? `${r.name} · ${maskUsername(acc.username)}` : r.name,
      cost: r.cost,
      currency: r.currency,
      status: ok ? 'SUCCESS' : cfg.skip_if_insufficient ? 'INSUFFICIENT' : 'FAILED',
      statusText: ok ? 'แลกสำเร็จ' : cfg.skip_if_insufficient ? 'ข้าม · แต้มหรืองบไม่พอ' : 'ไม่สำเร็จ · แต้มหรืองบไม่พอ',
    };
  }));
  state.latestExchangeResults = results;
  sum.rewardsDelta = summarizeExchangeResults(results).successCount;
  return results;
}

function startQuizRunner() {
  const selected = state.accounts.filter((a) => a.selected);
  if (!selected.length) {
    showToast('กรุณาเลือกบัญชีอย่างน้อย 1 บัญชี', 'warning');
    return;
  }
  if (state.demoMode) {
    stopQuizTimer();
    state.quiz.running = true;
    state.quiz.step = 3;
    state.quiz.headline = 'กำลังทำแบบทดสอบ...';
    state.quiz.answered = 40;
    state.quiz.total = 96;
    state.quiz.remainingAccounts = selected.length;
    state.quiz.refCode = Math.random().toString(16).slice(2, 10);
    renderAll();
    showToast(`เริ่มตอบคำถามรูน ${selected.length} บัญชี (Demo)`, 'info');

    quizTimer = setInterval(() => {
      if (!state.quiz.running) { stopQuizTimer(); return; }
      state.quiz.answered = Math.min(state.quiz.total, state.quiz.answered + 8);
      if (state.quiz.answered >= state.quiz.total) {
        stopQuizTimer();
        state.quiz.running = false;
        state.quiz.step = 4;
        state.quiz.headline = 'ตอบคำถามเสร็จสมบูรณ์';
        state.quiz.remainingAccounts = 0;

        const roundTime = formatShortThaiTime(Date.now());
        state.roundSummary.timestamp = roundTime;
        state.roundSummary.answeredDelta = 96 * selected.length;
        state.roundSummary.silverDelta = 480 * selected.length;
        state.roundSummary.goldDelta = 96 * selected.length;
        state.roundSummary.totalSilver += state.roundSummary.silverDelta;
        state.roundSummary.totalGold += state.roundSummary.goldDelta;
        state.roundSummary.answeredToday = 96;

        const auto = Boolean(state.rewardsConfig.auto_exchange);
        const results = runDemoExchange(auto ? selected : []);
        const now = Date.now();
        state.history.unshift(...selected.map((acc) => {
          const own = results.filter((x) => x.account_id === acc.account_id);
          const got = summarizeExchangeResults(own);
          return {
            ref: `#${state.quiz.refCode}`,
            username: acc.username,
            status: own.some((x) => x.status === 'FAILED') ? 'PARTIAL' : 'SUCCESS',
            timestamp: now,
            detail: `ตอบคำถาม 96/96 · +480 Silver · +96 Gold${own.length ? ` · แลกสำเร็จ ${got.successCount}/${got.totalCount}` : ''}`,
          };
        }));
        state.history.length = Math.min(state.history.length, MAX_HISTORY);
        state.resultTab = auto ? 'exchange' : 'points';
        renderAll();
        showToast(auto ? `ตอบคำถามเสร็จสิ้น! แลกรางวัลสำเร็จ ${state.roundSummary.rewardsDelta}/${results.length}` : 'ตอบคำถามเสร็จสิ้น! (ปิดแลกอัตโนมัติไว้ จึงไม่ได้แลกรางวัล)', 'success');
        return;
      }
      renderHomeStatusCard();
    }, 420);
    return;
  }

  // A second click while the first requests are in flight would queue every account twice.
  if (jobStartInFlight) return;
  jobStartInFlight = true;
  const gen = modeGen;
  document.getElementById('start-all-quiz-btn').disabled = true;
  (async () => {
    const jobIds = [];
    const failed = [];
    const accepted = new Set();
    let replayed = 0;
    // One job per account; jobs that share a token run one after another on the server.
    for (const acc of selected) {
      try {
        const r = await liveAct('/api/quiz/answer', { account: acc.account_id, auto_redeem: Boolean(state.rewardsConfig.auto_exchange) });
        accepted.add(acc.account_id);
        if (r.replayed) replayed += 1;
        if (r.job_id) jobIds.push(r.job_id);
        if (gen !== modeGen) { logSendingStopped(accepted.size, selected.length); return; }
      } catch (err) {
        if (handleLiveAuthError(err, gen)) { logSendingStopped(accepted.size, selected.length); return; }
        failed.push(`${maskUsername(acc.username)}: ${err.message}`);
        // A full queue refuses the rest too.
        if (err.httpStatus === 429 || err.httpStatus === 503) break;
      }
    }
    if (jobIds.length) state.liveBatch = jobIds;
    const note = replayNote(replayed);
    if (failed.length) {
      deselectAccounts(accepted);
      failed.forEach((f) => addLog('ERROR', `เข้าคิวไม่สำเร็จ ${f}`));
      showToast(`เข้าคิว ${jobIds.length - replayed}/${selected.length} บัญชี · ไม่สำเร็จ: ${failed[0]}${note}`, jobIds.length ? 'warning' : 'error');
    } else {
      showToast(`เข้าคิว ${jobIds.length - replayed} บัญชีแล้ว${note}`, note ? 'warning' : 'success');
    }
    try { await refreshLive(gen); } catch (err) { handleLiveAuthError(err, gen); }
  })().finally(() => {
    jobStartInFlight = false;
    renderAll();
  });
}

async function stopQuizRunner() {
  // The server has no stop command: a queued job runs to the end, so say so instead of faking it.
  if (!state.demoMode) {
    showToast('server ไม่มีคำสั่งหยุดงาน — งานที่เข้าคิวแล้วจะทำจนจบ', 'warning');
    return;
  }
  stopQuizTimer();
  state.quiz.running = false;
  state.quiz.headline = 'หยุดการทำงานชั่วคราว';
  renderAll();
  showToast('หยุดการตอบคำถามแล้ว', 'warning');
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function performLogin(username, password, label = '') {
  const prefix = label ? `${label} ` : '';
  const shownName = maskUsername(username);
  const setP = (step, detail, pState = 'running') => {
    const verb = pState === 'success' ? 'เข้าสู่ระบบสำเร็จ' : pState === 'error' ? 'ไม่สำเร็จ' : 'กำลังลงชื่อเข้าใช้';
    state.loginFetchProgress = { title: `${prefix}${verb}: ${shownName}`, step, detail, state: pState };
    renderLoginTab();
  };
  const addExtracted = (item) => {
    state.extractedTokens.unshift(item);
    if (state.extractedTokens.length > MAX_EXTRACTED_TOKENS) state.extractedTokens.length = MAX_EXTRACTED_TOKENS;
  };

  if (state.demoMode) {
    const gen = modeGen;
    const steps = [['กำลังเปิดหน้า Garena OAuth (Demo)...', 320], ['กำลังยืนยันบัญชีผู้ใช้ (Demo)...', 360], ['กำลังตรวจสอบสิทธิ์เซสชัน...', 320]];
    for (let i = 0; i < steps.length; i += 1) {
      setP(i + 1, steps[i][0]);
      await sleep(steps[i][1]);
      if (gen !== modeGen) { state.loginFetchProgress = null; return false; }
    }
    const token = `demo_rov_tok_${Date.now().toString(36)}_${Math.random().toString(16).slice(2, 8)}`;
    const existIdx = state.accounts.findIndex((a) => a.username.toLowerCase() === username.toLowerCase());
    const id = existIdx >= 0 ? state.accounts[existIdx].account_id : `acc_${Date.now()}_${Math.floor(Math.random() * 999)}`;
    const accObj = { account_id: id, username, status: 'READY', selected: true, token, updated_at: Date.now(), last_error: '' };
    if (existIdx >= 0) state.accounts[existIdx] = accObj;
    else if (state.accounts.length < MAX_ACCOUNTS) state.accounts.push(accObj);
    else { setP(4, `บัญชีเต็ม ${MAX_ACCOUNTS} แล้ว ไม่ได้เพิ่ม ${shownName}`, 'error'); return false; }
    state.activeAccountId = id;
    addExtracted({ username, token, status: 'SUCCESS', revealed: false });
    state.captchaAlert = { required: false, message: '' };
    setP(4, 'ดึง Token (Demo) สำเร็จและเพิ่มเข้าบัญชีของคุณแล้ว', 'success');
    return true;
  }

  // Live mode: the server takes tokens only (นำเข้า Token); Garena passwords are never sent.
  setP(4, 'โหมด LIVE ไม่รับรหัสผ่าน Garena — ใช้นำเข้า access_token แทน', 'error');
  return false;
}

// ================= LIVE: queue backend (same origin, cookie session) =================
// The server keeps the accounts (one per imported token, named jwt-<hash>), runs the jobs and
// answers by website session cookie. This page only reads it by polling /api/jobs and /api/history.
const JOB_TYPE_TH = { daily_quiz: 'ตอบคำถาม + แลกรางวัล', answer: 'ส่งคำตอบ', redeem: 'แลกรางวัล' };
const JOB_STEP_TH = {
  queued: 'รอคิว', auth_callback: 'กำลัง login', user: 'กำลัง login', quiz: 'กำลังทำแบบทดสอบ',
  answer: 'กำลังตอบคำถาม', rewards: 'กำลังดูของรางวัล', redeem: 'กำลังแลกรางวัล', done: 'เสร็จ',
};
const isJobDone = (j) => ['completed', 'partial', 'failed'].includes(j.status);

function jobStepIndex(job) {
  if (isJobDone(job)) return 4;
  if (job.status === 'queued' || job.step === 'queued') return 1;
  if (job.step === 'auth_callback' || job.step === 'user') return 2;
  return 3;
}

function formatPoints(p) {
  if (!p || typeof p !== 'object') return '';
  return `${Number(p.silver || 0).toLocaleString('en-US')} Silver / ${Number(p.gold || 0).toLocaleString('en-US')} Gold`;
}

function formatRewardCost(cost) {
  const parts = [];
  if (cost && Number(cost.silver)) parts.push(`${cost.silver} Silver`);
  if (cost && Number(cost.gold)) parts.push(`${cost.gold} Gold`);
  return parts.join(' + ') || 'ฟรี';
}

// Balance of the active account: the newest reading wins, from a finished job or a rewards read.
let liveBalanceAt = 0;
let lastExchangeLines = [];
let liveDataSig = '';
let detailsRetryAt = 0; // 0 = the last rewards/quiz read went through
function setLiveBalance(account, points, at) {
  if (!points || account !== state.activeAccountId || at < liveBalanceAt) return;
  liveBalanceAt = at;
  state.roundSummary.totalSilver = Number(points.silver || 0);
  state.roundSummary.totalGold = Number(points.gold || 0);
}

// Catalog, balance and quiz count belong to one account: drop them on a switch, so a slow or failed
// read cannot leave the previous account's numbers on screen or in a redeem.
function setActiveAccount(id) {
  if (id === state.activeAccountId) return;
  state.activeAccountId = id;
  if (state.demoMode) return;
  state.rewardsCatalog = [];
  liveBalanceAt = 0;
  detailsRetryAt = 0;
  Object.assign(state.roundSummary, { totalSilver: 0, totalGold: 0, answeredToday: 0, answeredTotal: 0 });
}

function liveAccountName(account) {
  const job = (state.liveJobs || []).find((j) => j.account === account && j.result && j.result.user);
  return job ? job.result.user : account;
}

// Newest job first: the first job seen for an account is its latest.
function deriveLiveAccounts(jobs, latestAccount) {
  const prev = new Map(state.accounts.map((a) => [a.account_id, a]));
  const latestByAccount = new Map();
  jobs.forEach((j) => { if (j.account && !latestByAccount.has(j.account)) latestByAccount.set(j.account, j); });
  if (latestAccount && !latestByAccount.has(latestAccount)) latestByAccount.set(latestAccount, null);
  const statusOf = (j) => {
    if (!j) return 'READY';
    if (j.status === 'queued') return 'QUEUED';
    if (j.status === 'running') return 'RUNNING';
    if (j.status === 'failed') return 'FAILED';
    return 'DONE';
  };
  const list = [];
  latestByAccount.forEach((job, account) => {
    if (hiddenAccounts.has(account)) return;
    const old = prev.get(account);
    list.push({
      account_id: account,
      username: liveAccountName(account),
      status: statusOf(job),
      selected: old ? old.selected : true,
      token: '',
      updated_at: job ? Date.parse(job.finishedAt || job.createdAt) || Date.now() : Date.now(),
      last_error: (job && job.error) || '',
    });
  });
  return list;
}

function exchangeLinesToResults(lines) {
  return (Array.isArray(lines) ? lines : []).map((l) => {
    const item = state.rewardsCatalog.find((r) => r.reward_id === l.reward_id);
    const ok = l.redeemed >= l.requested;
    const insufficient = /insufficient/.test(String(l.reason || ''));
    const reason = l.reason === 'quota_exceeded' ? 'ครบโควตา' : insufficient ? 'แต้มไม่พอ' : (l.reason || '');
    return {
      reward_id: l.reward_id,
      name: l.name || l.reward_id,
      cost: item ? item.cost : '',
      currency: '',
      status: ok ? 'SUCCESS' : insufficient ? 'INSUFFICIENT' : 'REJECTED',
      statusText: ok ? `ได้ ${l.redeemed} ชิ้น` : `ได้ ${l.redeemed}/${l.requested}${reason ? ` · ${reason}` : ''}`,
    };
  });
}

function historyEntryToRow(h) {
  const at = Date.parse(h.at) || Date.now();
  if (h.action === 'import') {
    return { ref: '#import', username: h.token || 'token', status: 'SUCCESS', timestamp: at, detail: `นำเข้า token · เข้าคิว ${h.count || 1} งาน` };
  }
  const status = h.status === 'completed' ? 'SUCCESS' : h.status === 'partial' ? 'PARTIAL' : 'FAILED';
  const got = (Array.isArray(h.redeemed) ? h.redeemed : []).filter((l) => l.redeemed).map((l) => `${l.name || l.reward_id} ×${l.redeemed}`);
  const detail = [
    JOB_TYPE_TH[h.type] || h.type,
    h.answered !== undefined && `ตอบถูก ${h.correct || 0}/${h.answered}`,
    got.length && `ได้ ${got.join(', ')}`,
    h.points && `เหลือ ${formatPoints(h.points)}`,
    h.error,
  ].filter(Boolean).join(' · ');
  return { ref: `#${h.type || h.action}`, username: h.account ? liveAccountName(h.account) : '-', status, timestamp: at, detail };
}

function applyLiveJobs(jobs, latestAccount) {
  state.liveJobs = jobs;
  jobs.forEach((j) => { if (j.account && importedJobIds.delete(j.id)) hiddenAccounts.delete(j.account); });
  state.accounts = deriveLiveAccounts(jobs, latestAccount);
  if (!state.accounts.some((a) => a.account_id === state.activeAccountId)) {
    setActiveAccount(state.accounts[0] ? state.accounts[0].account_id : '');
  }

  // The home card follows the jobs this page started; with none, whatever the server is running.
  const batchIds = new Set(state.liveBatch || []);
  let watched = batchIds.size ? jobs.filter((j) => batchIds.has(j.id)) : jobs.filter((j) => !isJobDone(j));
  if (!watched.length && jobs.length) watched = [jobs[0]];
  const open = watched.filter((j) => !isJobDone(j));
  const done = watched.filter(isJobDone);
  state.quiz.unitLabel = 'งานเสร็จ';
  state.quiz.total = watched.length;
  state.quiz.answered = done.length;
  state.quiz.remainingAccounts = open.length;
  state.quiz.running = open.length > 0;
  state.quiz.refCode = watched[0] ? String(watched[0].id).slice(0, 8) : '--------';
  if (open.length) {
    const lead = open.reduce((a, b) => (jobStepIndex(b) < jobStepIndex(a) ? b : a));
    state.quiz.step = jobStepIndex(lead);
    state.quiz.headline = `${JOB_STEP_TH[lead.step] || lead.status} · ${maskUsername(liveAccountName(lead.account))}`;
  } else if (done.length) {
    const count = (st) => done.filter((j) => j.status === st).length;
    state.quiz.step = 4;
    state.quiz.headline = `เสร็จ: สำเร็จ ${count('completed')} · บางส่วน ${count('partial')} · ล้มเหลว ${count('failed')}`;
  } else {
    state.quiz.step = 1;
    state.quiz.headline = state.accounts.length ? 'พร้อมเริ่ม — เลือกบัญชีแล้วกดตอบคำถาม' : 'ยังไม่มีบัญชีบน server — นำเข้า Token ที่แท็บเข้าสู่ระบบ';
  }

  // What the round got, over every finished job in it. The server does not report the balance before
  // the quiz, so the silver/gold earned stay unknown (null).
  const last = done.slice().sort((a, b) => Date.parse(b.finishedAt || 0) - Date.parse(a.finishedAt || 0))[0];
  if (last) {
    const manyAccounts = new Set(done.map((j) => j.account)).size > 1;
    const lines = done.flatMap((j) => {
      const got = (j.result || {}).redeemed;
      if (!Array.isArray(got)) return [];
      return manyAccounts ? got.map((l) => ({ ...l, name: `${l.name || l.reward_id} · ${maskUsername(liveAccountName(j.account))}` })) : got;
    });
    state.roundSummary.timestamp = formatShortThaiTime(Date.parse(last.finishedAt) || Date.now());
    state.roundSummary.answeredDelta = done.reduce((n, j) => n + Number((j.result || {}).answered || 0), 0);
    state.roundSummary.silverDelta = null;
    state.roundSummary.goldDelta = null;
    state.roundSummary.rewardsDelta = done.reduce((n, j) => n + ((j.result || {}).redeemed || []).reduce((m, l) => m + Number(l.redeemed || 0), 0), 0);
    done.forEach((j) => setLiveBalance(j.account, (j.result || {}).points, Date.parse(j.finishedAt) || 0));
    lastExchangeLines = lines;
    state.latestExchangeResults = exchangeLinesToResults(lines);
    if (watched.length === 1 && last.status === 'failed' && last.error) state.quiz.headline = `ล้มเหลว: ${last.error}`;
  }
}

// Catalog, balance and quiz count come from the upstream through the server, so they are read
// when a job ends or the active account changes, not on every poll.
async function loadLiveAccountDetails(gen = modeGen) {
  const account = state.activeAccountId;
  if (!account) { state.rewardsCatalog = []; detailsRetryAt = 0; return; }
  const q = `?account=${encodeURIComponent(account)}`;
  const askedAt = Date.now();
  const [rw, qz] = await Promise.allSettled([apiRequest(`/api/rewards${q}`), apiRequest(`/api/quiz${q}`)]);
  if (gen !== modeGen || account !== state.activeAccountId) return;
  const firstFailure = !detailsRetryAt;
  detailsRetryAt = rw.status === 'fulfilled' && qz.status === 'fulfilled' ? 0 : Date.now() + DETAILS_RETRY_MS;
  if (rw.status === 'fulfilled') {
    state.rewardsCatalog = (rw.value.rewards || []).map((r) => ({
      reward_id: r.id,
      name: r.name,
      cost: formatRewardCost(r.cost),
      currency: '',
      stock: r.quota === null || r.quota === undefined ? 'ไม่จำกัด' : Math.max(0, r.quota - Number(r.redeemed || 0)),
    }));
    setLiveBalance(account, rw.value.points, askedAt);
    const ids = new Set(state.rewardsCatalog.map((r) => r.reward_id));
    state.rewardsConfig.selected_ids = (state.rewardsConfig.selected_ids || []).filter((id) => ids.has(id));
  } else if (firstFailure) {
    addLog('WARN', `อ่านของรางวัลของ ${maskUsername(liveAccountName(account))} ไม่ได้: ${rw.reason.message}`);
  }
  if (qz.status === 'fulfilled') {
    const quizzes = qz.value.quizzes || [];
    state.roundSummary.answeredToday = quizzes.filter((x) => x.answered).length;
    state.roundSummary.answeredTotal = quizzes.length;
  }
}

function endLiveSession() {
  modeGen += 1;
  stopRealtime();
  state.siteUser = null;
  hiddenAccounts.clear();
  importedJobIds.clear();
  state.streamMode = 'signin';
  clearToLiveState();
  renderAll();
}

// True when the caller has nothing left to do: the session ended, or the request belongs to an old one.
function handleLiveAuthError(err, gen) {
  if (gen !== modeGen) return true;
  if (err && err.httpStatus === 401) {
    endLiveSession();
    showToast('เซสชันเว็บไซต์หมดอายุ — ล็อกอินใหม่ที่แท็บเข้าสู่ระบบ', 'warning');
    return true;
  }
  return false;
}

async function refreshLive(gen = modeGen, { details = false } = {}) {
  const [jobsRes, histRes, authRes] = await Promise.all([
    apiRequest('/api/jobs', { timeoutMs: 5000 }),
    apiRequest('/api/history', { timeoutMs: 5000 }),
    apiRequest('/api/auth/status', { timeoutMs: 5000 }).catch(() => null),
  ]);
  if (gen !== modeGen || state.demoMode) return;
  // Nothing new: leave the DOM alone, so a click or an edit in progress is not cut off.
  const dataSig = JSON.stringify([jobsRes, histRes, authRes, state.liveBatch]);
  const retryDetails = detailsRetryAt > 0 && Date.now() >= detailsRetryAt;
  if (!details && !retryDetails && dataSig === liveDataSig) {
    if (state.streamMode !== 'polling') { state.streamMode = 'polling'; renderHeader(); }
    return;
  }
  liveDataSig = dataSig;
  const prevActive = state.activeAccountId;
  const jobs = Array.isArray(jobsRes.jobs) ? jobsRes.jobs : [];
  applyLiveJobs(jobs, authRes && authRes.token && authRes.token.present ? authRes.token.account : '');
  state.history = (Array.isArray(histRes.history) ? histRes.history : []).slice(0, MAX_HISTORY).map(historyEntryToRow);
  const sig = `${jobs.filter((j) => j.finishedAt).length}:${(jobs[0] || {}).id}:${(jobs[0] || {}).status}`;
  if (prevActive !== state.activeAccountId) liveBalanceAt = 0;
  if (details || retryDetails || sig !== liveJobsSig || prevActive !== state.activeAccountId) {
    liveJobsSig = sig;
    await loadLiveAccountDetails(gen);
    if (gen !== modeGen) return;
    // Exchange rows show costs from the catalog just read.
    state.latestExchangeResults = exchangeLinesToResults(lastExchangeLines);
  }
  state.streamMode = 'polling';
  renderLive();
}

// Everything the server's data feeds; settings and the log keep what the user is typing.
function renderLive() {
  renderHeader();
  renderAccountsStrip();
  renderHomeStatusCard();
  renderRoundSummaryCard();
  renderLoginTab();
  renderRewardsTab();
  renderHistoryTab();
}

function logSendingStopped(sent, total) {
  addLog('WARN', `หยุดส่งกลางคันเพราะสลับโหมดหรือออกจากระบบ — ส่งไปแล้ว ${sent}/${total}`);
}

function reloadActiveAccount() {
  const gen = modeGen;
  renderLive();
  refreshLive(gen, { details: true }).catch((err) => { if (!handleLiveAuthError(err, gen)) showToast(err.message, 'error'); });
}

function stopRealtime() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  pollInFlight = false;
  clearTimeout(reconnectTimer);
  reconnectTimer = null;
}

function scheduleReconnect(gen) {
  clearTimeout(reconnectTimer);
  reconnectTimer = setTimeout(() => reconnectLive(gen), RECONNECT_MS);
}
async function reconnectLive(gen) {
  reconnectTimer = null;
  if (gen !== modeGen || state.demoMode || state.streamMode !== 'offline') return;
  try {
    await connectLive(gen);
    if (gen !== modeGen) return;
    addLog(state.siteUser ? 'SUCCESS' : 'INFO', state.siteUser ? `เชื่อมต่อ server สำเร็จ (${state.siteUser.username})` : 'เชื่อมต่อ server แล้ว — รอล็อกอินบัญชีเว็บไซต์');
    showToast('เชื่อมต่อ server แล้ว', 'success');
  } catch {
    if (gen === modeGen) scheduleReconnect(gen);
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && reconnectTimer) { clearTimeout(reconnectTimer); reconnectLive(modeGen); }
});

function startPolling() {
  stopRealtime();
  state.streamMode = 'polling';
  renderHeader();
  pollTimer = setInterval(async () => {
    // Skip a tick while the last request is still out: no pile-up, no stale reply landing last.
    if (state.demoMode || pollInFlight || !state.siteUser) return;
    pollInFlight = true;
    const gen = modeGen;
    try {
      await refreshLive(gen);
    } catch (err) {
      if (!handleLiveAuthError(err, gen)) { state.streamMode = 'offline'; renderHeader(); }
    } finally {
      pollInFlight = false;
    }
  }, LIVE_POLL_MS);
}

// Live mode must not keep the demo seed: the demo account would be sent to the server.
function clearToLiveState() {
  state.accounts = [];
  state.activeAccountId = '';
  state.extractedTokens = [];
  state.latestExchangeResults = [];
  state.rewardsCatalog = [];
  state.history = [];
  state.liveJobs = [];
  state.liveBatch = [];
  liveJobsSig = '';
  liveDataSig = '';
  detailsRetryAt = 0;
  liveBalanceAt = 0;
  lastExchangeLines = [];
  state.captchaAlert = { required: false, message: '' };
  state.quiz = { running: false, step: 1, headline: 'รอข้อมูลจาก server', refCode: '--------', answered: 0, total: 0, remainingAccounts: 0, unitLabel: 'งานเสร็จ' };
  state.roundSummary = { timestamp: '-', answeredDelta: 0, silverDelta: null, goldDelta: null, rewardsDelta: 0, totalSilver: 0, totalGold: 0, answeredToday: 0, answeredTotal: 0 };
}

// Signed in: load and poll. Signed out: show the website login and send nothing else.
async function connectLive(gen = modeGen) {
  const me = await apiRequest('/api/account/me');
  if (gen !== modeGen) return;
  state.siteUser = me && me.user ? me.user : null;
  if (!state.siteUser) {
    state.streamMode = 'signin';
    renderAll();
    switchTab('login');
    return;
  }
  try {
    await refreshLive(gen, { details: true });
  } catch (err) {
    // Signed in but the first load failed: poll anyway, or nothing would refresh the page later.
    if (gen === modeGen) { startPolling(); state.streamMode = 'offline'; renderHeader(); }
    throw err;
  }
  if (gen !== modeGen) return;
  startPolling();
}

// A request that may already have counted (lost reply, timeout, 5xx) is retried with the same
// Idempotency-Key, so the server runs it once; once the server has answered, the key is spent.
function newIdempotencyKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}
async function liveAct(path, body) {
  const id = path + JSON.stringify(body);
  if (!liveKeys.has(id)) liveKeys.set(id, newIdempotencyKey());
  try {
    const data = await apiRequest(path, { method: 'POST', body: JSON.stringify(body), headers: { 'Idempotency-Key': liveKeys.get(id) } });
    liveKeys.delete(id);
    return data;
  } catch (err) {
    if (err.answered) liveKeys.delete(id);
    throw err;
  }
}

// The server answered with the job of an earlier request whose reply was lost: nothing new was queued.
function replayNote(count) {
  if (!count) return '';
  return ` · ${count} รายการเป็นคำสั่งเดิมที่ server รับไว้แล้ว จึงไม่ได้สร้างงานใหม่ ถ้าต้องการทำอีกครั้งให้สั่งใหม่`;
}

// After a partial failure only the accounts that did not go in stay selected, so a retry cannot repeat the rest.
function deselectAccounts(ids) {
  state.accounts.forEach((a) => { if (ids.has(a.account_id)) a.selected = false; });
  renderAccountsStrip();
  renderHomeStatusCard();
}

async function setDemoMode(enabled) {
  const gen = ++modeGen;
  state.demoMode = Boolean(enabled);
  savePrefs({ demo_mode: state.demoMode });
  stopQuizTimer();
  stopRealtime();
  if (state.demoMode) {
    state.streamMode = 'demo';
    seedDemoData();
    renderAll();
    showToast('เปิดใช้งาน Demo Mode แล้ว', 'info');
    return;
  }
  clearToLiveState();
  state.siteUser = null;
  state.streamMode = 'offline';
  renderAll();
  try {
    await connectLive(gen);
    if (gen !== modeGen) return;
    showToast(state.siteUser ? 'เชื่อมต่อ server แล้ว' : 'เชื่อมต่อ server แล้ว — ล็อกอินบัญชีเว็บไซต์ก่อน', state.siteUser ? 'success' : 'info');
  } catch (err) {
    if (gen !== modeGen) return;
    state.streamMode = 'offline';
    renderAll();
    showToast(`เชื่อมต่อ server ไม่สำเร็จ: ${err.message} — จะลองใหม่เอง`, 'error');
    scheduleReconnect(gen);
  }
}

function focusAddAccount() {
  switchTab('login');
  if (state.demoMode) { setTimeout(() => document.getElementById('login-username')?.focus(), 120); return; }
  if (!state.siteUser) { setTimeout(() => document.getElementById('site-username')?.focus(), 120); return; }
  document.getElementById('token-import-drawer').classList.remove('hidden');
  setTimeout(() => document.getElementById('direct-token-textarea')?.focus(), 120);
}

// Each token becomes a server account (jwt-<hash>) and is queued for the daily quiz at once.
function importTokensLive() {
  if (!state.siteUser) { showToast('ล็อกอินบัญชีเว็บไซต์ก่อน', 'warning'); return; }
  const ta = document.getElementById('direct-token-textarea');
  const tokens = Array.from(new Set(parseAccountLines(ta.value).map((p) => p.token)));
  if (!tokens.length) { showToast('ไม่พบ Token ที่ถูกต้อง', 'warning'); return; }
  const btn = document.getElementById('direct-token-submit-btn');
  const gen = modeGen;
  openConfirm('นำเข้า Token เข้า server', `นำเข้า ${tokens.length} token — server จะเริ่มตอบคำถามและแลกรางวัลตามแผนของ server ทันที`, async () => {
    if (gen !== modeGen) return;
    btn.disabled = true;
    const jobIds = [];
    const failed = [];
    let sent = 0;
    let replayed = 0;
    try {
      for (const token of tokens) {
        try {
          const r = await liveAct('/api/jobs/import', { jwt_token: token });
          sent += 1;
          if (r.replayed) replayed += 1;
          jobIds.push(...(r.job_ids || []));
          (r.job_ids || []).forEach((id) => importedJobIds.add(id));
          // Clear only what went in: a failed line stays for another try.
          ta.value = ta.value.split(/\r?\n/).filter((line) => !parseAccountLines(line).some((p) => p.token === token)).join('\n');
          if (gen !== modeGen) { logSendingStopped(sent, tokens.length); return; }
        } catch (err) {
          if (handleLiveAuthError(err, gen)) { logSendingStopped(sent, tokens.length); return; }
          failed.push(err.message);
          if (err.httpStatus === 429 || err.httpStatus === 503) break;
        }
      }
      if (!failed.length) ta.value = '';
      if (jobIds.length) state.liveBatch = jobIds;
      failed.forEach((m) => addLog('ERROR', `นำเข้า token ไม่สำเร็จ: ${m}`));
      const note = replayNote(replayed);
      showToast((failed.length ? `นำเข้า ${sent - replayed}/${tokens.length} token · ไม่สำเร็จ: ${failed[0]}` : `นำเข้า ${sent - replayed} token และเข้าคิวแล้ว`) + note, failed.length ? (sent ? 'warning' : 'error') : note ? 'warning' : 'success');
      try { await refreshLive(gen, { details: true }); } catch (err) { handleLiveAuthError(err, gen); }
      if (gen === modeGen && jobIds.length) switchTab('home');
    } finally {
      btn.disabled = false;
    }
  });
}

// Spends points: one confirmed click is one redeem per account, retried with the same key.
function redeemSelectedLive() {
  if (!state.siteUser) { showToast('ล็อกอินบัญชีเว็บไซต์ก่อน', 'warning'); return; }
  const ids = new Set(state.rewardsCatalog.map((r) => r.reward_id));
  const items = (state.rewardsConfig.selected_ids || []).filter((id) => ids.has(id)).map((id) => ({ reward_id: id, quantity: 1 }));
  const accounts = state.accounts.filter((a) => a.selected);
  if (!items.length) { showToast('กรุณาเลือกของรางวัลอย่างน้อย 1 รายการ', 'warning'); return; }
  if (!accounts.length) { showToast('กรุณาเลือกบัญชีอย่างน้อย 1 บัญชี', 'warning'); return; }
  const btn = document.getElementById('run-exchange-now-btn');
  const gen = modeGen;
  openConfirm('ยืนยันแลกรางวัลจริง', `แลก ${items.length} รายการ × 1 ชิ้น ให้ ${accounts.length} บัญชี — ใช้แต้มจริงบน server`, async () => {
    if (gen !== modeGen) return;
    btn.disabled = true;
    const jobIds = [];
    const failed = [];
    const accepted = new Set();
    let replayed = 0;
    try {
      for (const acc of accounts) {
        try {
          const r = await liveAct('/api/rewards/redeem', { account: acc.account_id, items });
          accepted.add(acc.account_id);
          if (r.replayed) replayed += 1;
          if (r.job_id) jobIds.push(r.job_id);
          if (gen !== modeGen) { logSendingStopped(accepted.size, accounts.length); return; }
        } catch (err) {
          if (handleLiveAuthError(err, gen)) { logSendingStopped(accepted.size, accounts.length); return; }
          failed.push(`${maskUsername(acc.username)}: ${err.message}`);
          if (err.httpStatus === 429 || err.httpStatus === 503) break;
        }
      }
      if (jobIds.length) state.liveBatch = jobIds;
      if (failed.length) deselectAccounts(accepted);
      failed.forEach((f) => addLog('ERROR', `แลกรางวัลไม่สำเร็จ ${f}`));
      state.resultTab = 'exchange';
      const note = replayNote(replayed);
      showToast((failed.length ? `ส่งแลก ${jobIds.length - replayed}/${accounts.length} บัญชี · ไม่สำเร็จ: ${failed[0]}` : `ส่งคำขอแลก ${jobIds.length - replayed} บัญชีเข้าคิวแล้ว`) + note, failed.length || note ? 'warning' : 'success');
      try { await refreshLive(gen); } catch (err) { handleLiveAuthError(err, gen); }
      if (gen === modeGen) switchTab('home');
    } finally {
      btn.disabled = false;
    }
  });
}

// ================= EVENTS =================
function openGuide() {
  const m = document.getElementById('guide-modal');
  m.classList.remove('hidden');
  m.classList.add('flex');
}
function closeGuide() {
  const m = document.getElementById('guide-modal');
  m.classList.add('hidden');
  m.classList.remove('flex');
}

function bindEvents() {
  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-nav-tab')));
  });

  document.getElementById('header-guide-btn').addEventListener('click', openGuide);
  document.getElementById('sidebar-guide-btn').addEventListener('click', openGuide);
  document.getElementById('guide-close-x').addEventListener('click', closeGuide);
  document.getElementById('guide-close-btn').addEventListener('click', closeGuide);
  document.getElementById('guide-go-btn').addEventListener('click', () => { closeGuide(); switchTab('home'); });
  document.getElementById('guide-modal').addEventListener('click', (e) => { if (e.target.id === 'guide-modal') closeGuide(); });

  document.getElementById('demo-mode-toggle').addEventListener('click', () => setDemoMode(!state.demoMode));
  document.getElementById('header-reset-btn').addEventListener('click', () => {
    if (!state.demoMode) { showToast('โหมด LIVE: สถิติมาจาก server ซึ่งไม่มีคำสั่งรีเซ็ต — ไม่ได้เปลี่ยนอะไร', 'warning'); return; }
    openConfirm('ยืนยัน Daily Reset', 'รีเซ็ตตัวนับคำถามและสถิติรอบวันนี้กลับเป็น 0 ใช่หรือไม่?', () => {
      state.roundSummary.answeredDelta = 0;
      state.roundSummary.silverDelta = 0;
      state.roundSummary.goldDelta = 0;
      state.roundSummary.rewardsDelta = 0;
      state.roundSummary.answeredToday = 0;
      renderRoundSummaryCard();
      showToast('รีเซ็ตสถิติรายวันเรียบร้อยแล้ว', 'success');
    });
  });
  document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirm);
  document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    const fn = confirmCb;
    closeConfirm();
    if (typeof fn === 'function') fn();
  });

  // Account Strip events
  document.getElementById('account-chips-row').addEventListener('click', (e) => {
    if (e.target.closest('#chip-add-account-btn')) {
      focusAddAccount();
      return;
    }
    const toggle = e.target.closest('[data-toggle-acc]');
    if (toggle) {
      const acc = state.accounts.find((a) => a.account_id === toggle.getAttribute('data-toggle-acc'));
      if (acc) { acc.selected = !acc.selected; renderAccountsStrip(); renderHomeStatusCard(); }
      return;
    }
    const focus = e.target.closest('[data-focus-acc]');
    if (focus) {
      setActiveAccount(focus.getAttribute('data-focus-acc'));
      renderAccountsStrip();
      if (!state.demoMode) reloadActiveAccount();
      return;
    }
    const rm = e.target.closest('[data-remove-acc]');
    if (rm) {
      const id = rm.getAttribute('data-remove-acc');
      // The server has no delete: in live mode the account is only hidden on this page.
      if (!state.demoMode) hiddenAccounts.add(id);
      state.accounts = state.accounts.filter((a) => a.account_id !== id);
      const wasActive = state.activeAccountId === id;
      if (wasActive) setActiveAccount(state.accounts[0]?.account_id || '');
      renderAccountsStrip();
      renderHomeStatusCard();
      if (wasActive && !state.demoMode) reloadActiveAccount();
      showToast(state.demoMode ? 'นำบัญชีออกจากรายการแล้ว' : 'ซ่อนบัญชีจากหน้านี้แล้ว — token ยังอยู่บน server', 'info');
    }
  });

  document.getElementById('toggle-select-all-btn').addEventListener('click', () => {
    const allSel = state.accounts.length > 0 && state.accounts.every((a) => a.selected);
    state.accounts.forEach((a) => { a.selected = !allSel; });
    renderAccountsStrip();
    renderHomeStatusCard();
  });
  document.getElementById('switch-account-btn').addEventListener('click', focusAddAccount);

  // Main subtabs
  document.querySelectorAll('.main-subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mainSubtab = btn.getAttribute('data-main-subtab');
      renderHomeStatusCard();
    });
  });

  document.getElementById('status-refresh-btn').addEventListener('click', async () => {
    if (state.demoMode) {
      renderAll();
      showToast('รีเฟรชสถานะล่าสุดแล้ว (Demo)', 'info');
      return;
    }
    if (!state.siteUser) { switchTab('login'); showToast('ล็อกอินบัญชีเว็บไซต์ก่อน', 'warning'); return; }
    const gen = modeGen;
    try { await refreshLive(gen, { details: true }); if (gen === modeGen) showToast('อัปเดตสถานะจาก server แล้ว', 'success'); } catch (err) { if (!handleLiveAuthError(err, gen)) showToast(err.message, 'error'); }
  });

  document.getElementById('start-all-quiz-btn').addEventListener('click', startQuizRunner);
  document.getElementById('stop-quiz-btn').addEventListener('click', stopQuizRunner);
  document.getElementById('home-captcha-action').addEventListener('click', () => switchTab('login'));

  // Result tabs
  document.querySelectorAll('.result-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.resultTab = btn.getAttribute('data-result-tab');
      renderRoundSummaryCard();
    });
  });

  // Reward toggles (shared across inline subpanel and Rewards tab)
  const handleRewardToggle = (e) => {
    const cb = e.target.closest('[data-toggle-reward]');
    if (!cb) return;
    const id = cb.getAttribute('data-toggle-reward');
    const set = new Set(state.rewardsConfig.selected_ids || []);
    if (cb.checked) set.add(id); else set.delete(id);
    state.rewardsConfig.selected_ids = Array.from(set);
    renderHomeStatusCard();
    renderRewardsTab();
  };
  document.getElementById('inline-reward-options').addEventListener('change', handleRewardToggle);
  document.getElementById('rewards-catalog-grid').addEventListener('change', handleRewardToggle);

  // Kept as typed: any render writes these fields back from state.
  document.getElementById('budget-silver').addEventListener('input', (e) => { state.rewardsConfig.budget_silver = Number(e.target.value) || 0; });
  document.getElementById('budget-gold').addEventListener('input', (e) => { state.rewardsConfig.budget_gold = Number(e.target.value) || 0; });
  document.getElementById('skip-insufficient-checkbox').addEventListener('change', (e) => { state.rewardsConfig.skip_if_insufficient = e.target.checked; });
  const saveRewards = async () => {
    if (!state.demoMode) {
      // No config endpoint on the server: the switch and the picks apply to this page's next start/redeem.
      showToast('บันทึกในหน้านี้แล้ว — แผนแลกอัตโนมัติจริงอยู่ที่ json/config.json ของ server (สวิตช์นี้แค่เปิด/ปิดแผนนั้นตอนกดเริ่ม)', 'info');
      return;
    }
    showToast('บันทึกการตั้งค่ารางวัลเรียบร้อยแล้ว', 'success');
  };
  document.getElementById('inline-save-rewards-btn').addEventListener('click', saveRewards);
  document.getElementById('save-rewards-config-btn').addEventListener('click', saveRewards);
  document.getElementById('rewards-auto-toggle').addEventListener('click', () => {
    state.rewardsConfig.auto_exchange = !state.rewardsConfig.auto_exchange;
    savePrefs({ auto_exchange: state.rewardsConfig.auto_exchange });
    renderRewardsTab();
  });
  document.getElementById('run-exchange-now-btn').addEventListener('click', () => {
    if (!state.demoMode) { redeemSelectedLive(); return; }
    const selectedItems = state.rewardsCatalog.filter((r) => state.rewardsConfig.selected_ids.includes(r.reward_id));
    if (!selectedItems.length) { showToast('กรุณาเลือกของรางวัลอย่างน้อย 1 รายการ', 'warning'); return; }
    const accounts = state.accounts.filter((x) => x.selected);
    if (!accounts.length) { showToast('กรุณาเลือกบัญชีอย่างน้อย 1 บัญชี', 'warning'); return; }
    const results = runDemoExchange(accounts);
    state.resultTab = 'exchange';
    switchTab('home');
    renderAll();
    showToast(`สรุปผลแลกรางวัลล่าสุด: สำเร็จ ${state.roundSummary.rewardsDelta}/${results.length}`, 'success');
  });

  // Login Tab events
  document.querySelectorAll('.login-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.loginMode = btn.getAttribute('data-login-mode');
      renderLoginTab();
    });
  });
  document.getElementById('toggle-pwd-btn').addEventListener('click', () => {
    const inp = document.getElementById('login-password');
    const icon = document.getElementById('toggle-pwd-icon');
    const isPwd = inp.type === 'password';
    inp.type = isPwd ? 'text' : 'password';
    icon.innerHTML = svgIcon(isPwd ? 'eye-off' : 'eye', 'w-full h-full');
  });
  document.getElementById('login-batch-textarea').addEventListener('input', renderLoginTab);
  document.getElementById('login-batch-dedupe').addEventListener('change', renderLoginTab);
  document.getElementById('login-batch-upload-btn').addEventListener('click', () => document.getElementById('login-batch-file').click());
  document.getElementById('login-batch-file').addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const txt = await f.text();
    const ta = document.getElementById('login-batch-textarea');
    ta.value = ta.value.trim() ? `${ta.value.trim()}\n${txt.trim()}` : txt.trim();
    e.target.value = '';
    renderLoginTab();
    showToast(`นำเข้ารายการจาก ${f.name} แล้ว`, 'success');
  });

  document.getElementById('garena-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.demoMode) return; // hidden in live mode; never send Garena passwords to the server
    if (state.loginFetching) return;
    state.loginFetching = true;
    const gen = modeGen;
    renderLoginTab();

    if (state.loginMode === 'batch') {
      const parsed = parseCredentialLines(document.getElementById('login-batch-textarea').value, document.getElementById('login-batch-dedupe').checked);
      if (!parsed.valid.length) {
        state.loginFetching = false;
        renderLoginTab();
        showToast('กรุณากรอก user:pass อย่างน้อย 1 บรรทัด', 'warning');
        return;
      }
      let ok = 0;
      let stoppedAt = 0;
      for (let i = 0; i < parsed.valid.length; i += 1) {
        if (await performLogin(parsed.valid[i].username, parsed.valid[i].password, `[${i + 1}/${parsed.valid.length}]`)) ok += 1;
        if (gen !== modeGen) break;
        renderAccountsStrip();
        // CAPTCHA means the upstream has flagged these logins: trying the next account only makes it worse.
        if (state.captchaAlert.required) { stoppedAt = i + 1; break; }
      }
      document.getElementById('login-batch-textarea').value = '';
      state.loginFetching = false;
      renderAll();
      if (gen !== modeGen) return;
      if (stoppedAt) {
        showToast(`หยุดที่บัญชี ${stoppedAt}/${parsed.valid.length} เพราะติด CAPTCHA — สำเร็จ ${ok} บัญชี ที่เหลือไม่ได้ลอง`, 'error');
        return;
      }
      showToast(`เข้าสู่ระบบสำเร็จ ${ok}/${parsed.valid.length} บัญชี`, ok > 0 ? 'success' : 'warning');
      if (ok > 0) switchTab('home');
      return;
    }

    const user = document.getElementById('login-username').value.trim();
    const pwd = document.getElementById('login-password').value;
    if (!user || !pwd) {
      state.loginFetching = false;
      renderLoginTab();
      showToast('กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบ', 'warning');
      return;
    }
    const ok = await performLogin(user, pwd);
    document.getElementById('login-password').value = '';
    state.loginFetching = false;
    renderAll();
    if (ok) {
      showToast(`เพิ่มบัญชี ${maskUsername(user)} พร้อมใช้งานแล้ว`, 'success');
      switchTab('home');
    }
  });

  document.getElementById('toggle-token-import-btn').addEventListener('click', () => {
    document.getElementById('token-import-drawer').classList.toggle('hidden');
  });
  document.getElementById('direct-token-submit-btn').addEventListener('click', () => {
    if (!state.demoMode) { importTokensLive(); return; }
    const parsed = parseAccountLines(document.getElementById('direct-token-textarea').value);
    if (!parsed.length) { showToast('ไม่พบ Token ที่ถูกต้อง', 'warning'); return; }
    const known = new Set(state.accounts.map((a) => a.token));
    let added = 0;
    let skipped = 0;
    parsed.forEach((p, idx) => {
      if (known.has(p.token) || state.accounts.length >= MAX_ACCOUNTS) { skipped += 1; return; }
      const id = `acc_tok_${Date.now()}_${idx}`;
      state.accounts.push({ account_id: id, username: p.username, status: 'READY', selected: true, token: p.token, updated_at: Date.now(), last_error: '' });
      known.add(p.token);
      state.activeAccountId = id;
      added += 1;
    });
    document.getElementById('direct-token-textarea').value = '';
    renderAll();
    if (added) switchTab('home');
    showToast(skipped ? `เพิ่ม ${added} บัญชี · ข้าม ${skipped} (ซ้ำหรือบัญชีเต็ม ${MAX_ACCOUNTS})` : `เพิ่ม ${added} บัญชีจาก Token แล้ว`, added ? 'success' : 'warning');
  });

  document.getElementById('extracted-tokens-list').addEventListener('click', (e) => {
    const rev = e.target.closest('[data-reveal-tok]');
    if (rev) {
      const i = Number(rev.getAttribute('data-reveal-tok'));
      if (state.extractedTokens[i]) { state.extractedTokens[i].revealed = !state.extractedTokens[i].revealed; renderLoginTab(); }
      return;
    }
    const cp = e.target.closest('[data-copy-tok]');
    if (cp) {
      const item = state.extractedTokens[Number(cp.getAttribute('data-copy-tok'))];
      if (item) copyText(item.token, `คัดลอก Token ของ ${item.username} แล้ว`);
    }
  });
  document.getElementById('copy-all-tokens-btn').addEventListener('click', () => {
    if (!state.extractedTokens.length) return;
    copyText(state.extractedTokens.map((x) => `${x.username}|${x.token}`).join('\n'), 'คัดลอก Token ทั้งหมดแล้ว');
  });
  document.getElementById('clear-extracted-btn').addEventListener('click', () => {
    state.extractedTokens = [];
    renderLoginTab();
  });

  // Website account (live mode)
  document.getElementById('site-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (state.demoMode) return;
    const btn = document.getElementById('site-login-btn');
    const username = document.getElementById('site-username').value.trim();
    const pwdEl = document.getElementById('site-password');
    if (!username || !pwdEl.value) { showToast('กรอกชื่อผู้ใช้และรหัสผ่านเว็บไซต์ให้ครบ', 'warning'); return; }
    btn.disabled = true;
    const gen = modeGen;
    try {
      await apiRequest('/api/account/login', { method: 'POST', body: JSON.stringify({ username, password: pwdEl.value }) });
    } catch (err) {
      pwdEl.value = '';
      btn.disabled = false;
      showToast(`ล็อกอินเว็บไซต์ไม่สำเร็จ: ${err.message}`, 'error');
      return;
    }
    pwdEl.value = '';
    try {
      if (gen !== modeGen) return;
      await connectLive(gen);
      if (gen === modeGen && state.siteUser) { showToast(`เข้าสู่ระบบเว็บไซต์เป็น ${state.siteUser.username}`, 'success'); switchTab('home'); }
    } catch (err) {
      if (handleLiveAuthError(err, gen)) return;
      state.streamMode = 'offline';
      renderAll();
      showToast(`ล็อกอินสำเร็จ แต่โหลดข้อมูลไม่ได้: ${err.message} — จะลองใหม่เอง`, 'warning');
      scheduleReconnect(gen);
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById('site-logout-btn').addEventListener('click', async () => {
    if (state.demoMode) return;
    try { await apiRequest('/api/account/logout', { method: 'POST', body: '{}' }); } catch (err) { showToast(`ออกจากระบบไม่สำเร็จ: ${err.message}`, 'error'); return; }
    if (state.demoMode) return;
    endLiveSession();
    showToast('ออกจากระบบเว็บไซต์แล้ว', 'info');
  });

  // History filter
  document.querySelectorAll('.hist-filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.historyFilter = btn.getAttribute('data-hist-filter');
      renderHistoryTab();
    });
  });

  // Settings
  document.getElementById('concurrency-range').addEventListener('input', (e) => {
    state.systemConfig.concurrency = Number(e.target.value);
    document.getElementById('concurrency-val').textContent = String(state.systemConfig.concurrency);
  });
  document.getElementById('tw-start').addEventListener('input', (e) => { state.systemConfig.start = e.target.value; });
  document.getElementById('tw-end').addEventListener('input', (e) => { state.systemConfig.end = e.target.value; });
  document.getElementById('save-system-btn').addEventListener('click', async () => {
    if (!state.demoMode) { showToast('โหมด LIVE: ตั้งค่าระบบอยู่ที่ json/config.json ของ server — หน้านี้ไม่ได้ส่งอะไรไป', 'warning'); return; }
    showToast('บันทึกตั้งค่าระบบเรียบร้อยแล้ว', 'success');
  });
  document.getElementById('save-webhooks-btn').addEventListener('click', async () => {
    state.webhooks = {
      discord: document.getElementById('wh-discord').value.trim(),
      tgToken: document.getElementById('wh-tg-token').value.trim(),
      tgChat: document.getElementById('wh-tg-chat').value.trim(),
    };
    if (!state.demoMode) { showToast('โหมด LIVE: server ไม่มีระบบแจ้งเตือน — หน้านี้ไม่ได้ส่ง webhook ไปที่ไหน', 'warning'); return; }
    showToast('บันทึกการแจ้งเตือนเรียบร้อยแล้ว', 'success');
  });

  // API URL override
  document.getElementById('api-url-save-btn').addEventListener('click', async () => {
    const val = normalizeApiBase(document.getElementById('api-url-input').value);
    if (val === null) { showToast(`API URL ต้องเป็นโฮสต์เดียวกับหน้านี้ (${location.origin}) — ไม่ได้บันทึก`, 'error'); return; }
    try { if (val) localStorage.setItem(API_OVERRIDE_KEY, val); else localStorage.removeItem(API_OVERRIDE_KEY); } catch {}
    renderSettingsTab();
    showToast(val ? `บันทึก API URL: ${val}` : 'รีเซ็ตเป็น Same-Origin ("") แล้ว', 'success');
  });
  document.getElementById('api-url-reset-btn').addEventListener('click', () => {
    try { localStorage.removeItem(API_OVERRIDE_KEY); } catch {}
    document.getElementById('api-url-input').value = '';
    renderSettingsTab();
    showToast('รีเซ็ต API URL เป็นค่าเริ่มต้นแล้ว', 'info');
  });
  document.getElementById('api-url-test-btn').addEventListener('click', async () => {
    const val = document.getElementById('api-url-input').value.trim().replace(/\/+$/, '');
    try {
      await apiRequest('/api/account/me', {}, val);
      showToast('เชื่อมต่อ server สำเร็จ', 'success');
    } catch (err) {
      showToast(`ทดสอบไม่ผ่าน: ${err.message}`, 'error');
    }
  });

  // Live Log drawer
  document.getElementById('live-log-toggle').addEventListener('click', () => {
    state.logOpen = !state.logOpen;
    savePrefs({ log_open: state.logOpen });
    renderLogs();
  });
  document.getElementById('live-log-copy').addEventListener('click', () => {
    copyText(state.logs.map((l) => `[${formatClock(l.ts)}] [${l.level}] ${l.message}`).join('\n'), 'คัดลอก Live Log แล้ว');
  });
  document.getElementById('live-log-clear').addEventListener('click', () => {
    state.logs = [];
    renderLogs();
  });
}

// ================= BOOT =================
async function boot() {
  hydrateIcons();
  if (state.demoMode) seedDemoData(); else clearToLiveState();
  bindEvents();
  switchTab(state.activeTab);
  renderAll();

  if (!state.demoMode) {
    const gen = modeGen;
    try {
      await connectLive(gen);
      if (gen !== modeGen) return;
      addLog(state.siteUser ? 'SUCCESS' : 'INFO', state.siteUser ? `เชื่อมต่อ server สำเร็จ (${state.siteUser.username})` : 'เชื่อมต่อ server แล้ว — รอล็อกอินบัญชีเว็บไซต์');
      return;
    } catch (err) {
      if (gen !== modeGen) return;
      // Stay in live mode and say so: switching to demo quietly would show made-up numbers as real.
      state.streamMode = 'offline';
      renderAll();
      addLog('ERROR', `เชื่อมต่อ server ไม่สำเร็จ: ${err.message} — ยังอยู่ในโหมด LIVE และจะลองใหม่ทุก ${RECONNECT_MS / 1000} วินาที กดสลับเป็น Demo ได้ที่มุมขวาบน`);
      scheduleReconnect(gen);
      return;
    }
  }
  addLog('INFO', 'เริ่มต้นในโหมด Demo — พร้อมทดสอบทั้ง 4 ขั้นตอน');
}

// A module runs after parsing; keep the old DOMContentLoaded hook working either way.
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
