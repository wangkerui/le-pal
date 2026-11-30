/**
 * Bundled LePal skill provider.
 *
 * @module @deepseek-ai/dsh-client-ui-lepal-skill-explorer
 */

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver'
import type { HostConnectionHandle } from '@deepseek-ai/dsh-client-connection'
import type { Context } from '@deepseek-ai/cordis'
import { collectSkills, readExplorerSkill } from './collect.ts'
import {
  BUNDLED_SKILL_RANK,
  type SkillCandidate,
  type SkillDefinition,
  type SkillProvider,
} from '@deepseek-ai/dsh-skill'

const PROVIDER_NAME = 'lepal-skill-creator'
const LIST_PATH = '/api/lepal-skill-explorer/list'
const READ_PATH = '/api/lepal-skill-explorer/read'
const SKILL_BODY_URL = new URL('../skills/skill-creator/SKILL.md', import.meta.url)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(new URL('../skills/skill-creator/', import.meta.url)),
} as const
const INVOCATION = { modelInvocable: true, userInvocable: true } as const
const ROUTING = 'Create, revise, test, and package LePal skills. Use whenever the user wants to turn a workflow into a reusable skill, write or edit a SKILL.md, improve a skill\'s trigger description, test a skill with realistic prompts, or package skills for import through the LePal Skill Explorer.'
const CANDIDATE: SkillCandidate = {
  name: 'skill-creator',
  description: ROUTING,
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

/** Write one bounded JSON response. */
function json(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(body))
}

/** Admit a browser request through the Host's existing connection boundary. */
function admitted(connection: HostConnectionHandle, req: IncomingMessage, res: ServerResponse): boolean {
  const admission = connection.admit(req)
  if (!('rejection' in admission)) return true
  res.writeHead(admission.rejection).end()
  return false
}

/** Build the read-only route family used by the C2 panel. */
function routes(ctx: Context): WebRoute[] {
  return [
    {
      kind: 'exact',
      path: LIST_PATH,
      handler: async (req, res) => {
        if (!admitted(ctx.connection, req, res)) return
        if (req.method !== 'GET') { res.writeHead(405).end(); return }
        const collected = await collectSkills(ctx.skills, process.cwd())
        json(res, 200, { cwd: process.cwd(), complete: collected.complete, groups: collected.groups })
      },
    },
    {
      kind: 'exact',
      path: READ_PATH,
      handler: async (req, res) => {
        if (!admitted(ctx.connection, req, res)) return
        if (req.method !== 'GET') { res.writeHead(405).end(); return }
        const url = new URL(req.url ?? '/', 'http://127.0.0.1')
        const name = url.searchParams.get('name')
        if (name === null) { json(res, 400, { error: 'name is required' }); return }
        const skill = await readExplorerSkill(ctx.skills, process.cwd(), name)
        if (skill === undefined) { json(res, 404, { error: 'skill not found' }); return }
        if (skill.path === undefined) { json(res, 404, { error: 'skill has no local file' }); return }
        json(res, 200, {
          name: skill.name,
          description: skill.description,
          ...(skill.whenToUse === undefined ? {} : { whenToUse: skill.whenToUse }),
          content: await readFile(skill.path, 'utf8'),
          path: skill.path,
        })
      },
    },
  ]
}

/** Register the bundled skill and the read-only Skill Explorer routes. */
export function apply(ctx: Context): void {
  ctx.skills.registerProvider(() => provider)
  ctx.inject(['webServer', 'connection'], (scope) => {
    for (const route of routes(scope)) scope.effect(() => scope.webServer.register(route), `lepal-skill-explorer: ${route.path}`)
  })
}
