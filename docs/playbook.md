# AppForge 同类站点复用手册

> 复盘 AppForge 从零到上线的完整技术栈、配置项与运维流程。  
> 目标：下次做「纯前端工具站 + 静态托管 + 可选 CI 管线」时，按本手册 checklist 复制，不必从头摸索。

---

## 1. 架构总览

```mermaid
flowchart TB
  subgraph dev [本地开发]
    Vite[Vite 8 + React 19]
    Shared[shared/ 复用层]
  end

  subgraph repo [GitHub 私有仓库]
    Src[src/ 前端]
    Scripts[scripts/ 管线]
    Data[data/articles/ SQLite]
    GHAction[GitHub Actions]
  end

  subgraph deploy [Cloudflare Pages]
    Dist[dist/ 静态产物]
    Headers[_headers / _redirects]
  end

  subgraph external [外部服务]
    Umami[Umami 事件统计]
    CFAnalytics[Cloudflare Web Analytics]
    LLM[LLM API OpenAI 兼容]
    DEV[DEV.to API]
    HN[Hacker News API]
  end

  Vite --> Dist
  Shared --> Vite
  GHAction -->|articles:pipeline| Data
  GHAction -->|git push| repo
  repo -->|Pages 自动构建 或 wrangler deploy| deploy
  Dist --> Umami
  Dist --> CFAnalytics
  Scripts --> LLM
  Scripts --> DEV
  Scripts --> HN
```

**模式关键词**：纯前端 SPA · 浏览器本地算力 · 无自建后端 · Git 作数据源 · CI 跑批处理 · Cloudflare Pages 托管。

---

## 2. 前端技术栈

| 层级 | 选型 | 说明 |
|------|------|------|
| 框架 | React 19 | 函数组件 + Hooks |
| 构建 | Vite 8 | `@vitejs/plugin-react` |
| 样式 | Tailwind CSS 4 | `@tailwindcss/vite` 插件 |
| 路由 | React Router 7 | SPA，`public/_redirects` 回退 `index.html` |
| 语言 | JS（ESM） | `type: module`，Node ≥ 22.5 |
| 国际化 | 自研 `createI18nProvider` | `localStorage` 存 `appforge-locale`，zh/en |
| 别名 | `@tool` → `src/`，`@shared` → `shared/src` | 见 `shared/vite/createToolViteConfig.js` |

### 2.1 浏览器端能力依赖（按模块）

| 模块 | 主要库 |
|------|--------|
| 资源预览 | File System Access API、`lottie-web`、Android Vector 转 SVG |
| 文件转换 | Canvas、`heic2any`、`browser-image-compression`、`@imgly/background-removal` |
| APK 解析 | `apk-meta-parser`、`jszip` |
| OCR | `tesseract.js` + `@tesseract.js-data/*`（构建时复制到 `public/tessdata/`） |
| 小工具 | 纯 JS（JSON / Base64 / 正则等） |

### 2.2 性能策略

- `/apk`、`/ocr` 路由 **lazy import**（`React.lazy` + `Suspense`）
- OCR Wasm / 语言包按需加载
- Cloudflare `_headers` 对 `/assets/*`、`*.js`、`*.css` 长缓存

---

## 3. `shared/` 复用层（参考 side 项目）

从 [side](../side) 抽出的可复用基础设施，新项目可复制整个 `shared/` 目录：

```
shared/
├── vite/createToolViteConfig.js   # Vite 公共配置、alias、CF Analytics 注入
├── scripts/
│   ├── generate-seo-files.js      # 构建前生成 sitemap.xml + robots.txt
│   ├── prerender-route-html.js    # 构建后为各路由写入带 meta 的 index.html
│   ├── seo-routes.js              # 静态页 + 从 modules.js 发现模块路由
│   └── resolve-site-url.js        # 解析 canonical 域名优先级
└── src/
    ├── components/SeoHead.jsx     # 运行时更新 title/meta/JSON-LD
    ├── seo/jsonLd.js              # WebSite / Organization / WebApplication / Breadcrumb
    ├── i18n/createI18nProvider.jsx
    ├── components/Footer.jsx、LanguageSwitcher.jsx、FeedbackBoard.jsx
    └── pages/createLegalPage.jsx  # 隐私 / 条款 / 免责声明模板
```

**新项目必改**：`defaultSiteUrl`、站点名、联系邮箱、`seo-routes.js` 里的静态路由。

---

## 4. GitHub 仓库

| 项 | AppForge 现状 | 备注 |
|----|---------------|------|
| 仓库 | `zealot2002/AppForge` | **Private** |
| 默认分支 | `main` | Actions 直接 push 回 main |
| Private 影响 | `raw.githubusercontent.com` 外链 **404** | 博客配图放 `public/`，用 Pages 域名引用 |
| 协作 | 单人 + `github-actions[bot]` 自动提交 | 注意本地与 CI 并发 push 时用 `git pull --rebase` |

### 4.1 分支冲突常见场景

- 本地改 docs / 前端
- CI 同时 `chore(articles): auto sync and AI curation` 改 JSON + SQLite

**处理**：

```bash
git pull --rebase origin main
git push
```

---

## 5. Cloudflare Pages 部署

### 5.1 两种部署方式

**A. Dashboard 连 GitHub（推荐生产）**

| 设置 | 值 |
|------|-----|
| Project name | `appforge`（全局唯一，影响 `*.pages.dev` 子域） |
| Root directory | `.` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node version | 22 |

**B. 本地 CLI**

```bash
npm run deploy   # = npm run build && wrangler pages deploy dist --project-name=appforge
```

需先 `npx wrangler login`。

### 5.2 配置文件

- `wrangler.toml`：`name`、`pages_build_output_dir = "dist"`
- `public/_redirects`：SPA 回退 `/* /index.html 200`
- `public/_headers`：安全头 + 静态资源缓存策略

### 5.3 域名坑（重要）

Cloudflare 的 `*.pages.dev` **全局唯一**。`appforge.pages.dev` 已被其他项目占用。

AppForge 实际地址：**`https://appforge-7tw.pages.dev`**（带 hash 后缀）。

**务必设置** `VITE_SITE_URL=https://appforge-7tw.pages.dev`（或自定义域名），否则 SEO canonical / sitemap / OG 会指向错误站点。

### 5.4 Cloudflare Pages 环境变量（Dashboard → Settings → Environment variables）

| 变量 | 用途 | 构建 / 运行时 |
|------|------|---------------|
| `VITE_SITE_URL` | canonical、sitemap、OG、JSON-LD | Build |
| `VITE_CF_WEB_ANALYTICS_TOKEN` | CF Web Analytics beacon | Build |
| `CF_PAGES_URL` | Cloudflare 自动注入的预览 URL | Build（可选，见 resolve-site-url） |

---

## 6. 环境变量与 API Key 清单

### 6.1 前端（`.env` / Cloudflare Build Env）

```bash
# .env.example
VITE_SITE_URL=https://appforge-7tw.pages.dev
VITE_CF_WEB_ANALYTICS_TOKEN=your_cf_analytics_token
```

**解析优先级**（`shared/scripts/resolve-site-url.js`）：

1. `VITE_SITE_URL`（显式配置，**生产必设**）
2. `CF_PAGES_URL`（非 preview 子域时使用）
3. `VITE_DEFAULT_SITE_URL` / 代码里的 `defaultSiteUrl`  fallback

构建时还会注入 `import.meta.env.VITE_BUILD_SITE_URL`。

### 6.2 GitHub Actions Secrets（Settings → Secrets and variables → Actions）

Articles AI 精选管线专用，**OpenAI 兼容接口**：

| Secret | 示例 | 说明 |
|--------|------|------|
| `ARTICLES_LLM_API_KEY` | `sk-...` | 必填 |
| `ARTICLES_LLM_BASE_URL` | `https://dashscope.aliyuncs.com/compatible-mode/v1` | 可选，默认 OpenAI |
| `ARTICLES_LLM_MODEL` | `qwen-plus` | 模型名 |
| `CF_PAGES_DEPLOY_HOOK` | `https://api.cloudflare.com/client/v4/pages/webhooks/deploy/...` | 文章更新后触发 Pages 重建（见 §9） |

本地调试：在项目根 `.env` 写同名变量，或 `export` 后跑 `npm run articles:pipeline`。

参考配置：`scripts/articles/config.example.json`

### 6.3 不需要 Key 的部分

| 能力 | 数据源 |
|------|--------|
| DEV 文章同步 | DEV.to 公开 API |
| Hacker News | 官方 Firebase API |
| 开放 API 列表 | 静态 `src/data/openApis.js` |
| 留言板 | `mailto:` 邮件，无后端 |
| Umami | 仅 `website-id`，脚本硬编码在 `index.html` |

---

## 7. SEO 全套

### 7.1 三层 meta

| 层 | 时机 | 文件 |
|----|------|------|
| 静态默认 | 源模板 | `index.html` |
| 构建时 | `prebuild` | `generate-seo-files.js` → `public/sitemap.xml`、`public/robots.txt` |
| 运行时 | 路由切换 | `PageSeo` → `SeoHead` 更新 DOM |
| 构建后 | `postbuild` | `prerender-route-html.js` 为 `/assets`、`/articles` 等写入独立 `index.html` |

### 7.2 文案来源

- 各页 meta：`src/i18n/locales/zh.js`、`en.js` 的 `meta.*`
- 路由列表：`shared/scripts/seo-routes.js` + 自动读 `src/config/modules.js`

### 7.3 JSON-LD

首页注入：`WebSite`、`Organization`、`WebApplication`  
子页：`BreadcrumbList`  
实现：`shared/src/seo/jsonLd.js`

### 7.4 OG 图

- `public/og-image.svg`
- URL：`${SITE_URL}/og-image.svg`

### 7.5 404

- `NotFound` 页设置 `robots: noindex`

### 7.6 新项目 SEO Checklist

- [ ] 改 `VITE_SITE_URL` 为真实域名
- [ ] 改 `index.html` 默认 meta（或依赖 prerender 覆盖）
- [ ] 更新 `vite.config.js` / `package.json prebuild` 里的 `VITE_DEFAULT_SITE_URL`
- [ ] 检查 `public/sitemap.xml`、`robots.txt` 构建产物域名是否正确
- [ ] 准备 `og-image.svg`
- [ ] 各模块在 i18n `meta` 里补 title/description/keywords

---

## 8. 统计与分析

### 8.1 Umami（主事件统计）

- 托管：`https://cloud.umami.is`
- 注入：`index.html` 内 `<script defer src="..." data-website-id="...">`
- 封装：`src/utils/trackEvent.js`
- 开发模式：只 `console.log('[joyjoy] track', ...)`，不调 API
- 隐私：搜索埋点只报 `q_len` + `results`，不上报 query 原文

**常见事件**：`page_view`、`nav_click`、`module_click`、`assets_scan`、`convert`、`ocr`、`articles_*`、`apis_*`

**新项目**：在 Umami 建站点 → 换 `data-website-id` → 按需加事件名。

### 8.2 Cloudflare Web Analytics

- Token 在 Cloudflare Dashboard → Web Analytics 创建
- 构建注入：`VITE_CF_WEB_ANALYTICS_TOKEN` + `createToolViteConfig` 插件
- 开发环境：`vite.config.js` 的 `stripDevAnalyticsPlugin` 移除 beacon，避免污染统计

> 当前 `index.html` 里 CF / Umami 为硬编码；若要走 env 注入，可把 CF 块改成 `<!-- CF_WEB_ANALYTICS -->` 占位符。

---

## 9. GitHub Actions — Articles Pipeline

**文件**：`.github/workflows/articles-pipeline.yml`

| 项 | 配置 |
|----|------|
| 触发 | cron `0 */12 * * *`（每 12h UTC）+ `workflow_dispatch` |
| 权限 | `contents: write`（自动 commit push） |
| Node | 22，`npm ci` |

**流水线**（`npm run articles:pipeline`）：

```
reconcile-db-from-export   # JSON ↔ SQLite 对齐
  → sync.js                # DEV + HN 拉取候选
  → judge.js               # LLM 评分，pending 全量处理
  → export-json.js         # → src/data/articles-db.json
  → export-report.js       # → articles-report.json + history
  → verify-pipeline-output.js
```

**自动提交文件**：

- `src/data/articles-db.json`
- `src/data/articles-report.json`
- `src/data/articles-report-history.json`
- `data/articles/articles.db`
- `data/articles/meta.json`
- `data/articles/last-good/*`

**文章更新后自动部署站点**（`articles-db.json` 在 build 时打进 JS bundle，仅 push 到 GitHub 不够）：

1. Cloudflare Dashboard → **Pages → appforge → Settings → Deploy hooks**
2. **Add deploy hook**（例如名称 `articles-pipeline`）→ 复制 URL
3. GitHub → **Settings → Secrets → Actions** → 新建 `CF_PAGES_DEPLOY_HOOK`，粘贴 URL
4. Pipeline 在 `git push` 成功且 artifacts 有变更时 `POST` 该 URL，触发 Cloudflare 从 `main` 重新 build

**数据模型要点**：

- SQLite 为 source of truth（Node 22 内置 `node:sqlite`）
- 前端只读 JSON export
- **累计模型**：已发布 URL 不重复 judge；每日增量，历史保留
- `lib/guard.js`：禁止空 export、禁止 export 数量缩水

**本地常用命令**：

```bash
npm run articles:init
npm run articles:pipeline
npm run articles:query
npm run articles:restore -- --last-good
npm run articles:backup
```

---

## 10. 构建流程（一条龙）

```bash
npm install          # postinstall: copy tessdata
npm run dev          # 本地开发

npm run prebuild     # generate-seo-files + copy-tessdata
npm run build        # vite build + prerender-route-html
npm run preview      # 本地预览 dist
npm run deploy       # build + wrangler pages deploy
```

**Cloudflare Pages 远程构建**：只需 `npm run build`（`prebuild` 由 npm lifecycle 自动跑）。

---

## 11. 内容与静态资源

| 类型 | 路径 | 对外 URL |
|------|------|----------|
| 站点静态 | `public/` | `https://<domain>/...` |
| 博客软文 | `docs/blog/*.md` | 复制到 CSDN 等，**不**随 SPA 部署 |
| 博客配图 | `public/blog/screenshots/` | Pages 域名（私有仓库不可用 raw GitHub） |
| 演示资源 | `src/data/demoAssets.js` | 打包进 bundle / fetch |
| 文章数据 | `src/data/articles-db.json` | 前端 import |

---

## 12. 安全与合规

- `public/_headers`：`X-Frame-Options`、`X-Content-Type-Options`、`Referrer-Policy`、`Permissions-Policy`
- 隐私页声明：CF Analytics + Umami 匿名统计
- 纯前端承诺：文件不上传服务器（OCR / 转换 / APK 均在浏览器完成）
- ESLint：`eslint.config.js` flat config

---

## 13. 新项目从零 Checklist

### 仓库与代码

- [ ] 复制 AppForge 或 side 模板，改 `package.json` name
- [ ] 复制 `shared/`，改 `defaultSiteUrl`、站点名、邮箱
- [ ] 配置 `src/config/modules.js` 模块列表
- [ ] 补全 i18n `meta` 与模块文案
- [ ] 换 favicon、`public/og-image.svg`

### GitHub

- [ ] 创建仓库（Private/Public 自行决定）
- [ ] 若用 Articles Pipeline：添加 3 个 LLM Secrets
- [ ] 确认 Actions 有 push 权限

### Cloudflare

- [ ] 创建 Pages 项目（**记下实际 `xxx.pages.dev` 地址**）
- [ ] 设置 Build：`npm run build`，Output：`dist`
- [ ] 环境变量：`VITE_SITE_URL`、`VITE_CF_WEB_ANALYTICS_TOKEN`
- [ ] （可选）绑定自定义域名

### 统计

- [ ] Umami 新建 site，更新 `index.html` website-id
- [ ] CF Web Analytics 创建 token

### SEO

- [ ] 跑一遍 `npm run build`，检查 `dist/sitemap.xml` 域名
- [ ] 用 [Google Rich Results Test](https://search.google.com/test/rich-results) 测 JSON-LD
- [ ] 404 页 `noindex`

### 验证

- [ ] 各模块路由可直达、刷新不 404（`_redirects`）
- [ ] OG 分享预览域名、图片正确
- [ ] Actions 手动 `workflow_dispatch` 跑通 articles pipeline
- [ ] Umami 收到 `page_view` 事件

---

## 14. 已知坑位汇总

| 坑 | 现象 | 解决 |
|----|------|------|
| `appforge.pages.dev` 被占 | canonical 指向别人网站 | 用真实 Pages URL 或自定义域 |
| Private 仓库 raw 链接 | 博客图片 404 | 放 `public/`，用 Pages URL |
| Cookie 存大列表 | 资源扫描结果无法持久化 | 模块级 session 缓存；刷新仍需重扫 |
| CI push 后站点不更新 | 仅 bot push，Pages 未 rebuild | 配置 `CF_PAGES_DEPLOY_HOOK`（§9） |
| CI + 本地分叉 push | rejected non-fast-forward | `git pull --rebase origin main` |
| export-json 漏 import | CI 只提交了 JSON 没 DB | pipeline 显式 `git add` 全部 artifacts + verify |
| LLM 只跑 top N | 历史文章被替换而非累加 | 累计模型 + reconcile + skip judged URL |
| 开发环境统计污染 | 本地访问计入 CF | stripDevAnalyticsPlugin 去掉 dev beacon |

---

## 15. 目录速查

```
AppForge/
├── .github/workflows/articles-pipeline.yml
├── .env.example
├── wrangler.toml
├── index.html                    # 默认 meta + 统计脚本
├── vite.config.js
├── public/
│   ├── _headers / _redirects
│   ├── og-image.svg
│   ├── tessdata/                 # 构建生成
│   └── blog/screenshots/         # 博客外链图
├── shared/                       # 跨项目复用
├── src/
│   ├── config/site.js、modules.js
│   ├── i18n/locales/
│   ├── data/articles-db.json
│   ├── components/PageSeo.jsx
│   └── utils/trackEvent.js
├── scripts/
│   ├── copy-tessdata.js
│   └── articles/                 # AI 精选管线
├── data/articles/                # SQLite + last-good 备份
└── docs/
    ├── playbook.md               # 本文
    └── blog/                     # 推广软文
```

---

## 16. 联系与参考

- 联系邮箱：`src/config/site.js` → `CONTACT_EMAIL`
- 生产站点：https://appforge-7tw.pages.dev
- 架构参考：README 提到的 [side](../side) 项目

---

*最后更新：2026-06，基于 AppForge main 分支现状整理。*
