import SeoHead from '@shared/components/SeoHead'
import ArticlesTool from '../components/tools/ArticlesTool'
import { useI18n } from '../i18n'

const ARTICLES_BADGE = '/images/articles-badge.png'

export default function ArticlesPage() {
  const { t, messages } = useI18n()
  const meta = messages.meta.articles

  return (
    <>
      <SeoHead title={meta.title} description={meta.description} path="/articles" />
      <h1 className="mb-2 flex items-center gap-2 text-3xl font-bold text-slate-900">
        {t('articles.title')}
        <img
          src={ARTICLES_BADGE}
          alt=""
          className="h-8 w-auto object-contain"
          width={110}
          height={32}
          aria-hidden="true"
        />
      </h1>
      <p className="mb-8 text-lg text-slate-600">{t('articles.intro')}</p>
      <ArticlesTool />
    </>
  )
}
