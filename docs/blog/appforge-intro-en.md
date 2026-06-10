# AppForge — App Dev Workstation for Mobile Developers

After years of mobile development, one of the most annoying parts of my daily workflow is jumping between scattered tool websites.

Finding image assets means digging through folders layer by layer — SVG and Lottie need separate preview tools. Converting or compressing images means uploading to online converters. Debugging APIs means opening a JSON formatter. Inspecting an APK means yet another dedicated site. By the end of the day I have a dozen tabs open, constantly context-switching. Worse, many online tools require file uploads — internal project assets and unreleased builds always feel risky.

When things slowed down recently, I built a pure-frontend, all-in-one toolbox for the tasks I reach for every day. I call it **AppForge**. Core features run locally in the browser — files never leave your machine.

![AppForge homepage — AI picks + dev tools](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/home_en.png)

---

## Resource Preview: stop digging through folders

This was the first module I built — and the one I use most.

Finding assets is painful: deep directory trees, SVG/Lottie/Iconfont that won't preview in Finder. Pick a local project folder, AppForge scans everything, recognizes SVG, WebP, PNG, GIF, Lottie, audio/video, and more. Click to preview, search by keyword, filter by type. Results are cached locally so you don't rescan every time — great when onboarding to a new project or auditing redundant assets.

![Resource preview — search, filter, instant preview](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/assets_en.png)

---

## File Conversion: image processing in one place

After finding assets comes format work: SVG → PNG for multi-platform, PNG → WebP for smaller bundles, HEIC → common formats, occasional background removal for marketing assets.

Instead of design software or multiple upload sites, the convert module handles format conversion, smart compression, and background removal — all locally. Drop files in, download results.

![File conversion — formats, HEIC, compression](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/convert_en.png)

---

## APK Inspector: unpack locally

Android devs regularly need to inspect APKs: competitor package names and versions, signatures and permissions, icons and resources.

Drag an APK into AppForge to view package info, Manifest, permissions, components, and export internal assets. Need decompilation? One click to JADX.

![APK inspector — package info, permissions, components](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/apk_en.png)

---

## Image OCR: copy text from screenshots

Stack traces, design copy, code snippets in docs — often trapped in screenshots. The OCR module runs locally, supports Chinese and English, batch processing, one-click copy. Files stay on your machine.

![Image OCR — Chinese & English](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/ocr_en.png)

---

## Mini Tools: no more bookmark clutter

JSON formatting, Base64 / URL / Unicode encode-decode, regex testing, timestamp conversion — small but essential. Built-in presets for email, phone, ID, IP, and more.

![Mini tools — JSON, regex, Base64, and more](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/format_en.png)

---

## AI-Curated Tech Articles: skip the noise

Another big pain point. As a mobile developer I skim tons of tech content daily — most of it is fluff, reposts, or clickbait.

The **AI-curated articles** section pulls candidates from DEV and Hacker News, scores each post with an LLM, and keeps only high-quality picks. **Updated daily with cumulative history** — past picks aren't wiped each run. Browse by category in Chinese or English — like having someone pre-filter for you.

![AI-curated articles — categories, scores, and reasons](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/articles_en.png)

---

## Open APIs: quick reference for demos

Building a small demo often means hunting for free APIs, testing endpoints, bookmarking docs. I curated common APIs by category with sample calls — look up when you need them.

![Open APIs — categorized quick reference](https://raw.githubusercontent.com/zealot2002/AppForge/main/docs/blog/screenshots/apis_en.png)

---

## Why I built it this way

Simple goal: **make my own workflow smoother**.

- **Local-first**: sensitive project assets and builds stay in the browser
- **Zero friction**: no signup, no desktop install — just open and use
- **Real scenarios**: every feature comes from actual daily pain points

Built with **React 19 + Vite 8 + Tailwind CSS 4**, deployed on Cloudflare Pages, with lazy loading, caching, and bilingual UI.

Started as a personal toolbox — after using it for a while I polished it for others. If you're a mobile developer tired of scattered tools, give it a try.

What's missing from your dev workstation? Share the tools and workflow tricks you can't live without in the comments — let's swap notes and level up together.

---

**👉 Try it now: [https://appforge.pages.dev](https://appforge.pages.dev)**

**AppForge** — AI-curated reads and dev tools at your fingertips, all-in-one.
