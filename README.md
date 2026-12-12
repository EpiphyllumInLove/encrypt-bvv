# 妖精 BVV

> yousei bvv · 用 BV 号作为键，从 KV 里取出对应的密文，同时附带视频封面与标题。
>
> 代码作者：**花林妖精** · 协议：**CC BY-SA 4.0** · 仓库：`encrypt-bvv`

一个部署在 Cloudflare Workers 上的单页小站：粘贴 Bilibili 视频链接、`b23.tv` 短链，
或者直接输入 BV 号 / AV 号，即可取回该视频的**封面**、**标题**与存储在 KV 命名空间里的**密文**。

BV 号是 key，密文是 value；封面和标题每次查询时从 B 站接口实时取回，与密文无关。

结果区严格按「封面 → 标题 → 密文」自上而下排列。

## 素材声明

- **背景插画作者：榛小豆**（`background.png`）。该图片版权归原作者所有，
  本项目仅按原作者的授权范围使用，**不包含在代码的 CC BY-SA 4.0 授权范围内**。
  如需复用背景图，请自行向原作者取得许可。
- **站点图标**（`ico.png`）由项目作者提供。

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

有两种部署方式，二选一即可：

| | 方式一：命令行 | 方式二：网页端 |
| --- | --- | --- |
| 需要本地环境 | 需要 Node.js + 终端 | **不需要**，有浏览器就行 |
| 配置 KV / 密钥 | `wrangler` 命令 | Cloudflare 控制台点选 |
| 更新方式 | 每次手动 `npm run deploy` | **推送到 GitHub 自动部署** |
| 适合 | 已经装了开发环境、想快速上线 | 不想碰命令行、想持续自动更新 |

两种方式的 Worker 名称与 KV 绑定名必须一致：Worker 叫 `encrypt-bvv`，KV 绑定叫 `BVV_KV`。

---

### 方式一：命令行（wrangler）

#### 1. 准备

```bash
npm install
npx wrangler login          # 或在 CI 中使用 CLOUDFLARE_API_TOKEN
```

#### 2. 绑定 KV（只需确认变量名）

`wrangler.toml` 里已经写好了绑定，**只有变量名、没有 ID**：

```toml
[[kv_namespaces]]
binding = "BVV_KV"
```

首次 `npm run deploy` 时，Cloudflare 会自动创建一个 KV 命名空间并把 `id` 写回 `wrangler.toml`，
**不需要提前手动创建，也不用复制粘贴 ID**。部署后记得把新增的那行 `id` 一起提交：

```bash
git add wrangler.toml && git commit -m "记录自动创建的 KV id"
```

> 变量名必须是 `BVV_KV`，代码通过 `env.BVV_KV` 读写。如果你改用别的名字，
> 需要同步修改 `src/index.js` 顶部的 `KV_BINDING` 常量。

#### 3. 设置环境变量（密钥）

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

#### 4. 部署

```bash
npm run deploy
# 等价于 npx wrangler deploy
```

部署完成后访问 `https://<你的域名>/`，管理页在 `https://<你的域名>/kvset`。

#### 5. 自定义域名（可选）

在 Cloudflare 控制台 → Workers & Pages → `encrypt-bvv` → Settings → Domains & Routes 中添加自定义域名，
或直接在 `wrangler.toml` 里加：

```toml
routes = [
  { pattern = "bvv.example.com", custom_domain = true }
]
```

---

### 方式二：网页端（Cloudflare 控制台，无需命令行）

全程在浏览器里完成：创建 KV → 创建 Worker → 绑定 KV 与密钥 → 绑定域名。
之后每次 `git push`，Cloudflare 会拉取仓库并自动重新部署。

> 项目已提交到 GitHub，`wrangler.toml` 里 `main`、`[assets]`、`[[kv_namespaces]]` 都写好了，
> 网页端部署时 Cloudflare 会直接读这份配置，不需要你再改代码。

#### 步骤 1：确认 KV 变量名（不用手动创建）

KV 绑定已经写在 `wrangler.toml` 里，**只需要确认变量名是 `BVV_KV`**：

```toml
[[kv_namespaces]]
binding = "BVV_KV"
```

没有 `id` 也没关系——首次部署时 Cloudflare 会自动创建一个同名命名空间并完成绑定。
你在控制台的 **Storage & Databases → KV** 里会看到它自动出现，不需要提前建、也不用复制 ID。

> 变量名必须是 `BVV_KV`，代码通过 `env.BVV_KV` 读写。
> 若要改成别的名字，记得同步修改 `src/index.js` 顶部的 `KV_BINDING` 常量。

> ⚠️ **不要改成在控制台手动添加绑定。**
> 项目和 Git 仓库绑定后，`wrangler.toml` 是「部署配置的唯一来源」，
> 每次 `wrangler deploy` 都会以它为准，覆盖掉控制台里手动加的绑定。
> 只有在完全不使用 Git 集成、纯手工创建 Worker 时，才适合在后台直接加绑定。

#### 步骤 2：创建 Worker 并连接 Git 仓库

1. 左侧菜单进入 **Workers & Pages**。
2. 点击 **Create application** → 选择 **GitHub**（或 GitLab）。
3. 按提示授权 Cloudflare 访问你的 GitHub 账号，然后从列表里选择仓库 `EpiphyllumInLove/encrypt-bvv`。
4. 进入配置页，填写：

   | 配置项 | 填写内容 |
   | --- | --- |
   | **Project name** | `encrypt-bvv`（**必须**与 `wrangler.toml` 里的 `name` 完全一致，否则构建会失败） |
   | **Production branch** | `main` |
   | **Build command** | 留空（本项目是纯 Worker，无需构建） |
   | **Deploy command** | `npx wrangler deploy`（默认值，不用改） |
   | **Root directory** | 留空（仓库根目录就是项目根目录） |

4. 点击 **Save and Deploy**，等待首次部署完成。
5. 部署成功后，页面会给出形如 `https://encrypt-bvv.<你的子域>.workers.dev` 的地址，这就是你的站点。

> 首次部署时 Cloudflare 会自动创建 KV 命名空间。部署完成后，`wrangler.toml` 里会自动多出一行 `id`，
> 把它提交回仓库即可，后续部署会复用同一个命名空间。

> 本项目字体、样式、脚本都内联在 Worker 返回的 HTML 里，静态资源只有 `public/` 下的几张背景图，
> 已通过 `wrangler.toml` 的 `[assets]` 打包，**不需要**额外的构建步骤或 CDN。

#### 步骤 3：设置两个环境变量（密钥）

这是网页端最容易卡住的一步——密钥**不在**构建配置里，而在 Worker 的运行时设置里。

1. 进入 **Workers & Pages** → 点击 `encrypt-bvv`。
2. 打开 **Settings** → **Variables and Secrets**（旧界面叫 **Variables**）。
3. 点击 **Add**，添加以下两条，类型都选 **Secret**（密文）而不是 Text：

   | 变量名 | 值 |
   | --- | --- |
   | `KV_ADMIN_PASSWORD` | 你自己设定的 `/kvset` 登录密码（建议 16 位以上） |
   | `ENCRYPTION_SECRET` | 至少 16 个字符的随机串，可用下面的命令生成 |

   ```bash
   # 任意能运行 Node 的环境，或直接在线生成一串 32 位随机字符
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

4. 点击 **Save** / **Deploy** 使其生效。

> ⚠️ 这里的 **Variables and Secrets** 是 **Worker 运行时**变量，跑在 Worker 代码里（`env.KV_ADMIN_PASSWORD`）。
> 它和 **Settings → Build → Build variables and secrets**（构建期变量，只在 CI 构建时有效）**不是同一回事**，
> 千万不要加到后者，否则代码读不到。

#### 步骤 4：验证部署

依次访问以下几个地址确认一切正常：

| 地址 | 预期结果 |
| --- | --- |
| `/` | 首页正常显示背景插画与输入框 |
| `/api/health` | 返回 JSON，且 `kv: true`、`adminConfigured: true`、`secretConfigured: true` |
| `/kvset` | 显示登录页（而不是「管理入口尚未初始化」） |

`/api/health` 是最快的自检手段，三项全是 `true` 就说明 KV 绑定和两个密钥都配好了。

#### 步骤 5：绑定自定义域名（可选）

1. 进入 `encrypt-bvv` → **Settings** → **Domains & Routes**。
2. 点击 **Add** → **Custom domain**。
3. 输入你要用的域名（如 `bvv.example.com`），该域名需已托管在同一个 Cloudflare 账户下。
4. 确认后 Cloudflare 会自动创建 DNS 记录并签发证书，通常一两分钟生效。

#### 关于自动部署

完成步骤 2 后，仓库就与 Worker 绑定好了：

- **推送到 `main`** → 自动构建并部署（生产）。
- **推送到其他分支** → 自动生成一个 Preview 部署，不影响线上。
- 每次构建的日志在 `encrypt-bvv` → **Deployments** → **View build history** 里查看，保留 90 天。

需要注意的两点：

- Workers Builds 会使用 `package.json` 里声明的 wrangler 版本，所以不要把 `wrangler` 从 `devDependencies` 里删掉。
- 如果以后改了 Worker 名称，必须同步改 `wrangler.toml` 的 `name` 和控制台里的项目名，两边不一致会直接构建失败。

#### 网页端常见报错

| 现象 | 原因与处理 |
| --- | --- |
| 构建失败，提示 Worker 名称不匹配 | 控制台项目名与 `wrangler.toml` 的 `name` 不一致，改成一致（`encrypt-bvv`） |
| 部署成功但 `/kvset` 提示「尚未初始化」 | `KV_ADMIN_PASSWORD` 没设置，或加到了 Build variables 而不是运行时 Variables and Secrets |
| 首页 500 / 背景图 404 | `[assets]` 的 `directory = "public"` 必须存在，确认 `public/` 已一并推送 |
| `/api/health` 里 `kv: false` | `wrangler.toml` 里的 `binding` 被改动或删掉了，确认是 `binding = "BVV_KV"`；若是旧配置残留的占位符 `id`，删掉那行重新部署即可 |
| 页面能打开但查视频报错 | B 站对机房 IP 有风控；先访问 `/api/diagnose?bvid=BV1GJ411x7h7` 看哪条通道失败，详见下方「常见问题」 |

---

## 使用说明

### 主页面

1. 在输入框粘贴 `https://www.bilibili.com/video/BV1xx411c7mD`、`https://b23.tv/xxxx`，
   或直接输入 `BV1xx411c7mD`、`av170001`。
2. 点击「确认」。
3. 下方依次出现**视频封面**、**视频标题**、**密文**。
   - 若该 BV 号还没有对应密文，密文区会显示「暂无密文」。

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

页面上**没有**管理入口按钮，需要直接访问路径进入：

```
https://你的域名/kvset
```

进入后输入 `KV_ADMIN_PASSWORD` 对应的密码登录（会话 8 小时有效，HttpOnly + SameSite=Strict Cookie）。

登录后可以：

1. **新增 / 修改密文**：填写 **BV 号（键）** 与 **密文（值）** → 保存。
   - BV 号前缀会自动规范成大写的 `BV`，号码部分保持你输入的大小写。
   - 也可以用「把明文加密为密文」按钮，把明文加密后自动填进「密文」框。
2. **管理条目**：列表区支持按 BV 号筛选、分页、载入、复制值、删除，以及导出 / 导入 JSON。

---

## 密文是怎么生成的

管理页的加密工具会调用 Worker 端的 AES-256-GCM：

```
key  = HMAC-SHA256(ENCRYPTION_SECRET, "encrypt-bvv:v1:" + BV号)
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
| `GET` | `/api/diagnose?bvid=BV...` | 逐个探测 B 站各通道的状态码与业务码，用于排查解析失败 |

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

**Q：部署后查视频一直失败，本地却正常？**
B 站对**机房 IP**（Cloudflare Worker 的出口）有风控，常见表现是 HTTP 412 或业务码 `-412` / `-352`。
整段出口 IP 被封时，服务端所有通道都会失败。站点为此做了两层处理：

**第一层：服务端多通道降级**（Worker 自己请求 B 站）

1. `x/web-interface/view`（附带 buvid3 Cookie）
2. `x/web-interface/wbi/view`
3. 直接抓视频页 HTML，从 `og:` 标签解析

**第二层：浏览器侧解析**（服务端全灭时自动启用）

服务端被风控后，前端会改用**访客自己的浏览器**直接请求 B 站（JSONP），
因此用的是访客的住宅 IP，不受机房封禁影响。封面、标题由浏览器取回，
密文再通过 `/api/cipher?bvid=` 从 KV 读取。

也就是说，即使 Worker 出口 IP 被 B 站拉黑，页面依然可以正常解析视频。

可访问诊断接口确认各通道状态：

```
https://你的域名/api/diagnose?bvid=BV1GJ411x7h7
```

它会逐个返回 `view` / `wbi` / `spi` / `html` / `b23` 通道的 HTTP 状态、业务码与耗时。
若服务端全部失败而页面仍报错，通常是访客浏览器也无法访问 B 站（网络受限）。

**Q：提示「B 站接口返回异常」或 502？**
先按上面的诊断接口看具体哪个通道失败。偶发失败多为限流，稍后重试即可。
Worker 已附带浏览器 UA、Referer 与 buvid Cookie，正常情况下无需登录态。

**Q：`/kvset` 打开是「管理入口尚未初始化」？**
说明 `KV_ADMIN_PASSWORD` 没设置。命令行方式执行 `npx wrangler secret put KV_ADMIN_PASSWORD`；
网页端在 Worker → **Settings** → **Variables and Secrets** 里添加，类型选 **Secret** 后再访问。

**Q：怎么快速确认 KV 和密钥都配好了？**
访问 `/api/health`，看返回的 JSON：

```json
{ "ok": true, "kv": true, "adminConfigured": true, "secretConfigured": true }
```

三项全是 `true` 即可；`kv: false` 说明 `wrangler.toml` 的 KV id 没填对。

**Q：密文框提示「该视频尚未在 KV 中设置密文」？**
该 BV 号在 KV 里没有对应值，去 `/kvset` 添加即可。

**Q：可以输入 AV 号吗？**
可以。会先通过 B 站接口换算成 BV 号，再以 BV 号作为键读写 KV。

**Q：忘记管理密码？**
重新设置一次即可，旧会话会自动失效：命令行执行 `npx wrangler secret put KV_ADMIN_PASSWORD` 覆盖；
网页端在 **Settings** → **Variables and Secrets** 里编辑 `KV_ADMIN_PASSWORD` 的值。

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

> 上述授权仅覆盖本项目的**代码**。背景插画（作者：**榛小豆**）等第三方素材不在此授权范围内，
> 详见上文「素材声明」。

---

© 2026 花林妖精 · 背景插画 © 榛小豆 · [GitHub](https://github.com/EpiphyllumInLove/encrypt-bvv)
