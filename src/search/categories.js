/**
 * 站内搜索的分类配置（唯一来源）
 *
 * 归类规则，按优先级：
 *   1. Markdown front-matter 里写 `category: 服务`  → 以它为准（跨类内容用这个）
 *   2. 否则看内容所在目录：college / faculty / organization / more → 百科，待放 → 推文
 *   3. 都对不上 → 其他，并在生成时打印警告
 *
 * 新增一个分类：在 CATEGORIES 里加一项（页面上没有命中就不显示，不会多出空标签）
 */

export const CATEGORIES = [
  { id: 'wiki', label: '百科', hint: '栏目化词条：校园、学习、生活、组织、箴言与风险' },
  { id: 'post', label: '推文', hint: '比赛记录、教程、访谈与杂谈' },
  { id: 'service', label: '服务', hint: '水电缴费、快递驿站与行李托运' },
  { id: 'contact', label: '联系人', hint: '学院联系方式、辅导员与导师' },
  { id: 'group', label: '群聊', hint: '校园交流群号' },
  { id: 'other', label: '其他', hint: '暂未归类的内容' },
]

/** 中文标签或 id 都能识别，例如「服务」/ service 都归到 service */
const ALIAS = new Map()
for (const item of CATEGORIES) {
  ALIAS.set(item.id, item.id)
  ALIAS.set(item.label, item.id)
}

/** 目录（src/content 下的第一层）→ 默认分类 */
const MODULE_CATEGORY = {
  college: 'wiki',
  faculty: 'wiki',
  organization: 'wiki',
  more: 'wiki',
  待放: 'post',
}

/** 目录 + 子目录 → 分类，用于同一模块里内容性质不同的情况（优先级高于 MODULE_CATEGORY） */
const SUBMODULE_CATEGORY = {
  'more/speechNotes': 'post', // 学长分享、讲座笔记属于推文
}

/** 规范化分类写法，认不出来返回 null */
export function normalizeCategory(value) {
  const key = String(value ?? '').trim()
  if (!key) return null
  return ALIAS.get(key) || ALIAS.get(key.toLowerCase()) || null
}

/**
 * 判断一篇 Markdown 词条归到哪个分类
 * @param {{ module: string, submodule?: string|null, declared?: string }} input
 * @returns {{ id: string, warn?: string }}
 */
export function categoryOfEntry({ module, submodule, declared }) {
  const declaredId = normalizeCategory(declared)
  if (declaredId) return { id: declaredId }

  if (submodule) {
    const bySubmodule = SUBMODULE_CATEGORY[`${module}/${submodule}`]
    if (bySubmodule) return { id: bySubmodule }
  }

  const byModule = MODULE_CATEGORY[module]
  if (byModule) return { id: byModule }

  return {
    id: 'other',
    warn: `目录「${module}」没有对应的搜索分类，已归入「其他」；如需指定，请在 front-matter 写 category`,
  }
}

/** 分类 id → 展示信息 */
export function categoryMeta(id) {
  return CATEGORIES.find((item) => item.id === id) || CATEGORIES[CATEGORIES.length - 1]
}

/** 子模块英文目录 → 中文（用于结果行的面包屑） */
export const SUB_LABEL = {
  campus: '校园',
  study: '学习',
  life: '生活',
  school: '校级组织',
  college: '院级组织',
  clubs: '社团',
  dangers: '常见风险',
  maxims: '箴言',
}
