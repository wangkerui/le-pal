/** LePal Skill Explorer panel with read/write tabs. */
import { useEffect, useState } from 'react'
import {
  listSkills, readSkill, removeSkill, setSkillEnabled,
  type SkillDetail, type SkillEntry, type SkillGroup, type SkillList,
} from './api.ts'
import { CreateTab, EditTab, ImportTab } from './forms.tsx'
import type { SkillExplorerKey } from './locales.ts'
import css from './panel.module.css'

type Translate = (key: SkillExplorerKey) => string
type Tab = 'skills' | 'create' | 'import' | 'edit'

function filtered(groups: readonly SkillGroup[], query: string): SkillGroup[] {
  const needle = query.trim().toLowerCase()
  if (needle === '') return [...groups]
  return groups
    .map(group => ({
      ...group,
      skills: group.skills.filter(skill => skill.name.toLowerCase().includes(needle)
        || skill.description.toLowerCase().includes(needle)),
    }))
    .filter(group => group.skills.length > 0)
}

/** Full panel: list and detail plus create, edit, and import tabs. */
export function SkillExplorerPanel({ t }: { t: Translate }) {
  const [tab, setTab] = useState<Tab>('skills')
  const [list, setList] = useState<SkillList>()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<SkillDetail>()
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [refresh, setRefresh] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listSkills().then((value) => { if (active) setList(value) }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : t('panel.error'))
    })
    return () => { active = false }
  }, [refresh, t])

  const reload = (): void => {
    setSelected(undefined)
    setDeleteConfirm(false)
    setTab('skills')
    setRefresh(value => value + 1)
  }

  const open = (skill: SkillEntry): void => {
    setLoadingDetail(true)
    setError('')
    setDeleteConfirm(false)
    readSkill(skill.name).then((value) => { setSelected(value); setTab('skills') }).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : t('panel.error'))
    }).finally(() => { setLoadingDetail(false) })
  }

  const toggle = async (): Promise<void> => {
    if (selected === undefined) return
    try {
      const result = await setSkillEnabled(selected.name, selected.path, !selected.modelInvocable)
      setSelected({ ...selected, modelInvocable: result.enabled })
      setRefresh(value => value + 1)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('panel.error'))
    }
  }

  const remove = async (): Promise<void> => {
    if (selected === undefined) return
    if (!deleteConfirm) { setDeleteConfirm(true); return }
    try {
      await removeSkill(selected.name, selected.path)
      reload()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t('panel.error'))
    }
  }

  const groups = list === undefined ? [] : filtered(list.groups, query)
  const count = groups.reduce((total, group) => total + group.skills.length, 0)

  return <div className={css.panel} data-dsh-plugin="lepal-skill-explorer">
    <div className={css.header}>
      <h2 className={css.title}>{t('panel.title')}</h2>
      {tab === 'skills' ? <span className={css.count}>{t('panel.count').replace('{count}', String(count))}</span> : null}
    </div>
    <div className={css.tabBar} role="tablist">
      {(['skills', 'create', 'import'] as const).map(id => <button key={id} type="button" role="tab" className={css.tab}
        aria-selected={tab === id || (id === 'skills' && tab === 'edit')} onClick={() => { setTab(id) }}>
        {t(`tab.${id}` as SkillExplorerKey)}
      </button>)}
      {selected === undefined ? null : <button type="button" role="tab" className={css.tab}
        aria-selected={tab === 'edit'} onClick={() => { setTab('edit') }}>{t('tab.edit')}</button>}
    </div>
    {error === '' ? null : <p className={css.error} role="alert">{error}</p>}
    {tab === 'create' ? <CreateTab t={t} onSaved={reload} onCancel={() => { setTab('skills') }} /> : null}
    {tab === 'import' ? <ImportTab t={t} onSaved={() => { setRefresh(value => value + 1) }} /> : null}
    {tab === 'edit' && selected !== undefined ? <EditTab t={t} skill={selected}
      onSaved={reload} onCancel={() => { setTab('skills') }} /> : null}
    {tab === 'skills' ? <>
      <input className={css.search} type="search" value={query} placeholder={t('panel.search')}
        aria-label={t('panel.search')} onChange={(event) => { setQuery(event.target.value) }} />
      {list === undefined && error === '' ? <p className={css.message}>{t('panel.loading')}</p> : null}
      <div className={css.body}>
        <div className={css.list}>
          {groups.map(group => <section className={css.group} key={group.key}>
            <h3 className={css.groupTitle}>{t(`panel.group.${group.key}` as SkillExplorerKey)}</h3>
            {group.skills.map(skill => <button type="button" className={css.row} key={skill.name}
              data-active={selected?.name === skill.name ? '' : undefined} onClick={() => { open(skill) }}>
              <span className={css.name}>{skill.name}</span>
              <span className={css.description}>{skill.description}</span>
            </button>)}
          </section>)}
          {list !== undefined && groups.length === 0 ? <p className={css.message}>{t('panel.empty')}</p> : null}
        </div>
        <aside className={css.detail} aria-label={t('panel.detail')}>
          {loadingDetail ? <p className={css.message}>{t('panel.loading')}</p> : null}
          {selected === undefined ? null : <>
            <div className={css.detailHeader}>
              <h3 className={css.detailTitle}>{selected.name}</h3>
              <button type="button" className={css.secondary} onClick={() => { setSelected(undefined) }}>{t('panel.back')}</button>
            </div>
            <p className={css.description}>{selected.description}</p>
            <div className={css.meta}><span>{t('panel.file')}: {selected.path}</span></div>
            {selected.writable ? <div className={css.actions}>
              <button type="button" className={css.secondary} onClick={() => { void toggle() }}>
                {selected.modelInvocable ? t('action.disable') : t('action.enable')}
              </button>
              <button type="button" className={css.secondary} onClick={() => { setTab('edit') }}>{t('action.edit')}</button>
              <button type="button" className={css.danger} onClick={() => { void remove() }}>
                {deleteConfirm ? t('action.confirmDelete') : t('action.delete')}
              </button>
            </div> : null}
            <pre className={css.pre}>{selected.content}</pre>
          </>}
        </aside>
      </div>
    </> : null}
  </div>
}

/** Sidebar glyph for the panel row. */
export function SkillExplorerIcon({ size }: { size: number; active: boolean }) {
  return <svg viewBox="0 0 16 16" width={size} height={size} fill="none" stroke="currentColor"
    strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3.2C6.6 2 4.5 2 3 2v10.5c1.5 0 3.6 0 5 1.3 1.4-1.3 3.5-1.3 5-1.3V2c-1.5 0-3.6 0-5 1.2z" />
    <path d="M8 3.2v10.6" />
  </svg>
}
