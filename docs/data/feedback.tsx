import { For, Show, createSignal, onCleanup } from 'solid-js'
import {
  Alert,
  BackTop,
  Button,
  Canvas,
  Card,
  Drawer,
  FloatButton,
  Icon,
  InputField,
  LoadingOverlay,
  Modal,
  Popover,
  Result,
  Skeleton,
  Slider,
  Spin,
  Text,
  TextareaField,
  Tour,
  confirmDialog,
  notification,
  toast,
} from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

function ModalDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <div class="doc-row">
        <Button variant="primary" onClick={() => setOpen(true)}>
          {t('Open modal', '打开弹窗')}
        </Button>
      </div>
      <Modal
        open={open()}
        title={t('New work', '新建作品')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false)
                toast.success(t('Saved', '已保存'))
              }}
            >
              {t('Save', '保存')}
            </Button>
          </>
        }
      >
        <div class="doc-col">
          <InputField label={t('Title', '标题')} placeholder={t('Enter a title', '请输入标题')} />
          <TextareaField
            label={t('Body', '正文')}
            placeholder={t('Enter the body text', '请输入正文')}
            rows={4}
          />
        </div>
      </Modal>
    </>
  )
}

function ModalWarmDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Warm paper modal', '暖色纸面弹窗')}</Button>
      <Modal
        open={open()}
        class="doc-modal-warm"
        title={t('Local light theme', '局部浅色主题')}
        onClose={() => setOpen(false)}
        footer={
          <Button variant="primary" onClick={() => setOpen(false)}>
            {t('Got it', '知道了')}
          </Button>
        }
      >
        <Text>
          {t(
            'Override --ew-modal-* on the modal class instead of switching the global theme.',
            '在弹窗类名上覆盖 --ew-modal-*，不用切换全局主题。',
          )}
        </Text>
      </Modal>
    </>
  )
}

function ModalWideDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Open wide modal', '打开宽版弹窗')}</Button>
      <Modal
        open={open()}
        wide
        title={t('Bulk import', '批量导入')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false)
                toast.success(t('Import started', '已开始导入'))
              }}
            >
              {t('Start import', '开始导入')}
            </Button>
          </>
        }
      >
        <div class="doc-col">
          <Alert
            type="info"
            message={t('Supports CSV / JSON', '支持 CSV / JSON')}
            description={t('Up to 5000 records per import.', '单次最多导入 5000 条记录。')}
          />
          <TextareaField
            label={t('Paste data', '粘贴数据')}
            placeholder={t('Paste JSON content here', '在此粘贴 JSON 内容')}
            rows={6}
          />
        </div>
      </Modal>
    </>
  )
}

function ModalFooterDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Custom footer', '自定义页脚')}</Button>
      <Modal
        open={open()}
        title={t('Confirm publish', '发布确认')}
        showClose={false}
        closeOnMask={false}
        onClose={() => setOpen(false)}
        footer={
          <div class="doc-row" style={{ 'justify-content': 'flex-end' }}>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t('Later', '稍后再说')}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false)
                toast.success(t('Published', '已发布'))
              }}
            >
              {t('Publish now', '立即发布')}
            </Button>
          </div>
        }
      >
        <div class="doc-col">
          <Text>
            {t(
              'With the close button and mask close disabled, only the footer buttons can dismiss this dialog.',
              '关闭右上角按钮与遮罩关闭后，只能通过页脚按钮离开。',
            )}
          </Text>
          <Text type="secondary">
            {t('Esc still closes it (closeOnEsc defaults to true).', 'Esc 仍然可以关闭（closeOnEsc 默认 true）。')}
          </Text>
        </div>
      </Modal>
    </>
  )
}

function ModalTitleNodeDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Title with icon', '带图标的标题')}</Button>
      <Modal
        open={open()}
        title={
          <span class="doc-row" style={{ gap: '8px' }}>
            <Icon name="bulb" size="sm" />
            {t('Create from a template', '从模板新建')}
          </span>
        }
        onClose={() => setOpen(false)}
      >
        <Text>
          {t(
            'title now accepts a node, so an icon or a count can sit beside the text without a custom header slot.',
            'title 现在支持节点，图标或计数可以直接和文字并排，不必再自定义头部。',
          )}
        </Text>
      </Modal>
    </>
  )
}

function ModalMaskPressDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  const [value, setValue] = createSignal('')
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Mask press check', '遮罩按下判断')}</Button>
      <Modal
        open={open()}
        title={t('Drag from the input onto the mask', '从输入框拖到遮罩上')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              {t('Save', '保存')}
            </Button>
          </>
        }
      >
        <div class="doc-col">
          <InputField
            label={t('Start a drag selection here', '在这里开始拖选')}
            placeholder={t(
              'Hold the mouse down, drag onto the mask, then release',
              '按住鼠标左键，拖到遮罩上再松开',
            )}
            value={value()}
            onInput={next => setValue(next)}
          />
          <Text type="secondary">
            {t(
              'Pressing inside the dialog and releasing on the mask keeps it open; only a press that starts and ends on the mask closes it.',
              '在弹窗内按下、拖到遮罩上松开不再会关闭弹窗；只有按下与松开都落在遮罩上才关闭。',
            )}
          </Text>
        </div>
      </Modal>
    </>
  )
}

function ModalLongDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  const fields = [
    ['Rule name', '规则名称'],
    ['Host', '所属主机'],
    ['Path', '匹配路径'],
    ['Method', '请求方法'],
    ['Priority', '优先级'],
    ['Owner', '负责人'],
  ]
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Long dialog on small screens', '小屏长弹窗')}</Button>
      <Modal
        open={open()}
        title={t('New rule', '新增规则')}
        onClose={() => setOpen(false)}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              {t('Save', '保存')}
            </Button>
          </>
        }
      >
        <div class="doc-col">
          <Text type="secondary">
            {t(
              'Narrow the window below 640px: the footer stays in view and only the body scrolls.',
              '把窗口缩到 640px 以下：底部按钮始终在视口内，只有内容区滚动。',
            )}
          </Text>
          <For each={fields}>
            {([en, zh]) => <InputField label={t(en, zh)} placeholder={t('Fill in', '请填写')} />}
          </For>
          <TextareaField
            label={t('Description', '描述')}
            placeholder={t('Describe the rule', '描述规则内容')}
            rows={5}
          />
        </div>
      </Modal>
    </>
  )
}

function ConfirmDemo() {
  const t = useDocT()
  const askConfirm = async () => {
    const ok = await confirmDialog({
      title: t('Confirm deletion', '删除确认'),
      message: t('This cannot be undone. Continue?', '删除后不可恢复，确定继续吗？'),
      confirmText: t('Delete', '删除'),
      danger: true,
    })
    toast[ok ? 'success' : 'info'](ok ? t('Deleted', '已删除') : t('Cancelled', '已取消'))
  }

  return (
    <div class="doc-row">
      <Button onClick={askConfirm}>{t('Delete confirmation', '删除确认')}</Button>
      <Button
        variant="ghost"
        onClick={() =>
          confirmDialog({ type: 'success', message: t('The operation completed successfully.', '操作已成功完成。') })
        }
      >
        success
      </Button>
      <Button
        variant="ghost"
        onClick={() =>
          confirmDialog({ type: 'error', message: t('The operation failed. Try again later.', '操作失败，请稍后重试。') })
        }
      >
        error
      </Button>
      <Button
        variant="ghost"
        onClick={() =>
          confirmDialog({ type: 'info', message: t('This is a plain informational message.', '这是一条普通提示。') })
        }
      >
        info
      </Button>
      <Button
        variant="ghost"
        onClick={() =>
          confirmDialog({
            type: 'warning',
            message: t('Note that this may affect your data.', '请注意，该操作可能影响数据。'),
          })
        }
      >
        warning
      </Button>
    </div>
  )
}

function ConfirmCustomDemo() {
  const t = useDocT()
  const ask = async () => {
    const ok = await confirmDialog({
      title: t('Leave workspace', '退出协作空间'),
      message: t('An admin must invite you again to rejoin.', '退出后需要管理员重新邀请才能加入。'),
      confirmText: t('Leave', '退出空间'),
      cancelText: t('Stay', '留在空间'),
    })
    toast[ok ? 'success' : 'info'](ok ? t('Left the workspace', '已退出协作空间') : t('Cancelled', '已取消'))
  }

  return (
    <div class="doc-row">
      <Button onClick={ask}>{t('Custom text', '自定义文案')}</Button>
    </div>
  )
}

function ConfirmFlowDemo() {
  const t = useDocT()
  const [result, setResult] = createSignal(t('No action yet', '尚未操作'))

  const publish = async () => {
    const ok = await confirmDialog({
      title: t('Publish version', '发布版本'),
      message: t('Takes effect for all users right away.', '确认后立即对所有用户生效。'),
    })
    setResult(ok ? t('Publish confirmed', '已确认发布') : t('Publish cancelled', '已取消发布'))
    toast[ok ? 'success' : 'info'](ok ? t('Published', '已发布') : t('Cancelled', '已取消'))
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" onClick={publish}>
          {t('Publish version', '发布版本')}
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            confirmDialog({
              type: 'warning',
              title: t('Heads up', '请注意'),
              message: t('This affects published content.', '该操作会影响已发布内容。'),
              confirmText: t('Got it', '我知道了'),
            })
          }
        >
          {t('Single button', '单按钮提示')}
        </Button>
      </div>
      <div class="doc-note">{t('Latest result: ', '最近一次结果：')}{result()}</div>
    </div>
  )
}

function ToastDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <Button variant="ghost" onClick={() => toast.success(t('Operation succeeded', '操作成功'))}>
        success
      </Button>
      <Button variant="ghost" onClick={() => toast.error(t('Operation failed', '操作失败'))}>
        error
      </Button>
      <Button variant="ghost" onClick={() => toast.info(t('Plain message', '普通提示'))}>
        info
      </Button>
      <Button variant="ghost" onClick={() => toast.warning(t('Heads up', '请注意'))}>
        warning
      </Button>
    </div>
  )
}

function ToastManualDemo() {
  const t = useDocT()
  const [lastId, setLastId] = createSignal<number>()

  const closeLast = () => {
    const id = lastId()
    if (id !== undefined) toast.dismiss(id)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button
          size="sm"
          variant="primary"
          onClick={() => setLastId(toast.info(t('This toast can be dismissed manually', '这条提示可以手动关闭')))}
        >
          {t('Show toast', '显示提示')}
        </Button>
        <Button size="sm" onClick={closeLast}>
          {t('Close latest', '关闭最近一条')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast.clear()}>
          {t('Clear all', '清空全部')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'toast.dismiss(id) closes a specific toast, toast.clear() clears them all.',
          'toast.dismiss(id) 关闭指定提示，toast.clear() 清空全部。',
        )}
      </div>
    </div>
  )
}

function ToastOptionsDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button
          variant="ghost"
          onClick={() =>
            toast.info(t('Bottom right corner', '右下角提示'), {
              position: 'bottom-right',
              offset: 24,
            })
          }
        >
          {t('Bottom right', '右下角')}
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            toast.warning(t('Stays for 6s, closable', '停留 6 秒，可手动关闭'), {
              duration: 6000,
              showClose: true,
            })
          }
        >
          {t('Long + close button', '长停留 + 关闭按钮')}
        </Button>
        <Button
          variant="ghost"
          onClick={() =>
            toast.success(t('No type icon', '不显示类型图标'), { showTypeIcon: false, gap: 4 })
          }
        >
          {t('No icon', '无图标')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'The second argument of toast.* is forwarded to ew-message, so position / offset / duration / showClose / showTypeIcon / gap all work per toast; <Toasts options> sets global defaults.',
          'toast.* 的第二个参数会原样透传给 ew-message，position / offset / duration / showClose / showTypeIcon / gap 都可以逐条覆盖；<Toasts options> 用于设置全局默认值。',
        )}
      </div>
    </div>
  )
}

function ToastFlowDemo() {
  const t = useDocT()
  const [busy, setBusy] = createSignal(false)
  let timer: number | undefined
  onCleanup(() => {
    if (timer) window.clearTimeout(timer)
  })

  const submit = () => {
    if (busy()) return
    setBusy(true)
    toast.info(t('Submitting…', '正在提交…'))
    timer = window.setTimeout(() => {
      setBusy(false)
      toast.success(t('Submitted', '提交成功'))
    }, 1200)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" disabled={busy()} onClick={submit}>
          {busy() ? t('Submitting…', '提交中…') : t('Simulate submit', '模拟提交')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'The button is disabled while submitting and the result is reported via toast.',
          '提交过程中按钮禁用，结果通过 toast 反馈。',
        )}
      </div>
    </div>
  )
}

function AlertDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Alert message={t('Plain message', '普通提示')} />
      <Alert
        type="success"
        message={t('Operation succeeded', '操作成功')}
        description={t('Data saved to local draft.', '数据已保存到本地草稿。')}
      />
      <Alert
        type="warning"
        message={t('Heads up', '请注意')}
        description={t('This affects published content.', '该操作会影响已发布内容。')}
      />
      <Alert
        type="error"
        message={t('Submit failed', '提交失败')}
        description={t('Network error. Try again later.', '网络异常，请稍后重试。')}
        closable
        onClose={() => toast.info(t('Alert dismissed', '已关闭提示'))}
      />
      <Alert
        type="info"
        message={t('A new version is available', '有新版本可用')}
        action={
          <Button size="sm" variant="link">
            {t('View', '查看')}
          </Button>
        }
      />
    </div>
  )
}

function AlertClosableDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(true)
  return (
    <div class="doc-col">
      <Show
        when={visible()}
        fallback={
          <Button size="sm" onClick={() => setVisible(true)}>
            {t('Show alert again', '重新显示提示')}
          </Button>
        }
      >
        <Alert
          type="info"
          message={t('Closable alert', '可关闭提示')}
          description={t('Click the close button, then bring it back with the button below.', '点击右侧关闭按钮后，可通过按钮重新出现。')}
          closable
          onClose={() => setVisible(false)}
        />
      </Show>
    </div>
  )
}

function AlertActionDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Alert
        type="warning"
        showIcon={false}
        message={t('Low disk space', '磁盘空间不足')}
        description={t('Clear the cache to keep uploading files.', '清理缓存后可继续上传文件。')}
      />
      <Alert
        message={t('Version 0.0.2 detected', '检测到新版本 0.0.2')}
        description={t('Includes 3 improvements and 1 fix.', '包含 3 项改进与 1 项修复。')}
        action={
          <div class="doc-row">
            <Button size="sm" variant="link" onClick={() => toast.info(t('Update started', '开始更新'))}>
              {t('Update', '更新')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => toast.info(t('Update skipped', '已忽略本次更新'))}>
              {t('Later', '稍后')}
            </Button>
          </div>
        }
      />
    </div>
  )
}

function SpinDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(true)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Spin size="sm" />
        <Spin />
        <Spin size="lg" tip={t('Loading…', '加载中…')} />
      </div>
      <Spin spinning={loading()}>
        <Card size="sm">{t('Wrapped content gets a mask; spinning=false stops covering it.', '包裹内容时显示遮罩，spinning=false 时不再遮挡。')}</Card>
      </Spin>
      <Button size="sm" onClick={() => setLoading(value => !value)}>
        {t('Toggle loading', '切换加载')}
      </Button>
    </div>
  )
}

function SpinOverlayDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(true)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={() => setLoading(value => !value)}>
          {loading() ? t('Stop loading', '结束加载') : t('Start loading', '开始加载')}
        </Button>
      </div>
      <Spin spinning={loading()} tip={t('Refreshing list…', '正在刷新列表…')}>
        <Card size="sm" title={t('This week', '本周数据')}>
          <div class="doc-col">
            <Text>{t('Views: 12,480', '访问量：12,480')}</Text>
            <Text>{t('New users: 328', '新增用户：328')}</Text>
            <Text type="secondary">{t('Data refreshes every 5 minutes.', '数据每 5 分钟自动刷新。')}</Text>
          </div>
        </Card>
      </Spin>
    </div>
  )
}

function SpinSizeDemo() {
  const t = useDocT()
  const [size, setSize] = createSignal<'sm' | 'md' | 'lg'>('sm')
  const sizes = ['sm', 'md', 'lg'] as const

  return (
    <div class="doc-col">
      <div class="doc-row">
        <For each={sizes}>
          {item => (
            <Button
              size="sm"
              variant={size() === item ? 'primary' : 'ghost'}
              onClick={() => setSize(item)}
            >
              {item}
            </Button>
          )}
        </For>
      </div>
      <div class="doc-row">
        <Spin size={size()} tip={t('Loading…', '加载中…')} />
      </div>
    </div>
  )
}

function SpinDotsDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Spin variant="dots" size="sm" ariaLabel={t('Typing…', '正在输入')} />
        <Spin variant="dots" ariaLabel={t('Typing…', '正在输入')} />
        <Spin variant="dots" size="lg" ariaLabel={t('Typing…', '正在输入')} />
        <Spin variant="dots" paused ariaLabel={t('Paused typing', '已暂停输入')} />
      </div>
      <span
        class="doc-row"
        style={{
          '--ew-spin-dot-color-1': '#b3382c',
          '--ew-spin-dot-color-2': '#a9761d',
          '--ew-spin-dot-color-3': '#2f7d5c',
        }}
      >
        <Spin variant="dots" ariaLabel={t('Traffic lights', '窗口灯配色')} />
        <Text>
          {t(
            'Per-dot colors come from --ew-spin-dot-color-1/2/3.',
            '三个点可分别通过 --ew-spin-dot-color-1/2/3 改色。',
          )}
        </Text>
      </span>
    </div>
  )
}

function SkeletonDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(true)
  return (
    <div class="doc-col">
      <Skeleton avatar rows={3} loading={loading()}>
        <Card size="sm">{t('Real content shown after loading.', '加载完成后的真实内容。')}</Card>
      </Skeleton>
      <Button size="sm" onClick={() => setLoading(value => !value)}>
        {t('Toggle skeleton', '切换骨架')}
      </Button>
    </div>
  )
}

function SkeletonBlockDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Skeleton block width={160} height={90} radius="var(--ew-radius-md)" />
        <Skeleton block width={160} height={90} radius="var(--ew-radius-full)" />
        <Skeleton block width={90} height={90} radius="var(--ew-radius-sm)" animated={false} />
      </div>
      <div class="doc-note">
        {t(
          'block renders a single rectangle with width / height / radius, used by image and QR loading layers.',
          'block 渲染单块矩形，尺寸由 width / height / radius 控制，图片与二维码的加载层就用它。',
        )}
      </div>
    </div>
  )
}

function SkeletonRowsDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Skeleton rows={1} />
      <Skeleton avatar rows={2} />
      <Skeleton title={false} rows={4} animated={false} />
      <div class="doc-note">
        {t(
          'rows sets the paragraph lines, title={false} removes the title placeholder and animated={false} turns off the shimmer.',
          'rows 控制段落行数，title 传 false 去掉标题占位，animated 传 false 关闭微光动画。',
        )}
      </div>
    </div>
  )
}

function SkeletonCardDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(true)
  return (
    <div class="doc-col">
      <Card size="sm" title={t('Article summary', '文章摘要')} loading={loading()}>
        <Text>{t('Skeletons cover first paint and async requests, switching to real content once loaded.', '骨架屏用于首屏与异步请求，加载完成后切换为真实内容。')}</Text>
      </Card>
      <Button size="sm" onClick={() => setLoading(value => !value)}>
        {loading() ? t('Loading complete', '加载完成') : t('Reload', '重新加载')}
      </Button>
    </div>
  )
}

function DrawerDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Open drawer', '打开抽屉')}</Button>
      <Drawer
        open={open()}
        title={t('Drawer title', '抽屉标题')}
        onClose={() => setOpen(false)}
        footer={
          <div class="doc-row">
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>
              {t('OK', '确定')}
            </Button>
          </div>
        }
      >
        <Text>{t('Drawer body: put forms, details or any other content here.', '抽屉内容区，可放置表单、详情或其他任意内容。')}</Text>
      </Drawer>
    </>
  )
}

function DrawerTitleNodeDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t('Title with icon', '带图标的标题')}</Button>
      <Drawer
        open={open()}
        title={
          <span class="doc-row" style={{ gap: '8px' }}>
            <Icon name="settings" size="sm" />
            {t('Advanced settings', '高级设置')}
          </span>
        }
        onClose={() => setOpen(false)}
      >
        <Text>
          {t(
            'title accepts a node, so the drawer header can carry an icon or a rich label.',
            'title 支持节点，抽屉头部可以放图标或富文本标签。',
          )}
        </Text>
      </Drawer>
    </>
  )
}

function DrawerPlacementDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  const [placement, setPlacement] = createSignal<'right' | 'left' | 'top' | 'bottom'>('left')
  const placements = () => [
    { value: 'left' as const, label: t('Left', '左侧') },
    { value: 'top' as const, label: t('Top', '顶部') },
    { value: 'bottom' as const, label: t('Bottom', '底部') },
  ]

  const size = () => (placement() === 'top' || placement() === 'bottom' ? '40vh' : '320px')

  return (
    <div class="doc-col">
      <div class="doc-row">
        <For each={placements()}>
          {item => (
            <Button
              size="sm"
              onClick={() => {
                setPlacement(item.value)
                setOpen(true)
              }}
            >
              {item.label}
            </Button>
          )}
        </For>
      </div>
      <div class="doc-note">{t('For left/right size is width; for top/bottom it is height.', '左右方向 size 表示宽度，上下方向 size 表示高度。')}</div>
      <Drawer
        open={open()}
        placement={placement()}
        size={size()}
        title={t('Slide in by direction', '按方向滑入')}
        onClose={() => setOpen(false)}
      >
        <Text>{t('Current direction: ', '当前方向：')}{placement()}</Text>
      </Drawer>
    </div>
  )
}

function DrawerFormDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" onClick={() => setOpen(true)}>
          {t('Open form drawer', '打开表单抽屉')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'With closeOnMask set to false, clicking the mask will not close the drawer, so typing is not lost by accident.',
          '把 closeOnMask 设为 false 后，点击遮罩不会关闭，避免误触丢失填写内容。',
        )}
      </div>
      <Drawer
        open={open()}
        title={t('Edit profile', '编辑资料')}
        size="420px"
        closeOnMask={false}
        onClose={() => setOpen(false)}
        footer={
          <div class="doc-row" style={{ 'justify-content': 'flex-end' }}>
            <Button onClick={() => setOpen(false)}>{t('Cancel', '取消')}</Button>
            <Button
              variant="primary"
              onClick={() => {
                setOpen(false)
                toast.success(t('Profile saved', '资料已保存'))
              }}
            >
              {t('Save', '保存')}
            </Button>
          </div>
        }
      >
        <div class="doc-col">
          <InputField label={t('Nickname', '昵称')} placeholder={t('Enter a nickname', '请输入昵称')} />
          <TextareaField label={t('Bio', '简介')} placeholder={t('Introduce yourself in one line', '一句话介绍自己')} rows={3} />
        </div>
      </Drawer>
    </div>
  )
}

function PopoverDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <Popover
        title={t('Title', '标题')}
        content={
          <Text>{t('Any JSX works here, such as links, buttons or lists.', '这里可以放任意 JSX，例如链接、按钮或列表。')}</Text>
        }
      >
        <Button size="sm">{t('Click to view', '点击查看')}</Button>
      </Popover>
      <Popover trigger="hover" content={t('Content shown on hover', '悬停触发的气泡内容')}>
        <Button size="sm" variant="ghost">
          {t('Hover', '悬停触发')}
        </Button>
      </Popover>
    </div>
  )
}

function PopoverPlacementDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <Popover placement="top" title={t('Top', '上方')} content={t('Popover card with placement=top', 'placement=top 的气泡卡片')}>
        <Button size="sm">top</Button>
      </Popover>
      <Popover placement="bottom" title={t('Bottom', '下方')} content={t('Popover card with placement=bottom', 'placement=bottom 的气泡卡片')}>
        <Button size="sm">bottom</Button>
      </Popover>
      <Popover placement="left" title={t('Left', '左侧')} content={t('Popover card with placement=left', 'placement=left 的气泡卡片')}>
        <Button size="sm">left</Button>
      </Popover>
      <Popover placement="right" title={t('Right', '右侧')} content={t('Popover card with placement=right', 'placement=right 的气泡卡片')}>
        <Button size="sm">right</Button>
      </Popover>
    </div>
  )
}

function PopoverControlledDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={() => setOpen(value => !value)}>
          {open() ? t('Hide popover', '收起气泡') : t('Show popover', '打开气泡')}
        </Button>
        <Popover
          open={open()}
          onOpenChange={setOpen}
          title={t('Controlled popover', '受控气泡')}
          content={t('open and onOpenChange hand full control of visibility to the outside.', 'open 与 onOpenChange 让显示状态完全由外部控制。')}
          placement="bottom"
        >
          <Button size="sm" variant="ghost">
            {t('Trigger element', '触发元素')}
          </Button>
        </Popover>
      </div>
      <div class="doc-note">
        {t('Current state: ', '当前状态：')}
        {open() ? t('Visible', '显示') : t('Hidden', '隐藏')}
      </div>
    </div>
  )
}

function ResultDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Result
        status="success"
        title={t('Submitted', '提交成功')}
        subTitle={t('The ticket has been created; we will handle it within 24 hours.', '工单已创建，我们会在 24 小时内处理。')}
        extra={
          <>
            <Button variant="primary" size="sm">
              {t('View ticket', '查看工单')}
            </Button>
            <Button size="sm">{t('Back to list', '返回列表')}</Button>
          </>
        }
      />
      <Result
        status="404"
        title={t('Page not found', '页面不存在')}
        subTitle={t('Check the URL or head back to the home page.', '请检查地址是否正确，或返回首页继续浏览。')}
      />
    </div>
  )
}

function ResultStatusDemo() {
  const t = useDocT()
  return (
    <div class="doc-grid">
      <Result
        status="403"
        title={t('Access denied', '无访问权限')}
        subTitle={t('Contact an admin to request access.', '请联系管理员开通对应权限。')}
      />
      <Result
        status="500"
        title={t('Service error', '服务异常')}
        subTitle={t('We have been alerted. Try again later.', '我们已收到告警，请稍后重试。')}
      />
    </div>
  )
}

function ResultCustomDemo() {
  const t = useDocT()
  return (
    <Result
      status="info"
      icon={<Icon name="spark" size={56} />}
      title={t('Draft generated', '草稿已生成')}
      subTitle={t('3 paragraphs were generated from your outline.', '已根据大纲生成 3 段正文。')}
      extra={
        <Button size="sm" variant="primary">
          {t('View draft', '查看草稿')}
        </Button>
      }
    >
      <Text type="secondary">{t('icon overrides status; children render below the action area.', 'icon 优先于 status；children 渲染在操作区下方。')}</Text>
    </Result>
  )
}

function FloatButtonDemo() {
  const t = useDocT()
  const [count, setCount] = createSignal(0)

  return (
    <div class="doc-col">
      <Text type="secondary">
        {t('The button is fixed at the bottom-right of the viewport (still visible after scrolling). Clicks: ', '按钮固定在视口右下角（滚动后依然可见），点击次数：')}
        {count()}
      </Text>
      <FloatButton
        description={t('New', '新建')}
        type="primary"
        onClick={() => setCount(value => value + 1)}
      />
    </div>
  )
}

function FloatButtonShapeDemo() {
  const t = useDocT()
  const [hits, setHits] = createSignal(0)
  return (
    <div class="doc-col">
      <Text type="secondary">
        {t('The square button docks on the left of the viewport. Clicks: ', '方形按钮停靠在视口左侧，点击次数：')}
        {hits()}
      </Text>
      <FloatButton
        shape="square"
        placement="left"
        bottom={32}
        offset={24}
        description={t('Help center', '帮助中心')}
        icon={<Icon name="info" />}
        onClick={() => setHits(value => value + 1)}
      />
    </div>
  )
}

function FloatButtonIconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Text type="secondary">
        {t(
          'Customize the content with icon; bottom shifts the position (moved up here to avoid overlapping the basic demo).',
          '通过 icon 自定义内容，bottom 调整位置（示例上移，避免与基础示例重叠）。',
        )}
      </Text>
      <FloatButton
        type="primary"
        icon={<Icon name="arrow-up" />}
        description={t('Back to top', '置顶')}
        bottom={160}
        offset={32}
        onClick={() => toast.info(t('Pinned to top', '已置顶'))}
      />
    </div>
  )
}

function NotificationDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <Button
        size="sm"
        onClick={() =>
          notification.open({
            title: t('New message', '新消息'),
            description: t('You have one unread message. Click to view details.', '你有一条未读消息，点击查看详情。'),
          })
        }
      >
        {t('Basic notification', '基础通知')}
      </Button>
      <Button
        size="sm"
        onClick={() =>
          notification.open({
            type: 'success',
            title: t('Published', '发布成功'),
            description: t('Version 0.0.1 is live.', '版本 0.0.1 已上线。'),
          })
        }
      >
        success
      </Button>
      <Button
        size="sm"
        onClick={() =>
          notification.open({
            type: 'error',
            title: t('Sync failed', '同步失败'),
            description: t('Network error. Try again later.', '网络异常，请稍后重试。'),
            duration: 0,
            actions: (
              <Button size="sm" variant="primary" onClick={() => notification.destroy()}>
                {t('Retry', '重试')}
              </Button>
            ),
          })
        }
      >
        {t('error + action', 'error + 操作区')}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => notification.destroy()}>
        {t('Close all', '全部关闭')}
      </Button>
    </div>
  )
}

function NotificationTypeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button
          size="sm"
          onClick={() =>
            notification.open({
              type: 'info',
              title: t('New comment', '有新评论'),
              description: t('Someone replied to your article.', '有用户回复了你的文章。'),
            })
          }
        >
          info
        </Button>
        <Button
          size="sm"
          onClick={() =>
            notification.open({
              type: 'warning',
              title: t('Storage almost full', '存储即将用完'),
              description: t('92% of the space is used.', '已使用 92% 的空间。'),
            })
          }
        >
          warning
        </Button>
        <Button
          size="sm"
          onClick={() => notification.open({ type: 'success', title: t('Backup complete', '备份完成') })}
        >
          {t('success (no description)', 'success（无描述）')}
        </Button>
      </div>
      <div class="doc-note">
        {t('type sets the icon and color; without description only the title shows.', 'type 决定图标与配色，不传 description 时只显示标题。')}
      </div>
    </div>
  )
}

function NotificationKeyDemo() {
  const t = useDocT()
  const push = () =>
    notification.open({
      key: 'sync-progress',
      type: 'info',
      title: t('Syncing…', '正在同步…'),
      description: t('Clicking again replaces the notification with the same key instead of stacking.', '重复点击会覆盖同 key 的通知，而不是继续堆叠。'),
      duration: 0,
      actions: (
        <Button size="sm" variant="link" onClick={() => notification.close('sync-progress')}>
          {t('Stop sync', '停止同步')}
        </Button>
      ),
    })

  return (
    <div class="doc-row">
      <Button size="sm" variant="primary" onClick={push}>
        {t('Start sync', '开始同步')}
      </Button>
      <Button size="sm" onClick={() => notification.close('sync-progress')}>
        {t('Close by key', '按 key 关闭')}
      </Button>
    </div>
  )
}

function BackTopDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Text type="secondary">
        {t(
          'After scrolling down more than 400px a back-to-top button appears at the bottom-right (moved up 96px here to avoid overlapping the FloatButton demo).',
          '向下滚动超过 400px 后，右下角出现回到顶部按钮（示例上移 96px，避免和 FloatButton 演示重叠）。',
        )}
      </Text>
      <BackTop bottom={96} />
    </div>
  )
}

function BackTopContainerDemo() {
  const t = useDocT()
  let box: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div
        ref={el => {
          box = el
        }}
        tabindex={0}
        style={{
          height: '160px',
          overflow: 'auto',
          padding: '12px',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col">
          <For each={Array.from({ length: 20 })}>
            {(_, index) => (
              <Text type="secondary">
                {t(`Row ${index() + 1}: this content scrolls inside the container.`, `第 ${index() + 1} 行内容，容器内部滚动。`)}
              </Text>
            )}
          </For>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'target points to the scroll container; the back-to-top button appears after 100px of scrolling inside it (moved up 216px here).',
          '通过 target 指定滚动容器，容器内部滚动超过 100px 后出现回到顶部按钮（示例上移 216px）。',
        )}
      </div>
      <BackTop target={() => box} visibilityHeight={100} bottom={216} />
    </div>
  )
}

function BackTopContentDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-note">
        {t(
          'children replaces the default icon, and the threshold drops to 200px (moved up 288px here).',
          'children 可替换默认图标，并把出现阈值降到 200px（示例上移 288px）。',
        )}
      </div>
      <BackTop visibilityHeight={200} bottom={288}>
        <Icon name="chevron-up" />
      </BackTop>
    </div>
  )
}

function BackTopDurationDemo() {
  const t = useDocT()
  const [finished, setFinished] = createSignal(false)
  let box: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div
        ref={el => {
          box = el
        }}
        tabindex={0}
        style={{
          height: '160px',
          overflow: 'auto',
          padding: '12px',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col">
          <For each={Array.from({ length: 20 })}>
            {(_, index) => (
              <Text type="secondary">
                {t(`Row ${index() + 1}: this content scrolls inside the container.`, `第 ${index() + 1} 行内容，容器内部滚动。`)}
              </Text>
            )}
          </For>
        </div>
      </div>
      <div class="doc-note">
        {finished()
          ? t(
              'Scroll finished: onEnd fired once the 600ms animation ended.',
              '滚动已完成：600ms 动画结束后触发了 onEnd。',
            )
          : t(
              'Scroll inside the container, then hit the button; duration is 600ms here (moved up 360px).',
              '先在容器内向下滚动，再点右下角按钮；这里把 duration 设为 600ms（示例上移 360px）。',
            )}
      </div>
      <BackTop
        target={() => box}
        visibilityHeight={60}
        bottom={360}
        duration={600}
        onEnd={() => setFinished(true)}
      />
    </div>
  )
}

function BackTopInstantDemo() {
  const t = useDocT()
  const [finished, setFinished] = createSignal(false)
  let box: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div
        ref={el => {
          box = el
        }}
        tabindex={0}
        style={{
          height: '160px',
          overflow: 'auto',
          padding: '12px',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col">
          <For each={Array.from({ length: 20 })}>
            {(_, index) => (
              <Text type="secondary">
                {t(`Row ${index() + 1}: this content scrolls inside the container.`, `第 ${index() + 1} 行内容，容器内部滚动。`)}
              </Text>
            )}
          </For>
        </div>
      </div>
      <div class="doc-note">
        {finished()
          ? t(
              'Done: smooth={false} jumped straight to the top and onEnd still fired.',
              '已完成：smooth={false} 直接跳到顶部，onEnd 依然会触发。',
            )
          : t(
              'Scroll inside the container, then hit the button; smooth is off here (moved up 432px).',
              '先在容器内向下滚动，再点右下角按钮；这里关掉了平滑滚动（示例上移 432px）。',
            )}
      </div>
      <BackTop
        target={() => box}
        visibilityHeight={40}
        bottom={432}
        smooth={false}
        onEnd={() => setFinished(true)}
      />
    </div>
  )
}

function TourDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  let firstEl: HTMLDivElement | undefined
  let secondEl: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div class="doc-row">
        <div
          ref={el => {
            firstEl = el
          }}
        >
          <Button size="sm">{t('First target', '第一步目标')}</Button>
        </div>
        <div
          ref={el => {
            secondEl = el
          }}
        >
          <Button size="sm" variant="ghost">
            {t('Second target', '第二步目标')}
          </Button>
        </div>
        <Button size="sm" variant="primary" onClick={() => setOpen(true)}>
          {t('Start tour', '开始引导')}
        </Button>
      </div>
      <Tour
        open={open()}
        onClose={() => setOpen(false)}
        steps={[
          {
            target: () => firstEl,
            title: t('Step one', '第一步'),
            description: t('The spotlight highlights the target and the panel follows its position.', '聚光灯高亮目标元素，面板跟随定位。'),
            placement: 'bottom',
          },
          {
            target: () => secondEl,
            title: t('Step two', '第二步'),
            description: t('Supports previous / next; the last step shows "Done".', '支持上一步 / 下一步，最后一步显示「完成」。'),
            placement: 'bottom',
          },
        ]}
      />
    </div>
  )
}

function TourCenterDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  let saveEl: HTMLDivElement | undefined

  return (
    <div class="doc-col">
      <div class="doc-row">
        <div
          ref={el => {
            saveEl = el
          }}
        >
          <Button size="sm" variant="primary">
            {t('Save', '保存')}
          </Button>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          {t('Start tour with a centered step', '开始引导（含居中步骤）')}
        </Button>
      </div>
      <Tour
        open={open()}
        onClose={() => setOpen(false)}
        steps={[
          {
            target: () => saveEl,
            title: t('Save content', '保存内容'),
            description: t('Click here to save the current edits.', '点击这里保存当前编辑内容。'),
            placement: 'bottom',
          },
          {
            title: t('Tour finished', '引导结束'),
            description: t('A step without target renders the panel centered.', '没有 target 的步骤会把面板居中显示。'),
          },
        ]}
      />
    </div>
  )
}

function TourControlledDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  const [step, setStep] = createSignal(0)
  let titleEl: HTMLDivElement | undefined
  let descEl: HTMLDivElement | undefined

  const start = (index: number) => {
    setStep(index)
    setOpen(true)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <div
          ref={el => {
            titleEl = el
          }}
        >
          <Button size="sm" variant="ghost">
            {t('Title field', '标题字段')}
          </Button>
        </div>
        <div
          ref={el => {
            descEl = el
          }}
        >
          <Button size="sm" variant="ghost">
            {t('Description field', '描述字段')}
          </Button>
        </div>
        <Button size="sm" onClick={() => start(0)}>
          {t('Start from step one', '从第一步开始')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => start(1)}>
          {t('Jump to step two', '直接看第二步')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'current is controlled: outside buttons can jump to any step, and finishing the last step fires onFinish.',
          'current 受控：外部按钮可跳到指定步骤，走完最后一步触发 onFinish。',
        )}
      </div>
      <Tour
        open={open()}
        current={step()}
        onChange={setStep}
        onClose={() => setOpen(false)}
        onFinish={() => toast.success(t('Tour completed', '引导已完成'))}
        steps={[
          {
            target: () => titleEl,
            title: t('Fill in the title', '填写标题'),
            description: t('In controlled mode an external state decides the current step.', '受控模式下由外部 state 决定当前步。'),
            placement: 'bottom',
          },
          {
            target: () => descEl,
            title: t('Fill in the description', '填写描述'),
            description: t('Clicking "Done" fires onFinish.', '点击「完成」后触发 onFinish。'),
            placement: 'bottom',
          },
        ]}
      />
    </div>
  )
}

/* ---------------- LoadingOverlay ---------------- */

function LoadingOverlayDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(true)
  const [progress, setProgress] = createSignal(35)

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={() => setVisible(value => !value)}>
          {visible() ? t('Hide overlay', '隐藏遮罩') : t('Show overlay', '显示遮罩')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setProgress(0)}>
          {t('Reset progress', '进度归零')}
        </Button>
        <div style={{ width: '200px', 'flex-shrink': 0 }}>
          <Slider
            value={progress()}
            min={0}
            max={100}
            step={5}
            showValue
            ariaLabel={t('Progress', '进度')}
            onChange={setProgress}
          />
        </div>
      </div>
      <div
        style={{
          position: 'relative',
          height: '200px',
          overflow: 'hidden',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col" style={{ padding: '16px' }}>
          <Text>{t('Quarterly report', '季度报表')}</Text>
          <Text type="secondary">
            {t(
              'The overlay covers this card only — it is absolutely positioned inside the parent.',
              '遮罩只覆盖这张卡片 —— 它绝对定位在父容器内。',
            )}
          </Text>
          <Text type="secondary">revenue 1,284,000 · churn 2.4%</Text>
        </div>
        <LoadingOverlay
          visible={visible()}
          progress={progress()}
          label={t('Loading report', '正在加载报表')}
        />
      </div>
    </div>
  )
}

function LoadingOverlayFadeDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(false)
  const [progress, setProgress] = createSignal(0)
  const [status, setStatus] = createSignal(t('Not started', '尚未开始'))
  let timer: ReturnType<typeof setInterval> | undefined
  let fadeTimer: ReturnType<typeof setTimeout> | undefined

  const clear = () => {
    if (timer) clearInterval(timer)
    if (fadeTimer) clearTimeout(fadeTimer)
    timer = undefined
    fadeTimer = undefined
  }

  onCleanup(clear)

  const start = () => {
    clear()
    setProgress(0)
    setVisible(true)
    setStatus(t('Loading…', '加载中…'))
    timer = setInterval(() => {
      const next = progress() + 10
      if (next < 100) {
        setProgress(next)
        return
      }
      setProgress(100)
      clear()
      setStatus(t('Finished, fading out', '已完成，正在淡出'))
      // 到 100% 后停一拍再淡出，能看到完成态 / Hold at 100% for a beat before fading out
      fadeTimer = setTimeout(() => {
        setVisible(false)
        setStatus(t('Hidden, the DOM stays mounted for a smooth fade', '已隐藏，DOM 保留以便平滑淡出'))
      }, 500)
    }, 120)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" variant="primary" onClick={start}>
          {t('Simulate a load', '模拟一次加载')}
        </Button>
        <Text type="secondary">{status()}</Text>
      </div>
      <div
        style={{
          position: 'relative',
          height: '160px',
          overflow: 'hidden',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col" style={{ padding: '16px' }}>
          <Text>{t('Preview card', '预览卡片')}</Text>
          <Text type="secondary">
            {t('Everything under the mask stays inert while loading.', '加载期间遮罩下的内容不可交互。')}
          </Text>
        </div>
        <LoadingOverlay
          visible={visible()}
          progress={progress()}
          label={t('Compiling assets', '正在编译资源')}
        />
      </div>
      <div class="doc-note">
        {t(
          'Setting visible to false only fades the overlay out: the DOM stays mounted, so showing it again never flickers.',
          'visible 为 false 时只做淡出：DOM 仍然保留，再次显示不会重新挂载闪烁。',
        )}
      </div>
    </div>
  )
}

function LoadingOverlayCanvasDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(true)

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={() => setLoading(value => !value)}>
          {t('Toggle loading', '切换加载态')}
        </Button>
      </div>
      <Canvas
        contextType="2d"
        style={{ height: '200px' }}
        overlay={<LoadingOverlay visible={loading()} label={t('Rendering scene', '场景渲染中')} />}
        onCreated={({ gl }) => {
          const context = gl as unknown as CanvasRenderingContext2D
          const { width, height } = context.canvas
          const gradient = context.createLinearGradient(0, 0, width, height)
          gradient.addColorStop(0, '#f7d9b8')
          gradient.addColorStop(1, '#7c5cff')
          context.fillStyle = gradient
          context.fillRect(0, 0, width, height)
        }}
      />
    </div>
  )
}

function LoadingOverlayInlineDemo() {
  const t = useDocT()
  const [progress, setProgress] = createSignal(42)

  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <Text>{t('Feather study', '羽毛习作')}</Text>
      <Text type="secondary">
        {t(
          'A paper-like surface keeps its own background: inline and bar variants paint no backdrop.',
          '纸面质感的内容区保留自己的底色：inline 与 bar 形态都不铺遮罩。',
        )}
      </Text>
      <LoadingOverlay variant="inline" progress={progress()} label={t('Painting', '绘制中')} />
      <LoadingOverlay variant="bar" progress={progress()} label={t('Painting', '绘制中')} />
      <Slider
        value={progress()}
        min={0}
        max={100}
        step={5}
        showValue
        ariaLabel={t('Progress', '进度')}
        onChange={setProgress}
      />
      <LoadingOverlay
        variant="inline"
        indeterminate
        backdrop={false}
        label={t('Preparing canvas', '准备画布')}
      />
    </div>
  )
}

function LoadingOverlayErrorDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(false)
  const [failed, setFailed] = createSignal(false)
  const [progress, setProgress] = createSignal(0)
  let timer: ReturnType<typeof setTimeout> | undefined

  onCleanup(() => clearTimeout(timer))

  const load = () => {
    clearTimeout(timer)
    setFailed(false)
    setVisible(true)
    setProgress(0)
    // 用定时器模拟请求失败；真实场景由 assets.failed() / onError 驱动
    // A timer stands in for a failed request; in practice assets.failed() / onError drives it
    timer = setTimeout(() => setFailed(true), 900)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" variant="primary" onClick={load}>
          {t('Simulate a failed load', '模拟一次加载失败')}
        </Button>
        <Button size="sm" onClick={() => setVisible(false)}>
          {t('Hide', '隐藏')}
        </Button>
      </div>
      <div
        style={{
          position: 'relative',
          height: '160px',
          overflow: 'hidden',
          border: '1px solid var(--ew-line)',
          'border-radius': 'var(--ew-radius-md)',
        }}
      >
        <div class="doc-col" style={{ padding: '16px' }}>
          <Text>{t('Preview card', '预览卡片')}</Text>
          <Text type="secondary">
            {t('A failed load keeps the mask up with a retry action.', '加载失败时遮罩保留，并给出重试入口。')}
          </Text>
        </div>
        <LoadingOverlay
          visible={visible()}
          error={failed()}
          progress={progress()}
          onRetry={load}
          label={t('Loading model', '正在加载模型')}
          errorLabel={t('The model failed to load', '模型加载失败')}
        />
      </div>
      <div class="doc-note">
        {t(
          'error switches the overlay to a failure state: the spinner and progress bar are replaced by an error message and, when onRetry is provided, a retry button.',
          'error 把遮罩切到失败态：加载指示与进度条让位给错误文案，并在提供 onRetry 时显示重试按钮。',
        )}
      </div>
    </div>
  )
}

export const feedbackEntries: DocEntry[] = [
  {
    id: 'drawer',
    group: 'feedback',
    name: { zh: 'Drawer 抽屉', en: 'Drawer' },
    desc: {
      zh: '四向滑入面板，复用 useModal 的 Esc / 遮罩关闭、滚动锁定与焦点还原；抽屉上再开弹窗时只有最上层响应 Esc，Tab 焦点在当前层内循环。',
      en: 'Four-direction panel reusing useModal for Esc / mask close, scroll lock and focus restore; when a modal opens above a drawer only the topmost layer reacts to Esc, and Tab focus cycles inside the current layer.',
    },
    demo: () => <DrawerDemo />,
    code: `import { Button, Drawer } from 'ew-solid-ui'

<Drawer
  open={open()}
  title="Drawer title"
  onClose={() => setOpen(false)}
  footer={<Button onClick={() => setOpen(false)}>OK</Button>}
>
  Drawer content
</Drawer>`,
    demos: [
      {
        title: { zh: '不同滑入方向', en: 'Placements' },
        desc: {
          zh: 'placement 控制滑入方向；左右方向 size 表示宽度，上下方向表示高度。',
          en: 'placement controls the slide direction; size is width for left/right and height for top/bottom.',
        },
        demo: () => <DrawerPlacementDemo />,
        code: `import { Button, Drawer } from 'ew-solid-ui'

<Drawer
  open={open()}
  placement="left"
  size="320px"
  title="Slide in by direction"
  onClose={() => setOpen(false)}
>
  Drawer content
</Drawer>

<Drawer open={open()} placement="bottom" size="40vh" title="Slide in from the bottom" onClose={close}>
  …
</Drawer>`,
      },
      {
        title: { zh: '表单抽屉', en: 'Form drawer' },
        desc: {
          zh: 'closeOnMask={false} 防止误点遮罩丢失填写内容，底部操作放在 footer 中。',
          en: 'Set closeOnMask={false} to avoid losing input; put actions in footer.',
        },
        demo: () => <DrawerFormDemo />,
        code: `import { Button, Drawer, InputField, TextareaField } from 'ew-solid-ui'

<Drawer
  open={open()}
  title="Edit profile"
  size="420px"
  closeOnMask={false}
  onClose={() => setOpen(false)}
  footer={
    <div class="doc-row">
      <Button onClick={() => setOpen(false)}>Cancel</Button>
      <Button variant="primary" onClick={save}>Save</Button>
    </div>
  }
>
  <InputField label="Nickname" placeholder="Enter a nickname" />
  <TextareaField label="Bio" rows={3} placeholder="Introduce yourself in one line" />
</Drawer>`,
      },
      {
        title: { zh: '标题放节点', en: 'Title as a node' },
        since: '0.0.13',
        desc: {
          zh: 'title 支持 JSX 节点，图标或富文本标签可以直接写进抽屉头部；aria-labelledby 仍然指向标题元素。',
          en: 'title accepts a JSX node, so icons or rich labels can sit in the drawer header while aria-labelledby still points at the title element.',
        },
        demo: () => <DrawerTitleNodeDemo />,
        code: `import { Icon, Drawer } from 'ew-solid-ui'

<Drawer
  open={open()}
  title={<><Icon name="settings" size="sm" /> Advanced settings</>}
  onClose={() => setOpen(false)}
>
  …
</Drawer>`,
      },
    ],
    props: [
      { name: 'open', type: 'boolean', desc: { zh: '是否打开', en: 'Open state' } },
      { name: 'placement', type: "'right' | 'left' | 'top' | 'bottom'", default: "'right'", desc: { zh: '滑入方向', en: 'Placement' } },
      { name: 'size', type: 'string', default: "'360px'", desc: { zh: '宽度或高度', en: 'Width or height' } },
      { name: 'title / footer', type: 'JSX.Element', desc: { zh: '标题（0.0.13 起支持节点）与底部', en: 'Title (node since 0.0.13) and footer' } },
      { name: 'onClose', type: '() => void', desc: { zh: '关闭回调', en: 'Close handler' } },
      { name: 'closeOnMask / closeOnEsc', type: 'boolean', default: 'true', desc: { zh: '遮罩 / Esc 关闭', en: 'Close on mask / Esc' } },
    ],
  },
  {
    id: 'popover',
    group: 'feedback',
    name: { zh: 'Popover 气泡卡片', en: 'Popover' },
    desc: {
      zh: '复用 Tooltip（@ew-color-picker/tooltip）的定位与显示，内容为带标题的卡片，可移入浮层。',
      en: 'Built on Tooltip positioning; card content with title, enterable.',
    },
    demo: () => <PopoverDemo />,
    code: `import { Button, Popover } from 'ew-solid-ui'

<Popover title="Title" content={<Text>Any JSX content</Text>}>
  <Button size="sm">Click to view</Button>
</Popover>

<Popover trigger="hover" content="Hover content">…</Popover>`,
    demos: [
      {
        title: { zh: '四个方位', en: 'Placements' },
        desc: {
          zh: 'placement 支持上下左右，浮层会自动避让视口边界。',
          en: 'placement supports top/bottom/left/right with automatic viewport flipping.',
        },
        demo: () => <PopoverPlacementDemo />,
        code: `import { Button, Popover } from 'ew-solid-ui'

<Popover placement="top" title="Top" content="Popover with placement=top">
  <Button size="sm">top</Button>
</Popover>
<Popover placement="right" title="Right" content="Popover with placement=right">
  <Button size="sm">right</Button>
</Popover>`,
      },
      {
        title: { zh: '受控显示', en: 'Controlled visibility' },
        desc: {
          zh: '传入 open 与 onOpenChange 后，显示状态由外部 signal 决定。',
          en: 'Pass open and onOpenChange to drive visibility from an external signal.',
        },
        demo: () => <PopoverControlledDemo />,
        code: `import { Button, Popover } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)

<Button size="sm" onClick={() => setOpen(value => !value)}>
  {open() ? 'Hide popover' : 'Show popover'}
</Button>
<Popover
  open={open()}
  onOpenChange={setOpen}
  title="Controlled popover"
  content="Visibility is controlled from outside"
  placement="bottom"
>
  <Button size="sm" variant="ghost">Trigger element</Button>
</Popover>`,
      },
    ],
    props: [
      { name: 'content', type: 'JSX.Element | string', desc: { zh: '浮层内容', en: 'Content' } },
      { name: 'title', type: 'JSX.Element | string', desc: { zh: '标题', en: 'Title' } },
      { name: 'trigger', type: 'TooltipTrigger | TooltipTrigger[]', default: "'click'", desc: { zh: '触发方式', en: 'Trigger' } },
      { name: 'placement', type: 'TooltipPlacement', default: "'top'", desc: { zh: '方位', en: 'Placement' } },
      { name: 'open / onOpenChange', type: 'boolean / (open: boolean) => void', desc: { zh: '受控显示', en: 'Controlled visibility' } },
      { name: 'showArrow', type: 'boolean', desc: { zh: '箭头', en: 'Arrow' } },
      {
        name: 'class / hostClass',
        type: 'string',
        desc: {
          zh: '宿主 span 的类名，与 Tooltip 的宿主出口一致，用于自定义触发器的盒子',
          en: 'Class names on the host span, matching the Tooltip host outlet, for custom trigger boxes',
        },
      },
      {
        name: 'hostStyle',
        type: 'JSX.CSSProperties',
        desc: {
          zh: '宿主 span 的内联样式，例如 display: contents 或自定义宽度',
          en: 'Inline styles for the host span, e.g. display: contents or a custom width',
        },
      },
      { name: 'popperClass', type: 'string', desc: { zh: '浮层类名', en: 'Popup class name' } },
    ],
  },
  {
    id: 'alert',
    group: 'feedback',
    name: { zh: 'Alert 提示条', en: 'Alert' },
    desc: {
      zh: '四种语义类型、标题/描述、可关闭与右侧操作区。',
      en: 'Four semantic types, message/description, closable and action slot.',
    },
    demo: () => <AlertDemo />,
    code: `import { Alert, Button } from 'ew-solid-ui'

<Alert type="success" message="Operation succeeded" description="Data saved." />
<Alert type="error" message="Submit failed" closable onClose={handleClose} />
<Alert message="A new version is available" action={<Button size="sm" variant="link">View</Button>} />`,
    demos: [
      {
        title: { zh: '可关闭提示', en: 'Closable alert' },
        desc: {
          zh: 'closable 显示关闭按钮，onClose 里可把外层 visible 置为 false 实现真正消失。',
          en: 'closable renders a close button; toggle an outer visible signal in onClose.',
        },
        demo: () => <AlertClosableDemo />,
        code: `import { Alert, Button } from 'ew-solid-ui'

const [visible, setVisible] = createSignal(true)

<Show when={visible()} fallback={<Button size="sm" onClick={() => setVisible(true)}>Show again</Button>}>
  <Alert
    type="info"
    message="Closable alert"
    description="It can be shown again after closing."
    closable
    onClose={() => setVisible(false)}
  />
</Show>`,
      },
      {
        title: { zh: '无图标与操作区', en: 'No icon with action' },
        desc: {
          zh: 'showIcon={false} 收敛视觉；action 放在右侧，可放多个按钮。',
          en: 'showIcon={false} hides the icon; action hosts action buttons on the right.',
        },
        demo: () => <AlertActionDemo />,
        code: `import { Alert, Button } from 'ew-solid-ui'

<Alert
  type="warning"
  showIcon={false}
  message="Low disk space"
  description="Clear the cache to keep uploading files."
/>
<Alert
  message="Version 0.0.2 detected"
  description="Includes 3 improvements and 1 fix."
  action={
    <>
      <Button size="sm" variant="link">Update</Button>
      <Button size="sm" variant="ghost">Later</Button>
    </>
  }
/>`,
      },
    ],
    props: [
      { name: 'type', type: "'info' | 'success' | 'warning' | 'error'", default: "'info'", desc: { zh: '语义类型', en: 'Semantic type' } },
      { name: 'message', type: 'JSX.Element | string', desc: { zh: '标题内容', en: 'Message' } },
      { name: 'description', type: 'JSX.Element | string', desc: { zh: '描述内容', en: 'Description' } },
      { name: 'showIcon', type: 'boolean', default: 'true', desc: { zh: '显示类型图标', en: 'Show type icon' } },
      { name: 'closable', type: 'boolean', default: 'false', desc: { zh: '可关闭', en: 'Closable' } },
      { name: 'action', type: 'JSX.Element', desc: { zh: '右侧操作区', en: 'Action slot' } },
    ],
  },
  {
    id: 'spin',
    group: 'feedback',
    name: { zh: 'Spin 加载中', en: 'Spin' },
    desc: {
      zh: '独立加载指示器，或包裹内容时显示半透明遮罩。',
      en: 'Standalone spinner, or overlay mask when wrapping content.',
    },
    demo: () => <SpinDemo />,
    code: `import { Spin } from 'ew-solid-ui'

<Spin />
<Spin size="lg" tip="Loading…" />
<Spin spinning={loading()}>
  <Card>Content</Card>
</Spin>`,
    demos: [
      {
        title: { zh: '包裹内容遮罩', en: 'Overlay on content' },
        desc: {
          zh: 'children 存在时 Spin 变成遮罩层，spinning 为 false 时只渲染内容。',
          en: 'With children, Spin becomes an overlay; when spinning is false only content renders.',
        },
        demo: () => <SpinOverlayDemo />,
        code: `import { Button, Card, Spin, Text } from 'ew-solid-ui'

<Spin spinning={loading()} tip="Refreshing list…">
  <Card size="sm" title="This week">
    <Text>Views: 12,480</Text>
    <Text>New users: 328</Text>
  </Card>
</Spin>
<Button size="sm" onClick={() => setLoading(value => !value)}>Toggle loading</Button>`,
      },
      {
        title: { zh: '独立指示器尺寸', en: 'Standalone sizes' },
        desc: {
          zh: '不传 children 时渲染独立指示器，size 控制大小，tip 显示在指示器下方。',
          en: 'Without children it renders a standalone spinner; size and tip adjust it.',
        },
        demo: () => <SpinSizeDemo />,
        code: `import { Button, Spin } from 'ew-solid-ui'

const [size, setSize] = createSignal<'sm' | 'md' | 'lg'>('sm')

<Button size="sm" onClick={() => setSize('lg')}>lg</Button>
<Spin size={size()} tip="Loading…" />`,
      },
      {
        title: { zh: '三点动画', en: 'Dots variant' },
        desc: {
          zh: 'variant="dots" 渲染三点跳动，size 支持 sm / md / lg 与数字，paused 保留三点但暂停动画；三个点可用 --ew-spin-dot-color-1/2/3 分别改色。',
          en: 'variant="dots" renders bouncing dots; size accepts sm / md / lg or a number, paused freezes the animation while keeping the dots, and --ew-spin-dot-color-1/2/3 colors each dot.',
        },
        demo: () => <SpinDotsDemo />,
        code: `import { Spin } from 'ew-solid-ui'

<Spin variant="dots" size="sm" ariaLabel="Typing…" />
<Spin variant="dots" size={24} paused ariaLabel="Paused" />

/* 三个点分别取色 / color each dot */
.lights {
  --ew-spin-dot-color-1: #b3382c;
  --ew-spin-dot-color-2: #a9761d;
  --ew-spin-dot-color-3: #2f7d5c;
}`,
      },
    ],
    props: [
      { name: 'spinning', type: 'boolean', default: 'true', desc: { zh: '是否加载中', en: 'Loading state' } },
      { name: 'size', type: "'sm' | 'md' | 'lg' | number", default: "'md'", desc: { zh: '尺寸；dots 按 1/4 换算成单点直径', en: 'Size; dots map it to a dot diameter at 1/4' } },
      { name: 'variant', type: "'spinner' | 'dots'", default: "'spinner'", desc: { zh: '指示器形态', en: 'Indicator variant' } },
      { name: 'paused', type: 'boolean', default: 'false', desc: { zh: '保留指示器但暂停动画', en: 'Keep the indicator visible but freeze the animation' } },
      { name: 'tip', type: 'string', desc: { zh: '提示文案', en: 'Tip text' } },
      { name: 'ariaLabel', type: 'string', desc: { zh: '无可视文案时的可访问名称', en: 'Accessible name when no visible text' } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '包裹内容（显示遮罩）', en: 'Wrapped content (mask)' } },
    ],
  },
  {
    id: 'skeleton',
    group: 'feedback',
    name: { zh: 'Skeleton 骨架屏', en: 'Skeleton' },
    desc: {
      zh: '标题 / 头像 / 段落占位，loading 为 false 时渲染真实内容。',
      en: 'Title / avatar / paragraph placeholders; renders children when not loading.',
    },
    demo: () => <SkeletonDemo />,
    code: `import { Skeleton } from 'ew-solid-ui'

<Skeleton avatar rows={3} loading={loading()}>
  <Card>Real content</Card>
</Skeleton>`,
    demos: [
      {
        title: { zh: '行数与头像组合', en: 'Rows and avatar' },
        desc: {
          zh: 'rows 控制段落行数，title / avatar 控制标题与头像占位，animated 控制微光动画。',
          en: 'rows sets paragraph lines; title and avatar toggle placeholders; animated toggles shimmer.',
        },
        demo: () => <SkeletonRowsDemo />,
        code: `import { Skeleton } from 'ew-solid-ui'

<Skeleton rows={1} />
<Skeleton avatar rows={2} />
<Skeleton title={false} rows={4} animated={false} />`,
      },
      {
        title: { zh: '卡片加载态', en: 'Card loading state' },
        desc: {
          zh: 'Card 自带 loading 属性，内部用 Skeleton 占位，适合异步卡片的首屏。',
          en: 'Card accepts loading and renders a Skeleton, handy for async card content.',
        },
        demo: () => <SkeletonCardDemo />,
        code: `import { Button, Card, Text } from 'ew-solid-ui'

<Card size="sm" title="Article summary" loading={loading()}>
  <Text>Skeletons cover first paint and async requests.</Text>
</Card>
<Button size="sm" onClick={() => setLoading(value => !value)}>Toggle</Button>`,
      },
      {
        title: { zh: '单块占位', en: 'Block placeholder' },
        desc: {
          zh: 'block 渲染任意尺寸的矩形，图片与二维码的加载层用的就是这个形态。',
          en: 'block renders a single rectangle; image and QR loading layers use it.',
        },
        demo: () => <SkeletonBlockDemo />,
        code: `import { Skeleton } from 'ew-solid-ui'

<Skeleton block width={160} height={90} radius="var(--ew-radius-md)" />`,
      },
    ],
    props: [
      { name: 'loading', type: 'boolean', default: 'true', desc: { zh: '是否展示骨架', en: 'Show skeleton' } },
      { name: 'rows', type: 'number', default: '3', desc: { zh: '段落行数', en: 'Paragraph rows' } },
      { name: 'avatar', type: 'boolean', default: 'false', desc: { zh: '头像占位', en: 'Avatar placeholder' } },
      { name: 'title', type: 'boolean', default: 'true', desc: { zh: '标题占位', en: 'Title placeholder' } },
      { name: 'animated', type: 'boolean', default: 'true', desc: { zh: '微光动画', en: 'Shimmer animation' } },
      {
        name: 'block',
        type: 'boolean',
        default: 'false',
        desc: { zh: '单块矩形形态，替代段落骨架', en: 'Render a single rectangle instead of paragraph rows' },
      },
      {
        name: 'width',
        type: 'string | number',
        default: '-',
        desc: { zh: '单块宽度，数字按 px', en: 'Block width; numbers are px' },
      },
      {
        name: 'height',
        type: 'string | number',
        default: '-',
        desc: { zh: '单块高度，数字按 px', en: 'Block height; numbers are px' },
      },
      { name: 'radius', type: 'string', default: '-', desc: { zh: '单块圆角', en: 'Block corner radius' } },
    ],
  },
  {
    id: 'modal',
    group: 'feedback',
    name: { zh: 'Modal 弹窗', en: 'Modal' },
    desc: {
      zh: 'Portal 挂到 body，支持 Esc / 遮罩关闭、滚动锁定与焦点还原；多层弹窗只有最上层响应 Esc，Tab 焦点在最上层弹窗内循环。',
      en: 'Portaled to body with Esc / mask closing, scroll lock and focus restore; with stacked layers only the topmost reacts to Esc, and Tab focus cycles inside the top layer.',
    },
    demo: () => <ModalDemo />,
    code: `import { Modal } from 'ew-solid-ui'

<Modal open={open()} title="New work" onClose={() => setOpen(false)} footer={<Button>Save</Button>}>
  <InputField label="Title" />
</Modal>`,
    demos: [
      {
        title: { zh: '宽版弹窗', en: 'Wide modal' },
        desc: {
          zh: 'wide 加宽弹窗并用 Alert 说明规则，适合导入、预览等大块内容。',
          en: 'wide widens the dialog; pair with Alert for rules in import or preview flows.',
        },
        demo: () => <ModalWideDemo />,
        code: `import { Alert, Modal, TextareaField } from 'ew-solid-ui'

<Modal
  open={open()}
  wide
  title="Bulk import"
  onClose={() => setOpen(false)}
  footer={<Button variant="primary">Start import</Button>}
>
  <Alert type="info" message="Supports CSV / JSON" description="Up to 5000 records per import." />
  <TextareaField label="Paste data" rows={6} placeholder="Paste JSON content here" />
</Modal>`,
      },
      {
        title: { zh: '自定义页脚', en: 'Custom footer' },
        desc: {
          zh: '关闭右上角按钮与遮罩关闭，仅保留页脚操作，适合需要明确确认的流程。',
          en: 'Hide the close button and mask close, leaving only footer actions for explicit confirmation.',
        },
        demo: () => <ModalFooterDemo />,
        code: `import { Modal } from 'ew-solid-ui'

<Modal
  open={open()}
  title="Confirm publish"
  showClose={false}
  closeOnMask={false}
  onClose={() => setOpen(false)}
  footer={
    <>
      <Button variant="ghost" onClick={() => setOpen(false)}>Later</Button>
      <Button variant="primary" onClick={publish}>Publish now</Button>
    </>
  }
>
  <Text>Only the footer buttons can dismiss this dialog (Esc still works).</Text>
</Modal>`,
      },
      {
        title: { zh: '局部浅色主题', en: 'Local light theme' },
        desc: {
          zh: 'Modal 默认跟随全局主题；只在一个暖色页面里局部换肤时，覆盖 --ew-modal-bg / --ew-modal-color / --ew-modal-border / --ew-modal-radius 等变量即可，不用改组件。',
          en: 'The modal follows the global theme by default; to theme a single warm page, override --ew-modal-bg / --ew-modal-color / --ew-modal-border / --ew-modal-radius on a class instead of changing the component.',
        },
        demo: () => <ModalWarmDemo />,
        code: `import { Modal } from 'ew-solid-ui'

<Modal class="modal-warm" open={open()} title="Local light theme" onClose={close}>
  …
</Modal>

/* CSS */
.modal-warm {
  --ew-modal-bg: #fff7ec;
  --ew-modal-color: #5c4632;
  --ew-modal-border: #f0dcc2;
  --ew-modal-radius: 20px;
}`,
      },
      {
        title: { zh: '标题放节点', en: 'Title as a node' },
        since: '0.0.13',
        desc: {
          zh: 'title 支持 JSX 节点，图标、计数或富文本可以直接写进标题；aria-labelledby 仍然指向标题元素，读屏名称不变。',
          en: 'title accepts a JSX node, so icons, counts or rich text can sit in the header; aria-labelledby still points at the title element, so the accessible name is unchanged.',
        },
        demo: () => <ModalTitleNodeDemo />,
        code: `import { Icon, Modal } from 'ew-solid-ui'

<Modal
  open={open()}
  title={<><Icon name="bulb" size="sm" /> Create from a template</>}
  onClose={() => setOpen(false)}
>
  …
</Modal>`,
      },
      {
        title: { zh: '遮罩按下判断', en: 'Press must start on the mask' },
        since: '0.0.14',
        desc: {
          zh: '关闭要求按下起点也在遮罩上：在弹窗内按下、拖到遮罩上松开不会再误关，选中文字或拖动输入内容时更安全。',
          en: 'Closing now requires the pointerdown to start on the mask too, so dragging out of the dialog while selecting text no longer closes it by accident.',
        },
        demo: () => <ModalMaskPressDemo />,
        code: `import { Modal } from 'ew-solid-ui'

/* 在输入框内按住鼠标，拖到遮罩上松开：弹窗保持打开
   Hold the mouse inside the input, drag onto the mask, release: the dialog stays open */
<Modal open={open()} title="Drag onto the mask" onClose={() => setOpen(false)}>
  <InputField label="Start a drag selection here" />
</Modal>`,
      },
      {
        title: { zh: '小屏长弹窗限高', en: 'Long dialog on small screens' },
        since: '0.0.14',
        desc: {
          zh: '弹窗高度上限跟随可视区域：字段较多时只有内容区滚动，header / footer 常驻；≤640px 时遮罩边距改为 16px 并叠加安全区，底部按钮不会再被顶出视口。',
          en: 'The dialog is capped to the visible area: with many fields only the body scrolls while header and footer stay put; below 640px the mask uses a 16px gutter plus safe areas so footer buttons are never pushed out of view.',
        },
        demo: () => <ModalLongDemo />,
        code: `import { Modal } from 'ew-solid-ui'

/* 把窗口缩到 640px 以下验证：footer 常驻，body 内部滚动
   Shrink the window below 640px: the footer stays and only the body scrolls */
<Modal
  open={open()}
  title="New rule"
  onClose={() => setOpen(false)}
  footer={<><Button>Cancel</Button><Button variant="primary">Save</Button></>}
>
  <InputField label="Rule name" />
  <InputField label="Host" />
  <TextareaField label="Description" rows={5} />
</Modal>`,
      },
    ],
    props: [
      { name: 'open', type: 'boolean', desc: { zh: '是否显示', en: 'Visibility' } },
      { name: 'title', type: 'string | JSX.Element', desc: { zh: '标题，支持节点（0.0.13 起）', en: 'Title; accepts a node since 0.0.13' } },
      { name: 'onClose', type: '() => void', desc: { zh: '关闭回调', en: 'Close handler' } },
      { name: 'footer', type: 'JSX.Element', desc: { zh: '底部内容', en: 'Footer content' } },
      { name: 'closeOnMask', type: 'boolean', default: 'true', desc: { zh: '点击遮罩关闭，要求按下起点也在遮罩上（0.0.14-beta.8 起）', en: 'Close on mask click; the press must also start on the mask (since 0.0.14-beta.8)' } },
      { name: 'closeOnEsc', type: 'boolean', default: 'true', desc: { zh: 'Esc 关闭', en: 'Close on Esc' } },
      { name: 'wide', type: 'boolean', default: 'false', desc: { zh: '宽版弹窗', en: 'Wide layout' } },
    ],
  },
  {
    id: 'confirm',
    group: 'feedback',
    name: { zh: 'Confirm 确认框', en: 'Confirm' },
    desc: {
      zh: '命令式确认弹窗，替代原生 window.confirm，返回 Promise<boolean>；需要在根节点挂载一次 <ConfirmHost />。',
      en: 'Imperative confirm dialog replacing window.confirm, returns Promise<boolean>. Mount <ConfirmHost /> once.',
    },
    demo: () => <ConfirmDemo />,
    code: `import { ConfirmHost, confirmDialog, toast } from 'ew-solid-ui'

// Mount once at the app root
<ConfirmHost />

// Two-button confirmation
const ok = await confirmDialog({
  title: 'Confirm deletion',
  message: 'This cannot be undone. Continue?',
  confirmText: 'Delete',
  danger: true,
})
if (ok) toast.success('Deleted')

// Single-button info dialog (like antd's Modal.info / success / warning / error)
confirmDialog({ type: 'success', message: 'The operation completed successfully.' })
confirmDialog({ type: 'warning', message: 'Note that this may affect your data.' })`,
    demos: [
      {
        title: { zh: '自定义按钮文案', en: 'Custom button text' },
        desc: {
          zh: 'confirmText / cancelText 覆盖默认文案，返回值仍是 Promise<boolean>。',
          en: 'confirmText and cancelText override defaults; the call still resolves to a boolean.',
        },
        demo: () => <ConfirmCustomDemo />,
        code: `const ok = await confirmDialog({
  title: 'Leave workspace',
  message: 'An admin must invite you again to rejoin.',
  confirmText: 'Leave',
  cancelText: 'Stay',
})
toast[ok ? 'success' : 'info'](ok ? 'Left the workspace' : 'Cancelled')`,
      },
      {
        title: { zh: '结果反馈流程', en: 'Result handling' },
        desc: {
          zh: 'await 结果后更新界面并配合 toast，单按钮提示可自定义 confirmText。',
          en: 'Await the result, update local state, and pair with toast; single-button dialogs accept confirmText.',
        },
        demo: () => <ConfirmFlowDemo />,
        code: `const publish = async () => {
  const ok = await confirmDialog({ title: 'Publish version', message: 'Takes effect for all users right away.' })
  setResult(ok ? 'Publish confirmed' : 'Publish cancelled')
  toast[ok ? 'success' : 'info'](ok ? 'Published' : 'Cancelled')
}

confirmDialog({
  type: 'warning',
  title: 'Heads up',
  message: 'This affects published content.',
  confirmText: 'Got it',
})`,
      },
    ],
    props: [
      { name: 'type', type: "'confirm' | 'info' | 'success' | 'warning' | 'error'", default: "'confirm'", desc: { zh: '弹窗类型，非 confirm 时只显示单个按钮', en: 'Dialog type; non-confirm types render a single button' } },
      { name: 'message', type: 'string', desc: { zh: '正文内容（必填）', en: 'Message (required)' } },
      { name: 'title', type: 'string', desc: { zh: '标题，默认按 type 取内置文案', en: 'Title, defaults by type' } },
      { name: 'confirmText', type: 'string', desc: { zh: '确认按钮文案', en: 'Confirm button text' } },
      { name: 'cancelText', type: 'string', desc: { zh: '取消按钮文案', en: 'Cancel button text' } },
      { name: 'danger', type: 'boolean', default: 'false', desc: { zh: '危险操作样式', en: 'Danger styling' } },
      { name: 'icon', type: 'JSX.Element', desc: { zh: '自定义图标', en: 'Custom icon' } },
    ],
  },
  {
    id: 'toast',
    group: 'feedback',
    name: { zh: 'Toast 轻提示', en: 'Toast' },
    desc: {
      zh: '命令式全局提示，基于 ew-message：点击关闭、悬停暂停、最多 5 条；需在根节点挂载一次 <Toasts />。',
      en: 'Imperative global toasts powered by ew-message: click-to-close, pause on hover, max 5; mount <Toasts /> once.',
    },
    demo: () => <ToastDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-message/',
      label: { zh: '更多 API（ew-message）', en: 'More API (ew-message)' },
    },
    code: `import { Toasts, toast } from 'ew-solid-ui'

// Mount once at the app root
<Toasts />

toast.success('Operation succeeded')
toast.error('Operation failed')
toast.warning('Heads up')
toast.info('Plain message')`,
    demos: [
      {
        title: { zh: '手动关闭与清空', en: 'Dismiss and clear' },
        desc: {
          zh: '每次 toast 调用都会返回 id，可通过 toast.dismiss(id) 关闭指定提示，toast.clear() 清空全部。',
          en: 'Each toast call returns an id; dismiss it with toast.dismiss(id) or clear all with toast.clear().',
        },
        demo: () => <ToastManualDemo />,
        code: `import { toast } from 'ew-solid-ui'

const id = toast.info('This toast can be dismissed manually')
toast.dismiss(id)

// Clear all
toast.clear()`,
      },
      {
        title: { zh: '异步流程反馈', en: 'Async feedback' },
        desc: {
          zh: '提交中先给 info，结果回来再给 success，配合按钮禁用避免重复提交。',
          en: 'Show an info toast while pending, then success; disable the button to avoid duplicate submits.',
        },
        demo: () => <ToastFlowDemo />,
        code: `const submit = () => {
  if (busy()) return
  setBusy(true)
  toast.info('Submitting…')
  setTimeout(() => {
    setBusy(false)
    toast.success('Submitted')
  }, 1200)
}

<Button variant="primary" disabled={busy()} onClick={submit}>
  {busy() ? 'Submitting…' : 'Simulate submit'}
</Button>`,
      },
      {
        title: { zh: '透传底层选项', en: 'Forward vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'toast.* 的第二个参数会原样透传给 ew-message，可逐条覆盖 position / offset / duration / showClose / showTypeIcon / gap 等；<Toasts options> 设置全局默认值。',
          en: 'The second argument of toast.* is forwarded as-is to ew-message and overrides position, offset, duration, showClose, showTypeIcon, gap… per toast; <Toasts options> sets global defaults.',
        },
        demo: () => <ToastOptionsDemo />,
        code: `import { Toasts, toast } from 'ew-solid-ui'

// Global defaults for every toast
<Toasts options={{ position: 'top', gap: 10, maxCount: 5 }} />

toast.info('Bottom right corner', { position: 'bottom-right', offset: 24 })
toast.warning('Stays for 6s, closable', { duration: 6000, showClose: true })
toast.success('No type icon', { showTypeIcon: false, gap: 4 })`,
      },
    ],
    props: [
      {
        name: 'toast.success / error / info / warning(text, options?)',
        type: '(text: string, options?: ToastRawOptions) => number',
        desc: {
          zh: '命令式调用，返回 id；第二参数透传给 ew-message（duration / position / offset / gap / maxCount / zIndex / html / center / showClose / showTypeIcon / typeIcon / closeIcon / maxDuration / clickToClose / pauseOnHover / startClassName / removeClassName / onShow）',
          en: 'Imperative call returning an id; the second argument is forwarded to ew-message (duration, position, offset, gap, maxCount, zIndex, html, center, showClose, showTypeIcon, typeIcon, closeIcon, maxDuration, clickToClose, pauseOnHover, startClassName, removeClassName, onShow)',
        },
      },
      {
        name: 'pushToast(type, text, options?)',
        type: '(type: ToastType, text: string, options?: ToastRawOptions | number) => number',
        desc: {
          zh: '自定义类型的推入方式，第三参数同样透传 ew-message，兼容旧的 duration 数字写法',
          en: 'Push a custom type; the third argument is forwarded to ew-message and still accepts a numeric duration',
        },
      },
      {
        name: 'Toasts options',
        type: 'ToastRawOptions',
        desc: {
          zh: '宿主上的全局默认选项，逐条调用时传入的选项优先；content / type / container / prefix / onClose 由组件接管',
          en: 'Global defaults on the host; per-toast options win. content, type, container, prefix and onClose are managed by this component',
        },
      },
    ],
  },
  {
    id: 'result',
    group: 'feedback',
    name: { zh: 'Result 结果页', en: 'Result' },
    desc: {
      zh: '语义状态或 HTTP 状态码 + 标题 / 描述 / 操作区，适合表单提交、异常页与空结果。',
      en: 'Semantic status or HTTP code with title, description and actions for success/error pages.',
    },
    demo: () => <ResultDemo />,
    code: `import { Button, Result } from 'ew-solid-ui'

<Result
  status="success"
  title="Submitted"
  subTitle="The ticket has been created; we will handle it within 24 hours."
  extra={<Button variant="primary">View ticket</Button>}
/>

<Result status="404" title="Page not found" />`,
    demos: [
      {
        title: { zh: '异常状态码', en: 'HTTP error codes' },
        desc: {
          zh: 'status 支持 403 / 404 / 500，数字状态渲染为大号状态码。',
          en: 'status accepts 403 / 404 / 500 and renders numeric states as a big code.',
        },
        demo: () => <ResultStatusDemo />,
        code: `import { Result } from 'ew-solid-ui'

<Result status="403" title="Access denied" subTitle="Contact an admin to request access." />
<Result status="500" title="Service error" subTitle="Try again later." />`,
      },
      {
        title: { zh: '自定义图标与补充内容', en: 'Custom icon and content' },
        desc: {
          zh: 'icon 优先于 status；children 渲染在操作区下方，可放说明或列表。',
          en: 'icon overrides status; children render below the actions for notes or lists.',
        },
        demo: () => <ResultCustomDemo />,
        code: `import { Button, Icon, Result, Text } from 'ew-solid-ui'

<Result
  status="info"
  icon={<Icon name="spark" size={56} />}
  title="Draft generated"
  subTitle="3 paragraphs were generated from your outline."
  extra={<Button size="sm" variant="primary">View draft</Button>}
>
  <Text type="secondary">icon overrides status.</Text>
</Result>`,
      },
    ],
    props: [
      { name: 'status', type: "'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500'", default: "'info'", desc: { zh: '状态，数字值渲染为大号状态码', en: 'Status; numeric values render as a big code' } },
      { name: 'title / subTitle', type: 'JSX.Element | string', desc: { zh: '标题与描述', en: 'Title and description' } },
      { name: 'extra', type: 'JSX.Element', desc: { zh: '操作区', en: 'Action area' } },
      { name: 'icon', type: 'JSX.Element', desc: { zh: '自定义图标，优先于 status', en: 'Custom icon overriding status' } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '下方补充内容', en: 'Extra content' } },
    ],
  },
  {
    id: 'float-button',
    group: 'feedback',
    name: { zh: 'FloatButton 悬浮按钮', en: 'FloatButton' },
    desc: {
      zh: 'fixed 定位在视口左右侧的圆形 / 方形按钮，复用 Button 与 Tooltip，description 同时作为可访问名称。',
      en: 'Fixed circular or square action button built on Button and Tooltip; description doubles as the accessible name.',
    },
    demo: () => <FloatButtonDemo />,
    code: `import { FloatButton } from 'ew-solid-ui'

<FloatButton description="New" type="primary" onClick={openCreate} />
<FloatButton icon={<Icon name="arrow-up" />} description="Back to top" placement="left" bottom={48} />`,
    demos: [
      {
        title: { zh: '形状与停靠侧', en: 'Shape and placement' },
        desc: {
          zh: 'shape 支持圆形与方形，placement 决定停靠左侧还是右侧，offset 控制侧边距离。',
          en: 'shape switches circle/square; placement docks left or right and offset sets the gap.',
        },
        demo: () => <FloatButtonShapeDemo />,
        code: `import { FloatButton, Icon } from 'ew-solid-ui'

<FloatButton
  shape="square"
  placement="left"
  bottom={32}
  offset={24}
  description="Help center"
  icon={<Icon name="info" />}
  onClick={openHelp}
/>`,
      },
      {
        title: { zh: '自定义图标', en: 'Custom icon' },
        desc: {
          zh: 'icon 替换默认加号，bottom 调整纵向位置，description 同时作为可访问名称。',
          en: 'icon replaces the default plus; bottom adjusts the vertical offset and description is the accessible name.',
        },
        demo: () => <FloatButtonIconDemo />,
        code: `import { FloatButton, Icon } from 'ew-solid-ui'

<FloatButton
  type="primary"
  icon={<Icon name="arrow-up" />}
  description="Back to top"
  bottom={160}
  offset={32}
  onClick={scrollToTop}
/>`,
      },
    ],
    props: [
      { name: 'icon / children', type: 'JSX.Element', desc: { zh: '内容，默认加号图标', en: 'Content, defaults to a plus icon' } },
      { name: 'type', type: "'default' | 'primary'", default: "'default'", desc: { zh: '视觉类型', en: 'Type' } },
      { name: 'shape', type: "'circle' | 'square'", default: "'circle'", desc: { zh: '形状', en: 'Shape' } },
      { name: 'placement', type: "'right' | 'left'", default: "'right'", desc: { zh: '停靠侧', en: 'Dock side' } },
      { name: 'bottom / offset', type: 'number', default: '32 / 32', desc: { zh: '距底部 / 侧边距离', en: 'Distance to bottom / side' } },
      { name: 'description', type: 'string', desc: { zh: '悬浮提示与可访问名称', en: 'Tooltip and accessible name' } },
      { name: 'onClick', type: '(event: MouseEvent) => void', desc: { zh: '点击回调', en: 'Click handler' } },
    ],
  },
  {
    id: 'notification',
    group: 'feedback',
    name: { zh: 'Notification 通知', en: 'Notification' },
    desc: {
      zh: '右上角卡片堆叠，支持标题 / 描述 / 操作区、类型图标、悬停暂停与 key 覆盖；需挂载一次 <Notifications />。',
      en: 'Top-right card stack with title, description, actions, type icons, hover pause and key dedupe; mount <Notifications /> once.',
    },
    demo: () => <NotificationDemo />,
    code: `import { Button, Notifications, notification } from 'ew-solid-ui'

// Mount once at the app root
<Notifications />

notification.open({ title: 'New message', description: 'You have one unread message.' })
notification.open({ type: 'success', title: 'Published' })
notification.open({
  type: 'error',
  title: 'Sync failed',
  duration: 0,
  actions: <Button size="sm" onClick={retry}>Retry</Button>,
})
notification.destroy()`,
    demos: [
      {
        title: { zh: '四种类型', en: 'Notification types' },
        desc: {
          zh: 'type 决定图标与配色，不传 description 时只显示标题。',
          en: 'type sets icon and color; omit description to show the title only.',
        },
        demo: () => <NotificationTypeDemo />,
        code: `import { notification } from 'ew-solid-ui'

notification.open({ type: 'info', title: 'New comment', description: 'Someone replied to your article.' })
notification.open({ type: 'warning', title: 'Storage almost full', description: '92% of the space is used.' })
notification.open({ type: 'success', title: 'Backup complete' })`,
      },
      {
        title: { zh: '同 key 覆盖', en: 'Dedupe by key' },
        desc: {
          zh: '相同的 key 会覆盖旧通知而不是堆叠；duration 为 0 时只能手动关闭。',
          en: 'A repeated key replaces the old notification; duration 0 keeps it until closed manually.',
        },
        demo: () => <NotificationKeyDemo />,
        code: `import { Button, notification } from 'ew-solid-ui'

notification.open({
  key: 'sync-progress',
  type: 'info',
  title: 'Syncing…',
  description: 'Clicking again replaces the notification with the same key.',
  duration: 0,
  actions: (
    <Button size="sm" variant="link" onClick={() => notification.close('sync-progress')}>
      Stop sync
    </Button>
  ),
})

// Close by key
notification.close('sync-progress')`,
      },
    ],
    props: [
      { name: 'title', type: 'JSX.Element | string', desc: { zh: '标题', en: 'Title' } },
      { name: 'description', type: 'JSX.Element | string', desc: { zh: '描述', en: 'Description' } },
      { name: 'type', type: "'info' | 'success' | 'warning' | 'error'", default: "'info'", desc: { zh: '类型图标与配色', en: 'Type icon and color' } },
      { name: 'duration', type: 'number', default: '4500', desc: { zh: '自动关闭毫秒数，0 表示手动关闭', en: 'Auto close ms; 0 keeps it open' } },
      { name: 'actions', type: 'JSX.Element', desc: { zh: '操作区', en: 'Action area' } },
      { name: 'key', type: 'string', desc: { zh: '业务 key，重复 key 覆盖旧通知', en: 'Dedupe key replacing the old one' } },
      { name: 'notification.open / close / destroy', type: 'Imperative API', desc: { zh: '打开、按 key 关闭、全部清空', en: 'Open, close by key, clear all' } },
    ],
  },
  {
    id: 'back-top',
    group: 'feedback',
    name: { zh: 'BackTop 回到顶部', en: 'BackTop' },
    desc: {
      zh: '监听滚动容器，超过 visibilityHeight 后复用 FloatButton 出现，支持平滑滚动与 target 自定义容器。',
      en: 'Watches a scroll container and mounts a FloatButton past the threshold; supports smooth scroll and custom target.',
    },
    demo: () => <BackTopDemo />,
    code: `import { BackTop } from 'ew-solid-ui'

<BackTop visibilityHeight={400} bottom={32} />
<BackTop target={() => scrollBox} smooth={false} />`,
    demos: [
      {
        title: { zh: '自定义滚动容器', en: 'Custom scroll container' },
        desc: {
          zh: 'target 指定容器后监听容器滚动，visibilityHeight 控制出现阈值。',
          en: 'target listens to that container instead of window; visibilityHeight sets the threshold.',
        },
        demo: () => <BackTopContainerDemo />,
        code: `import { BackTop, Text } from 'ew-solid-ui'

let box: HTMLDivElement | undefined

<div ref={el => { box = el }} style={{ height: '160px', overflow: 'auto' }}>
  <Text>Row 1: this content scrolls inside the container.</Text>
  <Text>Row 2: this content scrolls inside the container.</Text>
</div>
<BackTop target={() => box} visibilityHeight={100} bottom={216} />`,
      },
      {
        title: { zh: '自定义图标', en: 'Custom icon' },
        desc: {
          zh: 'children 替换默认的向上箭头，同时可把 visibilityHeight 调低。',
          en: 'children replaces the default arrow; lower visibilityHeight to show it earlier.',
        },
        demo: () => <BackTopContentDemo />,
        code: `import { BackTop, Icon } from 'ew-solid-ui'

<BackTop visibilityHeight={200} bottom={288}>
  <Icon name="chevron-up" />
</BackTop>`,
      },
      {
        title: { zh: '自定义动画时长与结束回调', en: 'Custom duration & end callback' },
        since: '0.0.14',
        desc: {
          zh: 'duration 指定回顶动画时长（毫秒），此时走逐帧缓动；onEnd 在滚动结束时触发，可用来收起提示或上报埋点。不传 duration 时仍交给原生平滑滚动。',
          en: 'duration sets the back-to-top animation length in ms and switches to frame-based easing; onEnd fires once scrolling stops, e.g. to hide a hint or report analytics. Without duration the native smooth scroll is kept.',
        },
        demo: () => <BackTopDurationDemo />,
        code: `import { BackTop } from 'ew-solid-ui'

<BackTop
  target={() => box}
  duration={600}
  onEnd={() => setFinished(true)}
/>`,
      },
      {
        title: { zh: '即时回顶与结束回调', en: 'Instant back-to-top' },
        since: '0.0.14',
        desc: {
          zh: 'smooth={false} 时直接跳到顶部、不做动画，适合「一键归位」这类不需要过渡的场景；onEnd 仍然会在定位完成后触发。',
          en: 'smooth={false} jumps straight to the top without any animation, which suits a "snap back" flow; onEnd still fires once the jump is done.',
        },
        demo: () => <BackTopInstantDemo />,
        code: `import { BackTop } from 'ew-solid-ui'

<BackTop
  target={() => box}
  smooth={false}
  onEnd={() => setFinished(true)}
/>`,
      },
    ],
    props: [
      { name: 'visibilityHeight', type: 'number', default: '400', desc: { zh: '出现阈值', en: 'Show threshold' } },
      { name: 'target', type: 'string | HTMLElement | (() => HTMLElement | undefined)', desc: { zh: '滚动容器（选择器或元素），默认 window', en: 'Scroll container (selector or element), defaults to window' } },
      { name: 'smooth', type: 'boolean', default: 'true', desc: { zh: '平滑滚动，尊重减少动效设置', en: 'Smooth scroll honoring reduced motion' } },
      { name: 'duration', type: 'number', desc: { zh: '回顶动画时长（毫秒），传入后走逐帧缓动（0.0.14-beta.3 起）', en: 'Back-to-top animation length in ms; switches to frame-based easing (since 0.0.14-beta.3)' } },
      { name: 'onEnd', type: '() => void', desc: { zh: '滚动结束回调（0.0.14-beta.3 起）', en: 'Called when the scroll ends (since 0.0.14-beta.3)' } },
      { name: 'bottom / offset', type: 'number', default: '32 / 32', desc: { zh: '距底部 / 侧边距离', en: 'Distance to bottom / side' } },
      { name: 'onClick', type: '() => void', desc: { zh: '点击回调', en: 'Click handler' } },
    ],
  },
  {
    id: 'tour',
    group: 'feedback',
    name: { zh: 'Tour 引导', en: 'Tour' },
    desc: {
      zh: '分步引导：聚光灯高亮目标元素，面板按 placement 跟随定位并做视口滚动校正，首选方向放不下时自动翻到对侧、越界时夹回视口；无 target 时居中展示。',
      en: 'Step-by-step tour with a spotlight and placement-aware panel; it flips to the opposite side when the preferred one does not fit, clamps into the viewport and centers when a step has no target.',
    },
    demo: () => <TourDemo />,
    code: `import { Button, Tour } from 'ew-solid-ui'

<Tour
  open={open()}
  onClose={() => setOpen(false)}
  onFinish={markDone}
  steps={[
    { target: () => firstEl, title: 'Step one', description: 'Description text', placement: 'bottom' },
    { target: '#save-btn', title: 'Step two', description: 'Selectors work too' },
    { title: 'Done', description: 'Without target the panel is centered' },
  ]}
/>`,
    demos: [
      {
        title: { zh: '含居中步骤', en: 'Step without target' },
        desc: {
          zh: '最后一步不给 target，面板会居中显示，适合作为引导的收尾说明。',
          en: 'A step without target renders the panel centered — good for a closing note.',
        },
        demo: () => <TourCenterDemo />,
        code: `import { Tour } from 'ew-solid-ui'

<Tour
  open={open()}
  onClose={() => setOpen(false)}
  steps={[
    { target: () => saveEl, title: 'Save content', description: 'Click here to save.', placement: 'bottom' },
    { title: 'Tour finished', description: 'A step without target renders centered.' },
  ]}
/>`,
      },
      {
        title: { zh: '受控步数与完成回调', en: 'Controlled step and finish' },
        desc: {
          zh: 'current + onChange 让外部可以跳到任意一步，走完最后一步触发 onFinish。',
          en: 'current and onChange let outside code jump to any step; finishing the last step fires onFinish.',
        },
        demo: () => <TourControlledDemo />,
        code: `import { Button, Tour } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)
const [step, setStep] = createSignal(0)

<Button size="sm" onClick={() => { setStep(1); setOpen(true) }}>Jump to step two</Button>
<Tour
  open={open()}
  current={step()}
  onChange={setStep}
  onClose={() => setOpen(false)}
  onFinish={() => toast.success('Tour completed')}
  steps={[
    { target: () => titleEl, title: 'Fill in the title', description: 'Controlled step', placement: 'bottom' },
    { target: () => descEl, title: 'Fill in the description', description: 'Last step', placement: 'bottom' },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'open', type: 'boolean', desc: { zh: '是否显示', en: 'Visibility' } },
      { name: 'steps', type: 'TourStep[]', desc: { zh: '{ target?: string | HTMLElement | (() => HTMLElement), title, description?, placement?, cover? }', en: '{ target?: string | HTMLElement | (() => HTMLElement), title, description?, placement?, cover? }' } },
      { name: 'current / onChange', type: 'number / (current: number) => void', desc: { zh: '受控当前步', en: 'Controlled current step' } },
      { name: 'onClose / onFinish', type: '() => void', desc: { zh: '关闭与完成回调', en: 'Close and finish callbacks' } },
      { name: 'maskClosable', type: 'boolean', default: 'true', desc: { zh: '点击遮罩关闭', en: 'Close on mask click' } },
    ],
  },
  {
    id: 'loading-overlay',
    group: 'feedback',
    name: { zh: 'LoadingOverlay 加载遮罩', en: 'LoadingOverlay' },
    badge: { zh: '0.0.12 新增', en: 'New in 0.0.12' },
    desc: {
      zh: '绝对定位铺在父容器上的加载遮罩：居中叠放 Spin、文案与进度条，progress 为确定进度、不传则走不确定进度动画；visible 为 false 时只淡出、DOM 保留，避免重新挂载的闪烁。error 切换为失败态，用错误文案与重试按钮替换进度。',
      en: 'A loading mask that absolutely covers its parent: Spin, label and a progress bar centered together. progress switches to a determinate bar (indeterminate when omitted), and visible={false} only fades the overlay out while keeping the DOM mounted. error turns it into a failure state with a message and an optional retry button.',
    },
    demo: () => <LoadingOverlayDemo />,
    code: `import { LoadingOverlay } from 'ew-solid-ui'

// 父容器需要 position: relative，遮罩会铺满它
<div style={{ position: 'relative', height: '200px' }}>
  <ReportContent />
  <LoadingOverlay visible={loading()} progress={percent()} label="Loading report" />
</div>`,
    demos: [
      {
        title: { zh: '加载完成淡出', en: 'Fade out on completion' },
        desc: {
          zh: '进度推到 100% 后停一拍再把 visible 置为 false，遮罩淡出但节点仍留在 DOM 里，下一次显示不会闪一下。',
          en: 'Once progress reaches 100% the demo waits a beat, then sets visible to false: the overlay fades out while its nodes stay in the DOM, so the next show never flashes.',
        },
        since: '0.0.12',
        demo: () => <LoadingOverlayFadeDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, LoadingOverlay } from 'ew-solid-ui'

const [visible, setVisible] = createSignal(false)
const [progress, setProgress] = createSignal(0)

const start = () => {
  setProgress(0)
  setVisible(true)
  const timer = setInterval(() => {
    const next = progress() + 10
    if (next < 100) return setProgress(next)
    clearInterval(timer)
    setProgress(100)
    setTimeout(() => setVisible(false), 500)
  }, 120)
}

<Button size="sm" onClick={start}>Simulate a load</Button>
<LoadingOverlay visible={visible()} progress={progress()} label="Compiling assets" />`,
      },
      {
        title: { zh: '失败态与重试', en: 'Failure state and retry' },
        desc: {
          zh: '把 error 置为 true，遮罩从加载态切到失败态；提供 onRetry 就会出现重试按钮，重试时清掉 error 即可回到加载态。',
          en: 'Set error to true and the overlay switches from loading to a failure state; providing onRetry renders a retry button, and clearing error returns it to loading.',
        },
        since: '0.0.12',
        demo: () => <LoadingOverlayErrorDemo />,
        code: `import { LoadingOverlay } from 'ew-solid-ui'
import { createAssetProgress } from 'ew-solid-ui/headless'

const assets = createAssetProgress()

<LoadingOverlay
  visible={!assets.done()}
  error={assets.failed()}
  progress={assets.progress()}
  onRetry={() => reload()}
/>`,
      },
      {
        title: { zh: '内联与进度条形态', en: 'Inline and bar variants' },
        since: '0.0.12',
        desc: {
          zh: 'variant 切到 inline 或 bar 时不再绝对定位、也不铺遮罩，适合纸面、卡片与标题下的一行加载；backdrop={false} 可单独去掉 overlay 的底色与模糊，indeterminate 强制不确定进度。',
          en: 'With variant inline or bar the overlay no longer positions itself or paints a backdrop, which suits paper surfaces, cards and a line under a heading; backdrop={false} drops the backdrop and blur of the overlay alone, and indeterminate forces an indeterminate bar.',
        },
        demo: () => <LoadingOverlayInlineDemo />,
        code: `import { LoadingOverlay } from 'ew-solid-ui'

<LoadingOverlay variant="inline" progress={42} label="Painting" />
<LoadingOverlay variant="bar" progress={42} label="Painting" />
<LoadingOverlay variant="inline" indeterminate backdrop={false} label="Preparing canvas" />`,
      },
      {
        title: { zh: '放进 Canvas 叠层', en: 'Inside a Canvas overlay' },
        desc: {
          zh: '遮罩默认 z-index: 1。作为全屏 WebGL Canvas 的兄弟节点时需要自己抬层级，推荐直接放进 Canvas 的 overlay 插槽：插槽绝对定位在画布上方，遮罩会跟随画布尺寸。',
          en: 'The mask keeps z-index: 1 by default. As a sibling of a full-screen WebGL canvas you would have to raise it yourself; prefer the Canvas overlay slot, which is absolutely positioned above the canvas and follows its size.',
        },
        demo: () => <LoadingOverlayCanvasDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Canvas, LoadingOverlay } from 'ew-solid-ui'

const [loading, setLoading] = createSignal(true)

<Canvas
  contextType="2d"
  style={{ height: '200px' }}
  overlay={<LoadingOverlay visible={loading()} label="Rendering scene" />}
  onCreated={...}
/>
<Button size="sm" onClick={() => setLoading(value => !value)}>
  Toggle loading
</Button>`,
      },
    ],
    props: [
      { name: 'visible', type: 'boolean', default: 'true', desc: { zh: '是否展示遮罩；false 时淡出并禁用交互', en: 'Whether the overlay shows; false fades it out and allows interaction' } },
      { name: 'variant', type: "'overlay' | 'inline' | 'bar'", default: "'overlay'", desc: { zh: '形态：overlay 覆盖父容器；inline 内联加载行，适合纸面 / 卡片；bar 只有一条进度条', en: 'Variant: overlay covers the parent, inline renders a lightweight loading row for paper-like surfaces, bar renders only a progress bar' } },
      { name: 'backdrop', type: 'boolean', default: 'true', desc: { zh: '是否绘制遮罩底色与模糊；false 时不压暗底层内容，inline / bar 天然不带底色', en: 'Whether to paint the backdrop and blur; false keeps the content below visible, and inline / bar never have one' } },
      { name: 'indeterminate', type: 'boolean', default: 'false', desc: { zh: '强制不确定进度并忽略 progress', en: 'Forces an indeterminate bar and ignores progress' } },
      { name: 'progress', type: 'number', desc: { zh: '0-100 的确定进度，超出范围会被收敛；不传为不确定进度', en: 'Determinate progress from 0 to 100, clamped; omit for indeterminate progress' } },
      { name: 'label', type: 'string', default: 'locale.loadingOverlay.label', desc: { zh: '遮罩文案，同时作为 progressbar 的可访问名称', en: 'Label text, also the accessible name of the progressbar' } },
      { name: 'error', type: 'boolean', default: 'false', desc: { zh: '失败态：用错误文案与重试按钮替换加载指示和进度条，根节点切换为 role="alert"', en: 'Failure state: replaces the indicator and progress bar with a message and retry button, and the root switches to role="alert"' } },
      { name: 'errorLabel', type: 'string', default: 'locale.loadingOverlay.error', desc: { zh: '失败态文案', en: 'Text shown in the failure state' } },
      { name: 'retryLabel', type: 'string', default: 'locale.loadingOverlay.retry', desc: { zh: '重试按钮文案', en: 'Retry button text' } },
      { name: 'onRetry', type: '() => void', desc: { zh: '提供后失败态渲染重试按钮', en: 'Renders a retry button in the failure state when provided' } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '可选附加内容（如骨架）', en: 'Optional extra content such as a skeleton' } },
      { name: 'class', type: 'string', desc: { zh: '根节点类名', en: 'Root class name' } },
    ],
  },
]
