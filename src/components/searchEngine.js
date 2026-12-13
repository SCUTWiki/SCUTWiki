/**
 * 站内词条搜索：匹配、命中聚类、片段切片与逐字高亮分段
 *
 * 第一批只搜 Markdown 词条（content.json 的 entries）。
 * 召回规则：查询的有效单元必须全部被条目覆盖才算命中——中文按逐字，
 * 英文按连续整词；单个拉丁字母、数字、标点不参与匹配与高亮。
 * 同一篇内相隔较远的命中会拆成多条结果，挨得近的合并为一个片段。
 * 标题命中的条目不附正文片段。
 */

/** 归一化：小写、去空白（中文不受影响） */
function norm(s) {
  return String(s ?? '').toLowerCase().replace(/\s+/g, '')
}

const isCjk = (ch) => /[一-龥]/.test(ch)
const isAlnum = (ch) => /[a-z0-9]/.test(ch)

/**
 * 解析查询为有效匹配单元：
 *   chars —— 中文单字集合；words —— 连续英文/数字串（含单个字母、数字）
 *   phrases —— 按标点/空白切开的连续整段，高亮时只标整段连续出现的位置
 * 仅忽略标点与空白；字母、数字同样参与全覆盖判定，有一个单元查不到就判无结果。
 */
export function parseUnits(query) {
  const q = norm(query)
  const chars = new Set()
  const words = []
  let buf = ''

  const flushWord = () => {
    if (buf) words.push(buf)
    buf = ''
  }

  for (const ch of q) {
    if (isAlnum(ch)) {
      buf += ch
    } else {
      flushWord()
      if (isCjk(ch)) chars.add(ch)
      // 标点、符号在此忽略
    }
  }
  flushWord()
  // 长词优先，高亮时先匹配长的整词
  words.sort((a, b) => b.length - a.length)

  // 高亮用的连续整段：只在标点、空白处断开，中文不拆字
  const phrases = String(query ?? '')
    .split(/[^\p{L}\p{N}]+/u)
    .map((part) => part.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  return { chars, words, phrases }
}

/** 条目文本是否覆盖了查询的全部有效单元 */
function covers(text, units) {
  const t = norm(text)
  for (const c of units.chars) if (!t.includes(c)) return false
  for (const w of units.words) if (!t.includes(w)) return false
  return true
}

/** 正文里所有命中位置（中文字下标 + 英文整词起始下标），按升序返回 */
function anchorPositions(text, units) {
  const lower = String(text ?? '').toLowerCase()
  const positions = []
  for (let i = 0; i < lower.length; i += 1) {
    if (units.chars.has(lower[i])) positions.push(i)
  }
  for (const w of units.words) {
    let from = 0
    for (;;) {
      const i = lower.indexOf(w, from)
      if (i === -1) break
      positions.push(i)
      from = i + w.length
    }
  }
  return positions.sort((a, b) => a - b)
}

/** 按间距把命中位置聚成若干簇：间距 <= gap 视为同一片段，否则拆条 */
function cluster(positions, gap = 60) {
  const groups = []
  let cur = []
  let last = -Infinity
  for (const p of positions) {
    if (cur.length === 0 || p - last <= gap) cur.push(p)
    else {
      groups.push(cur)
      cur = [p]
    }
    last = p
  }
  if (cur.length) groups.push(cur)
  return groups
}

const PRE_CHARS = 36
const POST_CHARS = 90
const MAX_SNIPPETS_PER_ENTRY = 3
const MAX_RESULTS = 60

/** 以命中簇中心为轴截取一段上下文，返回片段文本与是否需要前后省略号 */
function snippetAt(text, center) {
  const start = Math.max(0, center - PRE_CHARS)
  const end = Math.min(text.length, center + POST_CHARS)
  return {
    text: text.slice(start, end),
    lead: start > 0,
    tail: end < text.length,
  }
}

/**
 * 把原文按「连续整段命中」切成分段：{ text, hit }，只在整段连续出现处命中。
 * 例如查“食堂”时只标“食堂”（以及“食堂”二字相连的位置），
 * “第二饭堂”“小食街”这类只含单个字的地方不再命中。
 */
export function splitSegments(text, units) {
  const source = String(text ?? '')
  const phrases = (units.phrases || []).filter(Boolean)
  if (!phrases.length) return [{ text: source, hit: false }]

  const lower = source.toLowerCase()
  const segs = []
  let buf = ''
  let i = 0

  const flush = () => {
    if (buf) segs.push({ text: buf, hit: false })
    buf = ''
  }

  while (i < source.length) {
    const hitPhrase = phrases.find((phrase) => lower.startsWith(phrase.toLowerCase(), i))
    if (hitPhrase) {
      flush()
      segs.push({ text: source.slice(i, i + hitPhrase.length), hit: true })
      i += hitPhrase.length
      continue
    }
    buf += source[i]
    i += 1
  }
  flush()
  return segs
}

/** 不参与高亮注入的标签（代码块、链接、脚本、已生成的 mark 等） */
const HIGHLIGHT_SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'A', 'BUTTON', 'MARK'])

/**
 * 在根元素的文本节点内包裹命中单元为 <mark class="pg-hit">，返回首个命中元素。
 * 只改写文本节点，不触碰 HTML 标签结构；重复调用会先还原旧高亮。
 */
export function highlightElement(root, units) {
  if (!root) return null

  // 还原上一轮注入的高亮，避免重复包裹
  root.querySelectorAll('mark.pg-hit').forEach((mark) => {
    const text = document.createTextNode(mark.textContent)
    mark.replaceWith(text)
  })

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement
      if (!parent || HIGHLIGHT_SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT
      return node.nodeValue && node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    },
  })

  const textNodes = []
  let current = walker.nextNode()
  while (current) {
    textNodes.push(current)
    current = walker.nextNode()
  }

  let firstMark = null
  for (const node of textNodes) {
    const segments = splitSegments(node.nodeValue, units)
    if (!segments.some((seg) => seg.hit)) continue

    const fragment = document.createDocumentFragment()
    for (const seg of segments) {
      if (seg.hit) {
        const mark = document.createElement('mark')
        mark.className = 'pg-hit'
        mark.textContent = seg.text
        fragment.appendChild(mark)
        if (!firstMark) firstMark = mark
      } else {
        fragment.appendChild(document.createTextNode(seg.text))
      }
    }
    node.replaceWith(fragment)
  }
  return firstMark
}

/** 模块英文目录 -> 中文标签（缺省回退原目录名） */
const MODULE_LABEL = {
  college: '大学主模块',
  faculty: '学院模块',
  organization: '组织模块',
  more: '其他模块',
  opensource: '开源模块',
  contact: '联系模块',
}

/** 子模块英文目录 -> 中文标签 */
const SUB_LABEL = {
  campus: '校园',
  study: '学习',
  life: '生活',
  school: '校级组织',
  college: '院级组织',
  clubs: '社团',
  dangers: '常见风险',
  maxims: '箴言',
}

/** 拼出现有层级的面包屑：模块 -> 子板块（缺哪级就不补占位） */
export function buildPath(entry) {
  const path = []
  if (entry.section) path.push(entry.section)
  if (entry.submodule) path.push(SUB_LABEL[entry.submodule] || entry.submodule)
  else if (entry.module && entry.module !== 'root') {
    path.push(MODULE_LABEL[entry.module] || entry.module)
  }
  return [...new Set(path)]
}

/**
 * 搜索词条，返回扁平化结果条目：
 * { id, href, title, date, path, titleSegments, snippet, score }
 * snippet 为 null 表示标题命中，不展示正文片段。
 */
export function searchEntries(entries, query) {
  const units = parseUnits(query)
  if (units.chars.size === 0 && units.words.length === 0) return []

  const results = []
  for (const entry of entries) {
    const body = entry.text || ''
    const merged = `${entry.title} ${entry.summary} ${body}`
    // 召回：查询的有效单元必须在标题/摘要/正文合并文本里全部出现
    if (!covers(merged, units)) continue

    const titleCovers = covers(entry.title, units)
    const summaryCovers = covers(entry.summary, units)
    const anchors = anchorPositions(body, units)
    const clusters = cluster(anchors)

    const score = anchors.length + (titleCovers ? 50 : 0) + (summaryCovers ? 10 : 0)

    // 标题覆盖全部单元：单独一条，不带正文片段
    if (titleCovers) {
      results.push({
        id: `${entry.slug}#title`,
        href: entry.href,
        title: entry.title,
        date: entry.updatedAt,
        path: buildPath(entry),
        titleSegments: splitSegments(entry.title, units),
        snippet: null,
        score: score + 1000,
      })
    }

    // 正文命中：每簇一条远距片段结果（每篇限几条）
    clusters.slice(0, MAX_SNIPPETS_PER_ENTRY).forEach((group, i) => {
      const center = group[Math.floor(group.length / 2)]
      const snip = snippetAt(body, center)
      results.push({
        id: `${entry.slug}#body-${i}`,
        href: entry.href,
        title: entry.title,
        date: entry.updatedAt,
        path: buildPath(entry),
        titleSegments: splitSegments(entry.title, units),
        snippet: {
          segments: splitSegments(snip.text, units),
          lead: snip.lead,
          tail: snip.tail,
        },
        score,
      })
    })

    // 只在摘要覆盖、正文没聚出片段时，用摘要兜底一条
    if (summaryCovers && clusters.length === 0) {
      results.push({
        id: `${entry.slug}#summary`,
        href: entry.href,
        title: entry.title,
        date: entry.updatedAt,
        path: buildPath(entry),
        titleSegments: splitSegments(entry.title, units),
        snippet: {
          segments: splitSegments(entry.summary, units),
          lead: false,
          tail: false,
        },
        score,
      })
    }
  }

  results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'zh-CN'))
  return results.slice(0, MAX_RESULTS)
}
