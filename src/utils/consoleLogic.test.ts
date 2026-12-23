import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildApiUrl,
  calcQuizPercent,
  extractTokenFromAuthResponse,
  filterJobs,
  isSameBangkokDay,
  maskUsername,
  parseAccountLines,
  parseCredentialLines,
  resolveApiBaseUrl,
  summarizeExchangeResults,
} from './consoleLogic.ts';

test('parseAccountLines parses username|token, OAuth URL, and direct JWT', () => {
  const raw = [
    'Zata_TH_Pro|eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.demo_token_01',
    'https://academy.rov.in.th/auth/callback/?access_token=rov_oauth_sample_9921&state=1',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyMDI2MDQxIn0.demo_direct',
    'badline',
    'short|123',
  ].join('\n');

  const res = parseAccountLines(raw);
  assert.equal(res.totalLines, 5);
  assert.equal(res.valid.length, 3);
  assert.equal(res.invalidCount, 2);
  assert.equal(res.duplicateCount, 0);

  assert.equal(res.valid[0].username, 'Zata_TH_Pro');
  assert.equal(res.valid[0].token_source_label, 'USER_TOKEN');

  assert.equal(res.valid[1].token, 'rov_oauth_sample_9921');
  assert.equal(res.valid[1].token_source_label, 'OAUTH_URL');

  assert.equal(res.valid[2].token_source_label, 'JWT_DIRECT');
});

test('parseAccountLines deduplicates repeated tokens when enabled', () => {
  const raw = [
    'acc1|same_token_123456',
    'acc2|same_token_123456',
    'https://academy.rov.in.th/auth/callback/?access_token=same_token_123456',
  ].join('\n');

  const deduped = parseAccountLines(raw, true);
  assert.equal(deduped.valid.length, 1);
  assert.equal(deduped.duplicateCount, 2);

  const rawAll = parseAccountLines(raw, false);
  assert.equal(rawAll.valid.length, 3);
  assert.equal(rawAll.duplicateCount, 0);
});

test('parseAccountLines decodes URI-encoded OAuth access tokens', () => {
  const res = parseAccountLines('https://academy.rov.in.th/auth/callback/?access_token=abc%2B123%3D');
  assert.equal(res.valid.length, 1);
  assert.equal(res.valid[0].token, 'abc+123=');
});

test('parseAccountLines keeps a malformed %-escape instead of throwing', () => {
  const res = parseAccountLines('https://academy.rov.in.th/auth/callback/?access_token=abc%E0%A4%A_123');
  assert.equal(res.valid.length, 1);
  assert.equal(res.valid[0].token, 'abc%E0%A4%A_123');
});

test('parseAccountLines rejects a callback URL that carries no access_token', () => {
  const res = parseAccountLines('https://academy.rov.in.th/auth/callback/?code=abc123456789');
  assert.equal(res.valid.length, 0);
  assert.equal(res.invalidCount, 1);
});

test('parseAccountLines takes the token out of user|callback-URL lines', () => {
  const res = parseAccountLines('player1|https://academy.rov.in.th/auth/callback/?access_token=tok_abc_123456&state=1');
  assert.equal(res.valid.length, 1);
  assert.equal(res.valid[0].username, 'player1');
  assert.equal(res.valid[0].token, 'tok_abc_123456');
  assert.equal(parseAccountLines('player1|https://academy.rov.in.th/auth/callback/?code=abc123456789').valid.length, 0);
});

test('parseAccountLines does not split a callback URL at a | inside it', () => {
  const res = parseAccountLines('https://academy.rov.in.th/auth/callback/?state=a|b&access_token=tok_abc_123456');
  assert.equal(res.valid.length, 1);
  assert.equal(res.valid[0].token, 'tok_abc_123456');
  assert.equal(res.valid[0].token_source_label, 'OAUTH_URL');
});

test('resolveApiBaseUrl and buildApiUrl handle overrides and trailing slashes cleanly', () => {
  assert.equal(resolveApiBaseUrl('', ''), '');
  assert.equal(resolveApiBaseUrl('https://default.local/', 'https://override.local///'), 'https://override.local');
  assert.equal(resolveApiBaseUrl('https://default.local/', null), 'https://default.local');
  assert.equal(buildApiUrl('', '/api/jobs/status'), '/api/jobs/status');
  assert.equal(buildApiUrl('https://bot.example.com///', '/api/events'), 'https://bot.example.com/api/events');
});

test('filterJobs filters by status and search text across fields', () => {
  const jobs = [
    { account_id: 'a1', username: 'Krixi_TH', status: 'RUNNING', detail: 'step 2', token_source_label: 'OAUTH_URL' },
    { account_id: 'a2', username: 'Valhein_02', status: 'QUEUED', detail: 'waiting', token_source_label: 'USER_TOKEN' },
    { account_id: 'a3', username: 'Murad_Err', status: 'FAILED', detail: '401 expired', token_source_label: 'JWT_DIRECT' },
  ];
  assert.equal(filterJobs(jobs, 'ALL', '').length, 3);
  assert.equal(filterJobs(jobs, 'RUNNING', '').length, 1);
  assert.equal(filterJobs(jobs, 'ALL', '401').length, 1);
  assert.equal(filterJobs(jobs, 'QUEUED', 'krixi').length, 0);
});

test('isSameBangkokDay checks Asia/Bangkok UTC+7 boundary accurately', () => {
  // 2026-12-23T00:30:00+07:00 is 2026-12-22T17:30:00Z
  const ref = Date.parse('2026-12-23T05:00:00Z'); // 12:00 Bangkok
  const earlySameDay = Date.parse('2026-12-22T17:30:00Z'); // 00:30 Bangkok same day
  const latePrevDay = Date.parse('2026-12-22T16:30:00Z'); // 23:30 Bangkok prev day
  assert.equal(isSameBangkokDay(earlySameDay, ref), true);
  assert.equal(isSameBangkokDay(latePrevDay, ref), false);
});

test('parseCredentialLines parses colon, pipe, semicolon, tab, preserves colons in password, and dedupes', () => {
  const raw = [
    'player1:pass:with:colon',
    'player2|secretPass2',
    'PLAYER1:duplicateUserPass',
    'player3;pass3',
    'player4\tpass4',
    'only_username',
    'empty_pass:',
  ].join('\n');

  const res = parseCredentialLines(raw, true);
  assert.equal(res.totalLines, 7);
  assert.equal(res.valid.length, 4);
  assert.equal(res.duplicateCount, 1);
  assert.equal(res.invalidCount, 2);
  assert.equal(res.valid[0].username, 'player1');
  assert.equal(res.valid[0].password, 'pass:with:colon');
  assert.equal(res.valid[1].username, 'player2');
  assert.equal(res.valid[1].password, 'secretPass2');
  assert.equal(res.valid[2].username, 'player3');
  assert.equal(res.valid[3].username, 'player4');

  const noDedupe = parseCredentialLines(raw, false);
  assert.equal(noDedupe.valid.length, 5);
  assert.equal(noDedupe.duplicateCount, 0);
});

test('parseCredentialLines splits at the leftmost separator', () => {
  const res = parseCredentialLines('user01:pa|ss99\nuser02|pa:ss;99');
  assert.deepEqual(res.valid, [
    { username: 'user01', password: 'pa|ss99' },
    { username: 'user02', password: 'pa:ss;99' },
  ]);
});

test('extractTokenFromAuthResponse normalizes direct tokens, callback URLs, and CAPTCHA responses', () => {
  const direct = extractTokenFromAuthResponse({ access_token: 'tok_direct_123', account_id: 'acc_1', username: 'Krixi' });
  assert.equal(direct.token, 'tok_direct_123');
  assert.equal(direct.status, 'SUCCESS');
  assert.equal(direct.captcha_required, false);

  const fromUrl = extractTokenFromAuthResponse(
    { callback_url: 'https://academy.rov.in.th/auth/callback/?access_token=rov%5Furl%5Ftok&state=ok' },
    'Valhein'
  );
  assert.equal(fromUrl.token, 'rov_url_tok');
  assert.equal(fromUrl.username, 'Valhein');
  assert.equal(fromUrl.status, 'SUCCESS');

  const captcha = extractTokenFromAuthResponse({ captcha_required: true, message: 'ต้องยืนยันภาพ' }, 'Nakroth_Smurf');
  assert.equal(captcha.token, '');
  assert.equal(captcha.captcha_required, true);
  assert.equal(captcha.status, 'CAPTCHA_REQUIRED');
  assert.equal(captcha.message, 'ต้องยืนยันภาพ');
});

test('maskUsername, calcQuizPercent, and summarizeExchangeResults match UI specs', () => {
  assert.equal(maskUsername('demo_player01'), 'dem••••01');
  assert.equal(maskUsername('ab'), 'a••');
  assert.equal(maskUsername('Krixi'), 'Kr•••i');
  assert.equal(calcQuizPercent(40, 96), 42);
  assert.equal(calcQuizPercent(96, 96), 100);
  assert.equal(calcQuizPercent(10, 0), 0);

  const sum = summarizeExchangeResults([
    { name: 'ตั๋วสุ่มสกิน', cost: 300, currency: 'SILVER', status: 'SUCCESS' },
    { name: 'บัตร EXP x2 (1 วัน)', cost: 120, currency: 'SILVER', status: 'SUCCESS' },
    { name: 'กล่องสุ่มฮีโร่', cost: 200, currency: 'GOLD', status: 'INSUFFICIENT' },
  ]);
  assert.equal(sum.successCount, 2);
  assert.equal(sum.totalCount, 3);
});


