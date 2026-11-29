# 词条 Markdown 写法

词条放在 `src/content/<模块>/<分模块>/<文件名>.md`，文件由 `scripts/gen-content.mjs` 在构建时扫描，渲染成 `/wiki/<slug>` 页面。

## 一、最短模板（直接复制改）

```markdown
---
title: 标题写在这里
slug: unique-slug
section: 其他模块
updatedAt: 2026-11-30
summary: 一句话摘要，列表里会显示。
links:
  - https://example.com
files:
  - public/files/example.pdf
---

## 第一个小标题

正文段落。段落之间要空一行。

### 更小的标题

- 列表项一
- 列表项二

![图片说明](/files/example.png)
```

## 二、三条硬规则

### 1. `---` 必须是文件第一行

```markdown
                                        ← 空行
---                                     ← 这样 front-matter 不生效
title: xxx
```

编辑器有时会在开头留空行。现在扫描器会自动忽略并打印提示，但最好自己删掉。

### 2. 标题要写 `#`

只有写了 `#` 才是标题，否则就是普通文字：

| 写法 | 效果 |
|---|---|
| `## 一、软件方向` | 二级标题 ✅ |
| `一、软件方向` | 普通段落 ❌ |
| `**一、软件方向**` | 加粗文字，不是标题 ❌ |

层级：`#` 是文章大标题（一般不用，页面标题已经取了 `title`），`##` 是章节，`###` 是小节。

### 3. 列表和段落之间要空行

```markdown
正文段落
- 列表项           ← 紧贴上一行，可能被并进同一段
```

正确：

```markdown
正文段落

- 列表项
- 列表项
```

## 三、常见错误对照

| 错误写法 | 结果 | 正确写法 |
|---|---|---|
| `---` 前有空行 | front-matter 不生效，标题变文件名 | `---` 顶格第一行 |
| `summary:摘要` | 冒号后没空格，字段丢失 | `summary: 摘要` |
| `links: [文字](https://x)` | YAML 解析失败 | `links:` 换行写 `- https://x` |
| `files:` 缩进错位 | 解析失败 | `- public/files/x.pdf` 缩进两格 |
| `！！！标题` | 普通文字 | `## 标题` |
| 图片写 `../../public/files/a.jpg` | 页面 404 | `/files/a.jpg` |
| slug 重复 | 详情页取到第一篇 | slug 全站唯一 |

## 四、图片和附件

图片放 `public/files/`，正文用绝对路径：

```markdown
![说明](/files/图片名.jpg)
```

附件登记在 front-matter：

```yaml
files:
  - public/files/文档.pdf
```

文章页底部会自动出现「附件」区块，可以直接点开。

## 五、改完怎么生效

- `npm run dev` 时保存 md，会自动重新扫描并刷新页面
- 构建时 `prebuild` 会自动扫描
- 手动重扫：`npm run content:scan`

扫描器会在终端提示这些问题：front-matter 缺失、YAML 写错、正文为空、引用的文件不存在、开头多余空行。
