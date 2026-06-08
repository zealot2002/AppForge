import SeoHead from '@shared/components/SeoHead'
import ArticlesTool from '../components/tools/ArticlesTool'
import { useI18n } from '../i18n'

export default function ArticlesPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.articles

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/articles" />
      <h1 className="mb-2 text-3xl font-bold text-slate-900">{t('articles.title')}</h1>
      <p className="mb-8 text-lg text-slate-600">{t('articles.intro')}</p>
      <ArticlesTool />
    </>
  )
}
