import SeoHead from '@shared/components/SeoHead'
import {
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildWebApplicationJsonLd,
  buildWebSiteJsonLd,
} from '@shared/seo/jsonLd'
import { CONTACT_EMAIL, SITE_URL } from '../config/site'
import { useI18n } from '../i18n'

function pageLabel(title, siteName) {
  const suffix = ` — ${siteName}`
  return title.endsWith(suffix) ? title.slice(0, -suffix.length) : title
}

export default function PageSeo({ metaKey, path, robots }) {
  const { messages } = useI18n()
  const meta = messages.meta[metaKey]
  const siteName = messages.siteName
  const isHome = path === '/'

  const breadcrumb = isHome
    ? undefined
    : [
        { name: siteName, path: '/' },
        { name: pageLabel(meta.title, siteName), path },
      ]

  const jsonLd = isHome
    ? [
        buildWebSiteJsonLd({
          siteUrl: SITE_URL,
          siteName,
          description: meta.description,
          locale: messages.htmlLang,
        }),
        buildOrganizationJsonLd({
          siteUrl: SITE_URL,
          siteName,
          email: CONTACT_EMAIL,
        }),
        buildWebApplicationJsonLd({
          siteUrl: SITE_URL,
          siteName,
          description: meta.description,
          locale: messages.htmlLang,
        }),
      ]
    : [buildBreadcrumbJsonLd({ siteUrl: SITE_URL, items: breadcrumb })]

  return (
    <SeoHead
      title={meta.title}
      description={meta.description}
      keywords={meta.keywords}
      path={path}
      locale={messages.htmlLang}
      robots={robots}
      jsonLd={jsonLd}
    />
  )
}
