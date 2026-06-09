import PageSeo from '../components/PageSeo'
import HomeArticlesSpotlight from '../components/HomeArticlesSpotlight'
import { ModuleGrid } from '../components/ModuleCard'
import { useI18n } from '../i18n'

export default function Home() {
  const { t } = useI18n()

  return (
    <>
      <PageSeo metaKey="home" path="/" />

      <div className="mb-8 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
          {t('home.h1')}
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-slate-600">{t('home.tagline')}</p>
      </div>

      <HomeArticlesSpotlight />

      <h2 className="mb-4 text-lg font-bold text-slate-900">{t('home.toolsTitle')}</h2>
      <ModuleGrid />
    </>
  )
}
