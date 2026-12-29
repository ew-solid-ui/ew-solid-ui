import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import {
  DocsProvider,
  type DocsContextValue,
  type DocsPageModule,
  type RouteRecord,
} from 'ew-solid-press/runtime'
import { PageMetaProvider } from '../../../ew-solid-press/src/runtime/meta'
import { DocPage, PageLayout } from './DocPage'

const SITE_TITLE = 'ew-solid-ui'

const docsValue = (): DocsContextValue =>
  ({
    config: {
      title: SITE_TITLE,
      description: '',
      base: '/',
      locales: [],
      themeConfig: {},
      componentDocs: {},
      redirects: {},
    },
    routes: [],
    route: null,
    currentPath: '/',
    lang: 'en',
    localeBase: '',
    themeConfig: {},
    t: (key: string) => key,
    navigate: () => {},
    openSearch: () => {},
  }) as unknown as DocsContextValue

const routeOf = (title?: string): RouteRecord => ({
  path: '/guide/',
  locale: 'en',
  layout: 'doc',
  file: '/content/en/guide/index.md',
  title,
})

const mod: DocsPageModule = { default: () => null }

/** 渲染页面并取回 PageMeta 输出的标题 / Render the page and capture the title emitted through PageMeta */
const renderTitle = (page: () => JSX.Element): string => {
  let title = ''
  render(() => (
    <DocsProvider value={docsValue()}>
      <PageMetaProvider onChange={meta => (title = meta.title)}>{page()}</PageMetaProvider>
    </DocsProvider>
  ))
  return title
}

describe('ew-solid-ui theme titles', () => {
  it('DocPage 拼接页面标题与站点标题 / DocPage joins page and site titles', () => {
    expect(renderTitle(() => <DocPage route={routeOf('Guide')} mod={mod} />)).toBe(
      `Guide · ${SITE_TITLE}`,
    )
  })

  it('DocPage 页面标题即站点标题时不重复 / DocPage does not repeat the site title', () => {
    expect(renderTitle(() => <DocPage route={routeOf(SITE_TITLE)} mod={mod} />)).toBe(SITE_TITLE)
  })

  it('PageLayout 拼接页面标题与站点标题 / PageLayout joins page and site titles', () => {
    expect(renderTitle(() => <PageLayout route={routeOf('Playground')} mod={mod} />)).toBe(
      `Playground · ${SITE_TITLE}`,
    )
  })

  it('PageLayout 页面标题即站点标题时不重复 / PageLayout does not repeat the site title', () => {
    expect(renderTitle(() => <PageLayout route={routeOf(SITE_TITLE)} mod={mod} />)).toBe(SITE_TITLE)
  })
})