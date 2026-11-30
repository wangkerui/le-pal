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
  readonly writable: boolean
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
  readonly modelInvocable: boolean
  readonly userInvocable: boolean
  readonly writable: boolean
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

/** Create one skill under a writable root. */
export interface CreateSkillInput {
  readonly root: 'user' | 'project'
  readonly name: string
  readonly description: string
  readonly whenToUse?: string
  readonly content: string
}

/** Update one scanned skill. */
export interface UpdateSkillInput {
  readonly name: string
  readonly path: string
  readonly description: string
  readonly whenToUse?: string
  readonly content: string
}

/** One import result. */
export interface ImportResult {
  readonly imported: number
  readonly skipped: number
  readonly outcomes: readonly { readonly name: string; readonly status: 'imported' | 'skipped'; readonly reason?: string }[]
}

async function mutate<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const value: unknown = await response.json().catch(() => undefined)
  if (!response.ok) {
    const message = typeof value === 'object' && value !== null && typeof (value as { error?: unknown }).error === 'string'
      ? (value as { error: string }).error
      : String(response.status)
    throw new Error(message)
  }
  return value as T
}

/** Create a skill under the chosen root. */
export function createSkill(input: CreateSkillInput): Promise<{ ok: true; path: string }> {
  return mutate('api/lepal-skill-explorer/create', input)
}

/** Update one scanned skill. */
export function updateSkill(input: UpdateSkillInput): Promise<{ ok: true; path: string }> {
  return mutate('api/lepal-skill-explorer/update', input)
}

/** Move one scanned skill into `.trash`. */
export function removeSkill(name: string, path: string): Promise<{ ok: true; moved: string }> {
  return mutate('api/lepal-skill-explorer/delete', { name, path })
}

/** Toggle model visibility for one scanned skill. */
export function setSkillEnabled(name: string, path: string, enabled: boolean): Promise<{ ok: true; enabled: boolean }> {
  return mutate('api/lepal-skill-explorer/set-enabled', { name, path, enabled })
}

/** Import a base64 zip into the chosen root. */
export type ImportSource = { readonly archive: string } | { readonly files: Readonly<Record<string, string>> }

/** Import a base64 zip or a directory file map into the chosen root. */
export function importSkills(root: 'user' | 'project', source: ImportSource): Promise<ImportResult> {
  return mutate('api/lepal-skill-explorer/import', { root, ...source })
}

/** Encode bytes as base64 for the JSON import route. */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000))
  }
  return btoa(binary)
}
