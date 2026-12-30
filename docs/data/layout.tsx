import { For, createSignal } from 'solid-js'
import {
  Affix,
  Anchor,
  Breadcrumb,
  Button,
  Card,
  Col,
  Container,
  Divider,
  Flex,
  Layout,
  LayoutContent,
  LayoutFooter,
  LayoutHeader,
  LayoutSider,
  Masonry,
  Row,
  Scrollbar,
  Segmented,
  Space,
  Splitter,
  StatusBadge,
  Text,
  Title,
} from 'ew-solid-ui'
import { useDocLang, useDocT } from '../demo-i18n'
import type { DocEntry } from '../types'

const box = {
  display: 'flex',
  'align-items': 'center',
  'justify-content': 'center',
  'min-height': '52px',
  'border-radius': '8px',
  background: 'var(--ew-fill)',
  color: 'var(--ew-muted)',
  'font-size': '13px',
}

function SpaceDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Space>
        <Button size="sm">{t('Button', '按钮')}</Button>
        <Button size="sm" variant="ghost">
          {t('Button', '按钮')}
        </Button>
        <Button size="sm" variant="link">
          {t('Link', '链接')}
        </Button>
      </Space>
      <Space size="lg" split={<Divider direction="vertical" />}>
        <Text>{t('Docs', '文档')}</Text>
        <Text>{t('Tutorials', '教程')}</Text>
        <Text>{t('Community', '社区')}</Text>
      </Space>
      <Space direction="vertical" size="sm" align="start">
        <StatusBadge label={t('Vertical stack', '垂直排列')} tone="primary" />
        <StatusBadge label="gap = sm" tone="success" />
      </Space>
    </div>
  )
}

/* ---------------- Space 额外示例 ---------------- */

function SpaceAlignDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Space size="lg" align="end">
        <div style={{ ...box, 'min-height': '0', height: '44px', width: '88px' }}>44px</div>
        <div style={{ ...box, 'min-height': '0', height: '68px', width: '88px' }}>68px</div>
        <div style={{ ...box, 'min-height': '0', height: '52px', width: '88px' }}>52px</div>
      </Space>
      <Space size={20} align="baseline">
        <Text>{t('Baseline aligned', '基线对齐')}</Text>
        <Text strong>{t('Bold text', '加粗文字')}</Text>
        <StatusBadge label={t('Badge', '徽章')} tone="primary" />
      </Space>
      <div class="doc-note">
        {t(
          'A numeric size is treated as px; align controls cross-axis alignment (start / center / end / baseline / stretch).',
          'size 传数字时按 px 计算间距；align 控制交叉轴对齐（start / center / end / baseline / stretch）。',
        )}
      </div>
    </div>
  )
}

function SpaceWrapDemo() {
  const t = useDocT()
  const tags = () => [
    t('Design', '设计'),
    t('Engineering', '研发'),
    t('QA', '测试'),
    t('Operations', '运营'),
    t('Marketing', '市场'),
    t('Support', '客服'),
    t('Data', '数据'),
    t('Security', '安全'),
  ]

  return (
    <div class="doc-col">
      <div style={{ 'max-width': '300px' }}>
        <Space wrap size="sm">
          {tags().map(tag => (
            <StatusBadge label={tag} tone="muted" />
          ))}
        </Space>
      </div>
      <Space direction="vertical" size="sm" split={<Divider />}>
        <Text>{t('First row', '第一行内容')}</Text>
        <Text>{t('Second row', '第二行内容')}</Text>
        <Text>{t('Third row', '第三行内容')}</Text>
      </Space>
      <div class="doc-note">
        {t(
          'wrap folds items onto new lines when width runs out; in vertical direction split inserts a horizontal divider.',
          'wrap 让子项在宽度不足时换行；纵向排列时 split 会插入横向分割线。',
        )}
      </div>
    </div>
  )
}

function DividerDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Text>{t('Content above', '上方内容')}</Text>
      <Divider />
      <Divider label={t('Centered title', '居中标题')} />
      <Divider label={t('Left aligned', '左对齐')} labelPosition="left" dashed />
      <Divider label={t('Right aligned', '右对齐')} labelPosition="right" />
      <Space>
        <Text>{t('Option one', '选项一')}</Text>
        <Divider direction="vertical" />
        <Text>{t('Option two', '选项二')}</Text>
        <Divider direction="vertical" dashed />
        <Text>{t('Option three', '选项三')}</Text>
      </Space>
    </div>
  )
}

/* ---------------- Divider 额外示例 ---------------- */

function DividerLabelDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Divider
        label={
          <Space size="sm">
            <Text strong>{t('Section title', '章节标题')}</Text>
            <StatusBadge label={t('New', '新增')} tone="success" />
          </Space>
        }
      />
      <Divider label={<Text code>labelPosition="left"</Text>} labelPosition="left" />
      <Divider
        label={<Text type="secondary">{t('Dashed + right aligned', '虚线 + 右对齐')}</Text>}
        labelPosition="right"
        dashed
      />
      <div class="doc-note">
        {t(
          'label accepts JSX elements, so badges, inline code or emphasised text all work.',
          'label 接受 JSX 元素，可以放徽章、行内代码或强调文字。',
        )}
      </div>
    </div>
  )
}

function DividerToolbarDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Space size="sm">
        <Button size="sm" variant="ghost">
          {t('Copy', '复制')}
        </Button>
        <Divider direction="vertical" />
        <Button size="sm" variant="ghost">
          {t('Paste', '粘贴')}
        </Button>
        <Divider direction="vertical" />
        <Button size="sm" variant="ghost">
          {t('Cut', '剪切')}
        </Button>
      </Space>
      <Space size="sm">
        <Button size="sm" variant="ghost">
          {t('Undo', '撤销')}
        </Button>
        <Divider direction="vertical" dashed />
        <Button size="sm" variant="ghost">
          {t('Redo', '重做')}
        </Button>
        <Divider direction="vertical" dashed />
        <Button size="sm" variant="ghost">
          {t('Save', '保存')}
        </Button>
      </Space>
      <div class="doc-note">
        {t(
          'A vertical divider is 1em tall and centered with the text, handy for grouping toolbar buttons.',
          '纵向分割线高 1em 并随行内文字居中，适合把工具栏里的按钮分组。',
        )}
      </div>
    </div>
  )
}

function FlexDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Flex justify="between" gap={12}>
        <div style={{ ...box, width: '120px' }}>A</div>
        <div style={{ ...box, width: '120px' }}>B</div>
        <div style={{ ...box, width: '120px' }}>C</div>
      </Flex>
      <Flex vertical gap={8}>
        <div style={box}>{t('Vertical 1', '垂直 1')}</div>
        <div style={box}>{t('Vertical 2', '垂直 2')}</div>
      </Flex>
    </div>
  )
}

/* ---------------- Flex 额外示例 ---------------- */

function FlexAlignDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Flex justify="between" align="center" gap={12}>
        <div style={{ ...box, 'min-height': '0', height: '44px', width: '88px' }}>center</div>
        <div style={{ ...box, 'min-height': '0', height: '68px', width: '88px' }}>center</div>
        <div style={{ ...box, 'min-height': '0', height: '52px', width: '88px' }}>center</div>
      </Flex>
      <Flex justify="around" align="end" gap={12}>
        <div style={{ ...box, 'min-height': '0', height: '44px', width: '88px' }}>end</div>
        <div style={{ ...box, 'min-height': '0', height: '68px', width: '88px' }}>end</div>
        <div style={{ ...box, 'min-height': '0', height: '52px', width: '88px' }}>end</div>
      </Flex>
      <div class="doc-note">
        {t(
          'justify distributes along the main axis (start / center / end / between / around / evenly), align controls cross-axis alignment.',
          'justify 控制主轴分布（start / center / end / between / around / evenly），align 控制交叉轴对齐。',
        )}
      </div>
    </div>
  )
}

function FlexWrapDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Flex gap={8}>
        <div style={{ ...box, width: '96px' }}>{t('Fixed 96px', '固定 96px')}</div>
        <Flex flex={1} gap={8}>
          <div style={{ ...box, flex: '1' }}>{t('Auto 1', '自适应 1')}</div>
          <div style={{ ...box, flex: '1' }}>{t('Auto 2', '自适应 2')}</div>
        </Flex>
      </Flex>
      <Flex wrap gap={8}>
        <For
          each={[
            t('Row 1', '换行 1'),
            t('Row 2', '换行 2'),
            t('Row 3', '换行 3'),
            t('Row 4', '换行 4'),
            t('Row 5', '换行 5'),
            t('Row 6', '换行 6'),
          ]}
        >
          {label => (
            <div style={{ ...box, 'min-height': '0', height: '40px', width: '120px' }}>{label}</div>
          )}
        </For>
      </Flex>
      <div class="doc-note">
        {t(
          'flex on Flex itself fills the remaining parent space; wrap folds items when width runs out.',
          'flex 写在 Flex 自身用来占满父级剩余空间；wrap 让子项在宽度不足时折行。',
        )}
      </div>
    </div>
  )
}

function FlexNativeDemo() {
  const t = useDocT()
  const [count, setCount] = createSignal(0)
  return (
    <div class="doc-col">
      <Flex
        gap={12}
        align="center"
        role="group"
        aria-label={t('Clickable flex container', '可点击的弹性容器')}
        onClick={() => setCount(value => value + 1)}
        style={{
          padding: '12px',
          'border-radius': '8px',
          background: 'var(--ew-fill)',
          cursor: 'pointer',
        }}
      >
        <Text>{t('Click anywhere inside the container', '点击容器内任意位置')}</Text>
        <StatusBadge label={`${t('Clicks', '点击')} ${count()}`} tone="primary" />
      </Flex>
      <div class="doc-note">
        {t(
          'Flex forwards the remaining native attributes and events: ref, onClick, style and aria-* land on the root div, and style merges with the built-in layout rules.',
          'Flex 会把其余原生属性与事件透传到根节点：ref、onClick、style、aria-* 都能直接用，style 会与内置布局样式合并。',
        )}
      </div>
    </div>
  )
}

function FlexSemanticDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Flex
        as="section"
        display="grid"
        gap={12}
        aria-label={t('Stat grid', '统计栅格')}
        style={{ 'grid-template-columns': 'repeat(auto-fit, minmax(120px, 1fr))' }}
      >
        <div style={{ ...box, height: '56px' }}>{t('Card 1', '卡片 1')}</div>
        <div style={{ ...box, height: '56px' }}>{t('Card 2', '卡片 2')}</div>
        <div style={{ ...box, height: '56px' }}>{t('Card 3', '卡片 3')}</div>
      </Flex>
      <div class="doc-note">
        {t(
          'as renders a semantic tag, and display="grid" turns the same component into a grid container, so card flows no longer patch display through style.',
          'as 换成语义标签，display="grid" 让同一个组件直接当网格容器用，卡片流不必再通过 style 打补丁。',
        )}
      </div>
    </div>
  )
}

function FlexResponsiveDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Flex
        direction={{ base: 'column', md: 'row' }}
        gap={{ base: 8, md: 16 }}
        align={{ base: 'start', md: 'center' }}
        style={{ padding: '12px', 'border-radius': '8px', background: 'var(--ew-fill)' }}
      >
        <div style={{ ...box, width: '88px', height: '40px' }}>A</div>
        <div style={{ ...box, width: '88px', height: '40px' }}>B</div>
        <div style={{ ...box, width: '88px', height: '40px' }}>C</div>
      </Flex>
      <div class="doc-note">
        {t(
          'Shrink the window below 768px: the container turns into a column with a smaller gap and start alignment, with no JS viewport listener.',
          '把窗口缩到 768px 以下：容器自动变成纵向、间距变小、交叉轴改为起始对齐，全程没有 JS 监听视口。',
        )}
      </div>
    </div>
  )
}

function ContainerDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Container
        size="sm"
        style={{ background: 'var(--ew-fill)', 'border-radius': '8px', padding: '12px 16px' }}
      >
        <Text>size="sm" · 720px</Text>
      </Container>
      <Container
        padding={0}
        style={{ background: 'var(--ew-fill)', 'border-radius': '8px', padding: '8px' }}
      >
        <Container
          maxWidth={360}
          style={{ background: 'var(--ew-paper)', 'border-radius': '6px', padding: '8px 12px' }}
        >
          <Text>{t('Nested Container with maxWidth={360}', '嵌套 Container，maxWidth={360}')}</Text>
        </Container>
      </Container>
      <div class="doc-note">
        {t(
          'Container is width + padding + centring only; nested instances keep the outer width and add their own cap.',
          'Container 只负责宽度、内边距与居中；嵌套时内层沿用外层宽度并叠加自己的上限。',
        )}
      </div>
    </div>
  )
}

function GridDemo() {
  return (
    <div class="doc-col">
      <Row gutter={[12, 12]}>
        <Col span={6}>
          <div style={box}>span 6</div>
        </Col>
        <Col span={6}>
          <div style={box}>span 6</div>
        </Col>
        <Col span={12}>
          <div style={box}>span 12</div>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <div style={box}>xs 24 / sm 12 / md 8</div>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <div style={box}>xs 24 / sm 12 / md 8</div>
        </Col>
        <Col xs={24} sm={24} md={8}>
          <div style={box}>xs 24 / sm 24 / md 8</div>
        </Col>
      </Row>
    </div>
  )
}

/* ---------------- Grid 额外示例 ---------------- */

function GridOffsetDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Row gutter={[12, 12]}>
        <Col span={8}>
          <div style={box}>span 8</div>
        </Col>
        <Col span={8} offset={8}>
          <div style={box}>span 8 / offset 8</div>
        </Col>
        <Col span={6}>
          <div style={box}>span 6</div>
        </Col>
        <Col span={6} offset={6}>
          <div style={box}>span 6 / offset 6</div>
        </Col>
      </Row>
      <Row gutter={[12, 12]} justify="center">
        <Col span={6}>
          <div style={box}>{t('Centered 1', '居中 1')}</div>
        </Col>
        <Col span={6}>
          <div style={box}>{t('Centered 2', '居中 2')}</div>
        </Col>
      </Row>
      <div class="doc-note">
        {t(
          'offset shifts a column right in 1/12 steps; justify distributes the leftover row space.',
          'offset 以 1/12 为单位把列右移；justify 控制行内剩余空间的分布。',
        )}
      </div>
    </div>
  )
}

function GridBreakpointDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Row gutter={[12, 12]}>
        <Col xs={24} md={{ span: 12 }} xl={8}>
          <div style={box}>xs 24 / md 12 / xl 8</div>
        </Col>
        <Col xs={24} md={{ span: 12 }} xl={8}>
          <div style={box}>xs 24 / md 12 / xl 8</div>
        </Col>
        <Col xs={24} md={24} xl={8}>
          <div style={box}>xs 24 / md 24 / xl 8</div>
        </Col>
      </Row>
      <Row gutter={[12, 12]} align="middle">
        <Col span={12}>
          <div style={box}>align middle</div>
        </Col>
        <Col span={12}>
          <div style={{ ...box, 'min-height': '88px' }}>{t('Taller column', '更高的列')}</div>
        </Col>
      </Row>
      <div class="doc-note">
        {t(
          'Breakpoints accept numbers or a { span, offset } object; Row align vertically aligns columns of different heights.',
          '断点既可以直接写数字，也可以写 { span, offset } 对象；Row 的 align 让不同高度的列垂直对齐。',
        )}
      </div>
    </div>
  )
}

function LayoutDemo() {
  const t = useDocT()
  const [collapsed, setCollapsed] = createSignal(false)
  return (
    <div style={{ border: '1px solid var(--ew-line)', 'border-radius': '10px', overflow: 'hidden' }}>
      <Layout hasSider style={{ height: '260px' }}>
        <LayoutSider
          width={180}
          collapsible
          collapsed={collapsed()}
          onCollapse={setCollapsed}
        >
          <Text type="secondary">{t('Sider navigation', '侧栏导航')}</Text>
        </LayoutSider>
        <Layout>
          <LayoutHeader>
            <Title level={5}>{t('Page title', '页面标题')}</Title>
          </LayoutHeader>
          <LayoutContent>
            <Card size="sm">{t('Content area; the sider can collapse.', '内容区，Sider 可折叠。')}</Card>
          </LayoutContent>
          <LayoutFooter>{t('Footer', '页脚')}</LayoutFooter>
        </Layout>
      </Layout>
    </div>
  )
}

/* ---------------- Layout 额外示例 ---------------- */

function LayoutDarkDemo() {
  const t = useDocT()
  const [collapsed, setCollapsed] = createSignal(false)

  return (
    <div class="doc-col">
      <div
        style={{
          border: '1px solid var(--ew-line)',
          'border-radius': '10px',
          overflow: 'hidden',
        }}
      >
        <Layout hasSider style={{ height: '240px' }}>
          <LayoutSider
            theme="dark"
            width={160}
            collapsedWidth={56}
            collapsible
            collapsed={collapsed()}
            onCollapse={setCollapsed}
          >
            {t('Sider navigation', '侧栏导航')}
          </LayoutSider>
          <Layout>
            <LayoutHeader>
              <Title level={5}>{t('Console', '控制台')}</Title>
            </LayoutHeader>
            <LayoutContent>
              <Card size="sm">
                {t(
                  'The sider uses a dark theme; collapsed width is 56px and only the trigger stays.',
                  '侧栏使用深色主题，折叠后宽度为 56px，只保留触发器。',
                )}
              </Card>
            </LayoutContent>
          </Layout>
        </Layout>
      </div>
      <div class="doc-row">
        <Button size="sm" onClick={() => setCollapsed(!collapsed())}>
          {collapsed() ? t('Expand sider', '展开侧栏') : t('Collapse sider', '折叠侧栏')}
        </Button>
        <StatusBadge
          label={collapsed() ? t('Collapsed', '已折叠') : t('Expanded', '已展开')}
          tone={collapsed() ? 'muted' : 'success'}
        />
      </div>
    </div>
  )
}

function LayoutTopSiderDemo() {
  const t = useDocT()
  return (
    <div
      style={{
        border: '1px solid var(--ew-line)',
        'border-radius': '10px',
        overflow: 'hidden',
      }}
    >
      <Layout style={{ height: '240px' }}>
        <LayoutHeader height="44px">
          <Title level={5}>{t('Top navigation', '顶部导航')}</Title>
        </LayoutHeader>
        <Layout hasSider style={{ flex: '1', 'min-height': '0' }}>
          <LayoutSider width={140}>{t('Nested sider', '内嵌侧栏')}</LayoutSider>
          <LayoutContent>
            <Text type="secondary">
              {t(
                'Header stays on top while the sider only occupies the left of the content area.',
                'Header 固定在上方，Sider 只占据内容区左侧。',
              )}
            </Text>
          </LayoutContent>
        </Layout>
        <LayoutFooter>{t('Footer', '页脚')}</LayoutFooter>
      </Layout>
    </div>
  )
}

function LayoutRoleDemo() {
  const t = useDocT()
  return (
    <div
      style={{
        border: '1px solid var(--ew-line)',
        'border-radius': '10px',
        overflow: 'hidden',
      }}
    >
      <Layout role="application" style={{ height: '220px' }}>
        <LayoutHeader role="banner" height="44px">
          <Title level={5}>banner</Title>
        </LayoutHeader>
        <Layout hasSider style={{ flex: '1', 'min-height': '0' }}>
          <LayoutSider role="navigation" width={120}>
            <Text type="secondary">navigation</Text>
          </LayoutSider>
          <LayoutContent role="region">
            <Text type="secondary">
              {t(
                'role lands on the native div / header / aside / main / footer elements.',
                'role 会落在对应的原生 div / header / aside / main / footer 上。',
              )}
            </Text>
          </LayoutContent>
        </Layout>
        <LayoutFooter role="contentinfo">
          <Text type="secondary">contentinfo</Text>
        </LayoutFooter>
      </Layout>
    </div>
  )
}

function SplitterDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div style={{ height: '180px', display: 'grid' }}>
        <Splitter
          panels={[
            {
              size: 40,
              content: (
                <div style={{ height: '100%', padding: '12px', background: 'var(--ew-fill)' }}>
                  <Text>{t('Left pane (40%)', '左侧面板（40%）')}</Text>
                </div>
              ),
            },
            {
              size: 60,
              content: (
                <div style={{ height: '100%', padding: '12px' }}>
                  <Text>
                    {t(
                      'Right pane: drag the separator or fine-tune with the arrow keys.',
                      '右侧面板：拖动分隔条，或用方向键微调。',
                    )}
                  </Text>
                </div>
              ),
            },
          ]}
        />
      </div>
      <div style={{ height: '180px', display: 'grid' }}>
        <Splitter
          orientation="vertical"
          panels={[
            {
              content: (
                <div style={{ height: '100%', padding: '12px', background: 'var(--ew-fill)' }}>
                  <Text>{t('Top pane', '上方面板')}</Text>
                </div>
              ),
            },
            {
              content: (
                <div style={{ height: '100%', padding: '12px' }}>
                  <Text>{t('Bottom pane', '下方面板')}</Text>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}

/* ---------------- Splitter 额外示例 ---------------- */

function SplitterLimitDemo() {
  const t = useDocT()
  const [sizes, setSizes] = createSignal<[number, number]>([30, 70])

  return (
    <div class="doc-col">
      <div style={{ height: '180px', display: 'grid' }}>
        <Splitter
          onResize={next => setSizes(next)}
          panels={[
            {
              size: 30,
              min: 20,
              max: 70,
              content: (
                <div style={{ height: '100%', padding: '12px', background: 'var(--ew-fill)' }}>
                  <Text>{t('Left pane: min 20%, max 70%', '左栏：最小 20%、最大 70%')}</Text>
                </div>
              ),
            },
            {
              content: (
                <div style={{ height: '100%', padding: '12px' }}>
                  <Text type="secondary">
                    {t(
                      'Drag the separator; the left pane stays between 20% and 70%.',
                      '拖动分隔条，左栏占比被限制在 20% ~ 70%。',
                    )}
                  </Text>
                </div>
              ),
            },
          ]}
        />
      </div>
      <div class="doc-row">
        <StatusBadge
          label={t(`Left ${Math.round(sizes()[0])}%`, `左 ${Math.round(sizes()[0])}%`)}
          tone="primary"
        />
        <StatusBadge
          label={t(`Right ${Math.round(sizes()[1])}%`, `右 ${Math.round(sizes()[1])}%`)}
          tone="muted"
        />
      </div>
      <div class="doc-note">
        {t(
          'min / max only apply to the first pane; onResize fires on both drag and keyboard adjustments.',
          'min / max 只作用于第一栏；onResize 在拖动和键盘调整时都会触发。',
        )}
      </div>
    </div>
  )
}

function SplitterListDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('inbox')
  const folders = () => [
    { key: 'inbox', label: t('Inbox', '收件箱') },
    { key: 'sent', label: t('Sent', '已发送') },
    { key: 'drafts', label: t('Drafts', '草稿箱') },
    { key: 'trash', label: t('Trash', '垃圾箱') },
  ]
  const activeLabel = () => folders().find(folder => folder.key === active())?.label

  return (
    <div class="doc-col">
      <div style={{ height: '220px', display: 'grid' }}>
        <Splitter
          orientation="vertical"
          panels={[
            {
              size: 45,
              min: 30,
              content: (
                <div
                  style={{
                    height: '100%',
                    overflow: 'auto',
                    padding: '8px',
                    background: 'var(--ew-fill)',
                  }}
                >
                  <Flex vertical gap={6}>
                    <For each={folders()}>
                      {folder => (
                        <Button
                          size="sm"
                          block
                          variant={folder.key === active() ? 'primary' : 'ghost'}
                          onClick={() => setActive(folder.key)}
                        >
                          {folder.label}
                        </Button>
                      )}
                    </For>
                  </Flex>
                </div>
              ),
            },
            {
              content: (
                <div style={{ height: '100%', padding: '12px' }}>
                  <Text strong>{activeLabel()}</Text>
                  <Divider />
                  <Text type="secondary">
                    {t(
                      'List above, details below; drag the middle separator to resize.',
                      '上方是列表、下方是详情，拖动中间的分隔条调整高度。',
                    )}
                  </Text>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  )
}

function AffixDemo() {
  const t = useDocT()
  let scrollBox: HTMLDivElement | undefined

  return (
    <div
      ref={el => {
        scrollBox = el
      }}
      style={{
        height: '220px',
        overflow: 'auto',
        border: '1px solid var(--ew-line)',
        'border-radius': '8px',
      }}
    >
      <Affix offsetTop={8} target={() => scrollBox}>
        <div style={{ padding: '8px 12px', background: 'var(--ew-card)' }}>
          <Text>{t('Pinned here while scrolling', '滚动时吸顶在这一行')}</Text>
        </div>
      </Affix>
      <div style={{ height: '640px', padding: '12px' }}>
        <Text type="secondary">
          {t(
            'Scroll down inside the container and the row above sticks to its top (offsetTop=8).',
            '在容器内向下滚动，上面的内容会钉在容器顶部（offsetTop=8）。',
          )}
        </Text>
      </div>
    </div>
  )
}

/* ---------------- Affix 额外示例 ---------------- */

function AffixStateDemo() {
  const t = useDocT()
  const [affixed, setAffixed] = createSignal(false)
  let scrollBox: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div class="doc-row">
        <StatusBadge
          label={affixed() ? t('Affixed', '已吸顶') : t('Not affixed', '未吸顶')}
          tone={affixed() ? 'success' : 'muted'}
        />
        <Text type="secondary">offsetTop = 32</Text>
      </div>
      <div
        ref={el => {
          scrollBox = el
        }}
        style={{
          height: '200px',
          overflow: 'auto',
          border: '1px solid var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <div style={{ height: '60px', padding: '12px' }}>
          <Text type="secondary">
            {t(
              'Scroll down to 32px and the toolbar below becomes affixed.',
              '向下滚动到 32px 处，下面的工具栏会吸顶。',
            )}
          </Text>
        </div>
        <Affix offsetTop={32} target={() => scrollBox} onChange={setAffixed}>
          <div
            style={{
              padding: '8px 12px',
              background: 'var(--ew-card)',
              'border-bottom': '1px solid var(--ew-line)',
            }}
          >
            <Text strong>{t('Sticky toolbar', '粘性工具栏')}</Text>
          </div>
        </Affix>
        <div style={{ height: '520px', padding: '12px' }}>
          <Text type="secondary">
            {t(
              'Keep scrolling: the badge above switches from "Not affixed" to "Affixed".',
              '继续滚动，上方徽章会从「未吸顶」变成「已吸顶」。',
            )}
          </Text>
        </div>
      </div>
    </div>
  )
}

function AffixStackDemo() {
  const t = useDocT()
  const [tab, setTab] = createSignal('all')
  const tabs = () => [
    { key: 'all', label: t('All', '全部') },
    { key: 'active', label: t('In progress', '进行中') },
    { key: 'done', label: t('Completed', '已完成') },
  ]
  let scrollBox: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div
        ref={el => {
          scrollBox = el
        }}
        style={{
          height: '240px',
          overflow: 'auto',
          border: '1px solid var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <Affix offsetTop={0} target={() => scrollBox}>
          <div
            style={{
              display: 'flex',
              'align-items': 'center',
              height: '44px',
              padding: '0 12px',
              background: 'var(--ew-card)',
              'border-bottom': '1px solid var(--ew-line)',
            }}
          >
            <Flex gap={6}>
              <For each={tabs()}>
                {item => (
                  <Button
                    size="sm"
                    variant={item.key === tab() ? 'primary' : 'ghost'}
                    onClick={() => setTab(item.key)}
                  >
                    {item.label}
                  </Button>
                )}
              </For>
            </Flex>
          </div>
        </Affix>
        <div style={{ height: '320px', padding: '12px' }}>
          <Text type="secondary">
            {t('Layer one: offsetTop = 0, it stops at the top once out of the container.', '第一层：offsetTop = 0，滚出容器后停在顶部。')}
          </Text>
        </div>
        <Affix offsetTop={44} target={() => scrollBox}>
          <div
            style={{
              display: 'flex',
              'align-items': 'center',
              height: '36px',
              padding: '0 12px',
              background: 'var(--ew-fill)',
              'border-bottom': '1px solid var(--ew-line)',
            }}
          >
            <Text type="secondary">
              {t(
                'Layer two: offsetTop = 44, it stops right below the row above.',
                '第二层：offsetTop = 44，停在上方那一行下面',
              )}
            </Text>
          </div>
        </Affix>
        <div style={{ height: '320px', padding: '12px' }}>
          <Text type="secondary">
            {t('Current filter: ', '当前筛选：')}
            {tabs().find(item => item.key === tab())?.label}
          </Text>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'offsetTop also decides the sticky position, so two different offsetTop values stack two pinned rows.',
          'offsetTop 同时决定吸顶位置，用两个不同的 offsetTop 就能做叠层固钉。',
        )}
      </div>
    </div>
  )
}

function AnchorDemo() {
  const t = useDocT()
  let box: HTMLDivElement | undefined
  const items = () => [
    { key: 'intro', href: '#doc-anchor-intro', title: t('Introduction', '介绍') },
    {
      key: 'usage',
      href: '#doc-anchor-usage',
      title: t('Usage', '用法'),
      children: [{ key: 'api', href: '#doc-anchor-api', title: 'API' }],
    },
    { key: 'faq', href: '#doc-anchor-faq', title: t('FAQ', '常见问题') },
  ]

  const sectionStyle = { 'min-height': '240px', padding: '12px 0' }

  return (
    <div style={{ display: 'flex', gap: '24px', height: '240px' }}>
      <div
        ref={el => {
          box = el
        }}
        tabindex={0}
        style={{
          flex: '1',
          overflow: 'auto',
          border: '1px solid var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <div id="doc-anchor-intro" style={sectionStyle}>
          <Text>{t('Introduction: the anchor highlights itself based on scroll position.', '介绍：锚点会根据滚动位置自动高亮。')}</Text>
        </div>
        <div id="doc-anchor-usage" style={sectionStyle}>
          <Text>{t('Usage: click an anchor on the left to scroll smoothly to that section.', '用法：点击左侧锚点平滑滚动到对应区块。')}</Text>
        </div>
        <div id="doc-anchor-api" style={sectionStyle}>
          <Text>{t('API: nested children and a custom scroll container are supported.', 'API：支持嵌套子项与自定义滚动容器。')}</Text>
        </div>
        <div id="doc-anchor-faq" style={sectionStyle}>
          <Text>{t('FAQ: the scroll container has to be scrollable itself.', '常见问题：滚动容器需要自身可滚动。')}</Text>
        </div>
      </div>
      <div style={{ width: '120px' }}>
        <Anchor items={items()} target={() => box} offsetTop={8} />
      </div>
    </div>
  )
}

/* ---------------- Anchor Button 形态 ---------------- */

function AnchorButtonDemo() {
  const t = useDocT()
  let box: HTMLDivElement | undefined
  const items = () => [
    { key: 'overview', href: '#anchor-btn-overview', title: t('Overview', '概览') },
    { key: 'details', href: '#anchor-btn-details', title: t('Details', '细节') },
    { key: 'notes', href: '#anchor-btn-notes', title: t('Notes', '说明') },
  ]
  const sectionStyle = { 'min-height': '120px', padding: '12px 0' }

  return (
    <div style={{ display: 'flex', gap: '24px', height: '200px' }}>
      <div
        ref={el => {
          box = el
        }}
        tabindex={0}
        style={{
          flex: '1',
          overflow: 'auto',
          border: '1px solid var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <div id="anchor-btn-overview" style={sectionStyle}>
          <Text>{t('Overview: rendered with the Button link variant.', '概览：使用 Button 的 link 变体渲染。')}</Text>
        </div>
        <div id="anchor-btn-details" style={sectionStyle}>
          <Text>{t('Details: hover and active colors follow the theme.', '细节：hover 与当前项颜色跟随主题。')}</Text>
        </div>
        <div id="anchor-btn-notes" style={sectionStyle}>
          <Text>{t('Notes: switching linkAs does not change the jump logic.', '说明：切换 linkAs 不影响跳转逻辑。')}</Text>
        </div>
      </div>
      <div style={{ width: '140px' }}>
        <Anchor items={items()} target={() => box} linkAs="button" />
      </div>
    </div>
  )
}

/* ---------------- Anchor 额外示例 ---------------- */

function AnchorStateDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('overview')
  let scrollBox: HTMLDivElement | undefined
  const items = () => [
    { key: 'overview', href: '#doc-anchor-state-overview', title: t('Overview', '概览') },
    { key: 'install', href: '#doc-anchor-state-install', title: t('Installation', '安装') },
    { key: 'usage', href: '#doc-anchor-state-usage', title: t('Usage', '用法') },
  ]
  const sectionStyle = { 'min-height': '220px', padding: '12px 0' }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <StatusBadge
          label={t(`Current: ${active()}`, `当前：${active()}`)}
          tone="primary"
        />
        <Text type="secondary">{t('Scroll or click a section on the left', '滚动或点击左侧区块')}</Text>
      </div>
      <div style={{ display: 'flex', gap: '24px', height: '220px' }}>
        <div
          ref={el => {
            scrollBox = el
          }}
          tabindex={0}
          style={{
            flex: '1',
            overflow: 'auto',
            border: '1px solid var(--ew-line)',
            'border-radius': '8px',
          }}
        >
          <div id="doc-anchor-state-overview" style={sectionStyle}>
            <Text>{t('Overview: onChange hands the current key back to the caller.', '概览：onChange 把当前 key 抛给使用方。')}</Text>
          </div>
          <div id="doc-anchor-state-install" style={sectionStyle}>
            <Text>{t('Installation: use it to sync breadcrumbs or the page title.', '安装：据此可以同步面包屑或页面标题。')}</Text>
          </div>
          <div id="doc-anchor-state-usage" style={sectionStyle}>
            <Text>{t('Usage: pair it with a signal for custom highlight copy.', '用法：配合信号实现自定义的高亮文案。')}</Text>
          </div>
        </div>
        <div style={{ width: '120px' }}>
          <Anchor items={items()} target={() => scrollBox} onChange={setActive} />
        </div>
      </div>
      <div class="doc-note">
        {t(
          'onChange only fires when the active item changes; use it to drive external state.',
          'onChange 只在高亮项变化时触发，可用它驱动外部状态。',
        )}
      </div>
    </div>
  )
}

function AnchorNestedDemo() {
  const t = useDocT()
  let scrollBox: HTMLDivElement | undefined
  const items = () => [
    {
      key: 'basic',
      href: '#doc-anchor-nested-basic',
      title: t('Basics', '基础'),
      children: [
        { key: 'quick', href: '#doc-anchor-nested-quick', title: t('Quick start', '快速开始') },
        { key: 'config', href: '#doc-anchor-nested-config', title: t('Configuration', '配置') },
      ],
    },
    {
      key: 'advance',
      href: '#doc-anchor-nested-advance',
      title: t('Advanced', '进阶'),
      children: [
        {
          key: 'theme',
          href: '#doc-anchor-nested-theme',
          title: t('Theme', '主题'),
          children: [{ key: 'dark', href: '#doc-anchor-nested-dark', title: t('Dark mode', '深色模式') }],
        },
      ],
    },
    { key: 'faq', href: '#doc-anchor-nested-faq', title: t('FAQ', '常见问题') },
  ]
  const sectionStyle = { 'min-height': '180px', padding: '12px 0' }

  return (
    <div style={{ display: 'flex', gap: '24px', height: '240px' }}>
      <div
        ref={el => {
          scrollBox = el
        }}
        tabindex={0}
        style={{
          flex: '1',
          overflow: 'auto',
          border: '1px solid var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <div id="doc-anchor-nested-basic" style={sectionStyle}>
          <Text>{t('Basics: children can nest to any depth.', '基础：children 可以无限层级嵌套。')}</Text>
        </div>
        <div id="doc-anchor-nested-quick" style={sectionStyle}>
          <Text>{t('Quick start: import the component right after installing.', '快速开始：安装后直接引入组件。')}</Text>
        </div>
        <div id="doc-anchor-nested-config" style={sectionStyle}>
          <Text>{t('Configuration: design tokens and themes live in this section.', '配置：样式令牌与主题都在这一节。')}</Text>
        </div>
        <div id="doc-anchor-nested-advance" style={sectionStyle}>
          <Text>{t('Advanced: dark theme and custom variables.', '进阶：深色主题与自定义变量。')}</Text>
        </div>
        <div id="doc-anchor-nested-theme" style={sectionStyle}>
          <Text>{t('Theme: ThemeProvider provides light and dark switching.', '主题：ThemeProvider 提供明暗切换。')}</Text>
        </div>
        <div id="doc-anchor-nested-dark" style={sectionStyle}>
          <Text>{t('Dark mode: third-level children take part in highlighting too.', '深色模式：第三级子项同样参与高亮计算。')}</Text>
        </div>
        <div id="doc-anchor-nested-faq" style={sectionStyle}>
          <Text>{t('FAQ: offsetTop compensates for the height of a sticky header.', '常见问题：offsetTop 用于修正吸顶头部的高度。')}</Text>
        </div>
      </div>
      <div style={{ width: '140px' }}>
        <Anchor items={items()} target={() => scrollBox} offsetTop={12} />
      </div>
    </div>
  )
}

/* ---------------- Anchor 自定义动画时长与结束回调 ---------------- */

function AnchorDurationDemo() {
  const t = useDocT()
  const [finished, setFinished] = createSignal(false)
  let box: HTMLDivElement | undefined
  const items = () => [
    { key: 'one', href: '#doc-anchor-duration-one', title: t('Section 1', '区块 1') },
    { key: 'two', href: '#doc-anchor-duration-two', title: t('Section 2', '区块 2') },
    { key: 'three', href: '#doc-anchor-duration-three', title: t('Section 3', '区块 3') },
  ]
  const sectionStyle = { 'min-height': '200px', padding: '12px 0' }

  return (
    <div class="doc-col">
      <StatusBadge
        label={
          finished()
            ? t('Scroll finished', '滚动已完成')
            : t('Click an anchor to start', '点击锚点开始')
        }
        tone={finished() ? 'success' : 'primary'}
      />
      <div style={{ display: 'flex', gap: '24px', height: '200px' }}>
        <div
          ref={el => {
            box = el
          }}
          tabindex={0}
          style={{
            flex: '1',
            overflow: 'auto',
            border: '1px solid var(--ew-line)',
            'border-radius': '8px',
          }}
        >
          <div id="doc-anchor-duration-one" style={sectionStyle}>
            <Text>{t('Section 1: duration is 600ms here.', '区块 1：这里把 duration 设为 600ms。')}</Text>
          </div>
          <div id="doc-anchor-duration-two" style={sectionStyle}>
            <Text>{t('Section 2: the easing is frame based, so the length is exact.', '区块 2：逐帧缓动，时长精确可控。')}</Text>
          </div>
          <div id="doc-anchor-duration-three" style={sectionStyle}>
            <Text>{t('Section 3: onEnd fires once the scroll stops.', '区块 3：滚动结束后触发 onEnd。')}</Text>
          </div>
        </div>
        <div style={{ width: '120px' }}>
          <Anchor
            items={items()}
            target={() => box}
            duration={600}
            onEnd={() => setFinished(true)}
          />
        </div>
      </div>
    </div>
  )
}

/* ---------------- Anchor 跳转时长可调 ---------------- */

function AnchorDurationPickerDemo() {
  const t = useDocT()
  const [duration, setDuration] = createSignal('native')
  let box: HTMLDivElement | undefined
  const items = () => [
    { key: 'one', href: '#doc-anchor-picker-one', title: t('Section 1', '区块 1') },
    { key: 'two', href: '#doc-anchor-picker-two', title: t('Section 2', '区块 2') },
    { key: 'three', href: '#doc-anchor-picker-three', title: t('Section 3', '区块 3') },
  ]
  const sectionStyle = { 'min-height': '180px', padding: '12px 0' }
  // native 表示不传 duration，交回浏览器处理 / 'native' means no duration, letting the browser handle it
  const animation = () => (duration() === 'native' ? undefined : Number(duration()))

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Text type="secondary">{t('Jump duration', '跳转时长')}</Text>
        <Segmented
          size="sm"
          value={duration()}
          options={[
            { label: t('Native', '原生'), value: 'native' },
            { label: '300ms', value: '300' },
            { label: '1200ms', value: '1200' },
          ]}
          onChange={setDuration}
        />
      </div>
      <div style={{ display: 'flex', gap: '24px', height: '180px' }}>
        <div
          ref={el => {
            box = el
          }}
          tabindex={0}
          style={{
            flex: '1',
            overflow: 'auto',
            border: '1px solid var(--ew-line)',
            'border-radius': '8px',
          }}
        >
          <div id="doc-anchor-picker-one" style={sectionStyle}>
            <Text>{t('Section 1: switch the duration above, then click an anchor.', '区块 1：先切换上方的时长，再点左侧锚点。')}</Text>
          </div>
          <div id="doc-anchor-picker-two" style={sectionStyle}>
            <Text>{t('Section 2: 300ms feels quick, 1200ms is deliberately slow.', '区块 2：300ms 偏快，1200ms 刻意放慢。')}</Text>
          </div>
          <div id="doc-anchor-picker-three" style={sectionStyle}>
            <Text>{t('Section 3: native keeps the browser smooth scroll.', '区块 3：原生交给浏览器的平滑滚动。')}</Text>
          </div>
        </div>
        <div style={{ width: '120px' }}>
          <Anchor items={items()} target={() => box} duration={animation()} />
        </div>
      </div>
    </div>
  )
}

function masonryCard(label: string, height: number) {
  return (
    <Card size="sm">
      <div
        style={{
          height: `${height}px`,
          display: 'grid',
          'place-items': 'center',
          background: 'var(--ew-fill)',
          'border-radius': '6px',
        }}
      >
        <Text type="secondary">{label}</Text>
      </div>
    </Card>
  )
}

function MasonryDemo() {
  const t = useDocT()
  const heights = [120, 180, 90, 150, 110, 200, 130, 160, 100]

  return (
    <Masonry
      columns={{ xs: 1, sm: 2, md: 3 }}
      gutter={12}
      items={heights.map((height, index) => ({ key: index, data: height }))}
      itemRender={({ data, index }) =>
        masonryCard(`${t('Card', '卡片')} ${index + 1}`, data ?? 0)
      }
    />
  )
}

/* ---------------- Masonry 额外示例 ---------------- */

function MasonryResponsiveDemo() {
  const t = useDocT()
  const heights = [80, 120, 96, 140, 72, 108, 88, 132]

  return (
    <div class="doc-col">
      <Text type="secondary">
        {`columns={{ xs: 1, sm: 2, md: 4 }} / gutter={{ xs: 8, md: 16 }}`}
      </Text>
      <Masonry
        columns={{ xs: 1, sm: 2, md: 4 }}
        gutter={{ xs: 8, md: 16 }}
        items={heights.map((height, index) => ({ key: index, data: height }))}
        itemRender={({ data, index }) =>
          masonryCard(`${t('Card', '卡片')} ${index + 1}`, data ?? 0)
        }
      />
    </div>
  )
}

interface MasonryDynamicItem {
  key: number
  column?: number
  data: number
}

function MasonryDynamicDemo() {
  const t = useDocT()
  const seed = [90, 130, 110, 150, 100, 120, 80, 140]
  const [items, setItems] = createSignal<MasonryDynamicItem[]>(
    seed.map((height, index) => ({ key: index, column: index % 3, data: height })),
  )

  const add = () => {
    const nextKey = items().length ? items()[items().length - 1].key + 1 : 0
    setItems([...items(), { key: nextKey, data: 70 + ((nextKey * 37) % 90) }])
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" variant="primary" onClick={add}>
          {t('Add card', '添加卡片')}
        </Button>
        <StatusBadge label={t(`${items().length} cards`, `共 ${items().length} 张`)} tone="primary" />
      </div>
      <Masonry
        columns={3}
        gutter={12}
        items={items()}
        onLayoutChange={layout =>
          setItems(items().map(item => {
            const match = layout.find(entry => entry.key === item.key)
            return match ? { ...item, column: match.column } : item
          }))
        }
        itemRender={({ data, key }) => (
          <div class="doc-col">
            {masonryCard(`${t('Card', '卡片')} ${Number(key) + 1}`, data ?? 100)}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setItems(items().filter(item => item.key !== key))}
            >
              {t('Remove', '移除')}
            </Button>
          </div>
        )}
      />
      <div class="doc-note">
        {t(
          'onLayoutChange writes every column back to the item, so later updates keep its position; skip it and the next reflow picks the shortest column again.',
          'onLayoutChange 会把列号写回 item，后续更新即可保持位置；不写回则下次排版重新选择最短列。',
        )}
      </div>
    </div>
  )
}

function MasonrySemanticDemo() {
  const t = useDocT()
  const heights = [70, 100, 80, 120, 90, 110]

  return (
    <div class="doc-col">
      <Masonry
        columns={3}
        gutter={12}
        styles={{
          root: { background: 'var(--ew-fill)', padding: '8px', 'border-radius': '10px' },
          item: { background: 'var(--ew-card)', padding: '8px', 'border-radius': '8px' },
        }}
        items={heights.map((height, index) => ({
          key: index,
          children: (
            <div style={{ height: `${height}px`, 'place-content': 'center', display: 'grid' }}>
              <Text type="secondary">{`${t('Item', '子项')} ${index + 1}`}</Text>
            </div>
          ),
        }))}
      />
    </div>
  )
}

function BreadcrumbDemo() {
  const t = useDocT()
  const lang = useDocLang()
  const home = () => `#/${lang}/home`

  return (
    <div class="doc-col">
      <Breadcrumb
        items={[
          { title: t('Home', '首页'), href: home() },
          { title: t('Components', '组件'), href: `#/${lang}/components` },
          { title: t('Layout', '布局'), onClick: () => undefined },
          { title: t('Breadcrumb', '面包屑') },
        ]}
      />
      <Breadcrumb
        separator="›"
        items={[
          { title: t('Workspace', '工作台'), href: home() },
          { title: t('Settings', '设置'), href: `#/${lang}/components` },
          { title: t('Members', '成员') },
        ]}
      />
      <div class="doc-note">
        {t(
          'The last item is rendered as the current page (aria-current="page"); items with href or onClick become links.',
          '最后一项渲染为当前页（aria-current="page"），带 href 或 onClick 的项自动变成链接。',
        )}
      </div>
    </div>
  )
}

function ScrollbarDemo() {
  const t = useDocT()
  const lines = () => Array.from({ length: 9 }, (_, index) => index + 1)

  return (
    <div class="doc-row" style={{ 'align-items': 'flex-start', gap: '16px' }}>
      <div style={{ width: '240px' }}>
        <Scrollbar height={180} wrapStyle={{ padding: '0 10px' }}>
          <For each={lines()}>
            {index => <p class="doc-note">{t(`Line ${index}`, `第 ${index} 行`)}</p>}
          </For>
        </Scrollbar>
      </div>
      <div style={{ width: '240px' }}>
        <Scrollbar height={180} always wrapStyle={{ padding: '0 10px' }}>
          <For each={lines()}>
            {index => <p class="doc-note">{t(`Line ${index}`, `第 ${index} 行`)}</p>}
          </For>
        </Scrollbar>
      </div>
    </div>
  )
}

function ScrollbarNativeDemo() {
  const t = useDocT()

  return (
    <div style={{ width: '240px' }}>
      <Scrollbar height={160} native wrapStyle={{ padding: '0 10px' }}>
        <p class="doc-note">
          {t(
            'Native scrollbar keeps wheel, touch and keyboard behavior for free.',
            '原生模式直接复用浏览器滚轮、触摸与键盘行为。',
          )}
        </p>
        <div style={{ height: '260px' }} />
        <p class="doc-note">{t('End of the content.', '内容结束。')}</p>
      </Scrollbar>
    </div>
  )
}

export const layoutEntries: DocEntry[] = [
  {
    id: 'space',
    group: 'layout',
    name: { zh: 'Space 间距', en: 'Space' },
    desc: {
      zh: 'flex + gap 的间距排列，支持方向、换行、对齐与 split 分隔符。',
      en: 'Flex + gap spacing with direction, wrap, alignment and split separators.',
    },
    demo: () => <SpaceDemo />,
    code: `import { Divider, Space, Text } from 'ew-solid-ui'

<Space size="lg" split={<Divider direction="vertical" />}>
  <Text>Docs</Text>
  <Text>Tutorials</Text>
  <Text>Community</Text>
</Space>

<Space direction="vertical" size="sm" align="start">…</Space>`,
    demos: [
      {
        title: { zh: '对齐与数字间距', en: 'Alignment & numeric gap' },
        desc: {
          zh: 'align 控制交叉轴对齐；size 传数字时按 px 计算，便于精确控制间距。',
          en: 'align sets cross-axis alignment; a numeric size is treated as px for precise spacing.',
        },
        demo: () => <SpaceAlignDemo />,
        code: `import { Space, StatusBadge, Text } from 'ew-solid-ui'

<Space size="lg" align="end">
  <div style={{ height: '44px', width: '88px' }}>44px</div>
  <div style={{ height: '68px', width: '88px' }}>68px</div>
</Space>

<Space size={20} align="baseline">
  <Text>Baseline aligned</Text>
  <Text strong>Bold text</Text>
  <StatusBadge label="Badge" tone="primary" />
</Space>`,
      },
      {
        title: { zh: '换行与纵向分隔', en: 'Wrap & vertical split' },
        desc: {
          zh: 'wrap 让子项在宽度不足时换行；direction="vertical" 时 split 会插入横向分割线。',
          en: 'wrap folds items onto new lines; with direction="vertical" the split renders a horizontal divider.',
        },
        demo: () => <SpaceWrapDemo />,
        code: `import { Divider, Space, StatusBadge, Text } from 'ew-solid-ui'

<Space wrap size="sm">
  {tags.map(tag => <StatusBadge label={tag} tone="muted" />)}
</Space>

<Space direction="vertical" size="sm" split={<Divider />}>
  <Text>First row</Text>
  <Text>Second row</Text>
</Space>`,
      },
    ],
    props: [
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", desc: { zh: '排列方向', en: 'Direction' } },
      { name: 'size', type: "'sm' | 'md' | 'lg' | number", default: "'md'", desc: { zh: '间距，数字按 px', en: 'Gap; numbers are px' } },
      { name: 'align', type: 'start | center | end | baseline | stretch', desc: { zh: '交叉轴对齐', en: 'Cross-axis alignment' } },
      { name: 'wrap', type: 'boolean', default: 'false', desc: { zh: '是否换行', en: 'Wrap items' } },
      { name: 'split', type: 'JSX.Element', desc: { zh: '子项之间的分隔内容', en: 'Separator between items' } },
    ],
  },
  {
    id: 'divider',
    group: 'layout',
    name: { zh: 'Divider 分割线', en: 'Divider' },
    desc: {
      zh: '横向 / 纵向分割线，支持虚线与带文案（左、中、右）。',
      en: 'Horizontal / vertical divider with dashed and labeled variants.',
    },
    demo: () => <DividerDemo />,
    code: `import { Divider } from 'ew-solid-ui'

<Divider />
<Divider label="Left aligned" labelPosition="left" dashed />
<Divider direction="vertical" />`,
    demos: [
      {
        title: { zh: '文案支持 JSX', en: 'JSX labels' },
        desc: {
          zh: 'label 可以是 JSX 元素，常用于放置徽章、行内代码或强调文字。',
          en: 'label accepts JSX, so badges, inline code or emphasised text all work.',
        },
        demo: () => <DividerLabelDemo />,
        code: `import { Divider, Space, StatusBadge, Text } from 'ew-solid-ui'

<Divider
  label={
    <Space size="sm">
      <Text strong>Section title</Text>
      <StatusBadge label="New" tone="success" />
    </Space>
  }
/>

<Divider label={<Text type="secondary">Dashed + right aligned</Text>} labelPosition="right" dashed />`,
      },
      {
        title: { zh: '工具栏分组', en: 'Toolbar grouping' },
        desc: {
          zh: 'direction="vertical" 的分割线高 1em 并随行内文字居中，适合把工具栏按钮分组。',
          en: 'A vertical divider is 1em tall and centered with the text, ideal for grouping toolbar buttons.',
        },
        demo: () => <DividerToolbarDemo />,
        code: `import { Button, Divider, Space } from 'ew-solid-ui'

<Space size="sm">
  <Button size="sm" variant="ghost">Copy</Button>
  <Divider direction="vertical" />
  <Button size="sm" variant="ghost">Paste</Button>
  <Divider direction="vertical" dashed />
  <Button size="sm" variant="ghost">Cut</Button>
</Space>`,
      },
    ],
    props: [
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", desc: { zh: '方向', en: 'Direction' } },
      { name: 'dashed', type: 'boolean', default: 'false', desc: { zh: '虚线', en: 'Dashed' } },
      { name: 'label', type: 'JSX.Element | string', desc: { zh: '横向文案', en: 'Horizontal label' } },
      { name: 'labelPosition', type: "'left' | 'center' | 'right'", default: "'center'", desc: { zh: '文案位置', en: 'Label position' } },
    ],
  },
  {
    id: 'flex',
    group: 'layout',
    name: { zh: 'Flex 弹性布局', en: 'Flex' },
    desc: {
      zh: 'display:flex 的薄封装：方向、换行、gap、对齐与自身 flex；其余原生属性与事件（ref / onClick / style / aria-*）透传到根节点。',
      en: 'Thin display:flex wrapper: direction, wrap, gap, alignment and flex; remaining native attributes and events (ref / onClick / style / aria-*) are forwarded to the root.',
    },
    demo: () => <FlexDemo />,
    code: `import { Flex } from 'ew-solid-ui'

<Flex justify="between" gap={12}>…</Flex>
<Flex vertical gap={8}>…</Flex>`,
    demos: [
      {
        title: { zh: '主轴与交叉轴对齐', en: 'Main & cross axis alignment' },
        desc: {
          zh: 'justify 控制主轴分布，align 控制交叉轴对齐；同一份内容换对齐方式差异很明显。',
          en: 'justify distributes along the main axis, align along the cross axis.',
        },
        demo: () => <FlexAlignDemo />,
        code: `import { Flex } from 'ew-solid-ui'

<Flex justify="between" align="center" gap={12}>
  <div style={{ height: '44px', width: '88px' }}>center</div>
  <div style={{ height: '68px', width: '88px' }}>center</div>
</Flex>

<Flex justify="around" align="end" gap={12}>…</Flex>`,
      },
      {
        title: { zh: '换行与自适应剩余空间', en: 'Wrap & grow' },
        desc: {
          zh: '嵌套的 Flex 用 flex={1} 占满剩余宽度，wrap 负责在空间不足时折行。',
          en: 'A nested Flex with flex={1} fills the remaining width; wrap folds items when space runs out.',
        },
        demo: () => <FlexWrapDemo />,
        code: `import { Flex } from 'ew-solid-ui'

<Flex gap={8}>
  <div style={{ width: '96px' }}>Fixed 96px</div>
  <Flex flex={1} gap={8}>
    <div style={{ flex: '1' }}>Auto 1</div>
    <div style={{ flex: '1' }}>Auto 2</div>
  </Flex>
</Flex>

<Flex wrap gap={8}>
  {labels.map(label => <div style={{ width: '120px' }}>{label}</div>)}
</Flex>`,
      },
      {
        title: { zh: '原生属性与事件透传', en: 'Native attributes and events' },
        since: '0.0.13',
        desc: {
          zh: 'Flex 接受 ref、onClick、style、aria-* 等原生属性并透传到根 div；style 与内置的 display / 方向 / gap 合并，同名时以传入值为准。',
          en: 'Flex accepts ref, onClick, style and aria-* and forwards them to the root div; style merges with the built-in display / direction / gap and wins on conflicts.',
        },
        demo: () => <FlexNativeDemo />,
        code: `import { Flex } from 'ew-solid-ui'

<Flex
  gap={12}
  align="center"
  role="group"
  aria-label="Clickable container"
  onClick={() => setCount(value => value + 1)}
  style={{ padding: '12px', background: 'var(--ew-fill)', cursor: 'pointer' }}
>
  <Text>Click anywhere inside the container</Text>
</Flex>`,
      },
      {
        title: { zh: '断点映射：媒体查询自己接管方向与间距', en: 'Breakpoint maps: media queries take over direction and gap' },
        since: '0.0.13',
        desc: {
          zh: 'direction / gap / align / justify / wrap 都接受 { base, sm, md, lg, xl } 映射：传映射后不再写内联样式，改由 CSS 变量与媒体查询切换，服务端首屏就是正确布局。标量写法与旧版一致，仍是内联样式。断点固定为 640 / 768 / 1024 / 1280（都是 min-width）；display 始终以内联形式写出，这是 Flex 的语义，所以需要在媒体查询里把 display 切成 none / grid 时请改用业务 class，而不是依赖 Flex。',
          en: 'direction / gap / align / justify / wrap all accept a { base, sm, md, lg, xl } map: with a map no inline style is written and CSS variables plus media queries take over, so the first SSR paint is already correct. Scalar values keep the old inline behaviour. Breakpoints are fixed at 640 / 768 / 1024 / 1280 (all min-width), and display is always written inline — that is what Flex means — so switch display to none / grid inside a media query with a business class instead of relying on Flex.',
        },
        demo: () => <FlexResponsiveDemo />,
        code: `import { Flex } from 'ew-solid-ui'

<Flex direction={{ base: 'column', md: 'row' }} gap={{ base: 8, md: 16 }}>
  <div>1</div>
  <div>2</div>
</Flex>

<Flex align={{ base: 'start', lg: 'center' }} justify={{ md: 'between' }}>…</Flex>`,
      },
      {
        title: { zh: '语义标签与 grid 容器', en: 'Semantic tags and grid containers' },
        since: '0.0.13',
        desc: {
          zh: 'as 让 Flex 渲染成 section / ul / nav 这类语义标签，display="grid" 则把它当网格容器用（grid / inline-grid），卡片流、统计栅格不必再用 style 覆盖 display。display 优先于 inline。',
          en: 'as renders Flex as a semantic tag such as section / ul / nav, while display="grid" turns it into a grid container (grid / inline-grid), so card flows and stat grids no longer override display through style. display wins over inline.',
        },
        demo: () => <FlexSemanticDemo />,
        code: `import { Flex } from 'ew-solid-ui'

<Flex
  as="section"
  display="grid"
  gap={12}
  aria-label="Stat grid"
  style={{ 'grid-template-columns': 'repeat(auto-fit, minmax(120px, 1fr))' }}
>
  <div>Card 1</div>
  <div>Card 2</div>
</Flex>`,
      },
    ],
    props: [
      { name: 'vertical', type: 'boolean', default: 'false', desc: { zh: '纵向排列，优先于 direction', en: 'Column direction; wins over direction' } },
      { name: 'direction', type: "'row' | 'column' | 断点映射", desc: { zh: '方向；映射走 CSS 变量', en: 'Direction; a map goes through CSS variables' } },
      { name: 'wrap', type: 'boolean | 断点映射', default: 'false', desc: { zh: '换行', en: 'Wrap' } },
      { name: 'gap', type: 'number | string | 断点映射', desc: { zh: '间距，数字按 px', en: 'Gap; number = px' } },
      { name: 'align / justify', type: 'string | 断点映射', desc: { zh: '交叉轴 / 主轴对齐', en: 'Cross / main axis alignment' } },
      { name: 'flex', type: 'number | string', desc: { zh: '自身 flex 简写', en: 'Self flex shorthand' } },
      { name: 'inline', type: 'boolean', default: 'false', desc: { zh: 'inline-flex', en: 'inline-flex' } },
      { name: 'display', type: "'flex' | 'inline-flex' | 'grid' | 'inline-grid'", desc: { zh: '显式 display，覆盖 inline 的推导；始终以内联样式写出（0.0.13 起）', en: 'Explicit display overriding the inline shorthand; always written inline (since 0.0.13)' } },
      { name: 'as', type: "'div' | 'section' | 'article' | 'header' | 'footer' | 'aside' | 'nav' | 'main' | 'ul' | 'ol' | 'li' | 'form' | 'fieldset'", default: "'div'", desc: { zh: '渲染的语义标签（0.0.13 起）', en: 'Rendered semantic tag (since 0.0.13)' } },
      { name: 'display', type: "'flex' | 'inline-flex' | 'grid' | 'inline-grid'", desc: { zh: '显式 display，默认由 inline 推导；传 grid 即网格容器（0.0.13 起）', en: 'Explicit display, derived from inline by default; grid turns it into a grid container (since 0.0.13)' } },
      { name: 'class / style / onClick / ref / aria-*', type: '原生属性', desc: { zh: '透传到根节点，style 与内置布局样式合并', en: 'Forwarded to the root element; style merges with the built-in layout rules' } },
    ],
  },
  {
    id: 'container',
    group: 'layout',
    name: { zh: 'Container 内容容器', en: 'Container' },
    desc: {
      zh: '只负责最大宽度、左右内边距与水平居中，等价于手写的 width: min(1180px, 100% - 32px)，可以嵌套复用。',
      en: 'Owns max width, horizontal padding and centring only, equivalent to a hand-written width: min(1180px, 100% - 32px); safe to nest.',
    },
    badge: { zh: '0.0.13 新增', en: 'Added in 0.0.13' },
    demo: () => <ContainerDemo />,
    code: `import { Container } from 'ew-solid-ui'

<Container>…</Container>
<Container size="sm" padding={24}>…</Container>
<Container as="section" maxWidth={1440}>…</Container>
<Container size="none" as="article">…</Container>`,
    props: [
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg' | 'full' | 'none'",
        default: "'lg'",
        desc: {
          zh: '内容宽度预设：720 / 960 / 1180 / 撑满；none 是纯语义壳，不限宽度也不加内边距',
          en: 'Content width presets: 720 / 960 / 1180 / full; none is a bare semantic shell with no max width and no padding',
        },
      },
      {
        name: 'maxWidth',
        type: 'number | string',
        desc: { zh: '内容最大宽度，数字按 px，优先于 size', en: 'Max content width (number = px); wins over size' },
      },
      {
        name: 'padding',
        type: 'number | string',
        default: '16',
        desc: { zh: '左右内边距，数字按 px', en: 'Horizontal padding; number = px' },
      },
      {
        name: 'as',
        type: "'div' | 'section' | 'article' | 'header' | 'footer' | 'aside' | 'nav'",
        default: "'div'",
        desc: { zh: '渲染标签；页面级 main 仍由 LayoutContent 提供', en: 'Rendered tag; the page-level main still belongs to LayoutContent' },
      },
    ],
  },
  {
    id: 'grid',
    group: 'layout',
    name: { zh: 'Grid 栅格', en: 'Grid' },
    desc: {
      zh: 'Row / Col 12 栅格，gutter 负边距，xs / sm / md / lg / xl 断点用 CSS 变量切换。',
      en: 'Row / Col 12-column grid with gutter and CSS-driven xs–xl breakpoints.',
    },
    demo: () => <GridDemo />,
    code: `import { Col, Row } from 'ew-solid-ui'

<Row gutter={[12, 12]}>
  <Col span={6}>…</Col>
  <Col span={6}>…</Col>
  <Col span={12}>…</Col>
  <Col xs={24} sm={12} md={8}>…</Col>
</Row>`,
    demos: [
      {
        title: { zh: '偏移与水平居中', en: 'Offset & centering' },
        desc: {
          zh: 'offset 以 1/12 为单位把列右移，justify 让行内剩余空间居中或两端分布。',
          en: 'offset shifts a column by 1/12 steps; justify distributes the leftover space.',
        },
        demo: () => <GridOffsetDemo />,
        code: `import { Col, Row } from 'ew-solid-ui'

<Row gutter={[12, 12]}>
  <Col span={8}>…</Col>
  <Col span={8} offset={8}>…</Col>
</Row>

<Row gutter={[12, 12]} justify="center">
  <Col span={6}>…</Col>
  <Col span={6}>…</Col>
</Row>`,
      },
      {
        title: { zh: '响应式断点与行对齐', en: 'Breakpoints & row alignment' },
        desc: {
          zh: '断点可以写数字或 { span, offset } 对象；Row 的 align 控制不同高度列的垂直对齐。',
          en: 'Breakpoints accept numbers or a { span, offset } object; Row align handles vertical alignment.',
        },
        demo: () => <GridBreakpointDemo />,
        code: `import { Col, Row } from 'ew-solid-ui'

<Row gutter={[12, 12]}>
  <Col xs={24} md={{ span: 12 }} xl={8}>…</Col>
  <Col xs={24} md={24} xl={8}>…</Col>
</Row>

<Row gutter={[12, 12]} align="middle">
  <Col span={12}>…</Col>
  <Col span={12}>…</Col>
</Row>`,
      },
    ],
    props: [
      { name: 'gutter', type: 'number | [number, number]', desc: { zh: '水平 / 垂直栅格间距', en: 'Horizontal / vertical gutter' } },
      { name: 'align', type: "'top' | 'middle' | 'bottom'", desc: { zh: '行内交叉轴对齐', en: 'Row align' } },
      { name: 'justify', type: 'start | center | end | space-between | space-around', desc: { zh: '主轴排列', en: 'Row justify' } },
      { name: 'span / offset', type: 'number', desc: { zh: 'Col 栅格占位 / 偏移', en: 'Col span / offset' } },
      { name: 'xs / sm / md / lg / xl', type: 'number | { span?, offset? }', desc: { zh: '响应式栅格', en: 'Responsive spans' } },
    ],
  },
  {
    id: 'layout',
    group: 'layout',
    name: { zh: 'Layout 布局', en: 'Layout' },
    desc: {
      zh: 'Layout / Header / Sider / Content / Footer 页面骨架；Sider 支持受控折叠、动态断点与深色主题，各层可透传 role 等原生属性。',
      en: 'Layout / Header / Sider / Content / Footer shell; Sider supports controlled collapse, breakpoints and dark theme, and every layer forwards native attributes such as role.',
    },
    demo: () => <LayoutDemo />,
    code: `import {
  Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutSider,
} from 'ew-solid-ui'

<Layout hasSider style={{ height: '100vh' }}>
  <LayoutSider width={200} collapsible collapsed={collapsed()} onCollapse={setCollapsed}>
    Sider navigation
  </LayoutSider>
  <Layout>
    <LayoutHeader>Page title</LayoutHeader>
    <LayoutContent>Content</LayoutContent>
    <LayoutFooter>Footer</LayoutFooter>
  </Layout>
</Layout>`,
    demos: [
      {
        title: { zh: '深色侧栏与受控折叠', en: 'Dark sider & controlled collapse' },
        desc: {
          zh: 'theme 切换侧栏配色；collapsed 搭配 onCollapse 把折叠状态交给使用方，collapsedWidth 决定折叠后的宽度。',
          en: 'theme switches the sider look; collapsed + onCollapse make the state controlled, collapsedWidth sets the collapsed size.',
        },
        demo: () => <LayoutDarkDemo />,
        code: `import { Layout, LayoutContent, LayoutHeader, LayoutSider } from 'ew-solid-ui'

const [collapsed, setCollapsed] = createSignal(false)

<Layout hasSider style={{ height: '240px' }}>
  <LayoutSider
    theme="dark"
    width={160}
    collapsedWidth={56}
    collapsible
    collapsed={collapsed()}
    onCollapse={setCollapsed}
  >
    Sider navigation
  </LayoutSider>
  <Layout>
    <LayoutHeader>Console</LayoutHeader>
    <LayoutContent>Content</LayoutContent>
  </Layout>
</Layout>`,
      },
      {
        title: { zh: '顶部导航 + 内嵌侧栏', en: 'Header with nested sider' },
        desc: {
          zh: 'Layout 可以嵌套：外层纵向排 Header / Footer，内层用 hasSider 把侧栏限制在内容区。',
          en: 'Layouts nest: the outer one stacks Header / Footer, the inner hasSider keeps the sider inside the content area.',
        },
        demo: () => <LayoutTopSiderDemo />,
        code: `import {
  Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutSider,
} from 'ew-solid-ui'

<Layout style={{ height: '240px' }}>
  <LayoutHeader height="44px">Top navigation</LayoutHeader>
  <Layout hasSider style={{ flex: '1', 'min-height': '0' }}>
    <LayoutSider width={140}>Nested sider</LayoutSider>
    <LayoutContent>Content</LayoutContent>
  </Layout>
  <LayoutFooter>Footer</LayoutFooter>
</Layout>`,
      },
      {
        title: { zh: 'role 透传到地标元素', en: 'Forward role to landmarks' },
        since: '0.0.12',
        desc: {
          zh: 'Layout / Header / Sider / Content / Footer 会把 role 透传到各自的 div / header / aside / main / footer，自定义地标语义不用再包一层原生标签。',
          en: 'Layout / Header / Sider / Content / Footer forward role to their div / header / aside / main / footer, so custom landmark semantics need no extra native wrapper.',
        },
        demo: () => <LayoutRoleDemo />,
        code: `import {
  Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutSider,
} from 'ew-solid-ui'

<Layout role="application">
  <LayoutHeader role="banner">Console</LayoutHeader>
  <Layout hasSider>
    <LayoutSider role="navigation" width={160}>Navigation</LayoutSider>
    <LayoutContent role="region">Content</LayoutContent>
  </Layout>
  <LayoutFooter role="contentinfo">Footer</LayoutFooter>
</Layout>`,
      },
    ],
    props: [
      { name: 'hasSider', type: 'boolean', default: 'false', desc: { zh: 'Layout 是否横排侧栏', en: 'Row layout with sider' } },
      { name: 'width', type: 'number | string', default: 'var(--ew-layout-sider-width)', desc: { zh: 'Sider 展开宽度', en: 'Sider width' } },
      { name: 'collapsedWidth', type: 'number', default: '64', desc: { zh: 'Sider 折叠宽度', en: 'Collapsed width' } },
      { name: 'collapsed / onCollapse', type: 'boolean / (v: boolean) => void', desc: { zh: '受控折叠', en: 'Controlled collapse' } },
      { name: 'collapsible', type: 'boolean', default: 'false', desc: { zh: '显示折叠按钮', en: 'Show collapse trigger' } },
      { name: 'theme', type: "'light' | 'dark'", default: "'light'", desc: { zh: 'Sider 主题', en: 'Sider theme' } },
      { name: 'breakpoint', type: "'sm' | 'md' | 'lg'", desc: { zh: '低于断点自动折叠', en: 'Auto collapse under breakpoint' } },
      { name: 'height', type: 'string', desc: { zh: 'Header 高度', en: 'Header height' } },
      { name: 'role', type: 'string', desc: { zh: '透传到 Layout / Header / Sider / Content / Footer 对应的原生地标元素', en: 'Forwarded to the matching native landmark of Layout / Header / Sider / Content / Footer' } },
      {
        name: 'bare',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: 'Header / Content / Footer / Sider 的裸模式：去掉默认高度、内边距、边框、背景与 overflow；Header 仍保留 flex 横排，需要块级布局时用 CSS 覆盖 display。bare 侧栏也不再包一层 sider-body',
          en: 'Bare mode for Header / Content / Footer / Sider: drops the default height, padding, border, background and overflow; a bare header keeps the flex row, so override display in CSS for block layout. A bare sider also omits the sider-body wrapper',
        },
      },
      { name: 'class / style / onClick / ref / aria-*', type: '原生属性', desc: { zh: '透传到各层根元素（div / header / aside / main / footer）', en: 'Forwarded to each root element (div / header / aside / main / footer)' } },
    ],
  },
  {
    id: 'splitter',
    group: 'layout',
    name: { zh: 'Splitter 分栏', en: 'Splitter' },
    desc: {
      zh: '两栏拖动分栏，Pointer Events 计算占比并写入 flex-basis；separator 支持方向键、Home / End 微调。',
      en: 'Two-pane splitter using Pointer Events; the separator supports arrow keys and Home / End.',
    },
    demo: () => <SplitterDemo />,
    code: `import { Splitter } from 'ew-solid-ui'

<Splitter
  panels={[
    { size: 40, content: <div>Left</div> },
    { size: 60, content: <div>Right</div> },
  ]}
  onResize={([left, right]) => console.log(left, right)}
/>

<Splitter orientation="vertical" panels={[...]} />`,
    demos: [
      {
        title: { zh: '限制占比并回显尺寸', en: 'Limits & size readout' },
        desc: {
          zh: 'min / max 限定第一栏的拖动范围，onResize 给出两栏的实时百分比。',
          en: 'min / max clamp the first pane; onResize reports live percentages.',
        },
        demo: () => <SplitterLimitDemo />,
        code: `import { Splitter, StatusBadge } from 'ew-solid-ui'

const [sizes, setSizes] = createSignal<[number, number]>([30, 70])

<Splitter
  onResize={next => setSizes(next)}
  panels={[
    { size: 30, min: 20, max: 70, content: <div>Left pane</div> },
    { content: <div>Right pane</div> },
  ]}
/>

<StatusBadge label={'Left ' + Math.round(sizes()[0]) + '%'} />`,
      },
      {
        title: { zh: '上下分栏做列表与详情', en: 'Vertical list / detail panes' },
        desc: {
          zh: 'orientation="vertical" 上下分栏，面板各自滚动，适合做成列表 + 详情。',
          en: 'orientation="vertical" splits top/bottom; each pane scrolls on its own — good for list + detail.',
        },
        demo: () => <SplitterListDemo />,
        code: `import { Button, Divider, Flex, Splitter, Text } from 'ew-solid-ui'

<Splitter
  orientation="vertical"
  panels={[
    {
      size: 45,
      min: 30,
      content: (
        <Flex vertical gap={6}>
          {folders.map(folder => <Button size="sm" block>{folder}</Button>)}
        </Flex>
      ),
    },
    { content: <Text>Details</Text> },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'panels', type: '[SplitterPanel, SplitterPanel]', desc: { zh: '{ content, size?, min?, max? }', en: '{ content, size?, min?, max? }' } },
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", desc: { zh: '左右 / 上下分栏', en: 'Horizontal or vertical' } },
      { name: 'onResize', type: '(sizes: [number, number]) => void', desc: { zh: '拖动 / 键盘调整后的占比', en: 'Sizes after drag or keyboard' } },
    ],
  },
  {
    id: 'scrollbar',
    group: 'layout',
    badge: { zh: '0.0.12 新增', en: 'New in 0.0.12' },
    name: { zh: 'Scrollbar 滚动条', en: 'Scrollbar' },
    desc: {
      zh: '自定义滚动条：隐藏原生滚动条，按内容比例绘制滑块，支持拖动、点击轨道跳转、常显与原生模式。滑块要贴着容器内壁绘制，所以容器会裁剪溢出内容——选中态外扩的高亮条、负偏移的 ::before 这类装饰会被切掉，需要溢出可见时请用 native 模式，把滚动交回浏览器。',
      en: 'Custom scrollbar: hides the native bars, derives the thumb size from the content ratio, and supports dragging, track clicks, always-on and native modes. The thumb must hug the container, so the container clips overflow — decoration such as outset selection bars or negatively offset ::before pseudo-elements gets cut off; use native mode when overflow must stay visible.',
    },
    demo: () => <ScrollbarDemo />,
    code: `import { Scrollbar } from 'ew-solid-ui'

<Scrollbar height={180}>
  <LongContent />
</Scrollbar>

<Scrollbar height={180} always>
  <LongContent />
</Scrollbar>`,
    demos: [
      {
        title: { zh: '原生模式', en: 'Native mode' },
        desc: {
          zh: 'native 保留浏览器滚动条，滚轮、触摸与键盘都由浏览器处理，只统一高度与容器结构。',
          en: 'native keeps the browser bar and leaves wheel, touch and keyboard to the browser while keeping the height and container structure.',
        },
        since: '0.0.12',
        demo: () => <ScrollbarNativeDemo />,
        code: `import { Scrollbar } from 'ew-solid-ui'

<Scrollbar height={160} native>
  <LongContent />
</Scrollbar>`,
      },
    ],
    props: [
      { name: 'height / maxHeight', type: 'number | string', desc: { zh: '固定 / 最大高度，数字按 px', en: 'Fixed / maximum height; numbers are px' } },
      { name: 'native', type: 'boolean', default: 'false', desc: { zh: '使用浏览器原生滚动条', en: 'Use the native scrollbar' } },
      { name: 'always', type: 'boolean', default: 'false', desc: { zh: '始终显示滑块', en: 'Always show the thumbs' } },
      { name: 'minSize', type: 'number', default: '20', desc: { zh: '滑块最小长度（px）', en: 'Minimum thumb length in px' } },
      { name: 'tag', type: 'string', default: "'div'", desc: { zh: '根节点标签', en: 'Root tag' } },
      { name: 'wrapClass / wrapStyle', type: 'string / CSSProperties', desc: { zh: '滚动容器类名与样式', en: 'Class and style of the scroll container' } },
      { name: 'viewClass / viewStyle', type: 'string / CSSProperties', desc: { zh: '内容容器类名与样式', en: 'Class and style of the content container' } },
      { name: 'onScroll', type: '(state: { scrollTop, scrollLeft }) => void', desc: { zh: '滚动时回调原生偏移', en: 'Fires on scroll with the native offsets' } },
      { name: 'ref', type: '(instance: ScrollbarInstance) => void', desc: { zh: '拿到 setScrollTop / setScrollLeft / update 与两个容器', en: 'Exposes setScrollTop / setScrollLeft / update plus both containers' } },
    ],
  },
  {
    id: 'affix',
    group: 'layout',
    name: { zh: 'Affix 固钉', en: 'Affix' },
    desc: {
      zh: '用 position: sticky 钉在滚动容器顶部，保留原占位；支持自定义滚动容器与吸顶状态回调。吸顶时会自动加上 .ew-affix--fixed 类（默认为其加上 --ew-shadow-sm 投影），可以直接用这个类做投影、描边等视觉区分，也可以用 --ew-affix-z-index 调整层级。',
      en: 'Pins with position: sticky inside the scroll container while keeping its layout slot; supports a custom container and affixed callback. While stuck it adds the .ew-affix--fixed class (which carries --ew-shadow-sm by default), so product code can hook that class for shadows or borders, and --ew-affix-z-index adjusts the stacking level.',
    },
    demo: () => <AffixDemo />,
    code: `import { Affix } from 'ew-solid-ui'

<Affix offsetTop={64}>
  <Header />
</Affix>

<Affix offsetTop={8} target={() => scrollBox} onChange={setAffixed}>
  <Toolbar />
</Affix>`,
    demos: [
      {
        title: { zh: '监听吸顶状态', en: 'Track affixed state' },
        desc: {
          zh: 'onChange 在吸顶状态切换时回调，用来联动外部徽章、埋点等逻辑；只做视觉区分则不必监听，直接覆盖组件自动加上的 .ew-affix--fixed 即可。',
          en: 'onChange fires when the affixed state flips, which suits external badges or analytics. Purely visual cues need no state at all — just override the .ew-affix--fixed class the component applies automatically.',
        },
        demo: () => <AffixStateDemo />,
        code: `import { Affix, StatusBadge, Text } from 'ew-solid-ui'

const [affixed, setAffixed] = createSignal(false)
let scrollBox: HTMLDivElement | undefined

<div ref={el => { scrollBox = el }} style={{ height: '200px', overflow: 'auto' }}>
  <Affix offsetTop={32} target={() => scrollBox} onChange={setAffixed}>
    <Text strong>Sticky toolbar</Text>
  </Affix>
  <div style={{ height: '520px' }}>Scroll area</div>
</div>

<StatusBadge label={affixed() ? 'Affixed' : 'Not affixed'} />

/* 纯视觉联动：吸顶时组件自动加上 .ew-affix--fixed，直接覆盖即可 */
/* Visual only: the component adds .ew-affix--fixed while stuck, override it directly */
.ew-affix--fixed {
  box-shadow: none;
  border-bottom: 1px solid var(--ew-line);
}`,
      },
      {
        title: { zh: '两层固钉叠加', en: 'Stacked affixes' },
        desc: {
          zh: 'offsetTop 同时决定吸顶位置，两行分别用 0 和 44 就能上下叠住。',
          en: 'offsetTop doubles as the sticky position, so 0 and 44 stack two rows.',
        },
        demo: () => <AffixStackDemo />,
        code: `import { Affix } from 'ew-solid-ui'

<Affix offsetTop={0} target={() => scrollBox}>
  <div style={{ height: '44px' }}>Filter tabs</div>
</Affix>

<div style={{ height: '320px' }}>List content</div>

<Affix offsetTop={44} target={() => scrollBox}>
  <div style={{ height: '36px' }}>Stats</div>
</Affix>`,
      },
    ],
    props: [
      { name: 'offsetTop', type: 'number', default: '0', desc: { zh: '吸顶距离', en: 'Offset from the top' } },
      { name: 'target', type: 'string | HTMLElement | (() => HTMLElement | undefined)', desc: { zh: '滚动容器（选择器或元素），默认 window', en: 'Scroll container (selector or element), defaults to window' } },
      { name: 'onChange', type: '(affixed: boolean) => void', desc: { zh: '吸顶状态变化', en: 'Affixed state change' } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '需要固钉的内容', en: 'Content to pin' } },
    ],
  },
  {
    id: 'anchor',
    group: 'layout',
    name: { zh: 'Anchor 锚点导航', en: 'Anchor' },
    desc: {
      zh: '按滚动位置自动高亮当前区块，支持嵌套子项、自定义滚动容器与平滑跳转。',
      en: 'Highlights the current section while scrolling; supports nested items, custom scroll containers and smooth jumps.',
    },
    demo: () => <AnchorDemo />,
    code: `import { Anchor } from 'ew-solid-ui'

<Anchor
  items={[
    { key: 'intro', href: '#intro', title: 'Introduction' },
    { key: 'usage', href: '#usage', title: 'Usage', children: [{ key: 'api', href: '#api', title: 'API' }] },
  ]}
  offsetTop={64}
  onChange={key => console.log(key)}
/>

<Anchor items={items} target={() => scrollBox} />`,
    demos: [
      {
        title: { zh: '受控高亮当前项', en: 'Controlled active key' },
        desc: {
          zh: 'onChange 暴露当前高亮项的 key，可同步面包屑、页面标题等外部状态。',
          en: 'onChange exposes the active key so external UI can stay in sync.',
        },
        demo: () => <AnchorStateDemo />,
        code: `import { Anchor, StatusBadge } from 'ew-solid-ui'

const [active, setActive] = createSignal('overview')

<Anchor
  items={[
    { key: 'overview', href: '#overview', title: 'Overview' },
    { key: 'install', href: '#install', title: 'Installation' },
  ]}
  target={() => scrollBox}
  onChange={setActive}
/>

<StatusBadge label={'Current: ' + active()} />`,
      },
      {
        title: { zh: '多级嵌套与偏移', en: 'Nested items & offset' },
        desc: {
          zh: 'items 支持多层 children；offsetTop 用于修正吸顶头部的高度。',
          en: 'items nest arbitrarily deep; offsetTop compensates for a sticky header.',
        },
        demo: () => <AnchorNestedDemo />,
        code: `import { Anchor } from 'ew-solid-ui'

<Anchor
  items={[
    {
      key: 'basic',
      href: '#basic',
      title: 'Basics',
      children: [{ key: 'quick', href: '#quick', title: 'Quick start' }],
    },
    {
      key: 'advance',
      href: '#advance',
      title: 'Advanced',
      children: [
        {
          key: 'theme',
          href: '#theme',
          title: 'Theme',
          children: [{ key: 'dark', href: '#dark', title: 'Dark mode' }],
        },
      ],
    },
  ]}
  target={() => scrollBox}
  offsetTop={12}
/>`,
      },
      {
        title: { zh: 'Button 形态链接', en: 'Button-based links' },
        since: '0.0.7',
        desc: {
          zh: 'linkAs="button" 复用 Button 的 link 变体，适合需要与按钮统一交互与主题皮肤的场景；默认仍是原生 a。',
          en: 'linkAs="button" reuses the Button link variant when you want shared button interactions and theming; a plain <a> stays the default.',
        },
        demo: () => <AnchorButtonDemo />,
        code: `import { Anchor } from 'ew-solid-ui'

<Anchor items={items} linkAs="button" target={() => scrollBox} />`,
      },
      {
        title: { zh: '自定义动画时长与结束回调', en: 'Custom duration & end callback' },
        since: '0.0.14',
        desc: {
          zh: 'duration 指定跳转动画时长（毫秒），此时走逐帧缓动，时长精确可控；onEnd 在滚动结束时触发，可用来收起菜单、上报埋点。不传 duration 时仍交给原生平滑滚动，可被用户滚轮即时打断。',
          en: 'duration sets the jump animation length in ms and switches to frame-based easing, so the length is exact; onEnd fires once the scroll stops, e.g. to close a menu or report analytics. Without duration the native smooth scroll is kept and stays interruptible.',
        },
        demo: () => <AnchorDurationDemo />,
        code: `import { Anchor } from 'ew-solid-ui'

<Anchor
  items={items}
  target={() => scrollBox}
  duration={600}
  onEnd={() => setFinished(true)}
/>`,
      },
      {
        title: { zh: '跳转时长可调', en: 'Adjustable jump duration' },
        since: '0.0.14',
        desc: {
          zh: '把 duration 接成状态即可让使用方切换时长；切到「原生」时不传 duration，回到浏览器的平滑滚动，跳转可被用户随时打断。',
          en: 'Wiring duration to state lets the consumer switch lengths; the Native option passes nothing so the browser smooth scroll takes over and stays interruptible.',
        },
        demo: () => <AnchorDurationPickerDemo />,
        code: `import { Anchor, Segmented } from 'ew-solid-ui'

const [duration, setDuration] = createSignal('native')

<Segmented
  value={duration()}
  options={[
    { label: 'Native', value: 'native' },
    { label: '300ms', value: '300' },
    { label: '1200ms', value: '1200' },
  ]}
  onChange={setDuration}
/>

<Anchor
  items={items}
  target={() => scrollBox}
  duration={duration() === 'native' ? undefined : Number(duration())}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'AnchorItem[]', desc: { zh: '{ key, title, href, children? }', en: '{ key, title, href, children? }' } },
      { name: 'target', type: 'string | HTMLElement | (() => HTMLElement | undefined)', desc: { zh: '滚动容器（选择器或元素），默认 window', en: 'Scroll container (selector or element), defaults to window' } },
      { name: 'offsetTop', type: 'number', default: '0', desc: { zh: '高亮判定偏移', en: 'Offset for active detection' } },
      { name: 'duration', type: 'number', desc: { zh: '跳转动画时长（毫秒），传入后走逐帧缓动（0.0.14-beta.3 起）', en: 'Jump animation length in ms; switches to frame-based easing (since 0.0.14-beta.3)' } },
      { name: 'onEnd', type: '() => void', desc: { zh: '跳转滚动结束回调（0.0.14-beta.3 起）', en: 'Called when the jump scroll ends (since 0.0.14-beta.3)' } },
      { name: 'onChange', type: '(activeKey: string) => void', desc: { zh: '高亮变化', en: 'Active key change' } },
      { name: 'linkAs', type: "'a' | 'button'", default: "'a'", desc: { zh: '链接形态；button 复用 Button 的 link 变体', en: "Link render mode; 'button' reuses the Button link variant" } },
    ],
  },
  {
    id: 'masonry',
    group: 'layout',
    name: { zh: 'Masonry 瀑布流', en: 'Masonry' },
    desc: {
      zh: 'JS 计算列高 + 绝对定位的瀑布流，能力对齐 antd：最短列优先、固定列 / 固定高度、响应式列数与间距、itemRender 与 onLayoutChange。',
      en: 'A masonry layout that measures items and positions them absolutely, aligned with antd: shortest-column placement, fixed column / height, responsive columns and gutters, itemRender and onLayoutChange.',
    },
    demo: () => <MasonryDemo />,
    code: `import { Card, Masonry } from 'ew-solid-ui'

const heights = [120, 180, 90, 150, 110, 200, 130, 160, 100]

<Masonry
  columns={{ xs: 1, sm: 2, md: 3 }}
  gutter={12}
  items={heights.map((height, index) => ({ key: index, data: height }))}
  itemRender={({ data, index }) => (
    <Card size="sm">Card {index + 1} · {data}px</Card>
  )}
/>`,
    demos: [
      {
        title: { zh: '响应式列数与间距', en: 'Responsive columns & gutter' },
        since: '0.0.7',
        desc: {
          zh: 'columns 与 gutter 都支持断点对象，gutter 还支持 [水平, 垂直] 两值写法。',
          en: 'Both columns and gutter accept breakpoint objects; gutter also accepts [horizontal, vertical].',
        },
        demo: () => <MasonryResponsiveDemo />,
        code: `import { Masonry } from 'ew-solid-ui'

<Masonry
  columns={{ xs: 1, sm: 2, md: 4 }}
  gutter={{ xs: 8, md: 16 }}
  items={items}
  itemRender={renderCard}
/>

// 水平 16、垂直 12
<Masonry columns={3} gutter={[16, 12]} items={items} itemRender={renderCard} />`,
      },
      {
        title: { zh: '动态更新与固定列', en: 'Dynamic update & fixed columns' },
        since: '0.0.7',
        desc: {
          zh: 'items 变化会自动重排；把 onLayoutChange 的列号写回 item.column，后续增删即可保持位置。',
          en: 'Items reflow automatically; write the column from onLayoutChange back to item.column to keep positions across later updates.',
        },
        demo: () => <MasonryDynamicDemo />,
        code: `import { Button, Masonry } from 'ew-solid-ui'

const [items, setItems] = createSignal([
  { key: 0, column: 0, data: 90 },
  { key: 1, column: 1, data: 130 },
])

<Masonry
  columns={3}
  gutter={12}
  items={items()}
  itemRender={({ data, key }) => <Card size="sm">Card {Number(key) + 1}</Card>}
  onLayoutChange={layout =>
    setItems(prev =>
      prev.map(item => {
        const match = layout.find(entry => entry.key === item.key)
        return match ? { ...item, column: match.column } : item
      }),
    )
  }
/>`,
      },
      {
        title: { zh: '语义化样式', en: 'Semantic styles' },
        since: '0.0.7',
        desc: {
          zh: 'classNames / styles 支持 root 与 item 两个语义节点，可传对象或基于 props 的函数。',
          en: 'classNames / styles target the root and item nodes, as an object or a function of props.',
        },
        demo: () => <MasonrySemanticDemo />,
        code: `import { Masonry } from 'ew-solid-ui'

<Masonry
  columns={3}
  gutter={12}
  classNames={{ root: 'my-masonry', item: 'my-masonry-item' }}
  styles={{
    root: { padding: 8, borderRadius: 10 },
    item: { padding: 8, borderRadius: 8 },
  }}
  items={items}
  itemRender={renderCard}
/>`,
      },
    ],
    props: [
      {
        name: 'items',
        type: 'MasonryItem<T>[] | JSX.Element[]',
        desc: {
          zh: '瀑布流项；每项支持 key / column / height / children / data，直接传 JSX 时按 children 处理',
          en: 'Items with key / column / height / children / data; passing JSX directly is treated as children',
        },
      },
      {
        name: 'itemRender',
        type: '(item & { index, column }) => JSX.Element',
        desc: { zh: '自定义渲染，item.children 优先', en: 'Custom renderer; item.children takes priority' },
      },
      {
        name: 'columns',
        type: 'number | Partial<Record<Breakpoint, number>>',
        default: '3',
        desc: { zh: '列数，可传 xs ~ xxl 断点对象', en: 'Column count, or a responsive xs ~ xxl object' },
      },
      {
        name: 'gutter',
        type: 'Gap | [Gap, Gap]',
        default: '0',
        desc: { zh: '间距，支持固定值、断点对象、[水平, 垂直]', en: 'Gap as a number, breakpoint object, or [horizontal, vertical]' },
      },
      {
        name: 'gap',
        type: 'number',
        desc: { zh: '旧版间距，等价于 gutter', en: 'Legacy alias of gutter' },
      },
      {
        name: 'fresh',
        type: 'boolean',
        default: 'false',
        desc: { zh: '持续监听子项尺寸变化并重新排版', en: 'Keep watching item sizes and reflow' },
      },
      {
        name: 'onLayoutChange',
        type: '(items: MasonryLayoutItem[]) => void',
        desc: { zh: '列分配变化时回传每项的 key 与 column', en: 'Called with each item key and column when the layout changes' },
      },
      {
        name: 'classNames / styles',
        type: 'Record | (info) => Record',
        desc: { zh: 'root / item 两个语义节点的 class 与样式', en: 'Classes and styles for the root and item nodes' },
      },
      {
        name: 'class / style',
        type: 'string / JSX.CSSProperties',
        desc: { zh: '根元素的自定义 class 与样式', en: 'Custom class and style for the root element' },
      },
    ],
  },
  {
    id: 'breadcrumb',
    group: 'layout',
    name: { zh: '面包屑 Breadcrumb', en: 'Breadcrumb' },
    desc: {
      zh: '展示当前页面在层级结构中的位置，支持链接、点击回调与自定义分隔符。',
      en: 'Shows where the current page sits in the hierarchy, with links, click handlers and custom separators.',
    },
    demo: () => <BreadcrumbDemo />,
    code: `import { Breadcrumb } from 'ew-solid-ui'

<Breadcrumb
  items={[
    { title: 'Home', href: '#/' },
    { title: 'Components', href: '#/components' },
    { title: 'Layout' },
    { title: 'Breadcrumb' },
  ]}
/>

// Custom separator
<Breadcrumb separator=">" items={items} />`,
    props: [
      {
        name: 'items',
        type: 'BreadcrumbItem[]',
        desc: {
          zh: '面包屑项，字段为 title / href / onClick / target / rel，最后一项为当前页',
          en: 'Breadcrumb items with title / href / onClick / target / rel; the last item is the current page',
        },
      },
      {
        name: 'separator',
        type: 'JSX.Element',
        default: "'/'",
        desc: { zh: '分隔符，可传任意 JSX', en: 'Separator, any JSX is accepted' },
      },
      {
        name: 'ariaLabel',
        type: 'string',
        default: "'Breadcrumb'",
        desc: { zh: 'nav 的无障碍名称', en: 'Accessible name of the nav element' },
      },
      {
        name: 'class',
        type: 'string',
        desc: { zh: '附加类名', en: 'Extra class name' },
      },
    ],
  },
]
