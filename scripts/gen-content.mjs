/**
 * 扫描 src/content/** 下的 Markdown 词条，生成 src/data/content.json
 *
 * 词条元信息全部来自 front-matter：
 *   title / slug / section / updatedAt / summary / links / files
 *
 * 统计口径：
 *   doc  —— Markdown 词条数量
 *   file —— front-matter 里 files 引用的文件（去重，且必须真实存在）
 *   link —— front-matter 里 links 的外链（去重）
 *
 * 更新时间优先用 front-matter 的 updatedAt，缺省时用 git 提交时间，
 * 再退到文件 mtime。
 *
 * 用法：node scripts/gen-content.mjs（npm run build 前自动执行）
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { marked } from 'marked'
import { categoryOfEntry } from '../src/search/categories.js'

const ROOT = process.cwd()
const CONTENT_DIR = path.join(ROOT, 'src/content')
const OUT_FILE = path.join(ROOT, 'src/data/content.json')

const BINARY_EXT = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
  'zip', 'rar', '7z', 'md', 'txt', 'csv', 'mp4', 'webm',
])

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

function rel(p) {
  return path.relative(ROOT, p).split(path.sep).join('/')
}

function gitTime(relPath) {
  try {
    const out = execSync(`git log -1 --format=%cI -- "${relPath}"`, {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    if (out) return out
  } catch {
    /* fallthrough */
  }
  try {
    return new Date(fs.statSync(path.join(ROOT, relPath)).mtimeMs).toISOString()
  } catch {
    return null
  }
}

function toISOString(value, fallbackRel) {
  if (value) {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime())) return d.toISOString()
  }
  return gitTime(fallbackRel)
}

function firstHeading(md) {
  const m = md.match(/^#\s+(.+)$/m)
  return m ? m[1].trim() : null
}

function excerptOf(md, max = 80) {
  const text = md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#+\s+/gm, '')
    .replace(/[*_>`~-]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > max ? text.slice(0, max) + '…' : text
}

/** 把 Markdown 剥成纯文本（不截断），供站内搜索做片段切片与高亮 */
function plainText(md) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#+\s*/gm, '')
    .replace(/[*_>`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** front-matter 里的 links 可能是数组、单个字符串，或逗号/换行分隔的字符串 */
function normalizeLinks(value) {
  if (!value) return []
  const raw = Array.isArray(value) ? value : String(value).split(/[\s,，]+/)
  const out = []
  for (const item of raw) {
    const url = typeof item === 'object' && item !== null ? item.url : item
    const text = String(url ?? '').trim()
    if (text) out.push(text)
  }
  return [...new Set(out)]
}

/** 正文里的链接：优先取 Markdown 的 [文字](url) 文字，其次裸 URL */
function bodyLinks(md) {
  // 去掉代码块和行内代码，避免把示例链接也算进去
  const text = md.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, ' ')
  const map = new Map()
  for (const m of text.matchAll(/\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)/g)) {
    map.set(m[2], (m[1] || m[2]).trim())
  }
  for (const m of text.matchAll(/https?:\/\/[^\s)\]<>"']+/g)) {
    const url = m[0].replace(/[.,;:]+$/, '')
    if (!map.has(url)) map.set(url, url)
  }
  return map
}

const mdFiles = walk(CONTENT_DIR).filter((f) => f.toLowerCase().endsWith('.md'))
const entries = []
const fileRefs = new Map()
const linkRefs = new Map()

for (const abs of mdFiles) {
  const relPath = rel(abs)
  let raw = fs.readFileSync(abs, 'utf8').replace(/^\uFEFF/, '')

  // 编辑器有时会在 --- 之前多出空行，这里容错一下
  if (/^\s+---/.test(raw)) {
    raw = raw.replace(/^\s+(?=---)/, '')
    console.warn(`[content] ${relPath} 开头有空行，已自动忽略（建议 --- 顶格写在第一行）`)
  }

  // 单个文件的 front-matter 写错时只跳过它，不让整次扫描失败
  let parsed
  try {
    parsed = matter(raw)
  } catch (error) {
    console.warn(`[content] front-matter 解析失败，已跳过 ${relPath}：${error.message}`)
    continue
  }
  const { data, content } = parsed

  // 没有用 --- 包起来的 front-matter 时，整段会被当成正文，这里提醒一下
  if (!raw.trimStart().startsWith('---')) {
    console.warn(`[content] 缺少 front-matter（应以 --- 开头）：${relPath}`)
  }

  if (!content.trim()) {
    console.warn(`[content] 正文为空：${relPath}`)
  }

  const slug = String(data.slug || path.basename(abs, '.md')).trim()
  const title = String(data.title || firstHeading(content) || slug)
  const section = String(data.section || '未分类')
  const updatedAt = toISOString(data.updatedAt, relPath)

  // front-matter + 正文里的链接都算
  const inBody = bodyLinks(content)
  const links = [...new Set([...normalizeLinks(data.links), ...inBody.keys()])]
  const files = [...new Set((Array.isArray(data.files) ? data.files : []).map(String))]

  for (const file of files) {
    const absFile = path.resolve(ROOT, file)
    if (!fs.existsSync(absFile)) {
      console.warn(`[content] 引用的文件不存在，已跳过：${file}（来自 ${relPath}）`)
      continue
    }
    const prev = fileRefs.get(file)
    // 同一个文件被多篇文章引用时，取最新的那篇的时间
    if (!prev || String(updatedAt || '') > String(prev.updatedAt || '')) {
      fileRefs.set(file, { path: file, from: slug, updatedAt })
    }
  }

  for (const url of links) {
    const prev = linkRefs.get(url)
    if (!prev || String(updatedAt || '') > String(prev.updatedAt || '')) {
      linkRefs.set(url, {
        url,
        from: slug,
        title: inBody.get(url) || url,
        updatedAt,
      })
    }
  }

  // 目录结构即归属：
  //   src/content/more/scams.md              -> module=more,  submodule=null
  //   src/content/college/campus/intro.md    -> module=college, submodule=campus
  const parts = relPath.replace(/^src\/content\//, '').split('/')
  const moduleName = parts[0] || 'root'
  const submoduleName = parts.length > 2 ? parts[1] : null

  // 搜索分类：front-matter 的 category 优先，其次按目录，认不出来归「其他」
  const { id: category, warn: categoryWarn } = categoryOfEntry({
    module: moduleName,
    submodule: submoduleName,
    declared: data.category,
  })
  if (categoryWarn) console.warn(`[content] ${relPath}：${categoryWarn}`)

  entries.push({
    type: 'doc',
    slug,
    title,
    section,
    module: moduleName,
    submodule: submoduleName,
    category,
    summary: String(data.summary || excerptOf(content)),
    text: plainText(content),
    updatedAt,
    links,
    files,
    path: relPath,
    href: `/wiki/${slug}`,
    // 图片懒加载，减少长文章的初次渲染压力
    html: marked
      .parse(content, { async: false })
      .replace(/<img\s/g, '<img loading="lazy" decoding="async" '),
  })
}

// slug 重复会导致详情页串篇，直接中止构建
const slugMap = new Map()
const duplicates = []
for (const entry of entries) {
  const previous = slugMap.get(entry.slug)
  if (previous) duplicates.push([previous, entry.path, entry.slug])
  else slugMap.set(entry.slug, entry.path)
}
if (duplicates.length) {
  for (const [first, second, slug] of duplicates) {
    console.error(`[content] slug 重复：${slug}\n  - ${first}\n  - ${second}`)
  }
  throw new Error(`slug 重复 ${duplicates.length} 处，请先改成唯一 slug`)
}

// src/content 下直接放着的二进制附件也算文件
for (const abs of walk(CONTENT_DIR)) {
  const relPath = rel(abs)
  const ext = path.extname(relPath).slice(1).toLowerCase()
  if (!BINARY_EXT.has(ext) || ext === 'md') continue
  if (!fileRefs.has(relPath)) fileRefs.set(relPath, { path: relPath, from: 'content', updatedAt: null })
}

// 文件的可打开地址：
//   public/xxx      -> /xxx（站点直接访问）
//   其他仓库路径    -> GitHub 页面（图片/PDF 可直接预览，也能下载）
const REPO_URL = process.env.CONTENT_REPO || 'https://github.com/SCUTWiki/SCUTWiki'
const REPO_BRANCH = process.env.CONTENT_BRANCH || 'dev'

function fileUrl(p) {
  if (p.startsWith('public/')) return '/' + p.slice('public/'.length)
  return `${REPO_URL}/blob/${REPO_BRANCH}/${p}`
}

const files = [...fileRefs.values()].map((item) => ({
  type: 'file',
  title: path.basename(item.path),
  path: item.path,
  ext: path.extname(item.path).slice(1).toLowerCase(),
  size: fs.existsSync(path.join(ROOT, item.path)) ? fs.statSync(path.join(ROOT, item.path)).size : 0,
  from: item.from,
  url: fileUrl(item.path),
  updatedAt: gitTime(item.path) || item.updatedAt || null,
}))

const links = [...linkRefs.values()].map((item) => ({
  type: 'link',
  title: item.title || item.url,
  url: item.url,
  host: (() => {
    try {
      return new URL(item.url).hostname.replace(/^www\./, '')
    } catch {
      return ''
    }
  })(),
  path: `content:${item.from}`,
  from: item.from,
  updatedAt: item.updatedAt || null,
}))

const fileTypes = {}
for (const f of files) fileTypes[f.ext] = (fileTypes[f.ext] || 0) + 1

const byTime = (a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''))
const sortedEntries = [...entries].sort(byTime)

const payload = {
  generatedAt: new Date().toISOString(),
  counts: { doc: entries.length, file: files.length, link: links.length },
  fileTypes,
  entries: sortedEntries,
  files: files.sort(byTime),
  links: links.sort(byTime),
  recent: [...sortedEntries, ...files, ...links].sort(byTime).slice(0, 10),
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
fs.writeFileSync(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8')

console.log(
  `[content] docs=${payload.counts.doc} files=${payload.counts.file} links=${payload.counts.link} -> src/data/content.json`,
)

// 分类分布：跑一次就能看出有没有漏归类或归错类
const byCategory = {}
for (const entry of entries) byCategory[entry.category] = (byCategory[entry.category] || 0) + 1
console.log(
  '[content] 分类：' +
    Object.entries(byCategory)
      .map(([id, n]) => `${id}=${n}`)
      .join(' '),
)
