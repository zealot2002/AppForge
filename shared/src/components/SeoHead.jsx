import { useEffect } from 'react'
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE } from '@tool/config/site'

function toOgLocale(locale) {
  if (!locale) return 'zh_CN'
  return locale.replace('-', '_')
}

function upsertMeta(name, content, isProperty = false) {
  const attr = isProperty ? 'property' : 'name'
  let el = document.querySelector(`meta[${attr}="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel, href, extra = {}) {
  const selectorParts = [`link[rel="${rel}"]`]
  if (extra.hreflang) selectorParts.push(`[hreflang="${extra.hreflang}"]`)
  let el = document.querySelector(selectorParts.join(''))
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  Object.entries(extra).forEach(([key, value]) => el.setAttribute(key, value))
}

function upsertJsonLd(id, data) {
  let el = document.getElementById(id)
  if (!el) {
    el = document.createElement('script')
    el.id = id
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

export default function SeoHead({
  title,
  description,
  keywords,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  locale,
  robots = 'index, follow',
  jsonLd,
}) {
  const canonical = `${SITE_URL}${path === '/' ? '' : path}`
  const ogLocale = toOgLocale(locale)

  useEffect(() => {
    document.title = title

    upsertMeta('description', description)
    upsertMeta('robots', robots)
    if (keywords) upsertMeta('keywords', keywords)

    upsertMeta('og:title', title, true)
    upsertMeta('og:description', description, true)
    upsertMeta('og:url', canonical, true)
    upsertMeta('og:type', 'website', true)
    upsertMeta('og:site_name', SITE_NAME, true)
    upsertMeta('og:locale', ogLocale, true)
    upsertMeta('og:image', image, true)
    upsertMeta('og:image:alt', title, true)

    upsertMeta('twitter:card', 'summary_large_image')
    upsertMeta('twitter:title', title)
    upsertMeta('twitter:description', description)
    upsertMeta('twitter:image', image)

    upsertLink('canonical', canonical)

    if (jsonLd) {
      const graphs = Array.isArray(jsonLd) ? jsonLd : [jsonLd]
      upsertJsonLd('seo-jsonld', graphs.length === 1 ? graphs[0] : graphs)
    }
  }, [title, description, keywords, canonical, image, ogLocale, robots, jsonLd])

  return null
}
