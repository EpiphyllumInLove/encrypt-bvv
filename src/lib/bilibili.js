/**
 * encrypt-bvv · Bilibili 视频信息解析
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const VIEW_API = 'https://api.bilibili.com/x/web-interface/view';
const WBI_API = 'https://api.bilibili.com/x/web-interface/wbi/view';
const SPI_API = 'https://api.bilibili.com/x/frontend/finger/spi';
const REQUEST_TIMEOUT_MS = 6000;

/** 命中这些业务码说明视频本身有问题，换通道也没用，直接报错。 */
const DEFINITIVE_CODES = new Set([-404, -403, -400, 62002, 62004, 62012]);

/** 已知的 B 站短链域名。 */
const SHORT_HOSTS = new Set([
  'b23.tv',
  'bili2233.cn',
  'bili22.cn',
  'bili23.cn',
  'bili33.cn',
]);

/** 仅允许解析这些站点，避免把站内接口变成任意 URL 代理。 */
const BILI_HOST_RE =
  /(^|\.)(bilibili\.com|b23\.tv|bili2233\.cn|bili22\.cn|bili23\.cn|bili33\.cn)$/i;

const BV_PATTERN = /[Bb][Vv]([0-9A-Za-z]{10})/;
const AV_PATTERN = /[Aa][Vv](\d{1,20})/;

export class VideoError extends Error {
  constructor(message, code = 'VIDEO_ERROR') {
    super(message);
    this.name = 'VideoError';
    this.code = code;
  }
}

/**
 * 解析用户输入，返回 { kind: 'bvid', bvid } / { kind: 'aid', aid } / { kind: 'short', url } / null。
 * BV / AV 前缀大小写不敏感，号码部分保持用户输入的大小写（BV 号本身区分大小写）。
 */
export function parseInput(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return null;

  // 直接输入 BV 号
  const bvOnly = /^[Bb][Vv]([0-9A-Za-z]{10})$/.exec(text);
  if (bvOnly) return { kind: 'bvid', bvid: 'BV' + bvOnly[1] };

  // 直接输入 AV 号
  const avOnly = /^[Aa][Vv](\d{1,20})$/.exec(text);
  if (avOnly) return { kind: 'aid', aid: avOnly[1] };

  // 链接（含省略协议的写法）
  const url = extractUrl(text);
  if (url) {
    let parsed = null;
    try {
      parsed = new URL(url);
    } catch {
      parsed = null;
    }
    if (parsed && BILI_HOST_RE.test(parsed.hostname)) {
      const host = parsed.hostname.toLowerCase();
      if (SHORT_HOSTS.has(host)) return { kind: 'short', url: parsed.toString() };
      const target = matchVideoRef(parsed.pathname + parsed.search + parsed.hash);
      if (target) return target;
    }
  }

  // 文本中夹带的 BV / AV 号
  const inline = matchVideoRef(text);
  if (inline) return inline;

  return null;
}

function extractUrl(text) {
  const explicit = /https?:\/\/[^\s"'<>，。；、）】]+/i.exec(text);
  if (explicit) return explicit[0];
  const bare =
    /^(?:[\w-]+\.)*(?:bilibili\.com|b23\.tv|bili2233\.cn|bili22\.cn|bili23\.cn|bili33\.cn)(?::\d+)?(?:[/?#]|$)/i;
  if (bare.test(text)) return 'https://' + text.replace(/^\/+/, '');
  return null;
}

function matchVideoRef(source) {
  const bv = BV_PATTERN.exec(source);
  if (bv) return { kind: 'bvid', bvid: 'BV' + bv[1] };
  const av = AV_PATTERN.exec(source);
  if (av) return { kind: 'aid', aid: av[1] };
  return null;
}

/** 把接口返回的封面地址统一成 https。 */
export function normalizeCover(pic) {
  const value = String(pic ?? '').trim();
  if (!value) return '';
  if (value.startsWith('//')) return 'https:' + value;
  if (value.startsWith('http://')) return 'https://' + value.slice('http://'.length);
  return value;
}

function apiHeaders(extra = {}) {
  return {
    'User-Agent': UA,
    Referer: 'https://www.bilibili.com/',
    Origin: 'https://www.bilibili.com',
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    ...extra,
  };
}

async function request(url, options = {}) {
  try {
    return await fetch(url, {
      ...options,
      headers: apiHeaders(options.headers || {}),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new VideoError('网络请求失败，B 站接口暂时无法访问，请稍后再试。', 'NETWORK');
  }
}

/**
 * 获取 buvid3 / buvid4 Cookie。
 * B 站对机房 IP 有风控，带上这两个 Cookie 能显著降低被拦截的概率。
 * 按 isolate 缓存 30 分钟，避免每次请求都多打一次接口。
 */
let buvidCache = { value: '', expires: 0 };

async function getBuvidCookie() {
  if (buvidCache.value && Date.now() < buvidCache.expires) return buvidCache.value;

  try {
    const response = await request(SPI_API);
    if (!response.ok) return '';
    const payload = await response.json();
    const b3 = payload?.data?.b_3;
    const b4 = payload?.data?.b_4;
    if (!b3) return '';
    const cookie = `buvid3=${b3}${b4 ? `; buvid4=${b4}` : ''}`;
    buvidCache = { value: cookie, expires: Date.now() + 30 * 60 * 1000 };
    return cookie;
  } catch {
    // 拿不到就退回无 Cookie 请求，不阻断主流程。
    return '';
  }
}

/**
 * 展开 b23.tv 之类的短链，取出其中的 BV / AV 号。
 */
async function resolveShortLink(shortUrl) {
  let current = shortUrl;

  for (let hop = 0; hop < 4; hop += 1) {
    const response = await request(current, { redirect: 'manual' });
    const location = response.headers.get('location');

    if (location) {
      let next;
      try {
        next = new URL(location, current).toString();
      } catch {
        throw new VideoError('短链接跳转地址无效。', 'SHORT_LINK');
      }
      let nextUrl;
      try {
        nextUrl = new URL(next);
      } catch {
        throw new VideoError('短链接跳转地址无效。', 'SHORT_LINK');
      }
      if (!BILI_HOST_RE.test(nextUrl.hostname)) {
        throw new VideoError('短链接指向了非 B 站地址，已停止解析。', 'SHORT_LINK');
      }
      const target = matchVideoRef(nextUrl.pathname + nextUrl.search);
      if (target) return target;
      current = next;
      continue;
    }

    // 部分短链返回 200 + HTML 页面内跳转。
    const target = matchVideoRef(current);
    if (target) return target;

    let body = '';
    try {
      body = await response.text();
    } catch {
      body = '';
    }
    const embedded = matchVideoRef(body.slice(0, 200_000));
    if (embedded) return embedded;
    break;
  }

  throw new VideoError('短链接解析失败，请直接粘贴完整视频链接或 BV 号。', 'SHORT_LINK');
}

/**
 * 把任意输入解析成 { kind: 'bvid', bvid } 或 { kind: 'aid', aid }。
 * 短链需要跟随跳转，因此仍在服务端完成。
 */
export async function resolveRef(parsed) {
  if (!parsed) throw new VideoError('请先输入视频链接、BV 号或 AV 号。', 'EMPTY');
  if (parsed.kind === 'short') return resolveShortLink(parsed.url);
  return parsed;
}

/**
 * 获取视频信息：{ bvid, aid, title, cover }。
 *
 * B 站对机房 IP（Cloudflare 出口）有风控，单一接口经常返回 412 / -352，
 * 因此这里做多通道降级：
 *   1. 官方 view 接口（带 buvid Cookie）
 *   2. wbi/view 接口（同一数据、风控策略略有不同）
 *   3. 直接抓视频页 HTML，从 og: 标签与 __INITIAL_STATE__ 里取
 *
 * 若整段出口 IP 被封（所有通道都返回 -412），服务端无法解析；
 * 前端会自动改用访客浏览器直接请求 B 站（JSONP），见 templates/home.js。
 */
export async function fetchVideoInfo(parsed) {
  let ref = await resolveRef(parsed);

  const cookie = await getBuvidCookie();
  const withCookie = cookie ? { Cookie: cookie } : {};

  const attempts = [
    () => fetchViaJson(VIEW_API, ref, withCookie),
    () => fetchViaJson(WBI_API, ref, withCookie),
    () => fetchViaHtml(ref, withCookie),
  ];

  let lastError = null;
  let blocked = false;

  for (const attempt of attempts) {
    try {
      const info = await attempt();
      if (info && info.bvid) return info;
      throw new VideoError('B 站返回的数据里没有 BV 号。', 'NO_BVID');
    } catch (error) {
      if (!(error instanceof VideoError)) throw error;
      // 视频本身有问题时，换通道也没意义，直接抛出。
      if (error.definitive) throw error;
      if (isRiskBlock(error)) blocked = true;
      lastError = error;
    }
  }

  if (blocked) {
    throw new VideoError(
      'B 站拒绝了来自当前服务器网络的请求（风控），三条解析通道都失败。' +
        '这通常发生在部署环境：请稍后重试，或改用自定义域名 / 更换部署区域。',
      'RISK_BLOCKED',
    );
  }

  throw (
    lastError ||
    new VideoError('无法从 B 站获取该视频信息，请稍后再试。', 'ALL_FAILED')
  );
}

/** 判断某个失败是否属于「风控拦截」，用于给出更准确的最终提示。 */
function isRiskBlock(error) {
  const code = String(error?.code || '');
  return (
    code === 'HTTP_412' ||
    code === 'HTTP_429' ||
    code === 'API_-352' ||
    code === 'API_-412' ||
    code === 'API_-509' ||
    code === 'API_-799' ||
    code.startsWith('HTML_')
  );
}

/** 通道一 / 二：JSON 接口。 */
async function fetchViaJson(endpoint, ref, headers) {
  const query =
    ref.kind === 'bvid'
      ? 'bvid=' + encodeURIComponent(ref.bvid)
      : 'aid=' + encodeURIComponent(ref.aid);

  const response = await request(endpoint + '?' + query, { headers });

  if (!response.ok) {
    throw new VideoError(
      `B 站接口返回异常状态（HTTP ${response.status}）。`,
      'HTTP_' + response.status,
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new VideoError('B 站接口返回了无法解析的数据。', 'BAD_JSON');
  }

  if (!payload || payload.code !== 0 || !payload.data) {
    const code = payload?.code;
    const error = new VideoError(describeApiError(payload), 'API_' + (code ?? 'UNKNOWN'));
    // 明确的业务错误（视频不存在等）直接终止；风控错误则继续降级到下一通道。
    error.definitive = DEFINITIVE_CODES.has(code);
    throw error;
  }

  const data = payload.data;
  const bvid = String(data.bvid || '').trim();
  if (!bvid) throw new VideoError('未能获取该视频的 BV 号。', 'NO_BVID');

  return {
    bvid,
    aid: Number(data.aid) || 0,
    title: String(data.title || '未命名视频'),
    cover: normalizeCover(data.pic),
  };
}

/** 通道三：抓视频页 HTML。风控主要针对 API，页面通常还能拿到。 */
async function fetchViaHtml(ref, headers) {
  const pageUrl =
    ref.kind === 'bvid'
      ? `https://www.bilibili.com/video/${encodeURIComponent(ref.bvid)}/`
      : `https://www.bilibili.com/video/av${encodeURIComponent(ref.aid)}/`;

  const response = await request(pageUrl, {
    headers: { ...headers, Accept: 'text/html,application/xhtml+xml' },
  });

  if (!response.ok) {
    throw new VideoError(
      `B 站页面返回异常状态（HTTP ${response.status}）。`,
      'HTML_' + response.status,
    );
  }

  let page;
  try {
    page = await response.text();
  } catch {
    throw new VideoError('读取 B 站页面失败。', 'HTML_READ');
  }

  const bvid = firstMatch(page, [
    /"bvid"\s*:\s*"(BV[0-9A-Za-z]{10})"/,
    /<link[^>]+rel=["']canonical["'][^>]+href=["'][^"']*\/video\/(BV[0-9A-Za-z]{10})/i,
  ]);
  if (!bvid) {
    throw new VideoError('未能从 B 站页面解析出 BV 号。', 'HTML_NO_BVID');
  }

  const aid = Number(firstMatch(page, [/"aid"\s*:\s*(\d{1,20})/]) || 0);

  const titleRaw = firstMatch(page, [
    /<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']*)["']/i,
    /<meta[^>]+name=["']title["'][^>]*content=["']([^"']*)["']/i,
  ]);
  const title = titleRaw ? decodeEntities(titleRaw).replace(/[_\-—|]\s*哔哩哔哩.*$/u, '').trim() : '';

  const coverRaw = firstMatch(page, [
    /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']*)["']/i,
  ]);

  if (!title) throw new VideoError('未能从 B 站页面解析出标题。', 'HTML_NO_TITLE');

  return {
    bvid,
    aid,
    title: title || '未命名视频',
    cover: normalizeCover(stripImageSuffix(coverRaw)),
  };
}

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match[1]) return match[1];
  }
  return '';
}

/** 去掉封面 URL 上的 @1200w_630h 之类尺寸后缀，取原图。 */
function stripImageSuffix(url) {
  return String(url || '').replace(/@[^/]*$/, '');
}

function decodeEntities(text) {
  return String(text)
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function describeApiError(payload) {
  const code = payload?.code;
  const message = String(payload?.message || '').trim();
  const table = {
    '-404': '视频不存在或已被删除。',
    '-403': '无权访问该视频，可能为私有、地区限制或需要登录。',
    '-400': '请求参数有误，请检查输入的 BV / AV 号。',
    '-352': 'B 站风控拦截了本次请求（code -352），请稍后重试。',
    '-412': 'B 站风控拦截了本次请求（code -412），请稍后重试。',
    62002: '该视频正在审核中，暂时无法查看。',
    62004: '该视频为私有稿件，暂时无法查看。',
    62012: '该视频仅 UP 主本人可见。',
  };
  if (table[code]) return table[code];
  if (message) return `获取视频信息失败：${message}（code ${code}）`;
  return `获取视频信息失败（code ${code ?? '未知'}）。`;
}
