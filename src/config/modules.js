export const MODULES = [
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

// 暂时隐藏 articles 模块 — 数据源就绪后恢复 modules 条目与 App.jsx 路由
// { id: 'articles', icon: 'article', status: 'ready', color: 'from-slate-600 to-slate-800' },
