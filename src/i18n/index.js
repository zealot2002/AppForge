import { createI18nProvider } from '@shared/i18n'
import zh from './locales/zh.js'
import en from './locales/en.js'

const { I18nProvider, useI18n } = createI18nProvider({
  storageKey: 'appforge-locale',
  locales: { zh, en },
  defaultLocale: 'zh',
})

export { I18nProvider, useI18n }
