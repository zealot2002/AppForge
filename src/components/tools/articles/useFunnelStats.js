export function useFunnelStats(funnel, report) {
  const published = funnel.published ?? report?.published?.length ?? 0
  const rejected = funnel.rejected ?? funnel.rejectedTotal ?? report?.rejectedSample?.length ?? 0
  const evaluated =
    funnel.evaluated ??
    funnel.candidates ??
    (published + rejected > 0 ? published + rejected : null)

  let passRate = funnel.passRate ?? null
  if (passRate == null && evaluated != null && evaluated > 0) {
    passRate = Math.round((published / evaluated) * 1000) / 10
  }

  return {
    published,
    rejected,
    evaluated,
    passRate,
    rejectedSample: report?.rejectedSample ?? [],
  }
}
