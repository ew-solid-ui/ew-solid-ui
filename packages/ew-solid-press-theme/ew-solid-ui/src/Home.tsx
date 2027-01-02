import { For, Show } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button, Card, Container, Flex, Text, Title } from 'ew-solid-ui'
import {
  DocContent,
  PageMeta,
  localeLink,
  useDocs,
  withBase,
  type DocBlock,
  type DocsPageProps,
} from 'ew-solid-press/runtime'

interface HeroAction {
  text: string
  link: string
  theme?: 'primary' | 'secondary' | 'ghost'
}

interface Hero {
  name?: string
  text?: string
  tagline?: string
  actions?: HeroAction[]
}

interface Feature {
  title: string
  details: string
}

const actionVariant = (theme?: HeroAction['theme']) =>
  theme === 'primary' ? 'primary' : theme === 'ghost' ? 'ghost' : 'default'

/** 首页：hero 按钮用 Button，特性卡片用 Card，语义块用 Container，正文继续走 Markdown 渲染 */
export const Home = (props: DocsPageProps) => {
  const docs = useDocs()
  const hero = () => (props.route.meta?.hero as Hero | undefined) ?? {}
  const features = () => (props.route.meta?.features as Feature[] | undefined) ?? []

  return (
    <Container size="none" class="ew-doc-home">
      <PageMeta title={docs.config.title} description={docs.config.description} />
      <Container as="section" size="none" class="ew-doc-hero">
        <Show when={hero().tagline}>
          <Text as="span" class="ew-doc-hero__tagline">
            {hero().tagline}
          </Text>
        </Show>
        {/* 首屏标题的 clamp() 字号写在 .ew-doc-hero__name 上，Title 只负责输出 h1 与语义 */}
        {/* The hero's clamp() size lives on .ew-doc-hero__name; Title only renders the h1 */}
        <Title as="h1" level={1} class="ew-doc-hero__name">
          {hero().name ?? docs.config.title}
        </Title>
        <Show when={hero().text ?? docs.config.description}>
          <Text as="p" class="ew-doc-hero__text">
            {hero().text ?? docs.config.description}
          </Text>
        </Show>
        <Show when={hero().actions?.length}>
          <Flex gap={12} justify="center" wrap class="ew-doc-hero__actions">
            <For each={hero().actions}>
              {action => (
                <Button
                  size="lg"
                  variant={actionVariant(action.theme)}
                  href={
                    action.link.startsWith('http')
                      ? action.link
                      : withBase(docs.config.base, localeLink(action.link, docs.localeBase, docs.config.locales))
                  }
                >
                  {action.text}
                </Button>
              )}
            </For>
          </Flex>
        </Show>
      </Container>
      <Show when={features().length}>
        <Flex as="section" display="grid" gap={16} class="ew-doc-features">
          <For each={features()}>
            {feature => (
              <Card class="ew-doc-feature" title={feature.title}>
                <Text as="p">{feature.details}</Text>
              </Card>
            )}
          </For>
        </Flex>
      </Show>
      <Container as="section" size="none" class="ew-doc-home__content">
        <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
          <DocContent blocks={props.mod.blocks as DocBlock[]} />
        </Show>
      </Container>
    </Container>
  )
}
