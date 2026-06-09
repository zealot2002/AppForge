import { lazy, Suspense, useState } from 'react'
import { useI18n } from '../../i18n'
import { trackEvent } from '../../utils/trackEvent'
import { TabBar } from '../ui'

const PDF_TOOLS_URL = 'https://www.ilovepdf.com/'

const ImageFormatConvert = lazy(() => import('./convert/ImageFormatConvert'))
const HeicConvert = lazy(() => import('./convert/HeicConvert'))
const ImageCompress = lazy(() => import('./convert/ImageCompress'))
const TransparentBackground = lazy(() => import('./convert/TransparentBackground'))

function ConvertLoading() {
  const { t } = useI18n()
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
      {t('common.processing')}
    </div>
  )
}

export default function ConvertTool() {
  const { t } = useI18n()
  const [imageTool, setImageTool] = useState('format')

  const categories = [
    { id: 'image', label: t('convert.categoryImage') },
    { id: 'pdf', label: t('convert.categoryPdf'), href: PDF_TOOLS_URL, external: true },
  ]

  const imageTabs = [
    { id: 'format', label: t('convert.tabFormat') },
    { id: 'heic', label: t('convert.tabHeic') },
    { id: 'compress', label: t('convert.tabCompress') },
    { id: 'transparent-background', label: t('convert.tabTransparentBackground') },
  ]

  return (
    <>
      <TabBar tabs={categories} active="image" onChange={() => {}} />

      <TabBar tabs={imageTabs} active={imageTool} onChange={(id) => {
        trackEvent('convert_tab', { tab: id })
        setImageTool(id)
      }} />

      {imageTool === 'format' && (
        <Suspense fallback={<ConvertLoading />}>
          <ImageFormatConvert key="format" />
        </Suspense>
      )}
      {imageTool === 'heic' && (
        <Suspense fallback={<ConvertLoading />}>
          <HeicConvert key="heic" />
        </Suspense>
      )}
      {imageTool === 'compress' && (
        <Suspense fallback={<ConvertLoading />}>
          <ImageCompress key="compress" />
        </Suspense>
      )}
      {imageTool === 'transparent-background' && (
        <Suspense fallback={<ConvertLoading />}>
          <TransparentBackground key="transparent-background" />
        </Suspense>
      )}
    </>
  )
}
