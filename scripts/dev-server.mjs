/**
 * 妖精 BVV · 本地预览服务器（无需 wrangler）
 * 作者：花林妖精       协议：CC BY-SA 4.0
 *
 * 用内存 KV 模拟 Cloudflare KV，方便本地查看界面与接口行为。
 * 正式部署请使用 `npm run dev`（wrangler dev）或 `npm run deploy`。
 *
 *   node scripts/dev-server.mjs            # 默认 http://127.0.0.1:8787
 *   PORT=9000 node scripts/dev-server.mjs
 *   KV_ADMIN_PASSWORD=xxx ENCRYPTION_SECRET=yyy node scripts/dev-server.mjs
 */

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import worker from '../src/index.js';

const PORT = Number(process.env.PORT || 8787);

const store = new Map();
const memoryKv = {
  async get(key) {
    return store.has(key) ? store.get(key) : null;
  },
  async put(key, value) {
    store.set(key, value);
  },
  async delete(key) {
    store.delete(key);
  },
  async list({ limit = 20, cursor, prefix } = {}) {
    const keys = [...store.keys()].filter((k) => !prefix || k.startsWith(prefix)).sort();
    const start = cursor ? Number(cursor) : 0;
    const page = keys.slice(start, start + limit);
    return {
      keys: page.map((name) => ({ name })),
      list_complete: start + limit >= keys.length,
      cursor: String(start + limit),
    };
  },
};

const env = {
  BVV_KV: memoryKv,
  KV_ADMIN_PASSWORD: process.env.KV_ADMIN_PASSWORD || 'dev-password',
  ENCRYPTION_SECRET: process.env.ENCRYPTION_SECRET || 'dev-secret-please-change-0123456789',
};

const server = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;

  const request = new Request(`http://${req.headers.host || `127.0.0.1:${PORT}`}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
  });

  const response = await worker.fetch(request, env);
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  const buffer = Buffer.from(await response.arrayBuffer());
  res.end(buffer);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`妖精 BVV 本地预览： http://127.0.0.1:${PORT}`);
  console.log(`管理密码（本地默认）： ${env.KV_ADMIN_PASSWORD}`);
});

void readFile;
