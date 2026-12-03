/** Installed release version in General Settings for Web and Desktop. */
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import css from './CurrentVersionRow.module.css'

/**
 * Render the installed release version. Desktop injects `app.getVersion()` into
 * the application document; Web uses the version embedded by its build. Partial
 * builds without either omit the row.
 * @param props - runtime share and localized copy.
 * @returns the current release label, or nothing when no version is available.
 */
export function CurrentVersionRow({ t }: PropsRuntime<'settings.general.item'> & PropsLocale<'settings'>) {
  const installed = (globalThis as typeof globalThis & { __LEPAL_APP_VERSION__?: string }).__LEPAL_APP_VERSION__
  const version = installed ?? process.env.DSH_CLIENT_VERSION
  if (version === undefined) return null
  return <div className={css.row}>{t('general.currentVersion', { version })}</div>
}
