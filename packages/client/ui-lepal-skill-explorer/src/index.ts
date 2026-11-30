/**
 * Bundled LePal skill provider.
 *
 * @module @deepseek-ai/dsh-client-ui-lepal-skill-explorer
 */

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { Context } from '@deepseek-ai/cordis'
import {
  BUNDLED_SKILL_RANK,
  type SkillCandidate,
  type SkillDefinition,
  type SkillProvider,
} from '@deepseek-ai/dsh-skill'

const PROVIDER_NAME = 'lepal-skill-creator'
const SKILL_BODY_URL = new URL('../skills/skill-creator/SKILL.md', import.meta.url)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(new URL('../skills/skill-creator/', import.meta.url)),
} as const
const INVOCATION = { modelInvocable: true, userInvocable: true } as const
const DESCRIPTION = 'Create, revise, test, and package LePal skills. Use whenever the user wants to turn a workflow into a reusable skill, write or edit a SKILL.md, improve a skill\'s trigger description, test a skill with realistic prompts, or package skills for import through the LePal Skill Explorer.'
const CANDIDATE: SkillCandidate = {
  name: 'skill-creator',
  description: DESCRIPTION,
  invocation: INVOCATION,
  provider: PROVIDER_NAME,
  source: 'bundled',
  rank: BUNDLED_SKILL_RANK,
  resourceBase: RESOURCE_BASE,
  path: fileURLToPath(SKILL_BODY_URL),
  locator: SKILL_BODY_URL,
}

/** Remove the YAML frontmatter so the model sees only the instruction body. */
function stripFrontmatter(source: string): string {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n/u.exec(source)
  if (match === null) throw new Error('skill-creator: missing frontmatter')
  return source.slice(match[0].length)
}

const provider: SkillProvider = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([CANDIDATE]),
  async get(_candidate): Promise<SkillDefinition> {
    return {
      name: CANDIDATE.name,
      description: CANDIDATE.description,
      invocation: CANDIDATE.invocation,
      provider: CANDIDATE.provider,
      source: CANDIDATE.source,
      resourceBase: RESOURCE_BASE,
      path: fileURLToPath(SKILL_BODY_URL),
      content: stripFrontmatter(await readFile(SKILL_BODY_URL, 'utf8')),
    }
  },
}

/** Cordis plugin name. */
export const name = 'lepal-skill-explorer'
/** Service required by the bundled provider. */
export const inject = ['skills']

/** Register the bundled LePal skill provider on `ctx.skills`. */
export function apply(ctx: Context): void {
  ctx.skills.registerProvider(() => provider)
}
