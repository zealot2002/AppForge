import { CONTACT_EMAIL } from '../../config/site'
import { useI18n } from '../../i18n'
import { trackFeedback } from '../../utils/trackEvent'
import { ToolPanel } from '../ui'

export default function FeedbackTool() {
  const { t, messages } = useI18n()
  const paragraphs = messages.feedback?.paragraphs ?? []
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t('feedback.mailSubject'))}`

  return (
    <div className="mx-auto max-w-2xl">
      <ToolPanel className="overflow-hidden !p-0">
        <div className="border-b border-slate-100 bg-gradient-to-b from-brand-50/80 to-white px-6 py-6 sm:px-8">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
              </svg>
            </span>
            <p className="text-base leading-relaxed text-slate-800 sm:text-lg">{t('feedback.lead')}</p>
          </div>
        </div>

        <div className="space-y-4 px-6 py-6 text-sm leading-relaxed text-slate-600 sm:px-8 sm:text-base">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="pt-2 text-slate-700">{t('feedback.closing')}</p>
        </div>

        <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-6 sm:px-8">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            onClick={() => trackFeedback('email_click', { place: 'address' })}
            className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-4 transition hover:border-brand-200 hover:bg-brand-50/40"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.75}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-slate-500">{t('feedback.emailLabel')}</span>
              <span className="block truncate text-base font-medium text-brand-700">{CONTACT_EMAIL}</span>
            </span>
          </a>

          <a
            href={mailto}
            onClick={() => trackFeedback('email_click', { place: 'send' })}
            className="inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 sm:w-auto"
          >
            {t('feedback.sendEmail')}
          </a>
        </div>
      </ToolPanel>
    </div>
  )
}
