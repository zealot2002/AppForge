import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

function interpolate(text, vars = {}) {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => String(vars[key] ?? ''))
}

export function createI18nProvider({ storageKey, locales, defaultLocale = 'zh' }) {
  const I18nContext = createContext(null)

  function detectLocale() {
    const stored = localStorage.getItem(storageKey)
    if (stored && locales[stored]) return stored
    return defaultLocale
  }

  function I18nProvider({ children }) {
    const [locale, setLocaleState] = useState(detectLocale)
    const fallback = locales[defaultLocale] || locales.zh

    const setLocale = useCallback((next) => {
      if (!locales[next]) return
      setLocaleState(next)
      localStorage.setItem(storageKey, next)
    }, [])

    const messages = locales[locale] || fallback

    useEffect(() => {
      document.documentElement.lang = messages.htmlLang
    }, [messages.htmlLang])

    const t = useCallback(
      (key, vars) => {
        const value = key.split('.').reduce((obj, part) => obj?.[part], messages)
        if (typeof value === 'string') return interpolate(value, vars)
        return value ?? key
      },
      [messages],
    )

    const value = useMemo(
      () => ({ locale, setLocale, t, messages }),
      [locale, setLocale, t, messages],
    )

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
  }

  function useI18n() {
    const ctx = useContext(I18nContext)
    if (!ctx) throw new Error('useI18n must be used within I18nProvider')
    return ctx
  }

  return { I18nProvider, useI18n }
}
