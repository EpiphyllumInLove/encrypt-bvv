/**
 * 妖精 BVV · /kvset 管理页面模板
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

import { AUTHOR, BASE_CSS, BRAND, LICENSE_NAME, LICENSE_URL, REPO_URL } from './home.js';

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%236ef2c8'/%3E%3Cstop offset='1' stop-color='%23a78bfa'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='%230b0f1a'/%3E%3Cpath d='M32 10l4.8 14.6L51 29l-14.2 4.4L32 48l-4.8-14.6L13 29l14.2-4.4z' fill='url(%23g)'/%3E%3C/svg%3E";

function head(title) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · ${BRAND}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="author" content="${AUTHOR}">
<meta name="theme-color" content="#070b14">
<link rel="icon" href="${FAVICON}">
<style>${BASE_CSS}${ADMIN_CSS}</style>
</head>`;
}

function footer() {
  return `  <footer>
    <span>© ${new Date().getFullYear()} ${AUTHOR}</span>
    <span class="sep">·</span>
    <span><a href="${LICENSE_URL}" target="_blank" rel="noopener noreferrer">${LICENSE_NAME}</a></span>
    <span class="sep">·</span>
    <a href="/">返回首页</a>
    <span class="sep">·</span>
    <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">源代码</a>
  </footer>`;
}

export function renderLoginPage({ error = '', notice = '' } = {}) {
  return `${head('管理员登录')}
<body>
<div class="wrap narrow">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">✦</div>
      <div class="brand-text">
        <span class="brand-name">妖精 BVV</span>
        <span class="brand-sub">KV Console</span>
      </div>
    </div>
    <a class="toplink" href="/">返回首页</a>
  </header>

  <main>
    <section class="card login-card">
      <h1>管理入口</h1>
      <p class="login-sub">请输入部署时通过环境变量 <code>KV_ADMIN_PASSWORD</code> 设置的管理密码。</p>
      ${error ? `<p class="error" role="alert">${escapeHtml(error)}</p>` : ''}
      ${notice ? `<p class="notice">${escapeHtml(notice)}</p>` : ''}
      <form method="post" action="/kvset/login" autocomplete="off">
        <label class="label" for="password">管理密码</label>
        <input id="password" name="password" type="password" required autofocus
               autocomplete="current-password" placeholder="••••••••">
        <button class="submit wide" type="submit">进入控制台</button>
      </form>
      <p class="login-foot">密码仅保存在 Worker 环境变量中，本页面不会写入或缓存任何凭据。</p>
    </section>
  </main>

${footer()}
</div>
</body>
</html>`;
}

export function renderConsolePage() {
  return `${head('KV 控制台')}
<body>
<div class="wrap">
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark" aria-hidden="true">✦</div>
      <div class="brand-text">
        <span class="brand-name">妖精 BVV</span>
        <span class="brand-sub">KV Console</span>
      </div>
    </div>
    <div class="top-actions">
      <a class="toplink" href="/">返回首页</a>
      <form method="post" action="/kvset/logout" class="inline">
        <button class="toplink ghost" type="submit">退出登录</button>
      </form>
    </div>
  </header>

  <main>
    <section class="card editor">
      <div class="block-head"><span class="dot"></span>新增 / 修改密文</div>
      <form id="editForm" autocomplete="off">
        <div class="grid">
          <div class="row">
            <label class="label" for="kvKey">BV 号（键）</label>
            <input id="kvKey" name="key" type="text" spellcheck="false"
                   placeholder="BV1xx411c7mD" required>
          </div>
          <div class="row">
            <label class="label" for="kvValue">密文（值）</label>
            <textarea id="kvValue" name="value" rows="4" spellcheck="false"
                      placeholder="BVV1.xxxxxxxxxxxxxxxxxxxxxxxxxx"></textarea>
          </div>
        </div>
        <div class="editor-actions">
          <button id="saveBtn" class="submit" type="submit">保存到 KV</button>
          <button id="encryptBtn" class="mini" type="button">把明文加密为密文</button>
          <button id="reloadBtn" class="mini" type="button">刷新列表</button>
          <span id="editorNote" class="note"></span>
        </div>
      </form>
      <details class="encrypt-box">
        <summary>加密工具（可选）</summary>
        <p>输入明文，使用 KV 中的 <code>ENCRYPTION_SECRET</code> 生成与 BV 号绑定的密文，结果会填回上方「密文」框。</p>
        <textarea id="plainInput" rows="3" spellcheck="false" placeholder="要加密的明文内容…"></textarea>
      </details>
    </section>

    <section class="card list-card">
      <div class="list-head">
        <div class="block-head"><span class="dot"></span>KV 条目 <span id="countLabel" class="count">—</span></div>
        <div class="list-tools">
          <input id="searchInput" type="search" placeholder="按 BV 号筛选…" spellcheck="false">
          <button id="exportBtn" class="mini" type="button">导出 JSON</button>
          <button id="importBtn" class="mini" type="button">导入 JSON</button>
          <input id="importFile" type="file" accept="application/json,.json" hidden>
        </div>
      </div>
      <div id="listBox" class="list">
        <p class="placeholder">正在读取…</p>
      </div>
      <div class="pager">
        <button id="prevBtn" class="mini" type="button" disabled>上一页</button>
        <span id="pageLabel" class="note">第 1 页</span>
        <button id="nextBtn" class="mini" type="button" disabled>下一页</button>
      </div>
    </section>
  </main>

${footer()}
</div>

<div id="toast" class="toast" role="status" aria-live="polite" hidden></div>

<script>${ADMIN_JS}</script>
</body>
</html>`;
}

const ADMIN_CSS = `
.wrap { width: min(1000px, 100%); }
.wrap.narrow { width: min(520px, 100%); }
.inline { display: inline; margin: 0; }
.top-actions { display: flex; align-items: center; gap: 10px; }
.toplink.ghost { background: transparent; cursor: pointer; font-family: inherit; }

.login-card { margin-top: 46px; padding: 30px 26px; }
.login-card h1 { margin: 0 0 8px; font-size: 22px; }
.login-sub { margin: 0 0 20px; color: var(--ink-dim); font-size: 13.5px; }
.login-sub code, .encrypt-box code {
  font-family: var(--mono); font-size: 12px;
  background: rgba(148, 163, 184, 0.14);
  padding: 1px 6px; border-radius: 5px; color: #b9c7dd;
}
.label { display: block; font-size: 12.5px; color: var(--ink-faint); margin: 0 0 7px; letter-spacing: 0.04em; }

input[type="text"], input[type="password"], input[type="search"], textarea {
  width: 100%;
  background: rgba(8, 13, 24, 0.85);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 11px;
  padding: 12px 13px;
  color: var(--ink);
  font-family: var(--mono);
  font-size: 13.5px;
  outline: none;
  resize: vertical;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
input:focus, textarea:focus {
  border-color: rgba(110, 242, 200, 0.5);
  box-shadow: 0 0 0 4px rgba(110, 242, 200, 0.09);
}
input::placeholder, textarea::placeholder { color: #4a5a72; }

.submit {
  border: 0; cursor: pointer;
  border-radius: 10px;
  padding: 12px 22px;
  font-size: 14px; font-weight: 700; letter-spacing: 0.05em;
  color: #04140f;
  background: linear-gradient(135deg, var(--mint), #4ade80);
  box-shadow: 0 8px 24px rgba(110, 242, 200, 0.22);
  transition: transform 0.15s ease, opacity 0.2s ease;
  font-family: inherit;
}
.submit:hover:not(:disabled) { transform: translateY(-1px); }
.submit:disabled { opacity: 0.6; cursor: progress; }
.submit.wide { width: 100%; margin-top: 18px; }

.mini {
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(255, 255, 255, 0.03);
  color: var(--ink-dim);
  border-radius: 8px;
  padding: 7px 13px;
  font-size: 12.5px;
  cursor: pointer;
  transition: 0.18s ease;
  font-family: inherit;
}
.mini:hover:not(:disabled) { color: var(--mint); border-color: rgba(110, 242, 200, 0.4); }
.mini:disabled { opacity: 0.4; cursor: not-allowed; }
.mini.danger:hover { color: #fda4af; border-color: rgba(244, 63, 94, 0.45); }

.editor { margin-top: 26px; padding: 20px; }
.grid { display: grid; gap: 14px; }
.editor-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.note { font-size: 12px; color: var(--ink-faint); }

.block-head {
  display: flex; align-items: center; gap: 8px;
  font-size: 12px; letter-spacing: 0.18em; text-transform: uppercase;
  color: var(--ink-faint); margin-bottom: 14px;
}
.dot { width: 6px; height: 6px; border-radius: 50%; background: var(--mint); box-shadow: 0 0 10px var(--mint); }

.encrypt-box { margin-top: 18px; padding-top: 14px; border-top: 1px dashed rgba(148, 163, 184, 0.18); }
.encrypt-box summary { cursor: pointer; font-size: 13px; color: var(--ink-dim); }
.encrypt-box p { font-size: 12.5px; color: var(--ink-faint); margin: 10px 0; }
.encrypt-box textarea { margin-top: 4px; }

.list-card { margin-top: 18px; padding: 20px; }
.list-head { display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap; align-items: center; }
.list-head .block-head { margin-bottom: 0; }
.count { color: var(--ink-dim); letter-spacing: 0; text-transform: none; font-size: 12px; }
.list-tools { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.list-tools input[type="search"] { width: 170px; padding: 8px 11px; font-size: 12.5px; border-radius: 8px; }

.list { margin-top: 16px; display: flex; flex-direction: column; gap: 10px; }
.placeholder { color: var(--ink-faint); font-size: 13px; text-align: center; padding: 26px 0; margin: 0; }

.entry {
  border: 1px solid rgba(148, 163, 184, 0.14);
  border-radius: 12px;
  padding: 13px 14px;
  background: rgba(8, 13, 24, 0.55);
  transition: border-color 0.18s ease;
}
.entry:hover { border-color: rgba(110, 242, 200, 0.28); }
.entry-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.entry-key {
  font-family: var(--mono); font-size: 13.5px; font-weight: 600;
  color: var(--mint); letter-spacing: 0.04em;
}
.entry-actions { display: flex; gap: 7px; }
.entry-value {
  margin: 9px 0 0;
  font-family: var(--mono); font-size: 11.5px;
  color: #93a3bd;
  word-break: break-all;
  max-height: 4.6em;
  overflow: hidden;
  opacity: 0.85;
}
.entry-value.expanded { max-height: none; }

.pager { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 18px; }

.error {
  margin: 0 0 16px; padding: 11px 14px; border-radius: 11px; font-size: 13.5px;
  color: #fecdd3; background: rgba(244, 63, 94, 0.1); border: 1px solid rgba(244, 63, 94, 0.3);
}
.notice {
  margin: 0 0 16px; padding: 11px 14px; border-radius: 11px; font-size: 13.5px;
  color: #bbf7d0; background: rgba(34, 197, 94, 0.1); border: 1px solid rgba(34, 197, 94, 0.28);
}

.toast {
  position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%) translateY(12px);
  background: rgba(13, 20, 36, 0.96);
  border: 1px solid rgba(110, 242, 200, 0.32);
  color: var(--ink);
  padding: 11px 20px; border-radius: 999px;
  font-size: 13px; box-shadow: var(--shadow);
  opacity: 0; transition: 0.24s ease; z-index: 50;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.toast[hidden] { display: none; }

@media (max-width: 620px) {
  .list-tools input[type="search"] { width: 100%; }
  .entry-actions { width: 100%; justify-content: flex-end; }
}
`;

const ADMIN_JS = `
(function () {
  var state = { cursor: null, page: 1, keys: [], total: 0, query: '' };
  var keyInput = document.getElementById('kvKey');
  var valueInput = document.getElementById('kvValue');
  var saveBtn = document.getElementById('saveBtn');
  var note = document.getElementById('editorNote');
  var listBox = document.getElementById('listBox');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function toast(message, bad) {
    toastEl.textContent = message;
    toastEl.style.borderColor = bad ? 'rgba(244,63,94,0.5)' : 'rgba(110,242,200,0.32)';
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
      setTimeout(function () { toastEl.hidden = true; }, 260);
    }, 2400);
  }

  function api(url, options) {
    return fetch(url, Object.assign({ headers: { 'Content-Type': 'application/json' } }, options || {}))
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (payload) {
          if (response.status === 401) {
            window.location.href = '/kvset';
            throw new Error('登录已过期，请重新登录。');
          }
          if (!response.ok || !payload.ok) throw new Error(payload.error || ('请求失败（HTTP ' + response.status + '）'));
          return payload;
        });
      });
  }

  function escapeXml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function renderList() {
    if (!state.keys.length) {
      listBox.innerHTML = '<p class="placeholder">' + (state.query ? '没有匹配的条目。' : 'KV 中还没有任何密文，先在上方新增一条吧。') + '</p>';
      return;
    }
    listBox.innerHTML = state.keys.map(function (item) {
      return '<div class="entry" data-key="' + escapeXml(item.name) + '">' +
        '<div class="entry-top">' +
          '<span class="entry-key">' + escapeXml(item.name) + '</span>' +
          '<span class="entry-actions">' +
            '<button class="mini" data-act="load">载入</button>' +
            '<button class="mini" data-act="copy">复制值</button>' +
            '<button class="mini danger" data-act="del">删除</button>' +
          '</span>' +
        '</div>' +
        '<p class="entry-value">' + escapeXml(item.preview) + '</p>' +
      '</div>';
    }).join('');
  }

  function loadList(cursor) {
    var params = new URLSearchParams();
    params.set('limit', '50');
    if (cursor) params.set('cursor', cursor);
    if (state.query) params.set('prefix', state.query);
    listBox.innerHTML = '<p class="placeholder">正在读取…</p>';
    api('/api/kv?' + params.toString()).then(function (payload) {
      state.keys = payload.keys || [];
      state.cursor = payload.cursor || null;
      state.total = payload.total != null ? payload.total : state.keys.length;
      document.getElementById('countLabel').textContent = '（本页 ' + state.keys.length + ' 条）';
      document.getElementById('pageLabel').textContent = '第 ' + state.page + ' 页';
      document.getElementById('prevBtn').disabled = state.page <= 1;
      document.getElementById('nextBtn').disabled = !payload.cursor;
      renderList();
    }).catch(function (error) {
      listBox.innerHTML = '<p class="placeholder">' + escapeXml(error.message) + '</p>';
    });
  }

  listBox.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-act]');
    if (!button) return;
    var entry = button.closest('.entry');
    var key = entry.getAttribute('data-key');
    var act = button.getAttribute('data-act');

    if (act === 'load') {
      keyInput.value = key;
      valueInput.value = '';
      note.textContent = '正在读取 ' + key + ' …';
      api('/api/kv?key=' + encodeURIComponent(key)).then(function (payload) {
        valueInput.value = payload.value || '';
        note.textContent = '已载入 ' + key;
        keyInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }).catch(function (error) { toast(error.message, true); });
    } else if (act === 'copy') {
      api('/api/kv?key=' + encodeURIComponent(key)).then(function (payload) {
        navigator.clipboard.writeText(payload.value || '').then(function () {
          toast('已复制 ' + key + ' 的值');
        }, function () { toast('复制失败，请手动选择', true); });
      }).catch(function (error) { toast(error.message, true); });
    } else if (act === 'del') {
      if (!window.confirm('确定要删除 ' + key + ' 吗？该操作不可撤销。')) return;
      api('/api/kv?key=' + encodeURIComponent(key), { method: 'DELETE' }).then(function () {
        toast('已删除 ' + key);
        loadList(state.page === 1 ? null : null);
        state.page = 1;
      }).catch(function (error) { toast(error.message, true); });
    }
  });

  document.getElementById('editForm').addEventListener('submit', function (event) {
    event.preventDefault();
    var key = keyInput.value.trim();
    var value = valueInput.value;
    if (!key) { toast('请填写 BV 号', true); keyInput.focus(); return; }
    saveBtn.disabled = true;
    api('/api/kv', { method: 'POST', body: JSON.stringify({ key: key, value: value }) })
      .then(function (payload) {
        toast('已保存 ' + payload.key);
        note.textContent = '最后保存：' + new Date().toLocaleTimeString('zh-CN');
        loadList(null);
        state.page = 1;
      })
      .catch(function (error) { toast(error.message, true); })
      .finally(function () { saveBtn.disabled = false; });
  });

  document.getElementById('encryptBtn').addEventListener('click', function () {
    var key = keyInput.value.trim();
    var plain = document.getElementById('plainInput').value;
    if (!key) { toast('请先填写 BV 号', true); keyInput.focus(); return; }
    if (!plain) { toast('请先在「加密工具」里填写明文', true); return; }
    api('/api/kv/encrypt', { method: 'POST', body: JSON.stringify({ key: key, plaintext: plain }) })
      .then(function (payload) {
        valueInput.value = payload.cipher;
        toast('已生成密文，记得点击保存');
      })
      .catch(function (error) { toast(error.message, true); });
  });

  document.getElementById('reloadBtn').addEventListener('click', function () {
    state.page = 1;
    loadList(null);
  });

  var searchTimer = null;
  document.getElementById('searchInput').addEventListener('input', function (event) {
    var value = event.target.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.query = value;
      state.page = 1;
      loadList(null);
    }, 260);
  });

  document.getElementById('prevBtn').addEventListener('click', function () {
    if (state.page <= 1) return;
    state.page -= 1;
    loadList(state.page === 1 ? null : state.stack && state.stack[state.page - 2]);
  });

  document.getElementById('nextBtn').addEventListener('click', function () {
    if (!state.cursor) return;
    state.stack = state.stack || [];
    state.stack[state.page - 1] = state.cursor;
    state.page += 1;
    loadList(state.cursor);
  });

  document.getElementById('exportBtn').addEventListener('click', function () {
    api('/api/kv/export').then(function (payload) {
      var blob = new Blob([JSON.stringify(payload.data, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'fairy-bvv-kv-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast('已导出 ' + payload.data.length + ' 条');
    }).catch(function (error) { toast(error.message, true); });
  });

  document.getElementById('importBtn').addEventListener('click', function () {
    document.getElementById('importFile').click();
  });

  document.getElementById('importFile').addEventListener('change', function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var items;
      try {
        items = JSON.parse(String(reader.result));
      } catch (error) {
        toast('JSON 解析失败', true);
        return;
      }
      if (!Array.isArray(items)) { toast('文件内容必须是数组', true); return; }
      api('/api/kv/import', { method: 'POST', body: JSON.stringify({ items: items }) })
        .then(function (payload) {
          toast('已导入 ' + payload.imported + ' 条' + (payload.skipped ? '，跳过 ' + payload.skipped + ' 条' : ''));
          state.page = 1;
          loadList(null);
        })
        .catch(function (error) { toast(error.message, true); });
    };
    reader.readAsText(file);
    event.target.value = '';
  });

  loadList(null);
})();
`;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
