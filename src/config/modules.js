export const MODULES = [
  {
    id: 'articles',
    path: '/articles',
    icon: 'article',
    status: 'ready',
    color: 'from-violet-600 to-purple-700',
    homeFeatured: true,
  },
  {
    id: 'assets',
    path: '/assets',
    icon: 'image',
    status: 'ready',
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'convert',
    path: '/convert',
    icon: 'convert',
    status: 'ready',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'apk',
    path: '/apk',
    icon: 'apk',
    status: 'ready',
    color: 'from-indigo-500 to-violet-600',
  },
  {
    id: 'ocr',
    path: '/ocr',
    icon: 'ocr',
    status: 'ready',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'format',
    path: '/format',
    icon: 'format',
    status: 'ready',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'apis',
    path: '/apis',
    icon: 'api',
    status: 'ready',
    color: 'from-rose-500 to-pink-600',
  },
]

/** 导航与首页展示的模块（过滤 hidden） */
export const VISIBLE_MODULES = MODULES.filter((m) => !m.hidden)

/** 首页工具网格（不含已在首屏主推的模块） */
export const GRID_MODULES = VISIBLE_MODULES.filter((m) => !m.homeFeatured)
