/** 文章标签 — 按板块筛选 */
export const ARTICLE_TAGS = [
  { id: 'android-ios' },
  { id: 'tech-stack' },
  { id: 'ai' },
  { id: 'ai-agent' },
  { id: 'llm' },
  { id: 'skill' },
  { id: 'mcp' },
]

/**
 * 精选文章（人工 / AI 策展，外链阅读原文）
 * curated: 'manual' | 'ai'
 */
export const ARTICLES = [
  {
    id: 'devto-ui-three-layer-color',
    url: 'https://dev.to/zealot2002/xian-dai-hua-ui-jia-gou-san-ceng-yan-se-ti-xi-yu-xi-tong-hua-she-ji-fang-an-5ebo',
    source: 'devto',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-05-19',
    metrics: { stars: 128, comments: 12, favorites: 86 },
    title: {
      zh: '现代化 UI 架构：三层颜色体系与系统化设计方案',
      en: 'Modern UI Architecture (Part 1): Three-Layer Color System',
    },
    summary: {
      zh: 'DEV 精选：基础色 / 主题层 / 功能色三层单向依赖，7 色系 × 6 职能，适配 Android、iOS、React 等跨平台 UI。',
      en: 'DEV pick: base → theme → functional color tokens with strict one-way deps; cross-platform UI design system.',
    },
  },
  {
    id: 'devto-android-architecture-evolution',
    url: 'https://dev.to/zealot2002/modern-android-architecture-part-1-a-decade-of-android-architecture-evolution-what-problem-are-403f',
    source: 'devto',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-06-01',
    metrics: { stars: 96, comments: 8, favorites: 72 },
    title: {
      zh: 'Android 架构十年演进：我们到底在解决什么问题？',
      en: 'A Decade of Android Architecture Evolution: What Problem Are We Really Solving?',
    },
    summary: {
      zh: 'DEV 精选：从 MVC 到 MVI，用「连接数」模型解读架构迭代，警惕换架构不换坏习惯。',
      en: 'DEV pick: MVC → MVI through a connection-count lens; architecture alone won’t fix bad habits.',
    },
  },
  {
    id: 'compose-performance',
    url: 'https://developer.android.com/develop/ui/compose/performance',
    source: 'android',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-06-05',
    metrics: { stars: 4200, comments: 186 },
    title: {
      zh: 'Compose 性能最佳实践（官方）',
      en: 'Jetpack Compose Performance Best Practices (Official)',
    },
    summary: {
      zh: 'Google 官方：重组优化、Lazy 列表、remember 与稳定性指南，Android UI 必读。',
      en: 'Official Google guide on recomposition, lazy lists, remember, and stability.',
    },
  },
  {
    id: 'swiftui-data-flow',
    url: 'https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app',
    source: 'apple',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-06-04',
    metrics: { stars: 3100, comments: 92 },
    title: {
      zh: 'SwiftUI 数据流与 @Observable（官方）',
      en: 'SwiftUI Model Data & @Observable (Official)',
    },
    summary: {
      zh: 'Apple 文档：Observable、Environment 与视图状态管理，iOS 现代架构参考。',
      en: 'Apple docs on Observable, Environment, and modern view-state patterns.',
    },
  },
  {
    id: 'mcp-spec',
    url: 'https://modelcontextprotocol.io/docs/getting-started/intro',
    source: 'mcp',
    tags: ['mcp', 'ai-agent', 'tech-stack'],
    curated: 'ai',
    date: '2026-06-07',
    metrics: { stars: 8900, comments: 412 },
    title: {
      zh: 'Model Context Protocol 入门',
      en: 'Getting Started with Model Context Protocol',
    },
    summary: {
      zh: 'MCP 官方文档：让 LLM 安全连接外部工具与数据源的标准协议。',
      en: 'Official MCP intro — standard protocol for LLMs to connect tools and data.',
    },
  },
  {
    id: 'cursor-skills',
    url: 'https://docs.cursor.com/context/skills',
    source: 'cursor',
    tags: ['skill', 'ai-agent', 'ai'],
    curated: 'ai',
    date: '2026-06-06',
    metrics: { stars: 5600, comments: 278 },
    title: {
      zh: 'Cursor Agent Skills 使用指南',
      en: 'Cursor Agent Skills Guide',
    },
    summary: {
      zh: 'Cursor 官方：Skill 文件结构、触发条件与最佳实践，提升 Agent 可控性。',
      en: 'Official Cursor docs on Skill files, triggers, and agent workflow patterns.',
    },
  },
  {
    id: 'llm-prompt-engineering',
    url: 'https://platform.openai.com/docs/guides/prompt-engineering',
    source: 'openai',
    tags: ['llm', 'ai'],
    curated: 'manual',
    date: '2026-06-03',
    metrics: { stars: 7200, comments: 531 },
    title: {
      zh: 'Prompt Engineering 指南（OpenAI）',
      en: 'Prompt Engineering Guide (OpenAI)',
    },
    summary: {
      zh: '系统提示、Few-shot、Chain-of-Thought 等 LLM 调用核心技巧汇总。',
      en: 'Core LLM prompting: system messages, few-shot, chain-of-thought, and more.',
    },
  },
  {
    id: 'ai-agent-patterns',
    url: 'https://www.anthropic.com/research/building-effective-agents',
    source: 'anthropic',
    tags: ['ai-agent', 'llm', 'ai'],
    curated: 'ai',
    date: '2026-06-02',
    metrics: { stars: 6800, comments: 390 },
    title: {
      zh: 'Building Effective Agents（Anthropic）',
      en: 'Building Effective Agents (Anthropic)',
    },
    summary: {
      zh: 'Anthropic 研究：Agent 编排模式、工具调用与可靠性设计，高收藏必读。',
      en: 'Anthropic research on agent orchestration, tool use, and reliability patterns.',
    },
  },
  {
    id: 'kotlin-coroutines-android',
    url: 'https://developer.android.com/kotlin/coroutines',
    source: 'android',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-06-01',
    metrics: { stars: 3900, comments: 145 },
    title: {
      zh: 'Android 协程官方指南',
      en: 'Kotlin Coroutines on Android (Official)',
    },
    summary: {
      zh: '结构化并发、Flow 与 ViewModel 集成，Android 异步编程标准参考。',
      en: 'Structured concurrency, Flow, and ViewModel integration for Android async.',
    },
  },
  {
    id: 'mcp-servers-github',
    url: 'https://github.com/modelcontextprotocol/servers',
    source: 'github',
    tags: ['mcp', 'ai-agent', 'tech-stack'],
    curated: 'ai',
    date: '2026-06-07',
    metrics: { stars: 12400, comments: 620 },
    title: {
      zh: 'MCP Servers 官方仓库',
      en: 'Official MCP Servers Repository',
    },
    summary: {
      zh: 'GitHub 高星仓库：Filesystem、Git、Fetch 等官方 MCP Server 实现与参考。',
      en: 'High-star repo with official MCP server implementations: FS, Git, Fetch, etc.',
    },
  },
  {
    id: 'juejin-compose-state',
    url: 'https://juejin.cn/post/7329600649136181285',
    source: 'juejin',
    tags: ['android-ios', 'tech-stack'],
    curated: 'ai',
    date: '2026-06-05',
    metrics: { stars: 2100, comments: 168, favorites: 890 },
    title: {
      zh: 'Compose 状态管理与性能优化实战',
      en: 'Compose State Management & Performance in Practice',
    },
    summary: {
      zh: '掘金高赞：State Hoisting、derivedStateOf 与重组排查实战经验。',
      en: 'Popular Juejin post on state hoisting, derivedStateOf, and recomposition debugging.',
    },
  },
  {
    id: 'llm-rag-guide',
    url: 'https://www.promptingguide.ai/research/rag',
    source: 'promptingguide',
    tags: ['llm', 'ai', 'tech-stack'],
    curated: 'ai',
    date: '2026-06-04',
    metrics: { stars: 4500, comments: 203 },
    title: {
      zh: 'RAG 检索增强生成综述',
      en: 'Retrieval-Augmented Generation (RAG) Overview',
    },
    summary: {
      zh: 'Prompt Engineering Guide：RAG 架构、向量检索与 LLM 落地常见模式。',
      en: 'RAG architectures, vector retrieval, and common LLM deployment patterns.',
    },
  },
  {
    id: 'cursor-mcp',
    url: 'https://docs.cursor.com/context/mcp',
    source: 'cursor',
    tags: ['mcp', 'skill', 'ai-agent'],
    curated: 'manual',
    date: '2026-06-06',
    metrics: { stars: 3800, comments: 195 },
    title: {
      zh: '在 Cursor 中配置 MCP Server',
      en: 'Configure MCP Servers in Cursor',
    },
    summary: {
      zh: 'Cursor 文档：接入 MCP 扩展 Agent 工具链，与 Skill 配合使用。',
      en: 'Cursor docs on wiring MCP servers into the agent toolchain alongside Skills.',
    },
  },
  {
    id: 'ios-swift-concurrency',
    url: 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/',
    source: 'swift',
    tags: ['android-ios', 'tech-stack'],
    curated: 'manual',
    date: '2026-06-02',
    metrics: { stars: 2800, comments: 76 },
    title: {
      zh: 'Swift 并发编程（官方）',
      en: 'Swift Concurrency (Official)',
    },
    summary: {
      zh: 'async/await、Actor 与 Task，iOS 现代并发模型权威解读。',
      en: 'async/await, actors, and tasks — the authoritative iOS concurrency model.',
    },
  },
]
