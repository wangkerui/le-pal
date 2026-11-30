/** Locale dictionary for the LePal Skill Explorer. */

/** Keys owned by the Skill Explorer panel. */
export const en = {
  'entry.label': 'Skills',
  'panel.title': 'Skill Explorer',
  'panel.search': 'Search skills',
  'panel.empty': 'No skills found.',
  'panel.error': 'Could not load skills.',
  'panel.loading': 'Loading skills…',
  'panel.count': '{count} skills',
  'panel.source': 'Source',
  'panel.detail': 'Skill details',
  'panel.back': 'Back to skills',
  'panel.model': 'Model invocable',
  'panel.user': 'User invocable',
  'panel.file': 'Instruction file',
  'panel.group.bundled': 'Bundled',
  'panel.group.project-dsh': 'Project .dsh',
  'panel.group.project-agents': 'Project .agents',
  'panel.group.custom': 'Custom directories',
  'panel.group.user-dsh': 'User .lepal',
  'panel.group.user-agents': 'User .agents',
  'panel.group.runtime': 'Runtime',
} as const

/** Translation key union. */
export type SkillExplorerKey = keyof typeof en

/** Chinese copy, kept key-for-key with English. */
export const zh: Record<SkillExplorerKey, string> = {
  'entry.label': '技能',
  'panel.title': '技能浏览器',
  'panel.search': '搜索技能',
  'panel.empty': '没有找到技能。',
  'panel.error': '无法加载技能。',
  'panel.loading': '正在加载技能…',
  'panel.count': '{count} 个技能',
  'panel.source': '来源',
  'panel.detail': '技能详情',
  'panel.back': '返回技能列表',
  'panel.model': '模型可调用',
  'panel.user': '用户可调用',
  'panel.file': '指令文件',
  'panel.group.bundled': '内置',
  'panel.group.project-dsh': '项目 .dsh',
  'panel.group.project-agents': '项目 .agents',
  'panel.group.custom': '自定义目录',
  'panel.group.user-dsh': '用户 .lepal',
  'panel.group.user-agents': '用户 .agents',
  'panel.group.runtime': '运行时',
}
