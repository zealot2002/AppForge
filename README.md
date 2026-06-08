# AppForge — App 开发者超级工具箱

Android / iOS 垂直领域静态工具站：**8 大模块、无后端、浏览器本地运行**。架构与部署参考 [side](../side) 项目。

## 模块

| 模块 | 路径 | 能力 |
|------|------|------|
| 资源预览 | `/assets` | WebP / SVG / Lottie 本地预览 |
| 文件转换 | `/convert` | 图片格式互转、HEIC 转图、压缩（PDF 外链 iLovePDF） |
| APK 解析 | `/apk` | 本地解压，Manifest、权限、组件、DEX/so、图标（反编译外链 [JADX](https://github.com/skylot/jadx)） |
| 图文识别 | `/ocr` | 截图/扫描件 OCR，中英文本地识别 |
| 小工具 | `/format` | JSON、正则、Base64、时间戳、URL 编码等 |
| 开放 API | `/apis` | Mock 与开放接口精选，日常联调快查 |
| 技术文章 | `/articles` | 社区高星博文精选，按标签筛选外链阅读 |
| 更多工具 | `/more` | UI 组件库、Gradle、APK 等（规划中） |

## 本地开发

```bash
npm install
npm run dev
```

## 构建与部署

```bash
npm run build          # 输出 dist/
npm run deploy         # Cloudflare Pages（需 wrangler 登录）
```

### Cloudflare Pages 配置

| 设置 | 值 |
|------|-----|
| Root directory | `.`（仓库根目录） |
| Build command | `npm run build` |
| Output | `dist` |
| Project name | `appforge` |

### 环境变量

| 变量 | 用途 |
|------|------|
| `VITE_SITE_URL` | SEO canonical URL |
| `VITE_CF_WEB_ANALYTICS_TOKEN` | Cloudflare Web Analytics（构建时注入） |

## 技术栈

- React 19 + Vite 8 + Tailwind CSS 4
- React Router 7（SPA）
- 托管：Cloudflare Pages
- 统计：Umami + Cloudflare Web Analytics（可选）

## 目录结构

```
AppForge/
├── shared/           # 共享 UI、i18n、SEO 脚本（参考 side/shared）
├── src/
│   ├── components/   # 布局 + 各模块工具组件
│   ├── config/       # 站点配置、模块定义
│   ├── data/         # 模板、规范、文章静态数据
│   ├── i18n/         # 中英文案
│   └── pages/        # 路由页面
├── public/           # _headers、_redirects、favicon
└── index.html
```

## 联系

zzy_2002@126.com
