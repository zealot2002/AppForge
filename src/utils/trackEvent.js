export function trackEvent(name, data) {
  if (typeof window === 'undefined') return
  window.umami?.track(name, data)
}
