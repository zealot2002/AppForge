/** 只收 [0, maxAgeHours] 内发布的文章（不含未来时间） */
export function getMaxAgeHours(config) {
  const hours = config?.filters?.maxAgeHours
  if (hours == null) return 72
  if (hours <= 0) return null
  return hours
}

export function isWithinFreshnessWindow(publishedAt, maxAgeHours) {
  if (maxAgeHours == null) return true
  const published = new Date(publishedAt).getTime()
  if (Number.isNaN(published)) return false
  const ageMs = Date.now() - published
  if (ageMs < 0) return false
  return ageMs <= maxAgeHours * 60 * 60 * 1000
}
