/**
 * Umami 事件埋点（cloud.umami.is）
 * 事件名 snake_case，payload 仅传统计维度，不传用户输入原文。
 */

export function trackEvent(name, data = {}) {
  if (typeof window === 'undefined') return
  if (import.meta.env.DEV) {
    console.log('[joyjoy] track', name, data)
  }
  window.umami?.track(name, data)
}

export function trackPageView(path) {
  trackEvent('page_view', { path })
}

export function trackNav(module) {
  trackEvent('nav_click', { module })
}

export function trackModuleClick(module, place = 'home_grid') {
  trackEvent('module_click', { module, place })
}

export function trackArticles(action, data = {}) {
  trackEvent(`articles_${action}`, data)
}

export function trackApis(action, data = {}) {
  trackEvent(`apis_${action}`, data)
}

export function trackAssets(action, data = {}) {
  trackEvent(`assets_${action}`, data)
}

export function trackFormat(action, data = {}) {
  trackEvent(`format_${action}`, data)
}

export function trackFeedback(action, data = {}) {
  trackEvent(`feedback_${action}`, data)
}

/** 搜索行为：只上报 query 长度与结果数，不上报原文 */
export function trackSearch(eventName, query, resultCount) {
  const q = String(query ?? '').trim()
  if (!q) return
  trackEvent(eventName, { q_len: q.length, results: resultCount })
}
