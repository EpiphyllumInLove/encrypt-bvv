/**
 * 妖精 BVV · Cloudflare Worker 入口
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 *
 * 路由：
 *   GET  /                 主页面：输入框 + 确认按钮 + 封面 / 标题 / 密文
 *   POST /api/video        解析视频链接并返回 { bvid, title, cover, cipher }
 *   GET  /kvset            管理页面（未登录显示密码表单）
 *   POST /kvset/login      校验 KV_ADMIN_PASSWORD 并下发会话 Cookie
 *   POST /kvset/logout     注销
 *   GET  /api/kv           列表（?limit&cursor&prefix）或读取单条（?key=BV...）
 *   POST /api/kv           写入 { key, value }
 *   DELETE /api/kv?key=    删除
 *   POST /api/kv/encrypt   用 ENCRYPTION_SECRET 加密 { key, plaintext }
 *   GET  /api/kv/export    导出全部键值
 *   POST /api/kv/import    导入 [{ key, value }]
 *   GET  /license          开源协议全文
 */

import { parseInput, fetchVideoInfo, VideoError } from './lib/bilibili.js';
import { encrypt, CipherError } from './lib/crypto.js';
import {
  checkPassword,
  clearCookie,
  clearFailures,
  clientIp,
  createSessionToken,
  isAuthed,
  isConfigured,
  isRateLimited,
  recordFailure,
  sessionCookie,
} from './lib/auth.js';
import { fail, html, json, ok } from './lib/http.js';
import { renderConsolePage, renderLoginPage } from './templates/admin.js';
import { renderHomePage } from './templates/home.js';

const KV_BINDING = 'BVV_KV';
const MAX_VALUE_BYTES = 256 * 1024;
const MAX_IMPORT_ITEMS = 500;
const MAX_LIST_LIMIT = 100;

export default {
  async fetch(request, env, ctx) {
    try {
      return await route(request, env, ctx);
    } catch (error) {
      console.error('[妖精BVV] 未捕获异常:', error && error.stack ? error.stack : error);
      if (new URL(request.url).pathname.startsWith('/api/')) {
        return fail('服务器内部错误，请稍后再试。', 500);
      }
      return html(
        `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>服务异常 · 妖精 BVV</title></head>
         <body style="font-family:system-ui;background:#070b14;color:#eaf2ff;padding:60px">
         <h1>服务暂时不可用</h1><p>请稍后刷新页面重试。</p></body></html>`,
        { status: 500 },
      );
    }
  },
};

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = normalizePath(url.pathname);
  const method = request.method.toUpperCase();

  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { Allow: 'GET, POST, DELETE, HEAD, OPTIONS' } });

  // 首页
  if (path === '/' && (method === 'GET' || method === 'HEAD')) {
    return html(renderHomePage());
  }

  if (path === '/robots.txt') {
    return new Response('User-agent: *\nDisallow: /kvset\nDisallow: /api/\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
    });
  }

  if (path === '/license' && (method === 'GET' || method === 'HEAD')) {
    return html(renderLicensePage());
  }

  if (path === '/api/video' && method === 'POST') {
    return handleVideo(request, env);
  }

  if (path === '/api/health') {
    return ok({
      service: 'fairy-bvv',
      kv: Boolean(env[KV_BINDING]),
      adminConfigured: await isConfigured(env),
      secretConfigured: Boolean(env.ENCRYPTION_SECRET),
      time: new Date().toISOString(),
    });
  }

  // 管理页面
  if (path === '/kvset' && (method === 'GET' || method === 'HEAD')) {
    if (!(await isConfigured(env))) return html(renderSetupGuide(), { status: 503 });
    if (!(await isAuthed(request, env))) return html(renderLoginPage());
    return html(renderConsolePage());
  }

  if (path === '/kvset/login' && method === 'POST') {
    return handleLogin(request, env);
  }

  if (path === '/kvset/logout' && method === 'POST') {
    return new Response(null, {
      status: 303,
      headers: {
        Location: '/kvset',
        'Set-Cookie': clearCookie(),
        'Cache-Control': 'no-store',
      },
    });
  }

  // KV 管理接口
  if (path === '/api/kv') {
    if (!(await requireAdmin(request, env))) return fail('登录已过期，请重新登录。', 401);
    if (method === 'GET') return handleKvGet(url, env);
    if (method === 'POST') return handleKvPut(request, env);
    if (method === 'DELETE') return handleKvDelete(url, env);
    return fail('不支持的请求方法。', 405);
  }

  if (path === '/api/kv/encrypt' && method === 'POST') {
    if (!(await requireAdmin(request, env))) return fail('登录已过期，请重新登录。', 401);
    return handleEncrypt(request, env);
  }

  if (path === '/api/kv/export' && method === 'GET') {
    if (!(await requireAdmin(request, env))) return fail('登录已过期，请重新登录。', 401);
    return handleExport(env);
  }

  if (path === '/api/kv/import' && method === 'POST') {
    if (!(await requireAdmin(request, env))) return fail('登录已过期，请重新登录。', 401);
    return handleImport(request, env);
  }

  return html(renderNotFound(), { status: 404 });
}

function normalizePath(pathname) {
  if (!pathname) return '/';
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.replace(/\/+$/, '') || '/';
  return pathname;
}

async function requireAdmin(request, env) {
  if (!(await isConfigured(env))) return false;
  return isAuthed(request, env);
}

/* ------------------------------------------------------------------ */
/* 视频查询                                                            */
/* ------------------------------------------------------------------ */

async function handleVideo(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail('请求格式不正确，需要 JSON。', 400);
  }

  const raw = String(body?.input ?? '').trim();
  if (!raw) return fail('请输入视频链接、BV 号或 AV 号。', 400);
  if (raw.length > 512) return fail('输入内容过长。', 400);

  const parsed = parseInput(raw);
  if (!parsed) {
    return fail('无法识别输入内容，请检查链接、BV 号或 AV 号是否正确。', 422);
  }

  let info;
  try {
    info = await fetchVideoInfo(parsed);
  } catch (error) {
    if (error instanceof VideoError) return fail(error.message, 502, { code: error.code });
    throw error;
  }

  const kv = kvBinding(env);
  let cipher = '';
  if (kv) {
    try {
      cipher = (await kv.get(info.bvid)) ?? '';
    } catch (error) {
      console.error('[妖精BVV] KV 读取失败:', error);
    }
  }

  return ok({
    bvid: info.bvid,
    aid: info.aid,
    title: info.title,
    cover: info.cover,
    cipher,
    hint: cipher ? '' : '该视频尚未在 KV 中设置密文。',
  });
}

/* ------------------------------------------------------------------ */
/* 登录 / 注销                                                         */
/* ------------------------------------------------------------------ */

async function handleLogin(request, env) {
  if (!(await isConfigured(env))) return html(renderSetupGuide(), { status: 503 });

  const ip = clientIp(request);
  if (isRateLimited(ip)) {
    return html(renderLoginPage({ error: '尝试次数过多，请 10 分钟后再试。' }), { status: 429 });
  }

  let password = '';
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      password = String((await request.json())?.password ?? '');
    } catch {
      password = '';
    }
  } else {
    const form = await request.formData().catch(() => null);
    password = form ? String(form.get('password') ?? '') : '';
  }

  if (!(await checkPassword(env, password))) {
    recordFailure(ip);
    const secure = new URL(request.url).protocol === 'https:';
    const response = html(renderLoginPage({ error: '密码不正确。' }), { status: 401 });
    if (!secure) return response;
    return response;
  }

  clearFailures(ip);
  const token = await createSessionToken(env);
  const secure = new URL(request.url).protocol === 'https:';

  if (contentType.includes('application/json')) {
    return json({ ok: true, token }, { headers: { 'Set-Cookie': sessionCookie(token, { secure }) } });
  }

  return new Response(null, {
    status: 303,
    headers: {
      Location: '/kvset',
      'Set-Cookie': sessionCookie(token, { secure }),
      'Cache-Control': 'no-store',
    },
  });
}

/* ------------------------------------------------------------------ */
/* KV 操作                                                             */
/* ------------------------------------------------------------------ */

function kvBinding(env) {
  return env[KV_BINDING] || null;
}

/** 规范化 BV 号：前两位统一大写，其余保持原样（BV 号区分大小写）。 */
export function normalizeBvKey(input) {
  const text = String(input ?? '').trim();
  const match = /^[Bb][Vv]([0-9A-Za-z]{10})$/.exec(text);
  if (!match) return null;
  return 'BV' + match[1];
}

async function handleKvGet(url, env) {
  const kv = kvBinding(env);
  if (!kv) return fail('KV 命名空间未绑定，请检查 wrangler 配置。', 500);

  const key = url.searchParams.get('key');
  if (key) {
    const normalized = normalizeBvKey(key);
    if (!normalized) return fail('键必须是合法的 BV 号（如 BV1xx411c7mD）。', 400);
    const value = await kv.get(normalized);
    return ok({ key: normalized, value: value ?? '', exists: value !== null });
  }

  const limitParam = Number(url.searchParams.get('limit') || '20');
  const limit = Math.min(Math.max(Number.isFinite(limitParam) ? limitParam : 20, 1), MAX_LIST_LIMIT);
  const cursor = url.searchParams.get('cursor') || undefined;
  const prefixRaw = url.searchParams.get('prefix') || '';
  const prefix = prefixRaw ? normalizeBvKey(prefixRaw) || prefixRaw.slice(0, 32) : undefined;

  const listed = await kv.list({ limit, cursor, prefix });

  const keys = await Promise.all(
    listed.keys.map(async (entry) => {
      let preview = '';
      try {
        const value = await kv.get(entry.name);
        preview = value ? previewOf(value) : '';
      } catch {
        preview = '（读取失败）';
      }
      return {
        name: entry.name,
        expiration: entry.expiration ?? null,
        metadata: entry.metadata ?? null,
        preview,
      };
    }),
  );

  return ok({
    keys,
    cursor: listed.list_complete ? null : listed.cursor || null,
    complete: Boolean(listed.list_complete),
    total: keys.length,
  });
}

function previewOf(value) {
  const text = String(value);
  return text.length > 160 ? text.slice(0, 160) + '…' : text;
}

async function handleKvPut(request, env) {
  const kv = kvBinding(env);
  if (!kv) return fail('KV 命名空间未绑定，请检查 wrangler 配置。', 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return fail('请求格式不正确，需要 JSON。', 400);
  }

  const key = normalizeBvKey(body?.key);
  if (!key) return fail('键必须是合法的 BV 号（如 BV1xx411c7mD）。', 400);

  const value = typeof body?.value === 'string' ? body.value : '';
  if (value.length > MAX_VALUE_BYTES) {
    return fail(`密文过长，最多 ${Math.floor(MAX_VALUE_BYTES / 1024)} KB。`, 413);
  }

  await kv.put(key, value);
  return ok({ key, size: new Blob([value]).size });
}

async function handleKvDelete(url, env) {
  const kv = kvBinding(env);
  if (!kv) return fail('KV 命名空间未绑定，请检查 wrangler 配置。', 500);

  const key = normalizeBvKey(url.searchParams.get('key'));
  if (!key) return fail('键必须是合法的 BV 号。', 400);

  await kv.delete(key);
  return ok({ key });
}

async function handleEncrypt(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return fail('请求格式不正确，需要 JSON。', 400);
  }

  const key = normalizeBvKey(body?.key);
  if (!key) return fail('键必须是合法的 BV 号。', 400);

  const plaintext = String(body?.plaintext ?? '');
  if (!plaintext) return fail('明文不能为空。', 400);
  if (plaintext.length > MAX_VALUE_BYTES) return fail('明文过长。', 413);

  try {
    const cipher = await encrypt(plaintext, key, env.ENCRYPTION_SECRET);
    return ok({ key, cipher });
  } catch (error) {
    if (error instanceof CipherError) return fail(error.message, 500, { code: error.code });
    throw error;
  }
}

async function handleExport(env) {
  const kv = kvBinding(env);
  if (!kv) return fail('KV 命名空间未绑定，请检查 wrangler 配置。', 500);

  const data = [];
  let cursor;
  do {
    const listed = await kv.list({ limit: 100, cursor });
    const chunk = await Promise.all(
      listed.keys.map(async (entry) => ({ key: entry.name, value: (await kv.get(entry.name)) ?? '' })),
    );
    data.push(...chunk);
    cursor = listed.list_complete ? undefined : listed.cursor;
  } while (cursor && data.length < 5000);

  data.sort((a, b) => a.key.localeCompare(b.key));
  return ok({ data });
}

async function handleImport(request, env) {
  const kv = kvBinding(env);
  if (!kv) return fail('KV 命名空间未绑定，请检查 wrangler 配置。', 500);

  let body;
  try {
    body = await request.json();
  } catch {
    return fail('请求格式不正确，需要 JSON。', 400);
  }

  if (!Array.isArray(body?.items)) return fail('items 必须是数组。', 400);
  if (body.items.length > MAX_IMPORT_ITEMS) return fail(`一次最多导入 ${MAX_IMPORT_ITEMS} 条。`, 413);

  let imported = 0;
  let skipped = 0;
  for (const item of body.items) {
    const key = normalizeBvKey(item?.key);
    const value = typeof item?.value === 'string' ? item.value : '';
    if (!key || value.length > MAX_VALUE_BYTES) {
      skipped += 1;
      continue;
    }
    await kv.put(key, value);
    imported += 1;
  }

  return ok({ imported, skipped });
}

/* ------------------------------------------------------------------ */
/* 静态页面                                                            */
/* ------------------------------------------------------------------ */

function renderSetupGuide() {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>需要初始化 · 妖精 BVV</title>
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:#070b14;
         color:#eaf2ff; font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif; padding:24px; }
  .box { max-width:560px; border:1px solid rgba(110,242,200,.22); background:rgba(19,27,45,.75);
         border-radius:18px; padding:30px; box-shadow:0 24px 70px rgba(0,0,0,.55); }
  h1 { font-size:20px; margin:0 0 12px; }
  p { color:#93a3bd; font-size:14px; line-height:1.7; margin:0 0 10px; }
  code { font-family:ui-monospace,Consolas,monospace; font-size:12.5px; background:rgba(148,163,184,.14);
         padding:2px 7px; border-radius:6px; color:#b9c7dd; }
  pre { background:#080d18; border:1px solid rgba(148,163,184,.16); border-radius:10px;
        padding:14px; font-size:12.5px; overflow:auto; color:#a5f3dc; }
  a { color:#6ef2c8; }
</style></head>
<body><div class="box">
  <h1>管理入口尚未初始化</h1>
  <p>请先在 Cloudflare Worker 上设置环境变量 <code>KV_ADMIN_PASSWORD</code>，然后再刷新本页。</p>
  <pre>npx wrangler secret put KV_ADMIN_PASSWORD
npx wrangler secret put ENCRYPTION_SECRET</pre>
  <p>同时确认 <code>wrangler.toml</code> 中的 KV 命名空间已绑定为 <code>BVV_KV</code>。</p>
  <p><a href="/">← 返回首页</a></p>
</div></body></html>`;
}

function renderNotFound() {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>页面不存在 · 妖精 BVV</title>
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center; background:#070b14;
         color:#eaf2ff; font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif; }
  .box { text-align:center; }
  h1 { font-size:26px; margin:0 0 10px; }
  p { color:#93a3bd; margin:0 0 18px; }
  a { color:#6ef2c8; }
</style></head>
<body><div class="box">
  <h1>404</h1>
  <p>这里什么都没有，只有妖精留下的雾气。</p>
  <a href="/">返回首页</a>
</div></body></html>`;
}

function renderLicensePage() {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>开源协议 · 妖精 BVV</title>
<style>
  body { margin:0; background:#070b14; color:#eaf2ff; font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;
         padding:40px 20px; line-height:1.75; }
  .wrap { max-width:820px; margin:0 auto; }
  h1 { font-size:24px; }
  h2 { font-size:17px; margin-top:28px; }
  p, li { color:#c7d2e4; font-size:14px; }
  code { font-family:ui-monospace,Consolas,monospace; background:rgba(148,163,184,.14); padding:2px 6px; border-radius:5px; }
  a { color:#6ef2c8; }
</style></head>
<body><div class="wrap">
  <h1>开源协议 · 妖精 BVV</h1>
  <p>本项目由 <strong>花林妖精</strong> 创作，以
    <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans" target="_blank" rel="noopener noreferrer">知识共享署名—相同方式共享 4.0 国际（CC BY-SA 4.0）</a>
    协议开源。</p>
  <h2>你可以自由地</h2>
  <ul>
    <li><strong>共享</strong>：以任何媒介或格式复制、发行本作品，包括商业用途。</li>
    <li><strong>演绎</strong>：修改、转换或以本作品为基础进行创作，包括商业用途。</li>
  </ul>
  <h2>但须遵守</h2>
  <ul>
    <li><strong>署名</strong>：必须给出适当的署名，提供指向本协议的链接，并说明是否作出了修改；不得暗示原作者为你或你的使用背书。</li>
    <li><strong>相同方式共享</strong>：若你修改、转换或以本作品为基础创作，必须采用与本文相同的协议分发你的作品。</li>
    <li><strong>不得增加限制</strong>：不得适用法律条款或技术措施，限制他人依本协议行使权利。</li>
  </ul>
  <p>协议全文：<a href="https://creativecommons.org/licenses/by-sa/4.0/legalcode.zh-hans" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0 法律文本</a></p>
  <p><a href="/">← 返回首页</a></p>
</div></body></html>`;
}

/* 供测试使用 */
export const __test__ = { normalizeBvKey, renderHomePage, renderConsolePage, renderLoginPage, renderLicensePage };
