import {appOrigin, digest, fail, HttpError} from './security.mjs';

const DAY = 86400;
const DAILY_LIMIT = 20;
const verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export function feedbackSiteKey(env) {
  const key = env.TURNSTILE_SITE_KEY?.trim();
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  if (!key || !secret) return null;
  // Never permit Cloudflare's always-pass test credentials on a public domain.
  const local = ['localhost', '127.0.0.1'].includes(new URL(appOrigin(env)).hostname);
  if (!local && [key, secret].some(value => /^[123]x0{12}/.test(value))) return null;
  return key;
}

export async function verifyFeedback(env, token, fetcher) {
  if (!feedbackSiteKey(env)) fail(503, 'verification_unavailable');
  if (typeof token !== 'string' || !token.trim() || token.length > 2048) fail(403, 'verification_failed');
  let result;
  try {
    const response = await fetcher(verifyUrl, {
      method: 'POST',
      body: new URLSearchParams({secret: env.TURNSTILE_SECRET_KEY.trim(), response: token}),
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error();
    result = await response.json();
  } catch {
    fail(503, 'verification_unavailable');
  }
  if (result?.success !== true || result.hostname !== new URL(appOrigin(env)).hostname ||
      result.action !== 'feedback') fail(403, 'verification_failed');
}

export async function reserveFeedback(db, submission, ip, email, message, now) {
  const normalized = message.normalize('NFKC').toLowerCase()
    .replace(/[\u200B\uFEFF]/gu, '').replace(/\s+/gu, ' ').trim();
  const [byEmail, byIP] = await Promise.all([
    digest(JSON.stringify(['email', email.toLowerCase(), normalized])),
    digest(JSON.stringify(['ip', ip, normalized])),
  ]);
  const since = now - DAY;
  // D1 serializes writes. Check both constraints in the same statement as the insert.
  const result = await db.prepare(`INSERT OR IGNORE INTO feedback_guard
    (id, ip_hash, email_message_hash, ip_message_hash, created_at)
    SELECT ?,?,?,?,?
    WHERE NOT EXISTS (SELECT 1 FROM feedback_guard WHERE email_message_hash=? AND created_at>?)
      AND NOT EXISTS (SELECT 1 FROM feedback_guard WHERE ip_message_hash=? AND created_at>?)
      AND (SELECT COUNT(*) FROM feedback_guard WHERE ip_hash=? AND created_at>?) < ?`)
    .bind(submission, ip, byEmail, byIP, now, byEmail, since, byIP, since, ip, since, DAILY_LIMIT).run();
  if (result.meta.changes === 1) return;
  const quota = await db.prepare('SELECT COUNT(*) AS n, MIN(created_at) AS oldest FROM feedback_guard WHERE ip_hash=? AND created_at>?')
    .bind(ip, since).first();
  if (quota.n >= DAILY_LIMIT) {
    const error = new HttpError(429, 'feedback_daily_limit');
    error.retryAfter = Math.max(1, quota.oldest + DAY - now);
    throw error;
  }
  fail(409, 'feedback_duplicate');
}

export async function clearFeedbackLimits(db, now) {
  await db.batch([
    db.prepare('DELETE FROM feedback_guard WHERE created_at <= ?').bind(now - DAY),
    db.prepare("DELETE FROM rate_limits WHERE key GLOB 'feedback:*' AND window_start <= ?").bind(now - DAY),
  ]);
}
