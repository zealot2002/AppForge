import { useI18n } from '@tool/i18n'

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n()

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value)}
      className="rounded border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700"
      aria-label="Language"
    >
      <option value="zh">{t('lang.zh')}</option>
      <option value="en">{t('lang.en')}</option>
    </select>
  )
}
