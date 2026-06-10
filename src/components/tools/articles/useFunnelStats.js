export function useFunnelStats(funnel, report) {
  const published = funnel.published ?? report?.published?.length ?? 0
  const rejected = funnel.rejected ?? funnel.rejectedThisRun ?? 0
  const evaluated = funnel.evaluated ?? funnel.candidates ?? null

  let passRate = funnel.passRate ?? null
  if (passRate == null && evaluated != null && evaluated > 0 && funnel.publishedThisRun != null) {
    passRate = Math.round((funnel.publishedThisRun / evaluated) * 1000) / 10
  }

  return {
    published,
    publishedThisRun: funnel.publishedThisRun ?? null,
    rejected,
    evaluated,
    passRate,
    rejectedSample: report?.rejectedSample ?? [],
  }
}
