export interface ParsedAccountLine {
  username: string;
  token: string;
  token_source_label: 'USER_TOKEN' | 'OAUTH_URL' | 'JWT_DIRECT' | 'TOKEN';
}

export interface ParseResult {
  valid: ParsedAccountLine[];
  invalidCount: number;
  duplicateCount: number;
  totalLines: number;
}

// A malformed %-escape must not throw out of a click handler.
export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseAccountLines(rawText: string, dedupe = true): ParseResult {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const valid: ParsedAccountLine[] = [];
  const seenTokens = new Set<string>();
  let invalidCount = 0;
  let duplicateCount = 0;

  lines.forEach((line, idx) => {
    let username = '';
    let token = '';
    let source: ParsedAccountLine['token_source_label'] = 'TOKEN';

    let rest = line;
    // A | inside a callback URL is part of the URL, not a user|token separator.
    const sep = line.indexOf('|');
    const named = sep >= 0 && !/^https?:\/\/|access_token=/i.test(line.slice(0, sep));
    if (named) {
      username = line.slice(0, sep).trim();
      rest = line.slice(sep + 1).trim();
    }

    if (/^https?:\/\/|access_token=/i.test(rest)) {
      const match =
        rest.match(/[?&#]access_token=([^&#\s]+)/i) ||
        rest.match(/access_token=([^&#\s]+)/i);
      if (match && match[1]) {
        token = safeDecode(match[1]);
        source = 'OAUTH_URL';
      }
    } else if (named || rest.length >= 16) {
      token = rest;
      source = named ? 'USER_TOKEN' : 'JWT_DIRECT';
    }

    if (token && token.length >= 8) {
      if (dedupe && seenTokens.has(token)) {
        duplicateCount += 1;
        return;
      }
      seenTokens.add(token);
      valid.push({
        username: username || `acc_${Date.now().toString().slice(-4)}_${idx + 1}`,
        token,
        token_source_label: source,
      });
    } else {
      invalidCount += 1;
    }
  });

  return { valid, invalidCount, duplicateCount, totalLines: lines.length };
}

export function resolveApiBaseUrl(defaultBase: string, savedOverride: string | null | undefined): string {
  const chosen = savedOverride != null && savedOverride.trim() !== '' ? savedOverride.trim() : String(defaultBase || '').trim();
  return chosen.replace(/\/+$/, '');
}

export function buildApiUrl(apiBaseUrl: string, path: string): string {
  const base = String(apiBaseUrl || '').replace(/\/+$/, '');
  return `${base}${path}`;
}

export interface JobFilterItem {
  account_id?: string;
  username?: string;
  token_source_label?: string;
  status?: string;
  detail?: string;
}

export function filterJobs<T extends JobFilterItem>(jobs: T[], statusFilter: string, search: string): T[] {
  const st = String(statusFilter || 'ALL').toUpperCase();
  const q = String(search || '').trim().toLowerCase();
  return (jobs || []).filter((job) => {
    const jobSt = String(job.status || '').toUpperCase();
    if (st !== 'ALL' && jobSt !== st) return false;
    if (q) {
      const hay = `${job.username || ''} ${job.account_id || ''} ${job.token_source_label || ''} ${job.detail || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function isSameBangkokDay(ts: number, referenceTs: number = Date.now()): boolean {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' });
  return fmt.format(new Date(ts)) === fmt.format(new Date(referenceTs));
}

export interface ParsedCredential {
  username: string;
  password: string;
}

export interface CredentialParseResult {
  valid: ParsedCredential[];
  invalidCount: number;
  duplicateCount: number;
  totalLines: number;
}

export function parseCredentialLines(rawText: string, dedupe = true): CredentialParseResult {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const valid: ParsedCredential[] = [];
  const seenUsers = new Set<string>();
  let invalidCount = 0;
  let duplicateCount = 0;

  lines.forEach((line) => {
    // Split at the leftmost separator, so a password may contain any of them.
    let sepIndex = -1;
    for (const sep of ['|', ':', ';', '\t']) {
      const idx = line.indexOf(sep);
      if (idx > 0 && (sepIndex === -1 || idx < sepIndex)) sepIndex = idx;
    }
    if (sepIndex <= 0) {
      invalidCount += 1;
      return;
    }
    const username = line.slice(0, sepIndex).trim();
    const password = line.slice(sepIndex + 1).trim();
    if (!username || !password) {
      invalidCount += 1;
      return;
    }
    const key = username.toLowerCase();
    if (dedupe && seenUsers.has(key)) {
      duplicateCount += 1;
      return;
    }
    seenUsers.add(key);
    valid.push({ username, password });
  });

  return { valid, invalidCount, duplicateCount, totalLines: lines.length };
}

export interface NormalizedAuthResult {
  token: string;
  callback_url: string;
  captcha_required: boolean;
  status: string;
  message: string;
  account_id: string;
  username: string;
}

export function extractTokenFromAuthResponse(payload: Record<string, unknown> | null | undefined, fallbackUsername = ''): NormalizedAuthResult {
  const data = payload && typeof payload === 'object' ? payload : {};
  const callbackUrl = String(data.callback_url || data.redirect_url || data.oauth_url || '');
  let token = String(data.access_token || data.token || data.jwt || data.session_token || '').trim();
  if (!token && callbackUrl) {
    const m = callbackUrl.match(/[?&#]access_token=([^&#\s]+)/i) || callbackUrl.match(/access_token=([^&#\s]+)/i);
    if (m && m[1]) token = safeDecode(m[1]);
  }
  const captchaRequired = Boolean(data.captcha_required) || String(data.error || data.status || '').toUpperCase().includes('CAPTCHA');
  const rawStatus = String(data.status || '').toUpperCase();
  const status = captchaRequired
    ? 'CAPTCHA_REQUIRED'
    : token
      ? 'SUCCESS'
      : rawStatus || 'READY';

  return {
    token,
    callback_url: callbackUrl,
    captcha_required: captchaRequired,
    status,
    message: String(data.message || data.error || ''),
    account_id: String(data.account_id || ''),
    username: String(data.username || fallbackUsername || ''),
  };
}

export function maskUsername(username: string): string {
  const s = String(username || '').trim();
  if (!s) return '-';
  if (s.length <= 3) return `${s[0]}••`;
  if (s.length <= 5) return `${s.slice(0, 2)}•••${s.slice(-1)}`;
  return `${s.slice(0, 3)}••••${s.slice(-2)}`;
}

export function calcQuizPercent(answered: number, total: number): number {
  const t = Number(total) || 0;
  const a = Number(answered) || 0;
  if (t <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((a / t) * 100)));
}

export interface ExchangeResultItem {
  name: string;
  cost: number;
  currency: 'SILVER' | 'GOLD' | string;
  status: 'SUCCESS' | 'INSUFFICIENT' | 'FAILED' | string;
}

export function summarizeExchangeResults(items: ExchangeResultItem[]): { successCount: number; totalCount: number } {
  const list = Array.isArray(items) ? items : [];
  const successCount = list.filter((x) => String(x.status || '').toUpperCase() === 'SUCCESS').length;
  return { successCount, totalCount: list.length };
}


