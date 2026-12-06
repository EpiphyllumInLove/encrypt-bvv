import worker from '../src/index.js';
import { parseInput } from '../src/lib/bilibili.js';
import { encrypt, decrypt } from '../src/lib/crypto.js';

const cases = [
  'BV1GJ411x7h7', 'bv1GJ411x7h7', 'Bv1GJ411x7h7', 'bV1GJ411x7h7',
  'av80433022', 'AV80433022', 'aV80433022', 'Av80433022',
  'https://www.bilibili.com/video/BV1GJ411x7h7',
  'https://www.bilibili.com/video/bv1GJ411x7h7/?spm_id_from=333',
  'https://www.bilibili.com/video/av80433022',
  'www.bilibili.com/video/BV1GJ411x7h7',
  'BV1GJ411x7h7 复制打开',
  'https://b23.tv/abcdefg',
  'not a video',
];
for (const c of cases) console.log(JSON.stringify(c), '=>', JSON.stringify(parseInput(c)));

const store = new Map();
const kv = {
  get: async (k) => (store.has(k) ? store.get(k) : null),
  put: async (k, v) => { store.set(k, v); },
  delete: async (k) => { store.delete(k); },
  list: async ({ limit = 20, cursor, prefix } = {}) => {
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
  BVV_KV: kv,
  KV_ADMIN_PASSWORD: 'test-password-123',
  ENCRYPTION_SECRET: 'unit-test-secret-0123456789',
};

const cipher = await encrypt('hello 妖精', 'BV1GJ411x7h7', env.ENCRYPTION_SECRET);
console.log('cipher', cipher, 'len', cipher.length);
console.log('decrypt ok:', await decrypt(cipher, 'BV1GJ411x7h7', env.ENCRYPTION_SECRET));
try {
  await decrypt(cipher, 'BV1GJ411x8h7', env.ENCRYPTION_SECRET);
  console.log('BAD: wrong bvid decrypted');
} catch (error) {
  console.log('wrong bvid rejected:', error.code);
}

let r = await worker.fetch(new Request('http://x/'), env);
console.log('GET /', r.status, (await r.text()).length);

r = await worker.fetch(new Request('http://x/kvset'), env);
console.log('GET /kvset (anon)', r.status);

r = await worker.fetch(
  new Request('http://x/kvset/login', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'password=test-password-123',
  }),
  env,
);
console.log('login', r.status, r.headers.get('set-cookie')?.slice(0, 42), r.headers.get('location'));
const cookie = r.headers.get('set-cookie').split(';')[0];

r = await worker.fetch(new Request('http://x/kvset', { headers: { cookie } }), env);
console.log('GET /kvset authed', r.status);

r = await worker.fetch(
  new Request('http://x/api/kv', {
    method: 'POST',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ key: 'bv1GJ411x7h7', value: cipher }),
  }),
  env,
);
console.log('PUT kv', r.status, await r.text());

r = await worker.fetch(new Request('http://x/api/kv', { headers: { cookie } }), env);
console.log('LIST kv', r.status, (await r.text()).slice(0, 220));

r = await worker.fetch(new Request('http://x/api/kv?key=BV1GJ411x7h7', { headers: { cookie } }), env);
console.log('GET kv', r.status, (await r.text()).slice(0, 140));

r = await worker.fetch(
  new Request('http://x/api/kv/encrypt', {
    method: 'POST',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ key: 'BV1GJ411x7h7', plaintext: '再加密一次' }),
  }),
  env,
);
console.log('ENCRYPT api', r.status, (await r.text()).slice(0, 120));

r = await worker.fetch(
  new Request('http://x/api/kv', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key: 'BV1GJ411x7h7', value: 'x' }),
  }),
  env,
);
console.log('anon api', r.status);

r = await worker.fetch(
  new Request('http://x/kvset/login', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'password=wrong',
  }),
  env,
);
console.log('bad login', r.status);

r = await worker.fetch(new Request('http://x/license'), env);
console.log('license', r.status);
r = await worker.fetch(new Request('http://x/nope'), env);
console.log('404', r.status);

// 视频解析（真实请求 B 站，需要网络）
r = await worker.fetch(
  new Request('http://x/api/video', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: 'bv1GJ411x7h7' }),
  }),
  env,
);
console.log('VIDEO api', r.status, (await r.text()).slice(0, 300));
