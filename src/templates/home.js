/**
 * encrypt-bvv · 主页面模板
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

export const BRAND = '妖精 BVV';
export const BRAND_LATIN = 'yousei bvv';
export const SLUG = 'encrypt-bvv';
export const AUTHOR = '花林妖精';
export const LICENSE_NAME = 'CC BY-SA 4.0';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans';
export const REPO_URL = 'https://github.com/EpiphyllumInLove/encrypt-bvv';

/** 站点图标（由 scripts/make-icons.mjs 从 ico.png 生成）。 */
export const ICON_TAGS = [
  '<link rel="icon" href="/favicon.ico" sizes="any">',
  '<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png">',
  '<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/icon-180.png">',
].join('\n');

/** 两个页面共用的基础样式（浅色和纸质感 + 半透明磨砂玻璃）。 */
export const BASE_CSS = `
:root {
  color-scheme: light;

  --ink: #2c2529;
  --ink-soft: #4e4449;
  --ink-faint: #6d6368;
  --ink-ghost: #857b80;

  /* 半透明的"纸"：值越小越透，能透出背景插画 */
  --paper: rgba(255, 252, 248, 0.68);
  --paper-strong: rgba(255, 252, 248, 0.85);
  --paper-solid: rgba(255, 252, 248, 0.95);

  --glaze: rgba(255, 255, 255, 0.62);      /* 玻璃高光描边 */
  --line: rgba(96, 78, 82, 0.24);
  --line-soft: rgba(96, 78, 82, 0.14);

  --seal: #b0473c;      /* 朱色，用作点缀 */
  --seal-deep: #8c3522;
  --jade: #567a6c;
  --gold: #9c7c38;

  --radius: 14px;
  --radius-lg: 18px;
  --shadow: 0 16px 44px -22px rgba(60, 44, 48, 0.5);
  --shadow-lift: 0 22px 56px -22px rgba(60, 44, 48, 0.55);

  --serif: "Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", "STSong", Georgia, serif;
  --sans: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif;
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
}

* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  min-height: 100vh;
  padding: 0 22px 60px;
  font-family: var(--sans);
  color: var(--ink);
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
  background-color: #e9ecf1;
  background-image: url("/bg-1920.jpg");
  background-size: cover;
  background-position: center 30%;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

/* 柔光罩：把背景压淡一点，让正文始终清晰，但不遮死插画 */
body::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(255, 252, 248, 0.72) 0%, rgba(255, 250, 246, 0.42) 32%, rgba(250, 245, 246, 0.66) 100%);
}

/* 和纸纤维颗粒：用极淡噪点去掉"纯色塑料感" */
body::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.5;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.16'/%3E%3C/svg%3E");
}

a { color: var(--seal); text-decoration: none; }
a:hover { text-decoration: underline; }

.wrap { position: relative; z-index: 1; width: min(860px, 100%); margin: 0 auto; }

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 30px 2px 4px;
  flex-wrap: wrap;
}

.brand { display: flex; align-items: center; gap: 12px; }

.brand-mark {
  width: 38px; height: 38px;
  flex: 0 0 auto;
  border-radius: 11px;
  display: block;
  background: rgba(255, 252, 248, 0.55);
  border: 1px solid rgba(176, 71, 60, 0.18);
  box-shadow: 0 4px 14px -8px rgba(60, 44, 48, 0.6);
}

.brand-text { display: flex; flex-direction: column; line-height: 1.3; }
.brand-name {
  font-family: var(--serif);
  font-size: 20px; font-weight: 700; letter-spacing: 0.08em;
  color: var(--ink);
}

.toplink {
  font-size: 12.5px;
  color: var(--ink-soft);
  border: 1px solid var(--line);
  border-radius: 999px;
  padding: 7px 16px;
  background: rgba(255, 252, 248, 0.45);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transition: 0.2s ease;
}
.toplink:hover { color: var(--seal); border-color: rgba(176, 71, 60, 0.4); text-decoration: none; }

/* 半透明磨砂卡片 */
.card {
  background: var(--paper);
  border: 1px solid var(--glaze);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  backdrop-filter: blur(20px) saturate(115%);
  -webkit-backdrop-filter: blur(20px) saturate(115%);
}

footer {
  margin-top: 46px;
  padding: 13px 18px 0;
  border-top: 1px solid var(--line-soft);
  background: linear-gradient(180deg, rgba(255, 252, 248, 0.5), transparent);
  border-radius: 12px 12px 0 0;
  font-size: 12.5px;
  color: var(--ink-soft);
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: center;
  justify-content: center;
  text-align: center;
}
footer .sep { opacity: 0.45; }

@media (max-width: 560px) {
  body { padding: 0 15px 44px; }
  .topbar { padding-top: 20px; }
}
`;

/** 磨砂玻璃输入框与按钮（首页 / 管理页共享）。 */
export const FORM_CSS = `
input[type="text"], input[type="password"], input[type="search"], textarea {
  width: 100%;
  background: rgba(255, 253, 250, 0.5);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 11px 13px;
  color: var(--ink);
  font-family: var(--mono);
  font-size: 13.5px;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}
input:focus, textarea:focus {
  background: rgba(255, 253, 250, 0.72);
  border-color: rgba(176, 71, 60, 0.5);
  box-shadow: 0 0 0 3px rgba(176, 71, 60, 0.1);
}
input::placeholder, textarea::placeholder { color: #9c9297; }

.submit {
  position: relative;
  border: 0; cursor: pointer;
  border-radius: 10px;
  padding: 11px 22px;
  font-size: 14px; font-weight: 600; letter-spacing: 0.08em;
  font-family: var(--sans);
  color: #fdf6f3;
  background: rgba(176, 71, 60, 0.92);
  box-shadow: 0 10px 26px -14px rgba(140, 53, 34, 0.8);
  transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease, background 0.2s ease;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
}
.submit:hover:not(:disabled) {
  background: rgba(140, 53, 34, 0.95);
  transform: translateY(-1px);
  box-shadow: 0 14px 32px -14px rgba(140, 53, 34, 0.85);
}
.submit:active:not(:disabled) { transform: translateY(0); }
.submit:disabled { cursor: progress; opacity: 0.6; }

.mini {
  border: 1px solid var(--line);
  background: rgba(255, 252, 248, 0.5);
  color: var(--ink-soft);
  border-radius: 8px;
  padding: 6px 13px;
  font-size: 12.5px;
  cursor: pointer;
  transition: 0.18s ease;
  font-family: var(--sans);
}
.mini:hover:not(:disabled) { color: var(--seal); border-color: rgba(176, 71, 60, 0.42); background: rgba(255, 252, 248, 0.75); }
.mini:disabled { opacity: 0.4; cursor: not-allowed; }
.mini.copied { color: var(--seal); border-color: rgba(176, 71, 60, 0.55); background: rgba(176, 71, 60, 0.1); }
.mini.danger:hover { color: var(--seal-deep); border-color: rgba(140, 53, 34, 0.5); }

.label {
  display: block;
  font-size: 12.5px;
  color: var(--ink-faint);
  margin: 0 0 7px;
  letter-spacing: 0.05em;
}

.block-head {
  display: flex; align-items: center; gap: 9px;
  font-family: var(--serif);
  font-size: 13px; letter-spacing: 0.14em;
  color: var(--ink-soft);
  margin-bottom: 13px;
}
.block-head .ord {
  font-size: 11px;
  color: var(--seal);
  border: 1px solid rgba(176, 71, 60, 0.3);
  border-radius: 50%;
  width: 20px; height: 20px;
  display: grid; place-items: center;
  letter-spacing: 0;
  flex: 0 0 auto;
}

.note { font-size: 12px; color: var(--ink-faint); }

.error {
  margin: 0 0 16px; padding: 11px 14px; border-radius: 10px; font-size: 13.5px;
  color: #7a2418; background: rgba(176, 71, 60, 0.12); border: 1px solid rgba(176, 71, 60, 0.3);
}
.notice {
  margin: 0 0 16px; padding: 11px 14px; border-radius: 10px; font-size: 13.5px;
  color: #40614f; background: rgba(86, 122, 108, 0.12); border: 1px solid rgba(86, 122, 108, 0.3);
}

@media (max-width: 1280px) {
  body { background-image: url("/bg-1280.jpg"); }
}
@media (max-width: 768px) {
  body { background-image: url("/bg-768.jpg"); background-position: center 25%; }
}
`;

/** 独立信息页（404 / 协议 / 初始化提示）共用的浅色半透明外壳。 */
export function shell({ title, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeAttr(title)} · ${BRAND}</title>
<meta name="author" content="${AUTHOR}">
<meta name="theme-color" content="#e9ecf1">
${ICON_TAGS}
<link rel="preload" as="image" href="/bg-1920.jpg">
<style>${BASE_CSS}${FORM_CSS}${INFO_CSS}</style>
</head>
<body>
<div class="wrap"><div class="info-card card">
  ${bodyHtml}
</div></div>
</body></html>`;
}

const INFO_CSS = `
.info-card { margin: 60px auto 40px; padding: 34px 32px; max-width: 760px; }
.info-card h1 {
  margin: 0 0 14px;
  font-family: var(--serif);
  font-size: 24px; font-weight: 700;
  color: var(--ink);
}
.info-card h2 {
  margin: 26px 0 8px;
  font-family: var(--serif);
  font-size: 16px; font-weight: 700;
  color: var(--ink);
}
.info-card p { margin: 0 0 10px; font-size: 14px; color: var(--ink-soft); }
.info-card li { font-size: 14px; color: var(--ink-soft); }
.info-card ul { margin: 0 0 10px; padding-left: 1.2em; }
.info-card pre {
  background: rgba(255, 253, 250, 0.62);
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  padding: 13px 14px;
  font-family: var(--mono);
  font-size: 12.5px;
  overflow: auto;
  color: var(--ink-soft);
  margin: 8px 0 10px;
}
.info-card .back { margin-top: 22px; }

@media (max-width: 560px) {
  .info-card { margin-top: 32px; padding: 26px 22px; }
}
`;

export function renderHomePage({ siteTitle = BRAND } = {}) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapeAttr(siteTitle)} · 用 BV 号取回密文</title>
<meta name="description" content="输入 Bilibili 视频链接、b23.tv 短链、BV 号或 AV 号，以 BV 号为键从 KV 取回对应密文，并显示视频封面与标题。">
<meta name="author" content="${AUTHOR}">
<meta name="application-name" content="${BRAND_LATIN}">
<meta name="theme-color" content="#e9ecf1">
<meta property="og:title" content="${escapeAttr(siteTitle)}">
<meta property="og:description" content="用 BV 号取回 KV 中的密文，并附带视频封面与标题。">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${BRAND_LATIN}">
${ICON_TAGS}
<link rel="preload" as="image" href="/bg-1920.jpg">
<style>${BASE_CSS}${FORM_CSS}${HOME_CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <div class="brand">
      <img class="brand-mark" src="/icon-180.png" alt="" width="38" height="38">
      <div class="brand-text">
        <span class="brand-name">妖精 BVV</span>
      </div>    </div>
    <a class="toplink" href="/kvset">管理入口</a>
  </header>

  <main>
    <section class="hero">
      <h1>用 BV 号<br>取回<span class="accent">密文</span></h1>
      <p class="hero-sub">粘贴 Bilibili 视频链接、b23.tv 短链，或直接输入 BV / AV 号，前缀大小写不限。</p>
    </section>

    <section class="card search" aria-label="视频查询">
      <form id="lookupForm" autocomplete="off" novalidate>
        <div class="field">
          <input
            id="videoInput"
            name="video"
            type="text"
            inputmode="text"
            spellcheck="false"
            placeholder="https://www.bilibili.com/video/BV1xx411c7mD　或　b23.tv/xxxx　或　bv1xx411c7md"
            aria-label="Bilibili 视频链接、短链、BV 号或 AV 号"
            required
          >
          <button id="submitBtn" class="submit" type="submit">
            <span class="submit-label">确认</span>
            <span class="spinner" aria-hidden="true"></span>
          </button>
        </div>
      </form>
      <p id="errorBox" class="error" role="alert" hidden></p>
    </section>

    <section id="result" class="result" hidden aria-live="polite">
      <div class="stack">
        <article class="card block">
          <div class="block-head"><span class="ord">一</span>视频封面</div>
          <div class="cover-frame">
            <a id="coverLink" href="#" target="_blank" rel="noopener noreferrer">
              <img id="coverImg" alt="视频封面" loading="lazy" referrerpolicy="no-referrer">
            </a>
            <div id="coverFallback" class="cover-fallback" hidden>封面加载失败</div>
          </div>
        </article>

        <article class="card block">
          <div class="block-head"><span class="ord">二</span>视频标题</div>
          <h2 id="videoTitle" class="video-title">—</h2>
          <p class="meta">
            <span id="bvTag" class="tag">BV</span>
            <button id="copyBv" class="mini" type="button">复制 BV 号</button>
          </p>
        </article>

        <article class="card block">
          <div class="block-head"><span class="ord">三</span>密文</div>
          <pre id="cipherText" class="cipher">—</pre>
          <div class="cipher-actions">
            <button id="copyCipher" class="mini" type="button">复制密文</button>
            <span id="cipherNote" class="note"></span>
          </div>
        </article>
      </div>
    </section>
  </main>

  <footer>
    <span>© ${new Date().getFullYear()} ${AUTHOR}</span>
    <span class="sep">·</span>
    <span><a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">${LICENSE_NAME}</a> · 可商用 · 可修改 · 修改版须署名原作者并以相同协议共享</span>
    <span class="sep">·</span>
    <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${SLUG}</a>
    <span class="sep">·</span>
    <span>背景插画 © 榛小豆</span>
  </footer>
</div>
<script>${HOME_JS}</script>
</body>
</html>`;
}

const HOME_CSS = `
.hero { padding: 40px 2px 26px; }
.hero h1 {
  margin: 0 0 14px;
  font-family: var(--serif);
  font-size: clamp(30px, 5.6vw, 46px);
  line-height: 1.28;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--ink);
}
.hero h1 .accent {
  color: var(--seal);
  border-bottom: 2px solid rgba(176, 71, 60, 0.28);
  padding-bottom: 2px;
}
.hero-sub {
  margin: 0;
  max-width: 34em;
  color: var(--ink-soft);
  font-size: 14.5px;
}

.search { padding: 16px; }
.field {
  display: flex; align-items: center; gap: 10px;
}
.field #videoInput {
  flex: 1 1 auto; min-width: 0;
  padding: 12px 14px;
  font-size: 14px;
  background: rgba(255, 253, 250, 0.58);
}
.field #videoInput::placeholder { font-size: 13px; }
.field .submit { flex: 0 0 auto; padding: 12px 26px; }

.spinner {
  display: none;
  width: 13px; height: 13px;
  border-radius: 50%;
  border: 2px solid rgba(253, 246, 243, 0.35);
  border-top-color: #fdf6f3;
  animation: spin 0.7s linear infinite;
}
.submit.loading .spinner { display: inline-block; }
@keyframes spin { to { transform: rotate(360deg); } }

.error { margin: 13px 0 0; }
.error[hidden] { display: none; }

.result { margin-top: 26px; animation: rise 0.5s cubic-bezier(.2,.7,.3,1) both; }
@keyframes rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
.stack { display: flex; flex-direction: column; gap: 15px; }

.block { padding: 17px; }

.cover-frame {
  position: relative;
  border-radius: 11px;
  overflow: hidden;
  background: rgba(96, 78, 82, 0.08);
  aspect-ratio: 16 / 9;
}
.cover-frame img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  transition: transform 0.5s cubic-bezier(.2,.7,.3,1);
}
.cover-frame a:hover img { transform: scale(1.025); }
.cover-fallback {
  position: absolute; inset: 0;
  display: grid; place-items: center;
  color: var(--ink-faint); font-size: 13px;
}

.video-title {
  margin: 0 0 13px;
  font-family: var(--serif);
  font-size: clamp(18px, 2.7vw, 22px);
  line-height: 1.5;
  font-weight: 700;
  color: var(--ink);
  word-break: break-word;
}
.meta { margin: 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.tag {
  font-family: var(--mono); font-size: 12px;
  padding: 3px 11px; border-radius: 999px;
  color: var(--seal);
  background: rgba(176, 71, 60, 0.1);
  border: 1px solid rgba(176, 71, 60, 0.26);
  letter-spacing: 0.05em;
}

.cipher {
  margin: 0;
  padding: 13px 14px;
  border-radius: 10px;
  background: rgba(255, 253, 250, 0.62);
  border: 1px solid var(--line-soft);
  font-family: var(--mono);
  font-size: 12.5px;
  line-height: 1.8;
  color: #5f565c;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 300px;
  overflow: auto;
}
.cipher.empty { color: var(--ink-faint); font-family: var(--sans); font-size: 13.5px; }
.cipher-actions { display: flex; align-items: center; gap: 12px; margin-top: 12px; flex-wrap: wrap; }
`;
const HOME_JS = `
(function () {
  var form = document.getElementById('lookupForm');
  var input = document.getElementById('videoInput');
  var button = document.getElementById('submitBtn');
  var errorBox = document.getElementById('errorBox');
  var result = document.getElementById('result');
  var state = { bvid: '', cipher: '' };

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }
  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
  }
  function setLoading(on) {
    button.disabled = on;
    button.classList.toggle('loading', on);
  }
  function copy(text, btn, doneLabel) {
    if (!text) return;
    var original = btn.textContent;
    var finish = function () {
      btn.textContent = doneLabel || '已复制';
      btn.classList.add('copied');
      setTimeout(function () { btn.textContent = original; btn.classList.remove('copied'); }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(finish, function () { fallbackCopy(text); finish(); });
    } else {
      fallbackCopy(text);
      finish();
    }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  document.getElementById('coverImg').addEventListener('error', function () {
    document.getElementById('coverFallback').hidden = false;
  });

  document.getElementById('copyBv').addEventListener('click', function () {
    copy(state.bvid, this, '已复制');
  });
  document.getElementById('copyCipher').addEventListener('click', function () {
    copy(state.cipher, this, '已复制');
  });

  function render(data) {
    state.bvid = data.bvid || '';
    state.cipher = data.cipher || '';

    var cover = document.getElementById('coverImg');
    var fallback = document.getElementById('coverFallback');
    cover.src = data.cover || '';
    cover.alt = (data.title || '视频封面');
    fallback.hidden = true;
    document.getElementById('coverLink').href = 'https://www.bilibili.com/video/' + encodeURIComponent(data.bvid || '');

    document.getElementById('videoTitle').textContent = data.title || '未命名视频';
    document.getElementById('bvTag').textContent = data.bvid || 'BV';

    var cipherEl = document.getElementById('cipherText');
    var note = document.getElementById('cipherNote');
    if (data.cipher) {
      cipherEl.textContent = data.cipher;
      cipherEl.classList.remove('empty');
      note.textContent = '已从 KV 命名空间读取';
    } else {
      cipherEl.textContent = data.hint || '该视频尚未在 KV 中设置密文。';
      cipherEl.classList.add('empty');
      note.textContent = '';
    }
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function submit(event) {
    if (event) event.preventDefault();
    var value = input.value.trim();
    clearError();
    if (!value) {
      showError('请输入视频链接、BV 号或 AV 号。');
      input.focus();
      return;
    }
    setLoading(true);
    try {
      var payload = await requestServer(value);
      render(payload);
    } catch (error) {
      // 服务端被 B 站风控（机房 IP 被封）时，改用访客浏览器直接请求 B 站。
      if (error && error.fallback) {
        try {
          var clientData = await resolveInBrowser(value);
          var cipherData = await fetchCipher(clientData.bvid);
          render({
            bvid: clientData.bvid,
            aid: clientData.aid,
            title: clientData.title,
            cover: clientData.cover,
            cipher: cipherData.cipher || '',
            hint: cipherData.hint || ''
          });
          return;
        } catch (clientError) {
          result.hidden = true;
          showError(clientError && clientError.message ? clientError.message : '解析失败，请稍后再试。');
          return;
        }
      }
      result.hidden = true;
      showError(error && error.message ? error.message : '网络异常，请稍后再试。');
    } finally {
      setLoading(false);
    }
  }

  /** 请求本站服务端。被风控时抛出带 fallback 标记的错误。 */
  async function requestServer(value) {
    var response;
    try {
      response = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: value })
      });
    } catch (error) {
      var networkError = new Error('网络异常，请稍后再试。');
      networkError.fallback = true;
      throw networkError;
    }
    var payload = await response.json().catch(function () { return {}; });
    if (response.ok && payload.ok) return payload;

    var err = new Error(payload.error || ('请求失败（HTTP ' + response.status + '）'));
    var code = payload.code || '';
    if (code === 'RISK_BLOCKED' || code === 'NETWORK' || code === 'HTTP_412' || code === 'HTTP_429' || code === 'ALL_FAILED') {
      err.fallback = true;
    }
    throw err;
  }

  /**
   * 浏览器侧解析：先把输入交给服务端做「仅解析」（短链需要跳转），
   * 再用 JSONP 直接向 B 站取标题与封面。用的是访客自己的 IP，不会被机房风控波及。
   */
  async function resolveInBrowser(value) {
    var ref = parseLocal(value);
    if (!ref) {
      var resolveResponse = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: value, resolveOnly: true })
      });
      var resolvePayload = await resolveResponse.json().catch(function () { return {}; });
      if (!resolveResponse.ok || !resolvePayload.ok) {
        throw new Error(resolvePayload.error || '无法识别输入内容。');
      }
      ref = { kind: resolvePayload.kind, bvid: resolvePayload.bvid, aid: resolvePayload.aid };
    }

    var data = await jsonpView(ref);
    if (!data) throw new Error('B 站接口没有返回数据。');

    return {
      bvid: data.bvid,
      aid: data.aid,
      title: data.title || '未命名视频',
      cover: upgradeCover(data.pic)
    };
  }

  /** 本地解析 BV / AV / 链接；短链返回 null，交由服务端跳转。 */
  function parseLocal(raw) {
    var text = String(raw || '').trim();
    var bv = /^[Bb][Vv]([0-9A-Za-z]{10})$/.exec(text);
    if (bv) return { kind: 'bvid', bvid: 'BV' + bv[1] };
    var av = /^[Aa][Vv](\\d{1,20})$/.exec(text);
    if (av) return { kind: 'aid', aid: av[1] };
    var isShort = /b23\\.tv|bili2233|bili22\\.cn|bili23\\.cn|bili33\\.cn/i.test(text);
    if (!isShort) {
      var inlineBv = /[Bb][Vv]([0-9A-Za-z]{10})/.exec(text);
      if (inlineBv) return { kind: 'bvid', bvid: 'BV' + inlineBv[1] };
      var inlineAv = /[Aa][Vv](\\d{1,20})/.exec(text);
      if (inlineAv) return { kind: 'aid', aid: inlineAv[1] };
    }
    return null;
  }

  /** 用 JSONP 调 B 站 view 接口，避免跨域限制。 */
  function jsonpView(ref) {
    return new Promise(function (resolve, reject) {
      var cbName = '__bvv_cb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
      var script = document.createElement('script');
      var finish = function (fn, arg) {
        clearTimeout(timer);
        try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
        fn(arg);
      };
      var timer = setTimeout(function () {
        finish(reject, new Error('B 站接口响应超时，请稍后再试。'));
      }, 12000);

      window[cbName] = function (payload) {
        if (!payload || payload.code !== 0 || !payload.data) {
          var msg = (payload && payload.message) || '未知错误';
          finish(reject, new Error('B 站返回：' + msg + '（code ' + (payload && payload.code) + '）'));
          return;
        }
        finish(resolve, payload.data);
      };

      script.onerror = function () {
        finish(reject, new Error('无法连接 B 站接口，请检查网络。'));
      };

      var q = ref.kind === 'aid'
        ? 'aid=' + encodeURIComponent(ref.aid)
        : 'bvid=' + encodeURIComponent(ref.bvid);
      script.src = 'https://api.bilibili.com/x/web-interface/view?' + q +
        '&jsonp=jsonp&callback=' + cbName;
      document.head.appendChild(script);
    });
  }

  function upgradeCover(pic) {
    var v = String(pic || '');
    if (v.indexOf('//') === 0) return 'https:' + v;
    if (v.indexOf('http://') === 0) return 'https://' + v.slice(7);
    return v;
  }

  async function fetchCipher(bvid) {
    try {
      var response = await fetch('/api/cipher?bvid=' + encodeURIComponent(bvid));
      var payload = await response.json().catch(function () { return {}; });
      if (response.ok && payload.ok) return payload;
    } catch (e) { /* 忽略，密文留空 */ }
    return { cipher: '', hint: '该视频尚未在 KV 中设置密文。' };
  }

  form.addEventListener('submit', submit);
  input.addEventListener('input', clearError);
  input.focus();
})();
`;

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
