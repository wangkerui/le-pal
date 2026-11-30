/** Locale dictionary for the LePal feedback entry. */
export const en = {
  'entry.label': 'Feedback',
  'section.title': 'Send feedback',
  'section.description': 'Open the LePal feedback form in your browser.',
  'section.open': 'Open feedback form',
} as const

/** Translation key union. */
export type LePalFeedbackKey = keyof typeof en

/** Chinese copy, kept key-for-key with English. */
export const zh: Record<LePalFeedbackKey, string> = {
  'entry.label': '反馈',
  'section.title': '发送反馈',
  'section.description': '在浏览器中打开 LePal 反馈表。',
  'section.open': '打开反馈表',
}
