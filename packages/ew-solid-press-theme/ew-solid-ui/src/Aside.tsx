import { For, Show } from 'solid-js'
import { Anchor, Flex, LayoutFooter, LayoutSider, Link, Text, type AnchorItem } from 'ew-solid-ui'
import { useDocs, type TocItem } from 'ew-solid-press/runtime'

/** 把扁平大纲整理成 h2 为父、h3 为子的两级结构 */
const toAnchorItems = (items: TocItem[]): AnchorItem[] => {
  const roots: AnchorItem[] = []
  for (const item of items) {
    const node: AnchorItem = { key: item.id, title: item.text, href: `#${item.id}` }
    const parent = roots[roots.length - 1]
    if (item.level >= 3 && parent) {
      parent.children = [...(parent.children ?? []), node]
      continue
    }
    roots.push(node)
  }
  return roots
}

/**
 * 右侧目录：地标（aside）交给 LayoutSider 的 bare 模式，滚动高亮、平滑跳转与层级缩进交给 Anchor。
 * 主题只负责尺寸与吸顶，标题字号仍是主题自己的 .ew-doc-aside__title。
 * Right-hand outline: the aside landmark comes from LayoutSider's bare mode, while scroll
 * highlighting, smooth jumps and indentation stay with Anchor.
 */
export const Aside = (props: { items: TocItem[] }) => {
  const docs = useDocs()
  const label = () => {
    const outline = docs.themeConfig.outline
    return outline === false ? '' : (outline?.label ?? docs.t('onThisPage'))
  }

  return (
    <LayoutSider bare class="ew-doc-aside">
      <Show when={label()}>
        <Text as="p" class="ew-doc-aside__title">
          {label()}
        </Text>
      </Show>
      <Anchor items={toAnchorItems(props.items)} offsetTop={80} class="ew-doc-toc" />
    </LayoutSider>
  )
}

/** 页脚：地标交给 LayoutFooter，两行 flex 排布交给 Flex，文字交给 Text（字号与颜色继续继承页脚） */
export const Footer = () => {
  const docs = useDocs()
  const footer = () => docs.themeConfig.footer
  const links = () => footer()?.links ?? []

  return (
    <LayoutFooter bare class="ew-doc-footer">
      <Flex align="center" gap={16} wrap class="ew-doc-footer__inner">
        <Text as="p" inherit>
          {footer()?.message ?? `${docs.config.title} · Built with ew-solid-press`}
        </Text>
        <Show when={footer()?.copyright}>
          <Text as="p" inherit class="ew-doc-footer__copy">
            {footer()?.copyright}
          </Text>
        </Show>
        <Show when={links().length}>
          <Flex align="center" gap="8px 16px" wrap class="ew-doc-footer__links">
            <Text as="span" inherit class="ew-doc-footer__links-label">
              {docs.t('links')}
            </Text>
            <For each={links()}>
              {item => (
                // 页脚外链与正文链接一致，走 Typography.Link / Footer links use Typography.Link like prose links
                <Link href={item.link} target="_blank" rel="noreferrer">
                  {item.text}
                </Link>
              )}
            </For>
          </Flex>
        </Show>
      </Flex>
    </LayoutFooter>
  )
}
