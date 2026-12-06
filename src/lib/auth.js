/**
 * encrypt-bvv · /kvset 登录态
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 *
 * 密码只从 Worker 环境变量 KV_ADMIN_PASSWORD 读取，绝不写入仓库与前端。
 * 登录成功后下发 HMAC 签名 Cookie，由密码本身派生签名密钥，
 * 因此无状态、无需额外存储，改密码后旧会话自动失效。
 */

import { base64UrlDecode, base64UrlEncode, timingSafeEqual } from './http.js';

export const SESSION_COOKIE = 'bvv_admin';
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 小时

const encoder = new TextEncoder();

export function getAdminPassword(env) {
  return String(env?.KV_ADMIN_PASSWORD ?? '');
}

export async function isConfigured(env) {
  return getAdminPassword(env).length > 0;
}

async function sign(password, payload) {
  const key = await crypto.subtle.importKey(
    'raw',
    // 会话签名盐值。改动会使所有已签发的登录 Cookie 立即失效（重新登录即可）。
    encoder.encode('encrypt-bvv:session:v1:' + password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return base64UrlEncode(mac);
}

export async function createSessionToken(env) {
  const password = getAdminPassword(env);
  const payload = base64UrlEncode(
    encoder.encode(JSON.stringify({ exp: Date.now() + SESSION_TTL_SECONDS * 1000 })),
  );
  return `${payload}.${await sign(password, payload)}`;
}

export async function verifySessionToken(env, token) {
  const password = getAdminPassword(env);
  if (!password || !token) return false;

  const index = token.lastIndexOf('.');
  if (index <= 0) return false;
  const payload = token.slice(0, index);
  const mac = token.slice(index + 1);
  const expected = await sign(password, payload);
  if (!(await timingSafeEqual(mac, expected))) return false;

  try {
    const data = JSON.parse(new TextDecoder().decode(base64UrlDecode(payload)));
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export function readCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    if (trimmed.slice(0, eq) === name) return decodeURIComponent(trimmed.slice(eq + 1));
  }
  return '';
}

export async function isAuthed(request, env) {
  return verifySessionToken(env, readCookie(request, SESSION_COOKIE));
}

export function sessionCookie(token, { secure = true } = {}) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

/**
 * 简单的暴力破解缓解：按 IP 记录失败次数（内存态，单实例有效）。
 */
const attempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

export function clientIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

export function isRateLimited(ip) {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function recordFailure(ip) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || now - entry.first > WINDOW_MS) {
    attempts.set(ip, { first: now, count: 1 });
    return;
  }
  entry.count += 1;
}

export function clearFailures(ip) {
  attempts.delete(ip);
}

/** 校验提交的密码是否与环境变量一致（常量时间比较）。 */
export async function checkPassword(env, submitted) {
  const expected = getAdminPassword(env);
  if (!expected) return false;
  return timingSafeEqual(String(submitted ?? ''), expected);
}
