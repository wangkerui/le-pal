/** Read-only browser client for the LePal Skill Explorer routes. */

/** One skill row returned by the host. */
export interface SkillEntry {
  readonly name: string
  readonly description: string
  readonly whenToUse?: string
  readonly provider?: string
  readonly source: string
  readonly path?: string
  readonly modelInvocable: boolean
  readonly userInvocable: boolean
}

/** One source group returned by the host. */
export interface SkillGroup {
  readonly key: string
  readonly title: string
  readonly skills: readonly SkillEntry[]
}

/** Grouped list returned by the host. */
export interface SkillList {
  readonly cwd: string
  readonly complete: boolean
  readonly groups: readonly SkillGroup[]
}

/** One loaded skill body. */
export interface SkillDetail {
  readonly name: string
  readonly description: string
  readonly whenToUse?: string
  readonly content: string
  readonly path: string
}

/** Relative routes keep sub-path deployments working. */
const LIST = 'api/lepal-skill-explorer/list'
const READ = 'api/lepal-skill-explorer/read'

async function request<T>(path: string): Promise<T> {
  const response = await fetch(path, { headers: { accept: 'application/json' } })
  const body: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const message = typeof body === 'object' && body !== null && typeof (body as { error?: unknown }).error === 'string'
      ? (body as { error: string }).error
      : String(response.status)
    throw new Error(message)
  }
  return body as T
}

/** Fetch the grouped skill list from the active Host. */
export function listSkills(): Promise<SkillList> {
  return request<SkillList>(LIST)
}

/** Read one skill body by its current name. */
export function readSkill(name: string): Promise<SkillDetail> {
  return request<SkillDetail>(`${READ}?name=${encodeURIComponent(name)}`)
}
