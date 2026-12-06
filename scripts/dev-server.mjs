/**
 * encrypt-bvv · 本地预览服务器（无需 wrangler）
 * 作者：花林妖精       协议：CC BY-SA 4.0
 *
 * 用内存 KV 模拟 Cloudflare KV，并从 public/ 提供背景图等静态资源，
 * 方便本地查看界面与接口行为。
 * 正式部署请使用 `npm run dev`（wrangler dev）或 `npm run deploy`。
 *
 *   node scripts/dev-server.mjs            # 默认 http://127.0.0.1:8787
 *   PORT=9000 node scripts/dev-server.mjs
 *   KV_ADMIN_PASSWORD=xxx ENCRYPTION_SECRET=yyy node scripts/dev-server.mjs
 */

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import worker from '../src/index.js';

const PORT = Number(process.env.PORT || 8787);
const PUBLIC_DIR = path.resolve('public');

const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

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
  // 用本地文件系统模拟 Workers Assets
  ASSETS: {
    async fetch(request) {
      const { pathname } = new URL(request.url);
      const name = path.basename(pathname);
      // 防目录穿越：只允许 public/ 下的一级文件
      if (name !== pathname.slice(1) || name.includes('..')) {
        return new Response('Not Found', { status: 404 });
      }
      try {
        const data = await readFile(path.join(PUBLIC_DIR, name));
        return new Response(data, {
          headers: {
            'Content-Type': MIME[path.extname(name).toLowerCase()] || 'application/octet-stream',
            'Cache-Control': 'no-cache',
          },
        });
      } catch {
        return new Response('Not Found', { status: 404 });
      }
    },
  },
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
  console.log(`encrypt-bvv 本地预览： http://127.0.0.1:${PORT}`);
  console.log(`管理密码（本地默认）： ${env.KV_ADMIN_PASSWORD}`);
});
