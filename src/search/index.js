/**
 * 站内搜索索引：把词条与结构化数据压成同一批可搜记录
 *
 * 每条记录：
 *   { id, kind, category, title, subtitle, meta, body, snippetSource, href, date, detail }
 *   subtitle —— 副标题，参与打分（词条用 summary，结构化数据用摘要行）
 *   meta     —— 结果行第二行展示的短信息（词条是面包屑）
 *   body     —— 正文纯文本
 *   detail   —— 结构化条目的完整信息，点开后在页面内展示
 */
import content from '../data/content.json'
import { collegeContactCampuses } from '../data/colleges.js'
import { counselors } from '../data/counselors.js'
import { teachers } from '../data/teachers.js'
import { utilityCampuses } from '../data/utilities.js'
import { expressServices, graduationShipping } from '../data/express.js'
import { groupCategories } from '../data/groups.js'
import { CATEGORIES, SUB_LABEL, categoryMeta, normalizeCategory } from './categories.js'

/** 表格视图每页条数 */
export const PAGE_SIZE = 10
/** 分类内先展示的条数 */
export const PREVIEW_SIZE = 3
/** 达到这个条数才给「查看 n 条搜索结果」 */
export const MORE_THRESHOLD = 5
/** 全局最多返回多少条 */
export const MAX_RESULTS = 60

/** 词条的面包屑：只显示现有层级 */
function entryBreadcrumb(entry) {
  const parts = []
  if (entry.section) parts.push(entry.section)
  if (entry.submodule) parts.push(SUB_LABEL[entry.submodule] || entry.submodule)
  else if (entry.module === '待放') parts.push('待放')
  return parts.join(' → ')
}

function entryRecords() {
  return (content.entries || []).map((entry) => ({
    id: `entry:${entry.slug}`,
    kind: 'entry',
    category: normalizeCategory(entry.category) || 'other',
    title: entry.title,
    subtitle: entry.summary || '',
    meta: entryBreadcrumb(entry),
    body: entry.text || '',
    snippetSource: entry.text || entry.summary || '',
    href: entry.href,
    date: entry.updatedAt || '',
    detail: [],
  }))
}

function collegeRecords() {
  const out = []
  for (const campus of collegeContactCampuses || []) {
    for (const item of campus.colleges || []) {
      const phones = item.phones || []
      const qq = item.qqGroups || []
      const meta = [
        campus.campus,
        phones.length ? `电话 ${phones.join(' / ')}` : '',
        qq.length ? `QQ群 ${qq.join(' / ')}` : '',
      ].filter(Boolean).join(' · ')
      const detail = [
        { label: '校区', value: campus.campus },
        { label: '学院', value: item.college },
        { label: '电话', value: phones.join(' / ') || '—' },
        { label: 'QQ群', value: qq.join(' / ') || '—' },
        { label: '官网', value: item.website || '—' },
      ]
      out.push({
        id: `college:${item.id}`,
        kind: 'college',
        category: 'contact',
        title: item.college,
        subtitle: meta,
        meta,
        body: `${item.college} ${campus.campus} 学院 联系方式 电话 ${phones.join(' ')} QQ群 ${qq.join(' ')} ${item.website || ''}`,
        snippetSource: '',
        href: '/contact?board=colleges',
        date: '',
        detail,
      })
    }
  }
  return out
}

function counselorRecords() {
  return (counselors || []).map((item) => {
    const groups = (item.qqGroups || []).map((g) => `${g.label} ${g.number}`)
    const meta = [`办公电话 ${item.officePhone}`, item.email || ''].filter(Boolean).join(' · ')
    const detail = [
      { label: '学院', value: item.college },
      { label: '姓名', value: [item.name, ...(item.names || [])].join('、') },
      { label: '办公电话', value: item.officePhone || '—' },
      { label: '邮箱', value: item.email || '—' },
      { label: 'QQ群', value: groups.join(' / ') || '—' },
    ]
    return {
      id: `counselor:${item.id}`,
      kind: 'counselor',
      category: 'contact',
      title: `${item.college} 辅导员 · ${item.name}`,
      subtitle: meta,
      meta,
      body: `${item.college} 辅导员 ${item.name} ${(item.names || []).join(' ')} ${item.officePhone} ${item.email || ''} QQ群 ${groups.join(' ')}`,
      snippetSource: '',
      href: '/contact?board=colleges',
      date: '',
      detail,
    }
  })
}

function teacherRecords() {
  return (teachers || []).map((item) => ({
    id: `teacher:${item.id}`,
    kind: 'teacher',
    category: 'contact',
    title: `${item.college} ${item.name}`,
    subtitle: [item.researchDirection, item.phone, item.email].filter(Boolean).join(' · '),
    meta: [item.researchDirection, item.phone, item.email].filter(Boolean).join(' · '),
    body: `${item.college} 导师 ${item.name} ${item.researchDirection || ''} ${item.phone || ''} ${item.email || ''}`,
    snippetSource: '',
    href: '/contact?board=teachers',
    date: '',
    detail: [
      { label: '学院', value: item.college },
      { label: '姓名', value: item.name },
      { label: '研究方向', value: item.researchDirection || '—' },
      { label: '电话', value: item.phone || '—' },
      { label: '邮箱', value: item.email || '—' },
    ],
  }))
}

function utilityRecords() {
  const out = []
  for (const campus of utilityCampuses || []) {
    for (const service of campus.services || []) {
      const details = service.details || []
      const actions = (service.actions || []).map((a) => a.label)
      out.push({
        id: `utility:${service.id}`,
        kind: 'utility',
        category: 'service',
        title: `${campus.campus} · ${service.title}`,
        subtitle: details[0] || '水电缴费',
        meta: details[0] || '水电缴费',
        body: `${campus.campus} 水电 缴费 充值 ${service.title} ${details.join(' ')}`,
        snippetSource: '',
        href: '/contact?board=services',
        date: '',
        detail: [
          { label: '校区', value: campus.campus },
          { label: '项目', value: service.title },
          { label: '说明', value: details.join('；') || '—' },
          { label: '操作', value: actions.join(' / ') || '—' },
        ],
      })
    }
  }
  return out
}

function expressRecords() {
  const out = []
  for (const item of expressServices || []) {
    const locations = item.locations || []
    out.push({
      id: `express:${item.id}`,
      kind: 'express',
      category: 'service',
      title: `${item.campus} 快递服务点`,
      subtitle: locations.join(' / '),
      meta: locations.join(' / '),
      body: `${item.campus} 快递 驿站 收件 取件 寄件 ${locations.join(' ')}`,
      snippetSource: '',
      href: '/contact?board=services',
      date: '',
      detail: [
        { label: '校区', value: item.campus },
        { label: '取件点', value: locations.join(' / ') || '—' },
      ],
    })
  }
  for (const item of graduationShipping || []) {
    const locations = item.locations || []
    const providers = [...(item.providers || []), ...(item.providersWithPhones || [])]
    const providerText = providers.map((p) => `${p.company} ${p.contact || ''} ${p.phone || ''}`).join(' ')
    out.push({
      id: `shipping:${item.id}`,
      kind: 'express',
      category: 'service',
      title: `${item.campus} 毕业生行李托运`,
      subtitle: [item.time, locations.join(' / ')].filter(Boolean).join(' · '),
      meta: [item.time, locations.join(' / ')].filter(Boolean).join(' · '),
      body: `${item.campus} 快递 托运 行李 邮政 顺丰 ${locations.join(' ')} ${providerText}`,
      snippetSource: '',
      href: '/contact?board=services',
      date: '',
      detail: [
        { label: '校区', value: item.campus },
        { label: '时间', value: item.time || '—' },
        { label: '地点', value: locations.join(' / ') || '—' },
        { label: '承运', value: providers.map((p) => `${p.company}${p.phone ? ` ${p.phone}` : ''}`).join(' / ') || '—' },
      ],
    })
  }
  return out
}

function groupRecords() {
  const out = []
  for (const category of groupCategories || []) {
    for (const group of category.groups || []) {
      out.push({
        id: `group:${group.id}`,
        kind: 'group',
        category: 'group',
        title: group.name,
        subtitle: `群号 ${group.number}`,
        meta: `群号 ${group.number}`,
        body: `${group.name} ${category.label} 群 QQ群 群号 ${group.number}`,
        snippetSource: '',
        href: '/contact?board=groups',
        date: '',
        detail: [
          { label: '群名', value: group.name },
          { label: '群号', value: group.number },
          { label: '类别', value: category.label },
        ],
      })
    }
  }
  return out
}

/** 全部可搜记录，模块加载时建一次 */
export const RECORDS = [
  ...entryRecords(),
  ...collegeRecords(),
  ...counselorRecords(),
  ...teacherRecords(),
  ...utilityRecords(),
  ...expressRecords(),
  ...groupRecords(),
].map((record) => ({
  ...record,
  // 统一小写，避免每次匹配都转换
  _title: String(record.title || '').toLowerCase(),
  _subtitle: String(record.subtitle || '').toLowerCase(),
  _body: String(record.body || '').toLowerCase(),
}))

/**
 * 拆查询：按标点与空白切段，每段必须连续出现才算命中
 * 「快递」只匹配真的写了「快递」的内容，不会因为分别出现「快」「递」就命中
 */
export function parseQuery(query) {
  const segments = String(query ?? '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
  return { segments, empty: segments.length === 0 }
}

/** 某一层是否包含某个查询段，返回层级分（越高越相关） */
function tierScore(field, segment, score) {
  if (!field) return 0
  return field.includes(segment) ? score : 0
}

/** 单段打分：标题等于 100 / 前缀 90 / 包含 80 / 副标题 60 / 正文 40 */
function scoreSegment(record, segment) {
  if (record._title === segment) return 100
  if (record._title.startsWith(segment)) return 90
  const inTitle = tierScore(record._title, segment, 80)
  if (inTitle) return inTitle
  const inSubtitle = tierScore(record._subtitle, segment, 60)
  if (inSubtitle) return inSubtitle
  return tierScore(record._body, segment, 40)
}

/** 多段取最低层，保证每个词都落在结果里 */
function scoreOf(record, segments) {
  let lowest = Infinity
  for (const segment of segments) {
    const score = scoreSegment(record, segment)
    if (!score) return 0
    lowest = Math.min(lowest, score)
  }
  return Number.isFinite(lowest) ? lowest : 0
}

/** 正文里第一个命中的位置，找不到返回 -1 */
function firstHit(text, segments) {
  const hay = String(text ?? '').toLowerCase()
  let best = -1
  for (const segment of segments) {
    const i = hay.indexOf(segment)
    if (i !== -1 && (best === -1 || i < best)) best = i
  }
  return best
}

/** 单行片段：以首个命中为轴截一段，前后补省略号 */
function excerpt(text, segments, pre = 22, post = 64) {
  const source = String(text ?? '')
  if (!source) return ''
  const hit = firstHit(source, segments)
  if (hit === -1) {
    const head = source.slice(0, pre + post)
    return head.length < source.length ? `${head}…` : head
  }
  const start = Math.max(0, hit - pre)
  const end = Math.min(source.length, hit + post)
  let body = source.slice(start, end).trim()
  // 从头截断时，尽量从一个标点之后开始，避免出现「…里来活动」这种半截词
  if (start > 0) {
    const boundary = body.slice(0, 14).search(/[，。；：、！？）】」』]/)
    if (boundary > 0) body = body.slice(boundary + 1).trim()
  }
  return `${start > 0 ? '…' : ''}${body}${end < source.length ? '…' : ''}`
}

function byDateDesc(a, b) {
  if (a.date && b.date) return b.date.localeCompare(a.date)
  if (a.date) return -1
  if (b.date) return 1
  return 0
}

/** 词条片段：命中在正文就截正文，只在摘要里命中就截摘要（否则读者看不出为什么相关） */
function entrySnippet(record, segments) {
  if (segments.some((segment) => record._body.includes(segment))) {
    return excerpt(record.snippetSource, segments)
  }
  if (segments.some((segment) => record._subtitle.includes(segment))) {
    return excerpt(record.subtitle, segments)
  }
  // 只在标题里命中时，正文给个开头，避免整行只有标题
  return excerpt(record.snippetSource, segments)
}

/**
 * 搜索并按分类分组
 * @returns {{ total: number, shown: number, truncated: boolean, groups: Array }}
 */
export function searchGroups(query) {
  const { segments, empty } = parseQuery(query)
  if (empty) return { total: 0, shown: 0, truncated: false, groups: [] }

  const matched = []
  for (const record of RECORDS) {
    const score = scoreOf(record, segments)
    if (!score) continue
    matched.push({
      id: record.id,
      kind: record.kind,
      category: record.category,
      title: record.title,
      meta: record.meta,
      href: record.href,
      date: record.date,
      detail: record.detail,
      // 只有词条给正文片段；联系人、服务、群聊用摘要行
      snippet: record.kind === 'entry' ? entrySnippet(record, segments) : '',
      score,
    })
  }

  const total = matched.length
  // 全局按分数排，同分按更新日期倒序，再封顶 60 条
  matched.sort((a, b) => b.score - a.score || byDateDesc(a, b) || a.title.localeCompare(b.title, 'zh-CN'))
  const capped = matched.slice(0, MAX_RESULTS)

  const buckets = new Map()
  for (const item of capped) {
    if (!buckets.has(item.category)) buckets.set(item.category, [])
    buckets.get(item.category).push(item)
  }

  const groups = []
  for (const category of CATEGORIES) {
    const items = buckets.get(category.id)
    if (!items || !items.length) continue
    groups.push({
      id: category.id,
      label: category.label,
      hint: category.hint,
      total: items.length,
      items,
    })
  }

  return {
    total,
    shown: capped.length,
    truncated: total > capped.length,
    groups,
  }
}

/** 某个分类在搜索结果里的条目（表格视图用） */
export function groupById(search, id) {
  return search.groups.find((group) => group.id === id) || null
}

export { categoryMeta }
