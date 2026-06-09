import { useEffect } from 'react'
import { trackSearch } from './trackEvent'

export function useDebouncedSearchTrack(eventName, query, resultCount, delayMs = 800) {
  useEffect(() => {
    const q = query.trim()
    if (!q) return undefined
    const timer = setTimeout(() => {
      trackSearch(eventName, q, resultCount)
    }, delayMs)
    return () => clearTimeout(timer)
  }, [eventName, query, resultCount, delayMs])
}
