# AppForge — App 开发工作站

Android / iOS 开发工作站：**7 大模块**，资源预览、格式转换、APK 解析、OCR、小工具、开放 API、技术文章。架构与部署参考 [side](../side) 项目。

## 在线体验

🌐 [https://appforge-7tw.pages.dev/](https://appforge-7tw.pages.dev/)

## 模块

| 模块 | 路径 | 能力 |
|------|------|------|
| 技术文章 | `/articles` | AI 精选技术文章推荐 |
| 资源预览 | `/assets` | WebP / SVG / Lottie / 音频 / 视频 / PDF 等项目资源预览 |
| 文件转换 | `/convert` | 图片格式互转、HEIC 转图、压缩（PDF 外链 iLovePDF） |
| APK 解析 | `/apk` | APK 解压，Manifest、权限、组件、DEX/so、图标（反编译外链 [JADX](https://github.com/skylot/jadx)） |
| 图文识别 | `/ocr` | 截图/扫描件 OCR，中英文识别 |
| 小工具 | `/format` | JSON、正则、Base64、时间戳、URL 编码、二维码生成等 |
| 开放 API | `/apis` | Mock 与开放接口精选，日常联调快查 |

## 截图

![首页](./screenshots/home.png)
![技术文章](./screenshots/articles.png)
![资源预览](./screenshots/assets.png)
![格式转换](./screenshots/convert.png)
![APK解析](./screenshots/apk.png)
![OCR识别](./screenshots/ocr.png)
![小工具](./screenshots/format.png)
![开放API](./screenshots/apis.png)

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
