/**
 * 妖精 BVV · 主页面模板
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

export const BRAND = '妖精 BVV';
export const AUTHOR = '花林妖精';
export const LICENSE_NAME = 'CC BY-SA 4.0';
export const LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans';
export const REPO_URL = 'https://github.com/EpiphyllumInLove/encrypt-bvv';

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236ef2c8'/%3E%3Cstop offset='1' stop-color='%23a78bfa'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='%230b0f1a'/%3E%3Cpath d='M32 10l4.8 14.6L51 29l-14.2 4.4L32 48l-4.8-14.6L13 29l14.2-4.4z' fill='url(%23g)'/%3E%3C/svg%3E";

/** 两个页面共用的基础样式。 */
export const BASE_CSS = `
:root {
  color-scheme: dark;
  --bg: #070b14;
  --bg-soft: #0d1424;
  --panel: rgba(19, 27, 45, 0.72);
  --panel-line: rgba(126, 231, 200, 0.14);
  --ink: #eaf2ff;
  --ink-dim: #93a3bd;
  --ink-faint: #64748b;
  --mint: #6ef2c8;
  --violet: #a78bfa;
  --pink: #fb7185;
  --gold: #fbbf24;
  --radius: 18px;
  --shadow: 0 24px 70px rgba(0, 0, 0, 0.55);
  --mono: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
}

* { box-sizing: border-box; }

html { -webkit-text-size-adjust: 100%; }

body {
  margin: 0;
  min-height: 100vh;
  padding: 0 20px 56px;
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, "Segoe UI", sans-serif;
  color: var(--ink);
  background:
    radial-gradient(900px 620px at 12% -8%, rgba(110, 242, 200, 0.16), transparent 62%),
    radial-gradient(760px 560px at 92% 4%, rgba(167, 139, 250, 0.18), transparent 60%),
    radial-gradient(720px 520px at 50% 108%, rgba(56, 189, 248, 0.12), transparent 64%),
    var(--bg);
  background-attachment: fixed;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

body::before {
  content: "";
  position: fixed;
  inset: 0;
  pointer-events: none;
  background-image:
    radial-gradient(1.6px 1.6px at 20% 30%, rgba(255, 255, 255, 0.55), transparent),
    radial-gradient(1.2px 1.2px at 72% 18%, rgba(255, 255, 255, 0.4), transparent),
    radial-gradient(1.4px 1.4px at 45% 72%, rgba(255, 255, 255, 0.35), transparent),
    radial-gradient(1.1px 1.1px at 85% 62%, rgba(255, 255, 255, 0.42), transparent),
    radial-gradient(1.5px 1.5px at 10% 82%, rgba(255, 255, 255, 0.3), transparent);
  opacity: 0.7;
  z-index: 0;
}

a { color: var(--mint); text-decoration: none; }
a:hover { text-decoration: underline; }

.wrap { position: relative; z-index: 1; width: min(880px, 100%); margin: 0 auto; }

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 26px 4px 8px;
  flex-wrap: wrap;
}

.brand { display: flex; align-items: center; gap: 12px; }

.brand-mark {
  width: 42px; height: 42px;
  border-radius: 13px;
  display: grid; place-items: center;
  background: linear-gradient(135deg, rgba(110, 242, 200, 0.22), rgba(167, 139, 250, 0.26));
  border: 1px solid rgba(110, 242, 200, 0.3);
  box-shadow: 0 0 26px rgba(110, 242, 200, 0.16);
  font-size: 21px;
}

.brand-text { display: flex; flex-direction: column; line-height: 1.25; }
.brand-name {
  font-size: 19px; font-weight: 700; letter-spacing: 0.06em;
  background: linear-gradient(96deg, var(--mint), var(--violet) 72%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.brand-sub { font-size: 11.5px; letter-spacing: 0.22em; color: var(--ink-faint); text-transform: uppercase; }

.toplink {
  font-size: 13px;
  color: var(--ink-dim);
  border: 1px solid var(--panel-line);
  border-radius: 999px;
  padding: 7px 15px;
  background: rgba(255, 255, 255, 0.02);
  transition: 0.2s ease;
}
.toplink:hover { color: var(--mint); border-color: rgba(110, 242, 200, 0.42); text-decoration: none; }

.card {
  background: var(--panel);
  border: 1px solid var(--panel-line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

footer {
  margin-top: 44px;
  padding-top: 20px;
  border-top: 1px solid rgba(148, 163, 184, 0.12);
  font-size: 12.5px;
  color: var(--ink-faint);
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  align-items: center;
  justify-content: center;
  text-align: center;
}
footer .sep { opacity: 0.4; }

@media (max-width: 560px) {
  body { padding: 0 14px 40px; }
  .topbar { padding-top: 18px; }
}
`;

export function renderHomePage({ siteTitle = BRAND } = {}) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapeAttr(siteTitle)} · 输入 BV 号获取视频密文</title>
<meta name="description" content="输入 Bilibili 视频链接、b23.tv 短链、BV 号或 AV 号，即可获取视频封面、标题与对应密文。">
<meta name="author" content="${AUTHOR}">
<meta name="theme-color" content="#070b14">
<meta property="og:title" content="${escapeAttr(siteTitle)}">
<meta property="og:description" content="输入 BV 号，获取视频封面、标题与密文。">
<meta property="og:type" content="website">
<link rel="icon" href="${FAVICON}">
<style>${BASE_CSS}${HOME_CSS}</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">✦</div>
      <div class="brand-text">
        <span class="brand-name">妖精 BVV</span>
        <span class="brand-sub">Fairy Bilibili Vault</span>
      </div>
    </div>
    <a class="toplink" href="/kvset">管理入口</a>
  </header>

  <main>
    <section class="hero">
      <h1>把视频<strong>封印</strong>成一串密文</h1>
      <p>粘贴 Bilibili 视频链接、b23.tv 短链，或直接输入 BV / AV 号（前缀大小写不限），即可取回封面、标题与密文。</p>
    </section>

    <section class="card search" aria-label="视频查询">
      <form id="lookupForm" autocomplete="off" novalidate>
        <div class="field">
          <span class="field-icon" aria-hidden="true">⌕</span>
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
      <p class="hint">
        支持：完整链接 · b23.tv 短链 · <code>BV1xx411c7mD</code> · <code>av170001</code> · <code>aV170001</code>
      </p>
      <p id="errorBox" class="error" role="alert" hidden></p>
    </section>

    <section id="result" class="result" hidden aria-live="polite">
      <div class="stack">
        <article class="card block" id="coverBlock">
          <div class="block-head"><span class="dot"></span>视频封面</div>
          <div class="cover-frame">
            <a id="coverLink" href="#" target="_blank" rel="noopener noreferrer">
              <img id="coverImg" alt="视频封面" loading="lazy" referrerpolicy="no-referrer">
            </a>
            <div id="coverFallback" class="cover-fallback" hidden>封面加载失败</div>
          </div>
        </article>

        <article class="card block">
          <div class="block-head"><span class="dot"></span>视频标题</div>
          <h2 id="videoTitle" class="video-title">—</h2>
          <p class="meta"><span id="bvTag" class="tag">BV</span><button id="copyBv" class="mini" type="button">复制 BV 号</button></p>
        </article>

        <article class="card block">
          <div class="block-head"><span class="dot"></span>密文</div>
          <pre id="cipherText" class="cipher">—</pre>
          <div class="cipher-actions">
            <button id="copyCipher" class="mini" type="button">复制密文</button>
            <span id="cipherNote" class="cipher-note"></span>
          </div>
        </article>
      </div>
    </section>
  </main>

  <footer>
    <span>© ${new Date().getFullYear()} ${AUTHOR}</span>
    <span class="sep">·</span>
    <span>以 <a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">${LICENSE_NAME}</a> 协议开源（可商用 · 可修改 · 修改版须署名原作者并以相同协议共享）</span>
    <span class="sep">·</span>
    <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">源代码</a>
  </footer>
</div>
<script>${HOME_JS}</script>
</body>
</html>`;
}

const HOME_CSS = `
.hero { padding: 34px 4px 26px; }
.hero h1 {
  margin: 0 0 12px;
  font-size: clamp(28px, 5.4vw, 44px);
  line-height: 1.22;
  letter-spacing: -0.01em;
  font-weight: 800;
}
.hero h1 strong {
  background: linear-gradient(96deg, var(--mint), var(--violet));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.hero p { margin: 0; max-width: 620px; color: var(--ink-dim); font-size: 15px; }

.search { padding: 18px; }
.field {
  display: flex; align-items: center; gap: 10px;
  background: rgba(8, 13, 24, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 14px;
  padding: 8px 8px 8px 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.field:focus-within {
  border-color: rgba(110, 242, 200, 0.55);
  box-shadow: 0 0 0 4px rgba(110, 242, 200, 0.1);
}
.field-icon { color: var(--ink-faint); font-size: 17px; }
#videoInput {
  flex: 1 1 auto; min-width: 0;
  background: transparent; border: 0; outline: none;
  color: var(--ink); font-size: 15px;
  padding: 11px 2px;
  font-family: var(--mono);
}
#videoInput::placeholder { color: #4a5a72; font-family: inherit; font-size: 13.5px; }

.submit {
  position: relative;
  flex: 0 0 auto;
  border: 0; cursor: pointer;
  border-radius: 10px;
  padding: 12px 24px;
  font-size: 14.5px; font-weight: 700; letter-spacing: 0.06em;
  color: #04140f;
  background: linear-gradient(135deg, var(--mint), #4ade80);
  box-shadow: 0 8px 24px rgba(110, 242, 200, 0.25);
  transition: transform 0.15s ease, box-shadow 0.2s ease, opacity 0.2s ease;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
}
.submit:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 12px 30px rgba(110, 242, 200, 0.34); }
.submit:active:not(:disabled) { transform: translateY(0); }
.submit:disabled { cursor: progress; opacity: 0.75; }
.spinner {
  display: none;
  width: 14px; height: 14px;
  border-radius: 50%;
  border: 2px solid rgba(4, 20, 15, 0.28);
  border-top-color: #04140f;
  animation: spin 0.7s linear infinite;
}
.submit.loading .spinner { display: inline-block; }
@keyframes spin { to { transform: rotate(360deg); } }

.hint { margin: 12px 2px 0; font-size: 12.5px; color: var(--ink-faint); }
.hint code {
  font-family: var(--mono); font-size: 11.5px;
  background: rgba(148, 163, 184, 0.12);
  padding: 1px 6px; border-radius: 5px; color: #b9c7dd;
}

.error {
  margin: 14px 0 0;
  padding: 11px 14px;
  border-radius: 11px;
  font-size: 13.5px;
  color: #fecdd3;
  background: rgba(244, 63, 94, 0.1);
  border: 1px solid rgba(244, 63, 94, 0.3);
}
.error[hidden] { display: none; }

.result { margin-top: 26px; animation: rise 0.42s ease both; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.stack { display: flex; flex-direction: column; gap: 16px; }

.block { padding: 18px; }
.block-head {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-faint); margin-bottom: 14px;
}
.dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--mint); box-shadow: 0 0 10px var(--mint);
}

.cover-frame {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(8, 13, 24, 0.9);
  aspect-ratio: 16 / 9;
}
.cover-frame img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.4s ease; }
.cover-frame a:hover img { transform: scale(1.03); }
.cover-fallback {
  position: absolute; inset: 0;
  display: grid; place-items: center;
  color: var(--ink-faint); font-size: 13px;
}

.video-title {
  margin: 0 0 12px;
  font-size: clamp(17px, 2.6vw, 21px);
  line-height: 1.45;
  font-weight: 700;
  word-break: break-word;
}
.meta { margin: 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.tag {
  font-family: var(--mono); font-size: 12px;
  padding: 3px 10px; border-radius: 999px;
  color: var(--mint);
  background: rgba(110, 242, 200, 0.1);
  border: 1px solid rgba(110, 242, 200, 0.25);
  letter-spacing: 0.06em;
}

.mini {
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(255, 255, 255, 0.03);
  color: var(--ink-dim);
  border-radius: 8px;
  padding: 5px 12px;
  font-size: 12px;
  cursor: pointer;
  transition: 0.18s ease;
  font-family: inherit;
}
.mini:hover { color: var(--mint); border-color: rgba(110, 242, 200, 0.4); }
.mini.copied { color: var(--mint); border-color: rgba(110, 242, 200, 0.6); background: rgba(110, 242, 200, 0.1); }

.cipher {
  margin: 0;
  padding: 14px;
  border-radius: 11px;
  background: rgba(8, 13, 24, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.16);
  font-family: var(--mono);
  font-size: 12.5px;
  line-height: 1.75;
  color: #a5f3dc;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 320px;
  overflow: auto;
}
.cipher.empty { color: var(--ink-faint); font-family: inherit; font-size: 13.5px; }
.cipher-actions { display: flex; align-items: center; gap: 12px; margin-top: 12px; flex-wrap: wrap; }
.cipher-note { font-size: 12px; color: var(--ink-faint); }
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
      var response = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: value })
      });
      var payload = await response.json().catch(function () { return {}; });
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || ('请求失败（HTTP ' + response.status + '）'));
      }
      render(payload);
    } catch (error) {
      result.hidden = true;
      showError(error && error.message ? error.message : '网络异常，请稍后再试。');
    } finally {
      setLoading(false);
    }
  }

  form.addEventListener('submit', submit);
  input.addEventListener('input', clearError);
})();
`;

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
