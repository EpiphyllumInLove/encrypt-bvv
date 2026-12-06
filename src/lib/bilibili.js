/**
 * encrypt-bvv · Bilibili 视频信息解析
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const VIEW_API = 'https://api.bilibili.com/x/web-interface/view';
const REQUEST_TIMEOUT_MS = 8000;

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

function apiHeaders() {
  return {
    'User-Agent': UA,
    Referer: 'https://www.bilibili.com/',
    Origin: 'https://www.bilibili.com',
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9',
  };
}

async function request(url, options = {}) {
  try {
    return await fetch(url, {
      ...options,
      headers: { ...apiHeaders(), ...(options.headers || {}) },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new VideoError('网络请求失败，B 站接口暂时无法访问，请稍后再试。', 'NETWORK');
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
 * 获取视频信息：{ bvid, aid, title, cover }。
 */
export async function fetchVideoInfo(parsed) {
  let ref = parsed;
  if (!ref) throw new VideoError('请先输入视频链接、BV 号或 AV 号。', 'EMPTY');

  if (ref.kind === 'short') {
    ref = await resolveShortLink(ref.url);
  }

  const query =
    ref.kind === 'bvid'
      ? 'bvid=' + encodeURIComponent(ref.bvid)
      : 'aid=' + encodeURIComponent(ref.aid);

  const response = await request(VIEW_API + '?' + query);
  if (!response.ok) {
    throw new VideoError(`B 站接口返回异常状态（HTTP ${response.status}）。`, 'HTTP_' + response.status);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new VideoError('B 站接口返回了无法解析的数据。', 'BAD_JSON');
  }

  if (!payload || payload.code !== 0 || !payload.data) {
    throw new VideoError(describeApiError(payload), 'API_' + (payload?.code ?? 'UNKNOWN'));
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

function describeApiError(payload) {
  const code = payload?.code;
  const message = String(payload?.message || '').trim();
  const table = {
    '-404': '视频不存在或已被删除。',
    '-403': '无权访问该视频，可能为私有、地区限制或需要登录。',
    '-400': '请求参数有误，请检查输入的 BV / AV 号。',
    62002: '该视频正在审核中，暂时无法查看。',
    62004: '该视频为私有稿件，暂时无法查看。',
    62012: '该视频仅 UP 主本人可见。',
  };
  if (table[code]) return table[code];
  if (message) return `获取视频信息失败：${message}（code ${code}）`;
  return `获取视频信息失败（code ${code ?? '未知'}）。`;
}
