import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import matter from 'gray-matter'
import type { ContentScan, ResolvedDocsConfig, RouteRecord, SearchDoc } from './types'
import { createSlugger } from './slug'

const MD_EXT = /\.md$/i
const TSX_EXT = /\.tsx$/i
const ENTRY_ID = /^\s{2,}id:\s*['"]([\w-]+)['"]/
/**
 * 条目的 id 之后应当能看到 DocEntry 的其他字段。demo 代码里也常出现 `id: 'like'` 这类
 * 写法（播放器自定义按钮、表格行数据、高亮器配置），只认 id 会把它们误当成组件条目，
 * 生成一堆空路由，因此要求后续 12 行内出现 group / desc / demo / props / more 之一。
 * An entry should declare other DocEntry fields right after its id. Demo code often contains
 * `id: 'like'` too (player custom controls, table rows, highlighter config), and taking every id
 * would create empty routes, so require one of group / desc / demo / props / more within the next
 * twelve non-empty lines.
 */
const ENTRY_FIELD = /^\s*(?:group|desc|demo|props|more):/
const ENTRY_LOOKAHEAD = 12

const walk = (dir: string, result: string[] = []): string[] => {
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name)
    if (statSync(full).isDirectory()) walk(full, result)
    else result.push(full)
  }
  return result
}

const normalizeRoute = (path: string): string => {
  const normalized = `/${path}`.replace(/\/+/g, '/').replace(/\/$/, '')
  return normalized || '/'
}

const humanize = (id: string): string =>
  id
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

const stripMarkdown = (input: string): string =>
  input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[#>*`_~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const firstHeading = (raw: string): string | undefined => {
  const match = raw.match(/^#\s+(.+)$/m)
  return match ? stripMarkdown(match[1]) : undefined
}

/** 把文件路径转换成站点根相对路径，供动态 import 使用 */
const toSiteRelative = (config: ResolvedDocsConfig, file: string): string =>
  `/${relative(config.root, file).split(sep).join('/')}`

/**
 * 语言根目录的 index 是首页，其余 index 归到所在目录，例如 guide/index.md -> /guide，
 * 避免所有章节首页都被映射成站点根路由。
 * The locale root index is the home page; nested index files map to their own directory.
 */
const resolveRoutePath = (localeBase: string, relativePath: string): string => {
  const withoutIndex = relativePath === 'index' ? '' : relativePath.replace(/\/index$/i, '')
  return normalizeRoute(`${localeBase}${withoutIndex}`)
}

/** 组件条目里参与搜索的 props 行 / Prop rows that take part in the search index */
export interface IndexedProp {
  name: string
  type?: string
  zh?: string
  en?: string
}

/** 从组件数据文件里扫出的条目：id、本地化名称与 props / Entry scanned from a data file */
export interface IndexedComponent {
  id: string
  /** 条目分组，侧栏据此收成子分类 / Entry group, used by the sidebar for sub-categories */
  group?: string
  name?: { zh?: string; en?: string }
  /** 条目简介，进搜索索引 / Entry description, fed into the search index */
  desc?: { zh?: string; en?: string }
  props: IndexedProp[]
}

/**
 * 把字符串字面量的内容替换成空格（长度与换行保持不变），这样可以在「代码结构」上做匹配，
 * 不会被 demo 代码字符串里长得一样的键骗到。索引与原文一一对应。
 *
 * Blank string literal contents (same length, newlines kept) so structure can be matched without
 * being fooled by look-alike keys inside demo code. Indices stay aligned with the original.
 */
const maskStrings = (source: string): string => {
  const chars = source.split('')
  let quote = ''
  for (let index = 0; index < chars.length; index += 1) {
    const char = chars[index]
    if (quote) {
      if (char === '\\') {
        // 保留被转义的换行符，否则掩码会比原文少一行，行号与偏移全部错位
        // Keep escaped newlines; blanking them would make the mask one line shorter than the
        // original and shift every following offset
        chars[index] = ' '
        const next = index + 1
        if (next < chars.length) {
          if (chars[next] !== '\n') chars[next] = ' '
          index = next
        }
        continue
      }
      if (char === quote) quote = ''
      if (char !== '\n') chars[index] = ' '
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      chars[index] = ' '
    }
  }
  return chars.join('')
}

/** 读取形如 `key: 'value'` 或 `key: "value"` 的字符串字段 / Read a `key: 'value'` style field */
const readString = (source: string, key: string): string | undefined => {
  const match = source.match(
    new RegExp(`\\b${key}:\\s*(?:'((?:[^'\\\\]|\\\\.)*)'|"((?:[^"\\\\]|\\\\.)*)")`),
  )
  if (!match) return undefined
  return match[1] ?? match[2]
}

/** 匹配位置所在行的缩进 / Leading indent of the line holding the match */
const lineIndent = (source: string, index: number): string => {
  const start = source.lastIndexOf('\n', index - 1) + 1
  return /^[ \t]*/.exec(source.slice(start, index + 1))?.[0] ?? ''
}

/** 读取 `desc: { zh: '…', en: '…' }` 这类本地化对象 / Read a `{ zh, en }` object */
const readLocalized = (
  source: string,
  key: string,
  masked = maskStrings(source),
  indent?: string,
): { zh?: string; en?: string } | undefined => {
  const pattern = new RegExp(`\\b${key}:\\s*\\{`, 'g')
  let match: RegExpExecArray | null
  while ((match = pattern.exec(masked))) {
    // 传了缩进就只认顶层字段：props / demo 里同名的本地化对象缩进更深
    // With an indent only top-level fields match: same-named localized objects inside props or
    // demos sit deeper in the source
    if (indent !== undefined && lineIndent(masked, match.index) !== indent) continue
    const open = match.index + match[0].length - 1
    let depth = 0
    let close = -1
    for (let index = open; index < masked.length; index += 1) {
      const char = masked[index]
      if (char === '{') depth += 1
      else if (char === '}') {
        depth -= 1
        if (depth === 0) {
          close = index
          break
        }
      }
    }
    if (close < 0) return undefined
    // 说明文案里可能出现 `{ name, src, lrc? }` 这类花括号，已由掩码排除，按原文取值
    // Descriptions may contain braces such as `{ name, src, lrc? }`; the mask keeps them out of the
    // boundary scan, values are still read from the original text
    const body = source.slice(open + 1, close)
    const zh = readString(body, 'zh')
    const en = readString(body, 'en')
    if (zh || en) return { zh, en }
  }
  return undefined
}

/** 按方括号配对截取数组，跳过字符串里的括号 / Slice a balanced array, skipping brackets in strings */
const sliceBalancedArray = (source: string, openIndex: number): string => {
  let depth = 0
  let quote = ''
  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      continue
    }
    if (char === '[') depth += 1
    else if (char === ']') {
      depth -= 1
      if (depth === 0) return source.slice(openIndex, index + 1)
    }
  }
  return ''
}

/** 把 `[{…}, {…}]` 拆成顶层对象字符串 / Split `[{…}, {…}]` into top-level objects */
const splitTopLevelObjects = (source: string): string[] => {
  const parts: string[] = []
  let depth = 0
  let start = -1
  let quote = ''
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      continue
    }
    if (char === '{') {
      if (depth === 0) start = index
      depth += 1
    } else if (char === '}') {
      depth -= 1
      if (depth === 0 && start >= 0) {
        parts.push(source.slice(start, index + 1))
        start = -1
      }
    }
  }
  return parts
}

/** 解析 `props` 数组文本 / Parse the text of a `props` array */
const parsePropsArray = (array: string): IndexedProp[] => {
  const props: IndexedProp[] = []
  for (const object of splitTopLevelObjects(array)) {
    const name = readString(object, 'name')
    if (!name) continue
    const desc = readLocalized(object, 'desc', maskStrings(object))
    const type = readString(object, 'type')
    props.push({
      name,
      ...(type ? { type } : {}),
      ...(desc?.zh ? { zh: desc.zh } : {}),
      ...(desc?.en ? { en: desc.en } : {}),
    })
  }
  return props
}

/**
 * 扫描一个组件数据文件，拿到 id、本地化名称与 props。
 * 条目只认「id 行后面跟着 group / desc / demo / props / more」的形态；props 块按行首缩进识别，
 * 再用方括号配对截取，因此 demo 代码字符串里的同名键不会混进来。
 *
 * Scan a component data file for ids, localized names and props. An entry is an `id:` line followed
 * by group / desc / demo / props / more; props blocks are found by their indentation and sliced by
 * bracket pairing, so look-alike keys inside demo code stay out.
 */
const scanComponentEntries = (file: string): IndexedComponent[] => {
  const source = readFileSync(file, 'utf-8')
  const lines = source.split('\n')
  const maskedLines = maskStrings(source).split('\n')
  const offsets: number[] = []
  let cursor = 0
  for (const line of lines) {
    offsets.push(cursor)
    cursor += line.length + 1
  }

  const entries = new Map<string, IndexedComponent>()
  let current: IndexedComponent | undefined
  // 条目对象的 `id` 与 `group` 同缩进；demo / 嵌套对象里的 `id` 缩进更深，不能当成条目边界
  // Entry objects keep `id` and `group` at the same indent; ids inside demos / nested objects are
  // deeper and must not be treated as entry boundaries
  let entryIndent: string | undefined

  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(ENTRY_ID)
    const idIndent = /^[ \t]*/.exec(lines[index])?.[0] ?? ''
    if (match && (entryIndent === undefined || idIndent === entryIndent) && !entries.has(match[1])) {
      let seen = 0
      let hasField = false
      for (let next = index + 1; next < lines.length && seen < ENTRY_LOOKAHEAD; next += 1) {
        if (!lines[next].trim()) continue
        seen += 1
        if (ENTRY_FIELD.test(lines[next])) {
          hasField = true
          break
        }
      }
      if (hasField) {
        entryIndent ??= idIndent
        const entry: IndexedComponent = { id: match[1], props: [] }
        // 先按下一个条目切出边界，再读字段：否则省略 group / desc 的条目会读到下一个条目的值
        // Bound the entry by the next id before reading fields, otherwise an entry that omits
        // group / desc would inherit the next entry's value
        let boundary = Math.min(lines.length, index + 24)
        for (let next = index + 1; next < boundary; next += 1) {
          if (
            ENTRY_ID.test(lines[next]) &&
            (/^[ \t]*/.exec(lines[next])?.[0] ?? '') === idIndent
          ) {
            boundary = next
            break
          }
        }
        // 名称紧跟在 id / group 之后，取邻近若干行即可，不必切出整个条目
        // The name sits right after id / group, so a few neighbouring lines are enough
        const headEnd = Math.min(boundary, index + 6)
        const near = lines.slice(index, headEnd).join('\n')
        const nearMasked = maskedLines.slice(index, headEnd).join('\n')
        const group = readString(near, 'group')
        if (group) entry.group = group
        const localizedName = readLocalized(near, 'name', nearMasked)
        if (localizedName) entry.name = localizedName
        else {
          const plainName = readString(near, 'name')
          if (plainName) entry.name = { en: plainName }
        }
        // 简介可能跨多行，窗口延到下一个条目之前再读，避免被 6 行截断；
        // 只认与 id 同缩进的 desc，避免把 props / demos 里的属性说明当成简介
        // The description may wrap several lines, so read up to the next entry instead of 6 lines.
        // Only a desc indented like the id counts, so prop descriptions inside props / demos are
        // not mistaken for the entry description
        const entrySource = lines.slice(index, boundary).join('\n')
        const entryMasked = maskedLines.slice(index, boundary).join('\n')
        const localizedDesc = readLocalized(entrySource, 'desc', entryMasked, idIndent)
        if (localizedDesc) entry.desc = localizedDesc
        entries.set(match[1], entry)
        current = entry
        continue
      }
    }

    // props 块：只认掩码后的结构，demo 代码字符串里的 `props: [` 不会被当真
    // Props block: matched on the masked structure, so `props: [` inside demo code is ignored
    const propsMatch = /^\s{2,8}props:\s*\[/.exec(maskedLines[index])
    if (!propsMatch || !current) continue
    const open = offsets[index] + lines[index].indexOf('[')
    const array = sliceBalancedArray(source, open)
    if (!array) continue
    current.props = parsePropsArray(array)
    current = undefined
  }

  return [...entries.values()]
}

/**
 * 把页面按二级到四级标题切成搜索条目，命中后可以直接跳到对应锚点。
 * VitePress 的本地搜索同样按小节建索引，这里保持一致的粒度。
 * Split a page into search entries by h2–h4 headings so results can jump to an anchor.
 */
const SECTION_HEADING = /^(#{2,4})\s+(.+?)\s*#*\s*$/
const SEARCH_TEXT_LIMIT = 3000

const headingText = (raw: string): string =>
  raw
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .trim()

/**
 * 页面文件导出的标题：`.tsx` 页面没有 frontmatter，用 `export const title = '设计变量'` 声明标题。
 * `.tsx` pages have no frontmatter, so they declare their title with `export const title`.
 * 引号内允许转义字符，结束引号按字面量规则识别，`'What\'s new'` 不会被截断。
 * Escapes are allowed inside the literal, so `'What\'s new'` is not truncated at the quote.
 */
const PAGE_TITLE_EXPORT =
  /^\s*export\s+const\s+title\s*=\s*(?:'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`)/m

/**
 * 收集注释区间（跳过字符串字面量与正则字面量），用来忽略注释里长得一样的声明。
 * Collect comment ranges (skipping string and regex literals) so declarations inside comments
 * are ignored.
 */
const REGEX_PRECEDERS = /[(,=:[!&|?{};+\-*%<>~^]$/
const commentRanges = (source: string): Array<[number, number]> => {
  const ranges: Array<[number, number]> = []
  let quote = ''
  // 正则字面量只能靠前一个有效字符判断：赋值、逗号、括号之后才可能是正则
  // A regex literal is only recognisable by the previous significant character: after an
  // assignment, comma or bracket it can start one
  let lastSignificant = ';'
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === "'" || char === '"' || char === '`') {
      quote = char
      continue
    }
    if (char === '/' && source[index + 1] === '/') {
      const end = source.indexOf('\n', index)
      const stop = end < 0 ? source.length : end
      ranges.push([index, stop])
      index = stop
      lastSignificant = ';'
      continue
    }
    if (char === '/' && source[index + 1] === '*') {
      const end = source.indexOf('*/', index + 2)
      const stop = end < 0 ? source.length : end + 2
      ranges.push([index, stop])
      index = stop
      lastSignificant = ';'
      continue
    }
    if (char === '/' && REGEX_PRECEDERS.test(lastSignificant)) {
      // 跳过正则字面量，字符类 `[/*]` 里的 `/*` 不能被当成块注释起点
      // Skip the regex literal so a `/*` inside a character class such as `[/*]` is not taken
      // for the start of a block comment
      let inClass = false
      for (index += 1; index < source.length; index += 1) {
        const next = source[index]
        if (next === '\\') index += 1
        else if (next === '[') inClass = true
        else if (next === ']') inClass = false
        else if (next === '/' && !inClass) break
        else if (next === '\n') break
      }
      lastSignificant = '/'
      continue
    }
    if (!/\s/.test(char)) lastSignificant = char
  }
  return ranges
}

/** 解码字符串字面量里的转义序列 / Decode the escape sequences of a string literal */
const decodeLiteral = (value: string): string =>
  value.replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, (_match, escape: string) => {
    if (escape.length > 1) return String.fromCharCode(Number.parseInt(escape.slice(1), 16))
    switch (escape) {
      case 'n':
        return '\n'
      case 't':
        return '\t'
      case 'r':
        return '\r'
      default:
        return escape
    }
  })

const readPageTitle = (source: string): string | undefined => {
  const comments = commentRanges(source)
  // 注释里的 `export const title = …` 不算真正的导出，跳过继续找
  // An `export const title = …` inside a comment is not a real export, so keep looking
  const pattern = new RegExp(PAGE_TITLE_EXPORT.source, 'gm')
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source))) {
    const start = match.index
    if (comments.some(([from, to]) => start >= from && start < to)) continue
    return decodeLiteral(match[1] ?? match[2] ?? match[3])
  }
  return undefined
}

const indexSections = (
  path: string,
  localeKey: string,
  pageTitle: string,
  body: string,
): SearchDoc[] => {
  const sections: { title: string; anchor?: string; lines: string[] }[] = []
  let current: { title: string; anchor?: string; lines: string[] } = {
    title: pageTitle,
    lines: [],
  }
  let slugIndex = 0
  const slug = createSlugger()

  for (const line of body.split(/\r?\n/)) {
    const match = SECTION_HEADING.exec(line)
    if (!match) {
      current.lines.push(line)
      continue
    }
    sections.push(current)
    const text = headingText(match[2])
    current = { title: text || pageTitle, anchor: slug(text, slugIndex), lines: [] }
    slugIndex += 1
  }
  sections.push(current)

  return sections.flatMap(section => {
    const text = stripMarkdown(section.lines.join('\n')).slice(0, SEARCH_TEXT_LIMIT)
    // 第一个标题前没有正文时，不单独生成页面级条目
    if (!text && section.anchor) return []
    return [
      {
        id: `${localeKey}:${section.anchor ? `${path}#${section.anchor}` : path}`,
        path: section.anchor ? `${path}#${section.anchor}` : path,
        locale: localeKey,
        title: section.title,
        titles: section.anchor ? `${pageTitle} > ${section.title}` : pageTitle,
        text,
      },
    ]
  })
}

/**
 * 扫描内容目录与组件数据目录，产出路由清单与开发期搜索文档。
 * 约定：
 * - content/<locale.dir>/**.md            -> layout: doc（可被 frontmatter 覆盖）
 * - content/<locale.dir>/**.tsx           -> layout: page
 * - <dataDir>/**.tsx 中 `id: 'xxx'` 的条目 -> layout: component，路由 routePrefix/xxx
 */
export const scanContent = (config: ResolvedDocsConfig): ContentScan => {
  const routes: RouteRecord[] = []
  const searchDocs: SearchDoc[] = []

  for (const locale of config.locales) {
    if (!existsSync(locale.absDir)) continue
    const files = walk(locale.absDir).sort()

    for (const file of files) {
      const rel = relative(locale.absDir, file).split(sep).join('/')
      const isMarkdown = MD_EXT.test(rel)
      const isPage = TSX_EXT.test(rel)
      if (!isMarkdown && !isPage) continue

      const withoutExt = rel.replace(MD_EXT, '').replace(TSX_EXT, '')
      const path = resolveRoutePath(locale.base, withoutExt)
      const source = readFileSync(file, 'utf-8')
      const frontmatter = isMarkdown ? matter(source).data : {}
      const layout = (frontmatter.layout as RouteRecord['layout']) ?? (isPage ? 'page' : 'doc')
      // 首页没有 frontmatter 时（.tsx 页面）用站点标题，避免标题变成「Index」
      // Without frontmatter (a .tsx page) the home route falls back to the site title, not "Index"
      const fallbackTitle =
        withoutExt === 'index'
          ? config.title
          : humanize(withoutExt.split('/').pop() || 'Home')
      const title =
        (frontmatter.title as string | undefined) ??
        (isPage ? readPageTitle(source) : undefined) ??
        (isMarkdown ? firstHeading(matter(source).content) : undefined) ??
        fallbackTitle

      routes.push({
        path,
        locale: locale.key,
        layout,
        file: toSiteRelative(config, file),
        title,
        meta: frontmatter as Record<string, unknown>,
      })

      if (isMarkdown) {
        const body = matter(source).content
        searchDocs.push(...indexSections(path, locale.key, title, body))
      } else {
        // 自定义页只有标题可搜（Playground、设计变量这类页面没有正文 Markdown）
        // Custom pages only expose their title to search; they have no Markdown body
        searchDocs.push({ id: `${locale.key}:${path}`, path, locale: locale.key, title, text: '' })
      }
    }
  }

  const dataDir = resolve(config.root, config.componentDocs.dataDir)
  if (existsSync(dataDir)) {
    const dataFiles = walk(dataDir).filter(file => TSX_EXT.test(file))
    for (const file of dataFiles) {
      for (const entry of scanComponentEntries(file)) {
        for (const locale of config.locales) {
          const zhLocale = locale.lang.toLowerCase().startsWith('zh')
          const path = normalizeRoute(`${locale.base}${config.componentDocs.routePrefix}${entry.id}`)
          const title =
            (zhLocale ? entry.name?.zh : entry.name?.en) ??
            entry.name?.en ??
            entry.name?.zh ??
            humanize(entry.id)
          routes.push({
            path,
            locale: locale.key,
            layout: 'component',
            file: toSiteRelative(config, file),
            id: entry.id,
            group: entry.group,
            title,
          })
          searchDocs.push({
            id: `${locale.key}:${path}`,
            path,
            locale: locale.key,
            title,
            // 名称与简介的中英文都进索引：组件页标题只有当前语言，另一种语言的叫法也得能搜到
            // Both locales' name and description go into the text: the page title only carries the
            // active locale, but people search for the other language's wording too
            text: [
              entry.name?.zh,
              entry.name?.en,
              entry.desc?.zh,
              entry.desc?.en,
              entry.id,
            ]
              .filter(Boolean)
              .join(' ')
              .slice(0, SEARCH_TEXT_LIMIT),
          })
          // props 单独建一条，命中后跳到页面里的 API 锚点，正文里会写清属性名、类型与说明；
          // 关掉 props 表时不建，否则结果指向不存在的锚点
          // Props get their own entry so a hit jumps to the API anchor, carrying name, type and
          // desc; skipped when the props table is disabled, otherwise the anchor would not exist
          if (config.componentDocs.propsTable !== false && entry.props.length) {
            const label = zhLocale ? '属性' : 'Props'
            searchDocs.push({
              id: `${locale.key}:${path}#props`,
              path: `${path}#props`,
              locale: locale.key,
              title: label,
              titles: `${title} > ${label}`,
              text: entry.props
                .map(prop =>
                  [prop.name, prop.type, zhLocale ? prop.zh : prop.en].filter(Boolean).join(' '),
                )
                .join(' ')
                .slice(0, SEARCH_TEXT_LIMIT),
            })
          }
        }
      }
    }
  }

  routes.sort((a, b) => a.path.localeCompare(b.path) || a.locale.localeCompare(b.locale))
  return { routes, searchDocs }
}

export const findRoute = (routes: RouteRecord[], path: string, locale?: string): RouteRecord | undefined =>
  routes.find(route => route.path === path && (locale ? route.locale === locale : true))