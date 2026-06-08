import AppLayout from '@tool/components/AppLayout'
import SeoHead from '@shared/components/SeoHead'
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
    const path = `/${pageKey === 'privacy' ? 'privacy' : pageKey}`

    return (
      <AppLayout>
        <SeoHead title={meta.title} description={meta.description} path={path} />

        <h1 className="mb-8 text-3xl font-bold text-slate-900">{page.title}</h1>

        <p className="mb-8 leading-relaxed text-slate-600">
          {t('legal.lastUpdated')} {page.intro}
        </p>

        {page.sections.map((section) => (
          <LegalSection key={section.title} title={section.title}>
            <p>{section.body}</p>
          </LegalSection>
        ))}
      </AppLayout>
    )
  }
}
