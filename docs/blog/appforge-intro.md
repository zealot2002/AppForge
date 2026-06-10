# AppForge — 移动开发者的 App 开发工作站

做了这么多年移动开发，我日常工作里最闹心的一件事，就是来回切换各种零散的工具网站。

找项目里的图片资源，要一层层翻文件夹，碰到 SVG、Lottie 还得单独开工具预览；转个图片格式、压个图，要找在线转换站上传下载；调接口排查问题，得开 JSON 格式化页面；解析个 APK 又要换专门的工具。一天下来标签页开了十几个，来回跳转特别打断思路。更别扭的是，很多在线工具要传文件，碰到项目内部资源、没发布的安装包，总心里发慌，怕数据不安全。

趁着前段时间手头项目不忙，我干脆自己动手攒了一个纯前端的一站式工具站，把日常高频要用的功能整合进去，取名叫 **AppForge**。核心能力都在浏览器本地运行，文件不用上传到服务器；用着顺手，也踏实。

![AppForge 首页 — AI 精选 + 实用工具](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/home.png)

---

## 资源预览：不用翻半天文件夹找图

这是我最先做、也是用得最多的模块。

平时找素材太麻烦：目录层级深，SVG、Lottie、Iconfont 没法直接预览，找一张图往往要开好几个工具。现在选中本地项目目录，自动扫描资源，识别 SVG、WebP、PNG、GIF、Lottie、音视频等格式，点一下就能预览，还支持关键词搜索和类型筛选。扫过一次会走本地缓存，下次打开不用重扫——接手新项目、排查冗余资源时，能省不少时间。

![资源预览 — 搜索、筛选、即时预览](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/assets.png)

---

## 格式转换：图片处理一站搞定

找完素材，往往紧跟着要做格式处理：SVG 转 PNG、PNG 转 WebP 压体积、HEIC 转通用格式，偶尔还要给运营素材去个背景。

以前要么开设计软件，要么找好几个在线工具来回传文件。现在转换模块支持常见格式互转、智能压缩、背景移除等，处理在本地完成，拖进去就能出结果。

![文件转换 — 格式互转、HEIC、压缩](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/convert.png)

---

## APK 解析：本地就能拆包看信息

做 Android 开发，时不时要拆个 APK：看竞品的包名版本号，查签名和权限，提取图标或资源。

以前要么装桌面工具，要么找在线站点传安装包。现在在 AppForge 里本地拖拽 APK，就能查看包信息、Manifest、权限、组件等，也支持导出内部资源。需要反编译看代码时，可以一键跳转 JADX。

![APK 解析 — 包信息、权限、组件](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/apk.png)

---

## 图文识别：截图文字不用手敲

报错堆栈、设计稿文案、文档里的代码片段——经常要从截图里提文字。OCR 模块基于本地引擎，支持中英文，可批量处理，识别完直接复制，文件不出本机。

![图文识别 — 中英文 OCR](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/ocr.png)

---

## 小工具：高频调试不用再存一堆书签

JSON 格式化、Base64 / URL / Unicode 编解码、正则测试、时间戳转换……都是些零散但离不了的小工具。以前书签里存了十几个站点，现在归到一处，还内置邮箱、手机号、身份证、IP 等常用正则预设，调试时切过来就能用。

![小工具 — JSON、正则、Base64 等](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/format.png)

---

## AI 精选技术文：不用在水文里捞干货

这是另一个很大的痛点。作为移动开发者，每天要刷大量技术内容，但真正有干货的并不多——水文、洗稿、标题党占多数，刷半天浪费不少时间。

所以我做了 **AI 精选技术文** 板块：从 DEV、Hacker News 等源抓取候选，由 LLM 逐篇评分筛选，只保留高质量内容；**每日更新，历史精选持续累加**，不是每天换一批把旧的冲掉。支持分类浏览和中英文阅读，相当于有人帮我把了第一道关。

![AI 精选技术文 — 分类浏览、评分与推荐理由](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/articles.png)

---

## 开放 API：做 Demo 不用到处找接口

写小 demo、测功能，经常要找免费开放接口，每次都要搜、试、记。我整理了一批常用 API，按类别分好，附带调用示例，要用时直接查。

![开放 API — 分类速查](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/apis.png)

---

## 为什么做成这样

初衷很简单：**给自己用着顺手**。

- **本地优先**：项目资源、安装包、图片等敏感文件，核心处理在浏览器完成，不上传服务器
- **零门槛**：不用注册登录，不用装客户端，打开就能用
- **围绕真实场景**：功能来自自己日常开发里的真实痛点，不堆噱头

技术栈是我熟悉的 **React 19 + Vite 8 + Tailwind CSS 4**，纯前端 SPA，部署在 Cloudflare Pages，做了懒加载和缓存优化，并支持中英文界面。

最开始这只是私人工具箱，用了一段时间确实提效不少，就整理出来分享给同行。如果你也是移动开发者，经常被各种零散工具折腾，欢迎试试。

你的 App 开发工作站还缺什么？日常有哪些离不开的工具或效率巧思，都欢迎在评论区分享出来，大家一起抄作业、共进步。

---

**👉 立即体验：[https://appforge.pages.dev](https://appforge.pages.dev)**

**AppForge** —— AI 筛资讯，实用工具随开随用，一站式搞定。
