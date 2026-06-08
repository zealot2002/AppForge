export default {
  locale: 'zh',
  htmlLang: 'zh-CN',
  siteName: 'AppForge',
  meta: {
    home: {
      title: 'AppForge — App 开发者超级工具箱',
      description:
        'Android/iOS 垂直领域开发者工具箱：资产预览、格式转换、JSON/Base64 格式化、算法可视化、代码模板、编码规范、技术文章。纯浏览器本地运行，无后端。',
      keywords:
        'App开发工具,Android工具,iOS工具,SVG转PNG,WebP,Lottie,JSON格式化,代码模板,编码规范',
    },
    assets: {
      title: '资产预览 — AppForge',
      description: 'Web 端一键扫描预览 WebP、SVG、Lottie 动画，本地处理不上传。',
    },
    convert: {
      title: '格式转换 — AppForge',
      description: 'SVG 转 PNG、PNG 转 WebP 批量转换，App 图标适配与体积压缩必备。',
    },
    format: {
      title: '格式化工具 — AppForge',
      description: 'JSON、Base64、正则测试，含 Android 日志格式化与 Unicode 转中文预设。',
    },
    algorithms: {
      title: '常用算法 — AppForge',
      description: '二分查找、排序、HashMap 可视化演示 + 代码片段 + 场景示例。',
    },
    templates: {
      title: '代码模板 — AppForge',
      description: 'try-catch、单例、RecyclerView 等 Android/iOS 常用模板，一键复制。',
    },
    standards: {
      title: '编码规范 — AppForge',
      description: 'Google、阿里编码规范中文解读，含错误示例与最佳实践。',
    },
    articles: {
      title: '技术文章 — AppForge',
      description: '架构、性能、设计模式等 App 开发深度内容聚合与原创解读。',
    },
    more: {
      title: '更多工具（规划中）— AppForge',
      description: 'UI 组件库、Gradle 依赖查询、APK 信息解析、签名工具、混淆模板等。',
    },
    privacy: {
      title: '隐私政策 — AppForge',
      description: 'AppForge 隐私政策。',
    },
    terms: {
      title: '服务条款 — AppForge',
      description: 'AppForge 服务条款。',
    },
    disclaimer: {
      title: '免责声明 — AppForge',
      description: 'AppForge 免责声明。',
    },
  },
  nav: { home: '首页', modules: '模块' },
  lang: { zh: '简体中文', en: 'English' },
  home: {
    h1: 'App 开发者超级工具箱',
    intro: '把零散的工具、混乱的模板、分散的规范、不成体系的文章',
    introBold: '一站式整合',
    introSuffix: '，覆盖 Android / iOS 日常高频刚需。纯浏览器本地运行，数据不上传。',
    modulesTitle: '8 大模块',
    localBadge: '本地处理',
    noBackendBadge: '无后端',
  },
  modules: {
    assets: {
      name: '资产预览',
      desc: 'WebP / SVG / Lottie 一键预览，省掉找图开软件的 3 步',
    },
    convert: {
      name: '格式转换',
      desc: 'SVG→PNG、PNG→WebP 批量转换，图标适配与体积压缩',
    },
    format: {
      name: '格式化',
      desc: 'JSON / Base64 / 正则，含 Android 日志与 Unicode 预设',
    },
    algorithms: {
      name: '常用算法',
      desc: '二分 / 排序 / HashMap 可视化 + 代码片段',
    },
    templates: {
      name: '代码模板',
      desc: 'try-catch、单例、RecyclerView 等一键复制',
    },
    standards: {
      name: '编码规范',
      desc: 'Google + 阿里规范中文解读与错误示例',
    },
    articles: {
      name: '技术文章',
      desc: '架构 / 性能 / 设计模式垂直聚合',
    },
    more: {
      name: '更多工具',
      desc: 'UI 组件库、Gradle、APK 解析等（规划中）',
    },
  },
  common: {
    comingSoon: '即将上线',
    copy: '复制',
    copied: '已复制',
    clear: '清空',
    download: '下载',
    downloadAll: '全部下载',
    selectFiles: '选择文件',
    dropHint: '拖拽文件到此处，或点击选择',
    processing: '处理中…',
    error: '出错',
    search: '搜索',
    all: '全部',
    android: 'Android',
    ios: 'iOS',
    kotlin: 'Kotlin',
    java: 'Java',
    swift: 'Swift',
  },
  assets: {
    title: '资产预览',
    intro: '上传或拖拽 SVG、WebP、Lottie JSON，在浏览器本地即时预览。',
    noPreview: '暂不支持预览此格式',
    fileInfo: '{{name}} · {{size}}',
  },
  convert: {
    title: '格式转换',
    intro: 'App 开发必做的图标适配与体积压缩，批量本地转换，无广告无上传。',
    tabSvgPng: 'SVG → PNG',
    tabPngWebp: 'PNG → WebP',
    scale: '输出倍率',
    quality: 'WebP 质量',
    convert: '转换 ({{count}})',
    saveAll: '下载全部 ({{count}})',
  },
  format: {
    title: '格式化工具',
    intro: '接口联调、日志解析天天用，内置 App 场景预设。',
    tabJson: 'JSON',
    tabBase64: 'Base64',
    tabRegex: '正则',
    tabAndroidLog: 'Android 日志',
    tabUnicode: 'Unicode',
    input: '输入',
    output: '输出',
    minify: '压缩',
    prettify: '格式化',
    encode: '编码',
    decode: '解码',
    test: '测试',
    matches: '匹配 {{count}} 处',
    presetEmail: '邮箱',
    presetUrl: 'URL',
    presetAndroidTag: 'Logcat Tag',
  },
  algorithms: {
    title: '常用算法',
    intro: '面试 + 开发双刚需，可视化步骤 + 可复制的代码片段。',
    binarySearch: '二分查找',
    quickSort: '快速排序',
    hashMap: 'HashMap',
    run: '运行',
    reset: '重置',
    step: '下一步',
    target: '目标值',
    result: '结果',
    foundAt: '找到下标 {{index}}',
    notFound: '未找到',
  },
  templates: {
    title: '代码模板',
    intro: 'IDE 模板分散、团队不统一？Web 端一键复制常用片段。',
    categories: {
      error: '异常处理',
      pattern: '设计模式',
      android: 'Android UI',
      network: '网络请求',
      storage: '本地存储',
    },
  },
  standards: {
    title: '编码规范',
    intro: '新人必看、老员工常忘。统一入口 + 中文注释 + 错误示例。',
    sources: { google: 'Google 规范', alibaba: '阿里规范' },
    bad: '❌ 错误示例',
    good: '✅ 推荐写法',
  },
  articles: {
    title: '技术文章',
    intro: 'App 开发深度内容垂直聚合，含架构、性能、设计模式解读。',
    readMore: '阅读',
    minRead: '{{min}} 分钟',
    tags: { architecture: '架构', performance: '性能', pattern: '设计模式', android: 'Android' },
  },
  more: {
    title: '更多工具（规划中）',
    intro: '覆盖从开发到打包的全流程，持续补充中。',
    tools: {
      'ui-components': { name: 'UI 组件库', desc: 'Android 常用控件代码片段' },
      'gradle-deps': { name: 'Gradle 依赖查询', desc: '快速查 Maven 坐标与版本' },
      'apk-info': { name: 'APK 信息解析', desc: '解析包名、版本、权限、签名' },
      signing: { name: '签名工具', desc: 'Keystore 生成与签名验证' },
      proguard: { name: '混淆模板', desc: 'ProGuard / R8 规则模板' },
    },
  },
  footer: {
    tagline: '本地处理 — 你的数据留在你的设备上。',
    privacy: '隐私',
    terms: '条款',
    disclaimer: '免责',
    contact: '联系',
    copyright: '© {{year}} AppForge. All rights reserved.',
  },
  legal: {
    lastUpdated: '最后更新：2026 年 6 月 8 日。',
    privacy: {
      title: '隐私政策',
      intro: '说明 AppForge 如何处理您的信息。',
      sections: [
        {
          title: '本地处理',
          body: '核心工具逻辑在您的浏览器中运行。我们不会上传您的文件或代码到服务器。',
        },
        {
          title: '分析统计',
          body: '我们可能使用 Cloudflare Web Analytics 与 Umami 收集匿名访问统计，不包含文件内容。',
        },
        {
          title: '联系',
          body: '如有疑问，请发送邮件至 zzy_2002@126.com',
        },
      ],
    },
    terms: {
      title: '服务条款',
      intro: '使用本网站即表示您同意以下条款。',
      sections: [
        {
          title: '服务说明',
          body: 'AppForge 提供免费浏览器工具，按「现状」提供，不作任何明示或暗示的保证。',
        },
        {
          title: '联系',
          body: '如有疑问，请发送邮件至 zzy_2002@126.com',
        },
      ],
    },
    disclaimer: {
      title: '免责声明',
      intro: '使用本工具需自行承担风险。',
      sections: [
        {
          title: '一般声明',
          body: '工具输出可能因浏览器和输入而异。生产环境使用前请自行验证。',
        },
        {
          title: '联系',
          body: '如有疑问，请发送邮件至 zzy_2002@126.com',
        },
      ],
    },
  },
}
