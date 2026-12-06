# 妖精 BVV

> 把 Bilibili 视频封印成一串密文。
>
> 作者：**花林妖精** · 协议：**CC BY-SA 4.0**

一个部署在 Cloudflare Workers 上的单页小站：粘贴 Bilibili 视频链接、`b23.tv` 短链，
或者直接输入 BV 号 / AV 号，即可取回该视频的**封面**、**标题**与存储在 KV 命名空间里的**密文**。

结果区严格按「封面 → 标题 → 密文」自上而下排列。

```
┌───────────────────────────────────────────────┐
│  妖精 BVV                            [管理入口] │
│                                               │
│  把视频封印成一串密文                            │
│  [ https://.../BV1xx411c7mD        ] [ 确认 ]   │
│                                               │
│  ┌──────────── 视频封面 ────────────┐           │
│  └──────────────────────────────────┘           │
│  ┌──────────── 视频标题 ────────────┐           │
│  └──────────────────────────────────┘           │
│  ┌──────────── 密文 ────────────────┐           │
│  └──────────────────────────────────┘           │
└───────────────────────────────────────────────┘
```

---

## 功能一览

| 能力 | 说明 |
| --- | --- |
| 多种输入 | 完整链接 `https://www.bilibili.com/video/BV...`、短链 `https://b23.tv/xxxx`、纯 `BV` 号、纯 `AV` 号，甚至「文本里夹着 BV 号」也能识别 |
| 前缀大小写不敏感 | `BV` / `bv` / `Bv` / `bV`、`AV` / `av` / `Av` / `aV` 都支持；BV 号**号码部分区分大小写**，因此原样保留 |
| 结果展示 | 封面、标题、密文三段自上而下；封面可点击跳转原视频；BV 号与密文均可一键复制 |
| KV 管理 | `/kvset` 管理页：密码登录、列表、搜索、分页、新增 / 修改 / 删除、导入 / 导出 JSON、明文加密工具 |
| 键值规则 | **BV 号为键，密文为值** |
| 访问控制 | 管理密码来自 Worker 环境变量 `KV_ADMIN_PASSWORD`，不写入代码库 |
| 开源协议 | CC BY-SA 4.0：可商用、可修改，修改版须署名原作者并以相同协议开源 |

---

## 目录结构

```
encrypt-bvv/
├── src/
│   ├── index.js            # Worker 入口与全部路由
│   ├── lib/
│   │   ├── bilibili.js     # 输入解析（URL / 短链 / BV / AV）与视频信息获取
│   │   ├── crypto.js       # AES-256-GCM 加解密（密钥与 BV 号绑定）
│   │   ├── auth.js         # /kvset 密码登录与会话 Cookie
│   │   └── http.js         # 响应封装、转义、常量时间比较
│   └── templates/
│       ├── home.js         # 主页面
│       └── admin.js        # 管理页面（登录 + 控制台）
├── scripts/
│   └── dev-server.mjs      # 本地预览（内存模拟 KV，无需 wrangler）
├── test/                   # 冒烟测试与本地截图脚本
├── wrangler.toml           # Cloudflare Workers 配置（含 KV 绑定）
├── package.json
├── LICENSE                 # CC BY-SA 4.0 全文
└── README.md
```

---

## 部署到 Cloudflare

### 0. 准备

```bash
npm install
npx wrangler login          # 或在 CI 中使用 CLOUDFLARE_API_TOKEN
```

### 1. 创建并绑定 KV 命名空间

```bash
npx wrangler kv namespace create BVV_KV
npx wrangler kv namespace create BVV_KV --preview   # 本地调试用
```

把命令输出的 `id` 与 `preview_id` 填入 `wrangler.toml`：

```toml
[[kv_namespaces]]
binding = "BVV_KV"
id = "刚刚拿到的 id"
preview_id = "刚刚拿到的 preview id"
```

> 绑定名必须是 `BVV_KV`，代码通过 `env.BVV_KV` 读写。

### 2. 设置环境变量（密钥）

```bash
npx wrangler secret put KV_ADMIN_PASSWORD     # /kvset 的登录密码
npx wrangler secret put ENCRYPTION_SECRET     # 生成密文用的密钥，≥16 字符
```

- `KV_ADMIN_PASSWORD`：进入 `/kvset` 的密码，只存在于 Worker 环境变量，前端与仓库都不包含。
- `ENCRYPTION_SECRET`：管理页「把明文加密为密文」功能使用。**一旦更换，旧密文将无法再解密。**

生成一个随机密钥：

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

### 3. 部署

```bash
npm run deploy
# 等价于 npx wrangler deploy
```

部署完成后访问 `https://<你的域名>/`，管理页在 `https://<你的域名>/kvset`。

### 4. 自定义域名（可选）

在 Cloudflare 控制台 → Workers & Pages → `fairy-bvv` → Settings → Domains & Routes 中添加自定义域名，
或直接在 `wrangler.toml` 里加：

```toml
routes = [
  { pattern = "bvv.example.com", custom_domain = true }
]
```

---

## 使用说明

### 主页面

1. 在输入框粘贴 `https://www.bilibili.com/video/BV1xx411c7mD`、`https://b23.tv/xxxx`，
   或直接输入 `BV1xx411c7mD`、`av170001`。
2. 点击「确认」。
3. 下方依次出现**视频封面**、**视频标题**、**密文**。
   - 若该 BV 号在 KV 中还没有值，密文区会提示「该视频尚未在 KV 中设置密文」。

输入示例（以下写法等价）：

```
BV1GJ411x7h7
bv1GJ411x7h7
bV1GJ411x7h7
Bv1GJ411x7h7
av80433022
aV80433022
https://www.bilibili.com/video/BV1GJ411x7h7?p=1&t=3
https://b23.tv/BV1GJ411x7h7
```

### 管理页 `/kvset`

1. 输入 `KV_ADMIN_PASSWORD` 对应的密码登录（会话 8 小时有效，HttpOnly + SameSite=Strict Cookie）。
2. 「新增 / 修改密文」：填写 **BV 号（键）** 与 **密文（值）** → 保存到 KV。
   - BV 号前缀会自动规范成大写的 `BV`，号码部分保持你输入的大小写。
   - 也可以用「把明文加密为密文」按钮，把明文加密后自动填进「密文」框。
3. 列表区支持按 BV 号筛选、分页、载入、复制值、删除，以及导出 / 导入 JSON。

---

## 密文是怎么生成的

管理页的加密工具会调用 Worker 端的 AES-256-GCM：

```
key  = HMAC-SHA256(ENCRYPTION_SECRET, "妖精BVV:v1:" + BV号)
iv   = 12 字节随机数
密文 = "BVV1." + base64url(iv ‖ AES-GCM(key, 明文))
```

- 每个 BV 号派生出**独一无二**的密钥，换了 BV 号就解不开，天然绑定「一键一密」。
- IV 随机，同一明文每次加密结果都不同。
- 你也可以完全不用这个加密工具，直接把任意文本填进「密文」框当作值——站点只负责存取。

对应的 Worker 端解密函数在 `src/lib/crypto.js` 的 `decrypt()`，可按需接入别的服务。

---

## API

除公开的视频查询外，其余接口都需要 `/kvset` 登录后的会话 Cookie。

### `POST /api/video`

```json
// 请求
{ "input": "bv1GJ411x7h7" }

// 响应
{
  "ok": true,
  "bvid": "BV1GJ411x7h7",
  "aid": 80433022,
  "title": "【官方 MV】Never Gonna Give You Up - Rick Astley",
  "cover": "https://i1.hdslb.com/bfs/archive/....jpg",
  "cipher": "BVV1.xxxxx",
  "hint": ""
}
```

### 管理接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/kv?limit=50&cursor=&prefix=` | 列出键（带值预览） |
| `GET` | `/api/kv?key=BV1...` | 读取单条 |
| `POST` | `/api/kv` | 写入，body：`{ "key": "BV1...", "value": "..." }` |
| `DELETE` | `/api/kv?key=BV1...` | 删除 |
| `POST` | `/api/kv/encrypt` | 加密，body：`{ "key": "BV1...", "plaintext": "..." }` |
| `GET` | `/api/kv/export` | 导出全部 `[{ key, value }]` |
| `POST` | `/api/kv/import` | 导入 `{ "items": [{ "key": "...", "value": "..." }] }` |
| `GET` | `/api/health` | 健康检查（KV 绑定 / 环境变量是否就绪） |

---

## 本地开发

不装 wrangler 也能看界面——内置了一个用内存 Map 模拟 KV 的预览服务器：

```bash
node scripts/dev-server.mjs
# http://127.0.0.1:8787     默认管理密码 dev-password
```

指定自定义配置：

```bash
KV_ADMIN_PASSWORD=你的密码 ENCRYPTION_SECRET=你的密钥 PORT=9000 node scripts/dev-server.mjs
```

装了 wrangler 时用官方方式（需要先在 `wrangler.toml` 填好 KV id）：

```bash
npm run dev
```

冒烟测试（解析、加解密、路由、真实请求 B 站接口）：

```bash
node test/check.mjs
```

---

## 常见问题

**Q：提示「B 站接口返回异常」或 502？**
B 站对部分地区/机房 IP 有风控。视频查询走的是 Worker 出口 IP，换区域或稍后重试即可。
Worker 已附带浏览器 UA 与 Referer，正常情况下无需 Cookie。

**Q：`/kvset` 打开是「管理入口尚未初始化」？**
说明 `KV_ADMIN_PASSWORD` 没设置。执行 `npx wrangler secret put KV_ADMIN_PASSWORD` 后再访问。

**Q：密文框提示「该视频尚未在 KV 中设置密文」？**
该 BV 号在 KV 里没有对应值，去 `/kvset` 添加即可。

**Q：可以输入 AV 号吗？**
可以。会先通过 B 站接口换算成 BV 号，再以 BV 号作为键读写 KV。

**Q：忘记管理密码？**
重新执行 `npx wrangler secret put KV_ADMIN_PASSWORD` 覆盖即可，旧会话会自动失效。

---

## 开源协议

本项目由 **花林妖精** 创作，以
[知识共享 署名—相同方式共享 4.0 国际（CC BY-SA 4.0）](https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hans)
协议开源，全文见 [LICENSE](./LICENSE)。

这意味着：

- ✅ **可商用**：允许商业使用。
- ✅ **可修改**：允许修改、转换、二次创作。
- ⚠️ **须署名**：必须保留原作者「花林妖精」的署名与协议链接，并说明是否作出修改。
- ⚠️ **须同协议开源**：修改后的版本必须以相同协议（CC BY-SA 4.0 或 CC 认可的兼容协议）共享。

---

© 2026 花林妖精 · [GitHub](https://github.com/EpiphyllumInLove/encrypt-bvv)
