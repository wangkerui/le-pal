// @vitest-environment jsdom
/** Create and import tabs are wired to the mutation routes. */
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SkillExplorerPanel } from '../src/client/panel.tsx'

const t = (key: string): string => key

afterEach(() => { cleanup(); vi.unstubAllGlobals() })

it('opens the create tab and submits a new skill', async () => {
  const onSaved = vi.fn()
  const fetch = vi.fn(async (input: string) => {
    if (input.endsWith('/list')) return Response.json({ cwd: '/workspace', complete: true, groups: [] })
    return Response.json({ ok: true, path: '/workspace/.dsh/skills/new-skill/SKILL.md' })
  })
  vi.stubGlobal('fetch', fetch)
  render(<SkillExplorerPanel t={t} />)
  await waitFor(() => { expect(screen.getByRole('tab', { name: 'tab.create' })).toBeTruthy() })
  fireEvent.click(screen.getByRole('tab', { name: 'tab.create' }))
  fireEvent.change(screen.getByLabelText('form.name'), { target: { value: 'new-skill' } })
  fireEvent.change(screen.getByLabelText('form.description'), { target: { value: 'A new skill' } })
  fireEvent.change(screen.getByLabelText('form.content'), { target: { value: '# New skill\n' } })
  fireEvent.click(screen.getByRole('button', { name: 'form.save' }))
  await waitFor(() => {
    expect(fetch).toHaveBeenCalledWith('api/lepal-skill-explorer/create', expect.objectContaining({ method: 'POST' }))
  })
  expect(onSaved).not.toHaveBeenCalled()
})

it('shows zip as the default import mode', async () => {
  vi.stubGlobal('fetch', vi.fn(async (input: string) => input.endsWith('/list')
    ? Response.json({ cwd: '/workspace', complete: true, groups: [] })
    : Response.json({ ok: true, imported: 1, skipped: 0, outcomes: [] })))
  render(<SkillExplorerPanel t={t} />)
  fireEvent.click(await screen.findByRole('tab', { name: 'tab.import' }))
  expect(screen.getByRole('tab', { name: 'form.mode.zip' }).getAttribute('aria-selected')).toBe('true')
  expect(screen.getByLabelText('form.chooseZip')).toBeTruthy()
})
