/** Create, edit, and import forms for the read/write LePal Skill Explorer. */
import { useEffect, useRef, useState } from 'react'
import {
  bytesToBase64, createSkill, importSkills, updateSkill,
  type ImportResult, type SkillDetail,
} from './api.ts'
import type { SkillExplorerKey } from './locales.ts'
import css from './panel.module.css'

type Translate = (key: SkillExplorerKey) => string

interface FormProps {
  readonly t: Translate
  readonly onSaved: () => void
  readonly onCancel: () => void
}

/** Shared text field wrapper. */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className={css.field}><span className={css.fieldLabel}>{label}</span>{children}</label>
}

/** Create a new skill under the user or project root. */
export function CreateTab({ t, onSaved, onCancel }: FormProps) {
  const [root, setRoot] = useState<'user' | 'project'>('user')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [whenToUse, setWhenToUse] = useState('')
  const [content, setContent] = useState('# New skill\n\n## Workflow\n\n1. ')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await createSkill({ root, name, description, ...(whenToUse === '' ? {} : { whenToUse }), content })
      onSaved()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('form.error'))
    } finally { setBusy(false) }
  }

  return <form className={css.form} onSubmit={(event) => { void submit(event) }}>
    <Field label={t('form.root')}><select value={root} onChange={(event) => { setRoot(event.target.value as 'user' | 'project') }}>
      <option value="user">{t('form.root.user')}</option>
      <option value="project">{t('form.root.project')}</option>
    </select></Field>
    <Field label={t('form.name')}><input value={name} onChange={(event) => { setName(event.target.value) }} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></Field>
    <Field label={t('form.description')}><textarea value={description} onChange={(event) => { setDescription(event.target.value) }} required rows={2} /></Field>
    <Field label={t('form.when')}><textarea value={whenToUse} onChange={(event) => { setWhenToUse(event.target.value) }} rows={2} /></Field>
    <Field label={t('form.content')}><textarea value={content} onChange={(event) => { setContent(event.target.value) }} required rows={12} /></Field>
    {error === '' ? null : <p className={css.error} role="alert">{error}</p>}
    <div className={css.formActions}>
      <button type="button" className={css.secondary} onClick={onCancel}>{t('form.cancel')}</button>
      <button type="submit" className={css.primary} disabled={busy}>{busy ? t('form.saving') : t('form.save')}</button>
    </div>
  </form>
}

/** Edit one existing skill, preserving its disabled state on the host. */
export function EditTab({ t, skill, onSaved, onCancel }: FormProps & { skill: SkillDetail }) {
  const [description, setDescription] = useState(skill.description)
  const [whenToUse, setWhenToUse] = useState(skill.whenToUse ?? '')
  const [content, setContent] = useState(skill.content)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await updateSkill({ name: skill.name, path: skill.path, description, ...(whenToUse === '' ? {} : { whenToUse }), content })
      onSaved()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('form.error'))
    } finally { setBusy(false) }
  }

  return <form className={css.form} onSubmit={(event) => { void submit(event) }}>
    <Field label={t('form.name')}><input value={skill.name} readOnly /></Field>
    <Field label={t('form.description')}><textarea value={description} onChange={(event) => { setDescription(event.target.value) }} required rows={2} /></Field>
    <Field label={t('form.when')}><textarea value={whenToUse} onChange={(event) => { setWhenToUse(event.target.value) }} rows={2} /></Field>
    <Field label={t('form.content')}><textarea value={content} onChange={(event) => { setContent(event.target.value) }} required rows={12} /></Field>
    {error === '' ? null : <p className={css.error} role="alert">{error}</p>}
    <div className={css.formActions}>
      <button type="button" className={css.secondary} onClick={onCancel}>{t('form.cancel')}</button>
      <button type="submit" className={css.primary} disabled={busy}>{busy ? t('form.saving') : t('form.save')}</button>
    </div>
  </form>
}

/** Import a zip by default; a directory is packed client-side into the same archive route. */
export function ImportTab({ t, onSaved }: Pick<FormProps, 't' | 'onSaved'>) {
  const [root, setRoot] = useState<'user' | 'project'>('user')
  const [mode, setMode] = useState<'zip' | 'directory'>('zip')
  const [source, setSource] = useState<{ archive: string } | { files: Record<string, string> }>()
  const [report, setReport] = useState<ImportResult>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const directory = useRef<HTMLInputElement>(null)

  useEffect(() => {
    directory.current?.setAttribute('webkitdirectory', '')
    directory.current?.setAttribute('directory', '')
  }, [mode])

  const readZip = async (file: File | undefined): Promise<void> => {
    if (file === undefined) return
    setSource({ archive: bytesToBase64(new Uint8Array(await file.arrayBuffer())) })
    setReport(undefined)
  }

  const readDirectory = async (files: FileList | null): Promise<void> => {
    if (files === null || files.length === 0) return
    const selected: Record<string, string> = {}
    for (const file of [...files]) {
      const path = (file as File & { webkitRelativePath?: string }).webkitRelativePath ?? file.name
      selected[path] = bytesToBase64(new Uint8Array(await file.arrayBuffer()))
    }
    setSource({ files: selected })
    setReport(undefined)
  }

  const submit = async (): Promise<void> => {
    setBusy(true)
    setError('')
    try {
      if (source === undefined) return
      setReport(await importSkills(root, source))
      onSaved()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('form.error'))
    } finally { setBusy(false) }
  }

  return <div className={css.form}>
    <Field label={t('form.root')}><select value={root} onChange={(event) => { setRoot(event.target.value as 'user' | 'project') }}>
      <option value="user">{t('form.root.user')}</option>
      <option value="project">{t('form.root.project')}</option>
    </select></Field>
    <div className={css.modeBar} role="tablist">
      <button type="button" role="tab" aria-selected={mode === 'zip'} onClick={() => { setMode('zip') }}>{t('form.mode.zip')}</button>
      <button type="button" role="tab" aria-selected={mode === 'directory'} onClick={() => { setMode('directory') }}>{t('form.mode.directory')}</button>
    </div>
    {mode === 'zip'
      ? <Field label={t('form.chooseZip')}><input type="file" accept=".zip,application/zip" onChange={(event) => { void readZip(event.target.files?.[0]) }} /></Field>
      : <Field label={t('form.chooseDirectory')}><input ref={directory} type="file" multiple onChange={(event) => { void readDirectory(event.target.files) }} /></Field>}
    {error === '' ? null : <p className={css.error} role="alert">{error}</p>}
    <div className={css.formActions}>
      <button type="button" className={css.primary} disabled={busy || source === undefined} onClick={() => { void submit() }}>
        {busy ? t('form.importing') : t('form.import')}
      </button>
    </div>
    {report === undefined ? null : <section className={css.report}>
      <h3>{t('form.report')}</h3>
      <p>{t('form.imported').replace('{count}', String(report.imported))} · {t('form.skipped').replace('{count}', String(report.skipped))}</p>
      <ul>{report.outcomes.map(outcome => <li key={`${outcome.name}-${outcome.status}`}>
        {outcome.name}: {outcome.status}{outcome.reason === undefined ? '' : ` (${outcome.reason})`}
      </li>)}</ul>
    </section>}
  </div>
}
