/** Browser half: the LePal feedback footer entry. */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots'
import z from '@deepseek-ai/schemastery'
import { FeedbackIcon, FeedbackSection } from './FeedbackSection.tsx'
import { en, zh, type LePalFeedbackKey } from './locales.ts'

const NS = 'lepal-feedback'
const DEFAULT_URL = 'https://infocol.paas.cmbchina.com/web/collectionDown.html?colId=0ffd5926-5bb7-44f5-aa20-40f50cf6adb3'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    'lepal-feedback': LePalFeedbackKey
  }
}

/** Browser plugin configuration. */
export interface Config {
  /** HTTPS collection form opened by the footer entry. */
  url?: string
}

/** Validated browser configuration with the LePal collection form as the default. */
export const Config: z<Config> = z.object({ url: z.string().default(DEFAULT_URL) })

/** Services required by the footer entry. */
export const inject = ['slots', 'locale']

/**
 * @param ctx - plugin-owned Client context.
 * @param config - validated feedback URL.
 */
export function apply(ctx: Context, config: Config = Config({})): void {
  const target = new URL(config.url ?? DEFAULT_URL)
  if (target.protocol !== 'https:') throw new Error('lepal-feedback: url must use https')
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'lepal-feedback: dictionaries')
  const t = ctx.locale.bind(NS) as (key: LePalFeedbackKey) => string
  const open = (): void => { window.open(target.toString(), '_blank', 'noopener,noreferrer') }
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'lepal-feedback',
    order: 80,
    label: () => t('entry.label'),
    locale: NS,
    inject: () => ({ open, t }),
  }, FeedbackSection as never))
  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: 'lepal-feedback',
    label: () => t('entry.label'),
  }, FeedbackIcon))
}
