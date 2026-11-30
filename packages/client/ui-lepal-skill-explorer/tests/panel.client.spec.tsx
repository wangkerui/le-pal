// @vitest-environment jsdom
/** The C2 panel renders real grouped skills and a read-only detail view. */
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { SkillExplorerPanel } from '../src/client/panel.tsx'

const t = (key: string): string => ({
  'panel.title': 'Skill Explorer',
  'panel.search': 'Search skills',
  'panel.empty': 'No skills found.',
  'panel.error': 'Could not load skills.',
  'panel.loading': 'Loading skills…',
  'panel.count': '{count} skills',
  'panel.detail': 'Skill details',
  'panel.back': 'Back to skills',
  'panel.file': 'Instruction file',
}[key] ?? key)

afterEach(() => { vi.unstubAllGlobals() })

it('lists grouped skills, filters by search, and reads a skill body', async () => {
  vi.stubGlobal('fetch', vi.fn(async (input: string) => {
    if (input.includes('/list')) {
      return Response.json({
        cwd: '/workspace', complete: true, groups: [{
          key: 'bundled', title: 'bundled', skills: [{
            name: 'skill-creator', description: 'Create and improve skills', source: 'bundled', path: '/skills/skill-creator/SKILL.md',
            modelInvocable: true, userInvocable: true, writable: false,
          }, {
            name: 'project-helper', description: 'Project helper', source: 'project', path: '/workspace/.dsh/skills/project-helper/SKILL.md',
            modelInvocable: true, userInvocable: true, writable: false,
          }],
        }],
      })
    }
    return Response.json({ name: 'skill-creator', description: 'Create and improve skills', path: '/skills/skill-creator/SKILL.md', content: '# Skill Creator\n\nBody', modelInvocable: true, userInvocable: true, writable: false })
  }))

  render(<SkillExplorerPanel t={t} />)
  await waitFor(() => { expect(screen.getByText('skill-creator')).toBeTruthy() })
  expect(screen.getByText('project-helper')).toBeTruthy()

  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'creator' } })
  expect(screen.queryByText('project-helper')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: /skill-creator/ }))
  await waitFor(() => { expect(screen.getByText(/# Skill Creator/)).toBeTruthy() })
})
