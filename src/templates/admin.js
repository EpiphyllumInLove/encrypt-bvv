/**
 * 妖精 BVV · /kvset 管理页面模板
 * 作者：花林妖精
 * 协议：CC BY-SA 4.0
 */

import { AUTHOR, BASE_CSS, BRAND, FORM_CSS, LICENSE_NAME, LICENSE_URL, REPO_URL } from './home.js';

const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23f7f3ee'/%3E%3Ccircle cx='32' cy='32' r='19' fill='none' stroke='%23b04a3f' stroke-width='3'/%3E%3Cpath d='M32 16v32' stroke='%23b04a3f' stroke-width='2' opacity='.55'/%3E%3C/svg%3E";

function head(title) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · ${BRAND}</title>
<meta name="robots" content="noindex, nofollow">
<meta name="author" content="${AUTHOR}">
<meta name="theme-color" content="#e9ecf1">
<link rel="icon" href="${FAVICON}">
<link rel="preload" as="image" href="/bg-1920.jpg">
<style>${BASE_CSS}${FORM_CSS}${ADMIN_CSS}</style>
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
      <div class="brand-mark" aria-hidden="true">妖</div>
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
      <div class="brand-mark" aria-hidden="true">妖</div>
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
      <div class="block-head"><span class="ord">壹</span>新增 / 修改密文</div>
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
        <p>输入明文，使用 Worker 环境变量 <code>ENCRYPTION_SECRET</code> 生成与 BV 号绑定的密文，结果会填回上方「密文」框。</p>
        <textarea id="plainInput" rows="3" spellcheck="false" placeholder="要加密的明文内容…"></textarea>
      </details>
    </section>

    <section class="card list-card">
      <div class="list-head">
        <div class="block-head"><span class="ord">贰</span>KV 条目 <span id="countLabel" class="count">—</span></div>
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
.wrap { width: min(980px, 100%); }
.wrap.narrow { width: min(500px, 100%); }
.inline { display: inline; margin: 0; }
.top-actions { display: flex; align-items: center; gap: 10px; }
.toplink.ghost { background: rgba(255, 252, 248, 0.4); cursor: pointer; font-family: var(--sans); }

.login-card { margin-top: 52px; padding: 30px 26px; }
.login-card h1 {
  margin: 0 0 10px;
  font-family: var(--serif);
  font-size: 23px; font-weight: 700;
  color: var(--ink);
}
.login-sub { margin: 0 0 20px; color: var(--ink-soft); font-size: 13.5px; }
.login-sub code, .encrypt-box code {
  font-family: var(--mono); font-size: 12px;
  background: rgba(96, 78, 82, 0.1);
  padding: 1px 6px; border-radius: 5px;
  color: var(--ink-soft);
}
.submit.wide { width: 100%; margin-top: 18px; }
.login-foot { margin: 16px 0 0; font-size: 11.5px; color: var(--ink-ghost); }

.editor { margin-top: 28px; padding: 19px; }
.grid { display: grid; gap: 13px; }
.editor-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 15px; }

.encrypt-box { margin-top: 17px; padding-top: 13px; border-top: 1px dashed var(--line); }
.encrypt-box summary { cursor: pointer; font-size: 13px; color: var(--ink-soft); }
.encrypt-box p { font-size: 12.5px; color: var(--ink-faint); margin: 10px 0; }
.encrypt-box textarea { margin-top: 4px; }

.list-card { margin-top: 17px; padding: 19px; }
.list-head { display: flex; justify-content: space-between; gap: 14px; flex-wrap: wrap; align-items: center; }
.list-head .block-head { margin-bottom: 0; }
.count { color: var(--ink-faint); letter-spacing: 0; text-transform: none; font-size: 12px; font-family: var(--sans); }
.list-tools { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.list-tools input[type="search"] { width: 168px; padding: 8px 11px; font-size: 12.5px; }

.list { margin-top: 15px; display: flex; flex-direction: column; gap: 9px; }
.placeholder { color: var(--ink-ghost); font-size: 13px; text-align: center; padding: 26px 0; margin: 0; }

.entry {
  border: 1px solid var(--line-soft);
  border-radius: 11px;
  padding: 12px 14px;
  background: rgba(255, 253, 250, 0.42);
  transition: border-color 0.18s ease, background 0.18s ease;
}
.entry:hover { border-color: rgba(176, 71, 60, 0.28); background: rgba(255, 253, 250, 0.58); }
.entry-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.entry-key {
  font-family: var(--mono); font-size: 13px; font-weight: 600;
  color: var(--seal); letter-spacing: 0.04em;
}
.entry-actions { display: flex; gap: 7px; }
.entry-value {
  margin: 8px 0 0;
  font-family: var(--mono); font-size: 11.5px;
  color: var(--ink-faint);
  word-break: break-all;
  max-height: 4.6em;
  overflow: hidden;
}
.entry-value.expanded { max-height: none; }

.pager { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 17px; }

.toast {
  position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%) translateY(12px);
  background: rgba(255, 252, 248, 0.9);
  border: 1px solid rgba(176, 71, 60, 0.3);
  color: var(--ink);
  padding: 11px 22px; border-radius: 999px;
  font-size: 13px; box-shadow: var(--shadow-lift);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  opacity: 0; transition: 0.26s ease; z-index: 50;
}
.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
.toast.bad { border-color: rgba(140, 53, 34, 0.55); color: var(--seal-deep); }
.toast[hidden] { display: none; }

@media (max-width: 620px) {
  .list-tools input[type="search"] { width: 100%; }
  .entry-actions { width: 100%; justify-content: flex-end; }
}
`;

const ADMIN_JS = `
(function () {
  var state = { cursor: null, page: 1, keys: [], total: 0, query: '', stack: [] };
  var keyInput = document.getElementById('kvKey');
  var valueInput = document.getElementById('kvValue');
  var saveBtn = document.getElementById('saveBtn');
  var note = document.getElementById('editorNote');
  var listBox = document.getElementById('listBox');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function toast(message, bad) {
    toastEl.textContent = message;
    toastEl.classList.toggle('bad', !!bad);
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('show');
      setTimeout(function () { toastEl.hidden = true; }, 280);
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
        if (navigator.clipboard) {
          navigator.clipboard.writeText(payload.value || '').then(function () {
            toast('已复制 ' + key + ' 的值');
          }, function () { toast('复制失败，请手动选择', true); });
        } else {
          toast('当前环境不支持自动复制', true);
        }
      }).catch(function (error) { toast(error.message, true); });
    } else if (act === 'del') {
      if (!window.confirm('确定要删除 ' + key + ' 吗？该操作不可撤销。')) return;
      api('/api/kv?key=' + encodeURIComponent(key), { method: 'DELETE' }).then(function () {
        toast('已删除 ' + key);
        state.page = 1;
        state.stack = [];
        loadList(null);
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
        state.page = 1;
        state.stack = [];
        loadList(null);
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
    state.stack = [];
    loadList(null);
  });

  var searchTimer = null;
  document.getElementById('searchInput').addEventListener('input', function (event) {
    var value = event.target.value.trim();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.query = value;
      state.page = 1;
      state.stack = [];
      loadList(null);
    }, 260);
  });

  document.getElementById('prevBtn').addEventListener('click', function () {
    if (state.page <= 1) return;
    state.page -= 1;
    loadList(state.page === 1 ? null : state.stack[state.page - 2]);
  });

  document.getElementById('nextBtn').addEventListener('click', function () {
    if (!state.cursor) return;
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
          state.stack = [];
          loadList(null);
        })
        .catch(function (error) { toast(error.message, true); });
    };
    reader.readAsText(file);
    event.target.value = '';
  });

  keyInput.focus();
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
