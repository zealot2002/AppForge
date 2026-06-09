import SeoHead from '@shared/components/SeoHead'
import { buildBreadcrumbJsonLd } from '@shared/seo/jsonLd'
import { SITE_URL } from '@tool/config/site'
import { useI18n } from '@tool/i18n'

function LegalSection({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-bold text-slate-900">{title}</h2>
      <div className="space-y-3 leading-relaxed text-slate-600">{children}</div>
    </section>
  )
}

export function createLegalPage(pageKey) {
  return function LegalPage() {
    const { t, messages } = useI18n()
    const meta = messages.meta[pageKey]
    const page = messages.legal[pageKey]
    const siteName = messages.siteName
    const path = `/${pageKey}`
    const pageName = meta.title.endsWith(` — ${siteName}`)
      ? meta.title.slice(0, -(` — ${siteName}`).length)
      : meta.title

    const breadcrumb = [
      { name: siteName, path: '/' },
      { name: pageName, path },
    ]

    return (
      <>
        <SeoHead
          title={meta.title}
          description={meta.description}
          path={path}
          locale={messages.htmlLang}
          jsonLd={buildBreadcrumbJsonLd({ siteUrl: SITE_URL, items: breadcrumb })}
        />

        <h1 className="mb-8 text-3xl font-bold text-slate-900">{page.title}</h1>

        <p className="mb-8 leading-relaxed text-slate-600">
          {t('legal.lastUpdated')} {page.intro}
        </p>

        {page.sections.map((section) => (
          <LegalSection key={section.title} title={section.title}>
            <p>{section.body}</p>
          </LegalSection>
        ))}
      </>
    )
  }
}
