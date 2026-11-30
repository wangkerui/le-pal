/** LePal feedback page in Settings: one external collection-form action. */
import type { LePalFeedbackKey } from './locales.ts'
import css from './FeedbackSection.module.css'

/** Presentation props for the settings section. */
export interface FeedbackSectionProps {
  readonly open: () => void
  readonly t: (key: LePalFeedbackKey) => string
}

/** @param props - localized copy and the external-open callback. @returns the feedback settings section. */
export function FeedbackSection({ open, t }: FeedbackSectionProps) {
  return <section className={css.section} data-lepal-feedback="">
    <h2 className={css.title}>{t('section.title')}</h2>
    <p className={css.description}>{t('section.description')}</p>
    <button type="button" className={css.action} onClick={open}>{t('section.open')}</button>
  </section>
}

/** Settings navigation icon for the feedback section. */
export function FeedbackIcon({ size }: { size: number; active: boolean }) {
  return <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 3.5h10v7H7l-3 2.5v-2.5H3z" />
    <path d="M5.5 6h5M5.5 8h3" />
  </svg>
}
