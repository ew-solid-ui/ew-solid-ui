import { For, createSignal } from 'solid-js'
import {
  AutoComplete,
  Button,
  Card,
  Cascader,
  Checkbox,
  CodeEditor,
  ColorPicker,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  DateTimeRangePicker,
  Form,
  FormItem,
  Icon,
  InputField,
  InputOTP,
  Mentions,
  Modal,
  NumberInput,
  PasswordField,
  Radio,
  RadioGroup,
  Rate,
  RichTextEditor,
  Select,
  Slider,
  SliderCaptcha,
  SliderPro,
  Switch,
  Text,
  TextareaField,
  TimePicker,
  TimeRangePicker,
  Transfer,
  Tree,
  TreeSelect,
  Upload,
  createForm,
  toast,
  type DateRangeValue,
  type DateTimeRangeValue,
  type SelectOption,
  type SliderCaptchaResult,
  type TimeRangeValue,
  type UploadFileItem,
  type UploadRef,
} from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

/* ---------------- Field ---------------- */

function FieldDemo() {
  const t = useDocT()
  const [title, setTitle] = createSignal('')
  const [password, setPassword] = createSignal('abc12345')
  const [summary, setSummary] = createSignal('')

  return (
    <div class="doc-grid">
      <InputField
        label={t('Title', '标题')}
        placeholder={t('Enter a title', '请输入标题')}
        value={title()}
        onInput={setTitle}
        hint={t(`Entered ${title().length} characters`, `已输入 ${title().length} 个字`)}
      />
      <InputField
        label={t('Required field', '必填项')}
        placeholder={t('Cannot be empty', '不能为空')}
        error={t('This field is required', '该字段不能为空')}
        value=""
      />
      <PasswordField
        label={t('Password', '密码')}
        value={password()}
        onInput={setPassword}
        showStrength
        placeholder={t('At least 8 characters', '至少 8 位')}
      />
      <TextareaField
        label={t('Summary', '摘要')}
        placeholder={t('Auto-growing multiline input', '自动增高的多行输入')}
        value={summary()}
        onInput={setSummary}
        maxLength={120}
        hint={t('Grows automatically', '支持自动增高')}
      />
    </div>
  )
}

function FieldSizeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <InputField size="sm" label={t('Small', '小号')} placeholder="size=sm" />
      <InputField label={t('Medium (default)', '中号（默认）')} placeholder="size=md" />
      <InputField
        size="lg"
        label={t('Large', '大号')}
        placeholder="https://example.com"
        prefix={<Icon name="link" size="sm" />}
      />
    </div>
  )
}

function FieldStateDemo() {
  const t = useDocT()
  const [summary, setSummary] = createSignal(
    t('Editable summary content, keep typing.', '已输入的摘要内容，可继续编辑。'),
  )
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <InputField
        label={t('Readonly', '只读')}
        readonly
        value={t('Readonly content cannot be edited', '只读内容不可编辑')}
      />
      <InputField label={t('Disabled', '禁用')} disabled value={t('Disabled state', '禁用状态')} />
      <TextareaField
        label={t('Summary', '摘要')}
        rows={3}
        maxRows={5}
        maxLength={50}
        value={summary()}
        onInput={setSummary}
        hint={t(
          'Scrolls internally past maxRows, with the counter at the bottom right',
          '超过 maxRows 后内部滚动，右下角显示字数',
        )}
      />
    </div>
  )
}

/* ---------------- Checkbox ---------------- */

function FieldVendorOptionsDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const [submitted, setSubmitted] = createSignal('')
  const [cleared, setCleared] = createSignal(false)
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <InputField
        label={t('Clearable, Enter to submit', '可清空，回车提交')}
        placeholder={t('Type then press Enter', '输入后按回车')}
        value={value()}
        onInput={setValue}
        onChange={setValue}
        clearable
        onClear={() => setCleared(true)}
        options={{ onEnter: text => setSubmitted(text) }}
      />
      <div class="doc-note">
        {cleared()
          ? t('Cleared: onClear, onChange and onInput all fire', '已清空：onClear、onChange 与 onInput 都会触发')
          : submitted()
            ? t(`Submitted: ${submitted()}`, `已提交：${submitted()}`)
            : t(
                'clearable is built in now; options still forwards the rest, such as onEnter.',
                'clearable 已由组件自带，options 仍透传其余选项（如 onEnter）。',
              )}
      </div>
    </div>
  )
}

function FieldControlDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const [action, setAction] = createSignal('')
  let textarea: HTMLTextAreaElement | undefined

  return (
    <div class="doc-col">
      <TextareaField
        label={t('Custom control and native ref', '自定义容器与原生 ref')}
        placeholder={t('Type something', '输入一些内容')}
        rows={2}
        value={value()}
        onInput={setValue}
        controlClass="demo-field-accent"
        ref={el => {
          textarea = el
        }}
        hint={
          action() ||
          t(
            'controlClass styles the container; ref is the native textarea',
            'controlClass 作用在容器上，ref 拿到的就是原生 textarea',
          )
        }
      />
      <div class="doc-row">
        <Button
          size="sm"
          onClick={() => {
            textarea?.focus()
            setAction(t('Native textarea focused', '已聚焦原生 textarea'))
          }}
        >
          {t('Focus', '聚焦')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            if (!textarea) return
            textarea.focus()
            textarea.setSelectionRange(0, textarea.value.length)
            setAction(t('Selected all text through ref', '已通过 ref 全选内容'))
          }}
        >
          {t('Select all', '全选')}
        </Button>
      </div>
    </div>
  )
}

function FieldPlainDemo() {
  const t = useDocT()
  const [message, setMessage] = createSignal('')
  return (
    <div class="doc-col">
      <div class="demo-chat-box">
        <TextareaField
          variant="plain"
          aria-label={t('Message', '消息')}
          placeholder={t('Write a message…', '输入消息…')}
          rows={2}
          maxRows={4}
          value={message()}
          onInput={setMessage}
        />
        <Button size="sm" variant="primary" disabled={!message().trim()}>
          {t('Send', '发送')}
        </Button>
      </div>
      <InputField
        variant="plain"
        aria-label={t('Plain single-line input', '无边框单行输入')}
        placeholder={t('Borderless single-line input', '无边框单行输入')}
      />
    </div>
  )
}

function CheckboxGroupDemo() {
  const t = useDocT()
  const items = () => [t('Email', '邮件通知'), t('SMS', '短信通知'), t('In-app message', '站内信')]
  const [picked, setPicked] = createSignal<string[]>([t('Email', '邮件通知')])
  const all = () => picked().length === items().length
  const toggleAll = (next: boolean) => setPicked(next ? [...items()] : [])
  const toggle = (item: string, next: boolean) =>
    setPicked(next ? [...picked(), item] : picked().filter(value => value !== item))

  return (
    <div class="doc-col">
      <Checkbox
        checked={all()}
        indeterminate={picked().length > 0 && !all()}
        onChange={toggleAll}
        label={t('All notifications', '全部通知')}
      />
      <For each={items()}>
        {item => (
          <Checkbox
            checked={picked().includes(item)}
            onChange={next => toggle(item, next)}
            label={item}
          />
        )}
      </For>
      <div class="doc-note">
        {t(
          `Selected ${picked().length} / ${items().length} items`,
          `已选 ${picked().length} / ${items().length} 项`,
        )}
      </div>
    </div>
  )
}

function CheckboxRefDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(false)
  let input: HTMLInputElement | undefined

  return (
    <div class="doc-col">
      <Checkbox
        checked={checked()}
        onChange={setChecked}
        label={t('Follow the changelog', '订阅更新日志')}
        inputProps={{ 'data-view': 'box', 'aria-describedby': 'checkbox-ref-hint' }}
        ref={el => {
          input = el
        }}
      />
      <div class="doc-row">
        <Button
          size="sm"
          onClick={() => {
            if (!input) return
            // 直接写 DOM 再派发 change：vendor 的 handleChange 读的是 input.checked
            // Write the DOM and dispatch change: the vendor handleChange reads input.checked
            input.checked = !input.checked
            input.dispatchEvent(new Event('change', { bubbles: true }))
          }}
        >
          {t('Toggle via native ref', '用原生 ref 切换')}
        </Button>
        <Text type="secondary" id="checkbox-ref-hint">
          {t(`checked: ${checked()}`, `当前：${checked()}`)}
        </Text>
      </div>
      <div class="doc-note">
        {t(
          'inputProps lands on the hidden input and mirrors data-* / aria-* onto the root; ref exposes the native input for imperative updates.',
          'inputProps 写到隐藏 input，并把 data-* / aria-* 镜像到根节点；ref 暴露原生 input，可以命令式更新。',
        )}
      </div>
    </div>
  )
}

function CheckboxCustomLabelDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  return (
    <div class="doc-col">
      <Checkbox
        checked={checked()}
        onChange={setChecked}
        label={
          <span>
            {t('I have read and agree to ', '我已阅读并同意 ')}
            <Text type="secondary">{t('the Terms of Service', '《服务条款》')}</Text>
          </span>
        }
      />
      <Checkbox
        checked={false}
        disabled
        onChange={() => {}}
        label={t('Unchangeable option', '不可更改的选项')}
      />
      <Text type="secondary">
        {t(
          'label accepts JSX nodes; this sample nests secondary-colored text.',
          'label 支持 JSX 节点，示例中嵌套了次要色文本。',
        )}
      </Text>
    </div>
  )
}

function CheckboxDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Checkbox checked={checked()} onChange={setChecked} label={t('Checked', '已选中')} />
        <Checkbox checked={false} onChange={() => {}} label={t('Unchecked', '未选中')} />
        <Checkbox
          checked={false}
          indeterminate
          onChange={() => {}}
          label={t('Indeterminate', '半选态')}
        />
        <Checkbox checked={false} disabled onChange={() => {}} label={t('Disabled', '禁用')} />
      </div>
    </div>
  )
}

/* ---------------- Select ---------------- */

function SelectSizeDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('md')
  const options = () => [
    { label: t('Small', '小号'), value: 'sm' },
    { label: t('Medium', '中号'), value: 'md' },
    { label: t('Large', '大号'), value: 'lg' },
  ]
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Select size="sm" value={value()} options={options()} onSelect={setValue} />
      <Select size="lg" full value={value()} options={options()} onSelect={setValue} />
      <div class="doc-note">
        {t(
          `Current: ${value()} (full stretches the trigger to the parent width)`,
          `当前：${value()}（full 让触发器占满父容器）`,
        )}
      </div>
    </div>
  )
}

function SelectRenderDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('team')
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Select
        value={value()}
        onSelect={setValue}
        options={[
          { label: t('Team space', '团队空间'), value: 'team' },
          { label: t('Personal space', '个人空间'), value: 'personal' },
          { label: t('Archived space', '归档空间'), value: 'archived', disabled: true },
        ]}
        renderLabel={option => (
          <span class="doc-row">
            <Text strong>{option.label}</Text>
            <Text type="secondary">{option.value}</Text>
          </span>
        )}
      />
      <div class="doc-note">
        {t(
          'renderLabel applies to both the dropdown items and the selected display.',
          'renderLabel 同时作用于下拉选项与选中回显。',
        )}
      </div>
    </div>
  )
}

function SelectSearchDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const options = (): SelectOption[] => [
    { label: t('Public', '公开'), value: 'public' },
    { label: t('Visible to signed-in users', '登录可见'), value: 'login' },
    { label: t('Visible to selected users', '指定可见'), value: 'custom' },
    { label: t('Archived (not selectable)', '归档（不可选）'), value: 'archived', disabled: true },
  ]

  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Select
        value={value()}
        options={options()}
        filterable
        placeholder={t('Search visibility', '搜索可见范围')}
        onSelect={setValue}
      />
      <div class="doc-note">
        {t(
          'filterable turns the trigger into a search input; a keyword without hits shows noMatchText.',
          'filterable 让触发器变成搜索输入框，无命中时展示 noMatchText。',
        )}
      </div>
    </div>
  )
}

function SelectStateDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Select
        value=""
        options={[]}
        emptyText={t('No scopes available', '没有可用的可见范围')}
        onSelect={() => {}}
      />
      <Select
        value=""
        options={[]}
        loading
        loadingText={t('Loading scopes…', '正在加载可见范围…')}
        onSelect={() => {}}
      />
    </div>
  )
}

function SelectFormItemDemo() {
  const t = useDocT()
  const form = createForm({ initialValues: { host: '', visibility: '' } })
  const options = (): SelectOption[] => [
    { label: t('ew-snack-convenient', 'ew-snack-convenient'), value: 'snack' },
    { label: t('ew-solid-ui', 'ew-solid-ui'), value: 'solid' },
    { label: t('Archived host', '已归档主机'), value: 'archived', disabled: true },
  ]
  return (
    <Form form={form} layout="inline">
      <FormItem name="host" label={t('Host', '虚拟主机')}>
        <Select options={options()} placeholder={t('Pick a host', '选择主机')} />
      </FormItem>
      <FormItem name="visibility" label={t('Visibility', '可见范围')}>
        <Select options={options()} filterable placeholder={t('Search hosts', '搜索主机')} />
      </FormItem>
      <FormItem>
        <Text type="secondary">
          {`${form.values().host || '—'} / ${form.values().visibility || '—'}`}
        </Text>
      </FormItem>
    </Form>
  )
}

function SelectTruncateDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const options = (): SelectOption[] => [
    { label: 'ew-snack-convenient-production', value: 'snack' },
    { label: 'ew-solid-ui-docs-preview', value: 'solid' },
    { label: t('Short label', '短文案'), value: 'short' },
  ]
  return (
    <div class="doc-col">
      <div class="doc-select-narrow">
        <Select
          options={options()}
          value={value()}
          onSelect={setValue}
          placeholder={t('Pick a host', '选择主机')}
        />
      </div>
      <Text type="secondary">
        {t(
          'Long labels are ellipsized and reveal the full text on hover; short labels show no tooltip.',
          '超长文案会省略，悬停显示完整内容；短文案不出现提示。',
        )}
      </Text>
    </div>
  )
}

function SelectInCardDemo() {
  const t = useDocT()
  const [portalValue, setPortalValue] = createSignal('')
  const [inlineValue, setInlineValue] = createSignal('')
  const options = (): SelectOption[] => [
    { label: t('Production', '生产环境'), value: 'prod' },
    { label: t('Staging', '预发环境'), value: 'staging' },
    { label: t('Local', '本地环境'), value: 'local' },
  ]
  return (
    <div class="doc-row" style={{ 'align-items': 'stretch' }}>
      <Card title={t('Default: portalled to body', '默认：挂到 body')} style={{ flex: '1 1 260px' }}>
        <div class="doc-col">
          <Select options={options()} value={portalValue()} onSelect={setPortalValue} />
          <Text type="secondary" size="sm">
            {t(
              'The Card clips its content, but the dropdown is portalled to body so it stays visible.',
              'Card 会裁剪内容，但浮层挂到了 body，所以完整可见。',
            )}
          </Text>
        </div>
      </Card>
      <Card title={t('appendTo={false}: in place', 'appendTo={false}：就地定位')} style={{ flex: '1 1 260px' }}>
        <div class="doc-col">
          <Select
            options={options()}
            value={inlineValue()}
            onSelect={setInlineValue}
            appendTo={false}
          />
          <Text type="secondary" size="sm">
            {t(
              'In place the dropdown is clipped by the Card, which is what you want when it must scroll with the container.',
              '就地定位时浮层会被 Card 裁掉，需要跟随容器滚动时再用这种模式。',
            )}
          </Text>
        </div>
      </Card>
    </div>
  )
}

function SelectDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('public')
  const options = (): SelectOption[] => [
    { label: t('Public', '公开'), value: 'public' },
    { label: t('Visible to signed-in users', '登录可见'), value: 'login' },
    { label: t('Visible to selected users', '指定可见'), value: 'custom' },
    { label: t('Archived (not selectable)', '归档（不可选）'), value: 'archived', disabled: true },
  ]
  return (
    <div class="doc-grid">
      <Select value={value()} options={options()} onSelect={setValue} />
      <Select value="" options={options()} onSelect={() => {}} size="sm" />
      <Select value="login" options={options()} onSelect={() => {}} disabled />
    </div>
  )
}

function SelectVendorOptionsDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('public')
  const [open, setOpen] = createSignal(false)
  const options = (): SelectOption[] => [
    { label: t('Public', '公开'), value: 'public' },
    { label: t('Visible to signed-in users', '登录可见'), value: 'login' },
    { label: t('Visible to selected users', '指定可见'), value: 'custom' },
  ]
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Select
        value={value()}
        options={options()}
        onSelect={setValue}
        vendorOptions={{
          name: 'visibility',
          required: true,
          onOpenChange: next => setOpen(next),
        }}
      />
      <div class="doc-note">
        {open()
          ? t('Dropdown is open (onOpenChange fired)', '下拉已展开（onOpenChange 已触发）')
          : t(
              'vendorOptions is forwarded to @ew-color-picker/select: name and required land on the hidden input, onOpenChange is a vendor callback.',
              'vendorOptions 原样透传给 @ew-color-picker/select：name、required 落到隐藏输入框，onOpenChange 是底层回调。',
            )}
      </div>
    </div>
  )
}

/* ---------------- Date / Time ---------------- */

function DateRangePickerDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<DateRangeValue>(['', ''])
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <DateRangePicker value={range()} onSelect={setRange} clearable />
        <DateRangePicker
          value={['2026-11-10', '2026-11-18']}
          onSelect={() => {}}
          minDate="2026-11-01"
          maxDate="2026-11-30"
        />
      </div>
      <div class="doc-note">
        {t(
          `Current range: ${range()[0] || '—'} ~ ${range()[1] || '—'}`,
          `当前区间：${range()[0] || '—'} ~ ${range()[1] || '—'}`,
        )}
      </div>
    </div>
  )
}

function DateRangeExternalDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<DateRangeValue>(['2026-11-01', '2026-11-07'])
  return (
    <div class="doc-col">
      <DateRangePicker value={range()} onSelect={setRange} clearable />
      <div class="doc-row">
        <Button size="sm" onClick={() => setRange(['2026-11-01', '2026-11-30'])}>
          {t('Select whole month', '选中整月')}
        </Button>
        <Button size="sm" onClick={() => setRange(['', ''])}>
          {t('Clear', '清空')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          `Current range: ${range()[0] || '—'} ~ ${range()[1] || '—'}`,
          `当前区间：${range()[0] || '—'} ~ ${range()[1] || '—'}`,
        )}
      </div>
    </div>
  )
}

function DateRangeLimitDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <DateRangePicker
        value={['2026-11-15', '2026-11-25']}
        onSelect={() => {}}
        minDate="2026-11-10"
        maxDate="2026-12-10"
      />
      <div class="doc-note">
        {t(
          'Selectable from 2026-11-10 to 2026-12-10; dates outside the range are disabled.',
          '可选范围 2026-11-10 至 2026-12-10，范围外的日期禁用。',
        )}
      </div>
    </div>
  )
}

function TimeRangePickerDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<TimeRangeValue>(['09:00', '18:00'])
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <TimeRangePicker value={range()} onSelect={setRange} clearable />
        <TimeRangePicker value={['', '']} onSelect={() => {}} />
      </div>
      <div class="doc-note">
        {t(
          `Current range: ${range()[0] || '—'} ~ ${range()[1] || '—'}`,
          `当前区间：${range()[0] || '—'} ~ ${range()[1] || '—'}`,
        )}
      </div>
    </div>
  )
}

function TimeRangeSwapDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<TimeRangeValue>(['20:00', '08:00'])
  return (
    <div class="doc-col">
      <TimeRangePicker value={range()} onSelect={setRange} />
      <div class="doc-note">
        {t(
          `When the start is later than the end, confirming swaps them automatically. Current: ${range()[0]} ~ ${range()[1]}`,
          `开始时间晚于结束时间时，确认后会自动交换。当前：${range()[0]} ~ ${range()[1]}`,
        )}
      </div>
    </div>
  )
}

function TimeRangeDisabledDemo() {
  const t = useDocT()
  return (
    <div class="doc-grid">
      <TimeRangePicker value={['08:30', '12:00']} onSelect={() => {}} disabled />
      <TimeRangePicker
        value={['', '']}
        onSelect={() => {}}
        placeholder={[t('Work start', '上班时间'), t('Work end', '下班时间')]}
      />
    </div>
  )
}

function DateTimeRangePickerDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<DateTimeRangeValue>([
    '2026-11-01T09:00',
    '2026-11-30T18:00',
  ])
  return (
    <div class="doc-col">
      <DateTimeRangePicker value={range()} onSelect={setRange} />
      <div class="doc-note">
        {t(
          `Current range: ${range()[0] || '—'} ~ ${range()[1] || '—'}`,
          `当前区间：${range()[0] || '—'} ~ ${range()[1] || '—'}`,
        )}
      </div>
    </div>
  )
}

function DateTimeRangeDateOnlyDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<DateTimeRangeValue>(['2026-11-05', '2026-11-12'])
  return (
    <div class="doc-col">
      <DateTimeRangePicker value={range()} onSelect={setRange} requireTime={false} />
      <div class="doc-note">
        {t(
          'With requireTime=false only dates are picked, and the time range can stay empty.',
          'requireTime=false 时只选日期，时间范围可以留空。',
        )}
      </div>
    </div>
  )
}

function DateTimeRangeExternalDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<DateTimeRangeValue>(['', ''])
  return (
    <div class="doc-col">
      <DateTimeRangePicker value={range()} onSelect={setRange} />
      <div class="doc-row">
        <Button size="sm" onClick={() => setRange(['2026-11-20T10:00', '2026-11-20T12:00'])}>
          {t('Fill 11-20 morning', '填入 11-20 上午')}
        </Button>
        <Button size="sm" onClick={() => setRange(['', ''])}>
          {t('Clear', '清空')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          `Current range: ${range()[0] || '—'} ~ ${range()[1] || '—'}`,
          `当前区间：${range()[0] || '—'} ~ ${range()[1] || '—'}`,
        )}
      </div>
    </div>
  )
}

function DateRangeDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('2026-12-01')
  return (
    <div class="doc-col">
      <div class="doc-row">
        <DatePicker
          value={date()}
          onSelect={setDate}
          minDate="2026-12-01"
          maxDate="2026-12-31"
          clearable
        />
        <Button size="sm" onClick={() => setDate('2026-12-25')}>
          {t('Select 12-25', '选中 12-25')}
        </Button>
        <Button size="sm" onClick={() => setDate('')}>
          {t('Clear', '清空')}
        </Button>
      </div>
      <div class="doc-note">
        {t(`Current value: ${date() || 'empty'}`, `当前值：${date() || '空'}`)}
      </div>
    </div>
  )
}

function DateTimeDemo() {
  const t = useDocT()
  const [time, setTime] = createSignal('09:30')
  const [value, setValue] = createSignal('2026-12-01T09:30')
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <TimePicker value={time()} onSelect={setTime} />
        <DateTimePicker value={value()} onSelect={setValue} requireTime={false} />
        <TimePicker value="" onSelect={() => {}} disabled />
      </div>
      <div class="doc-note">
        {t(
          `Time: ${time() || 'empty'}; date and time: ${value() || 'empty'}`,
          `时间：${time() || '空'}；日期时间：${value() || '空'}`,
        )}
      </div>
    </div>
  )
}

function DateDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('')
  const [time, setTime] = createSignal('')
  const [dateTime, setDateTime] = createSignal('')
  const [rangeDate, setRangeDate] = createSignal('2026-11-20')

  return (
    <div class="doc-col">
      <div class="doc-grid">
        <DatePicker value={date()} onSelect={setDate} clearable />
        <DatePicker value={rangeDate()} onSelect={setRangeDate} minDate="2026-11-01" maxDate="2026-12-31" />
        <TimePicker value={time()} onSelect={setTime} />
        <DateTimePicker value={dateTime()} onSelect={setDateTime} />
      </div>
      <div class="doc-note">
        {t(
          `Current values: ${date() || '—'} / ${time() || '—'} / ${dateTime() || '—'}`,
          `当前值：${date() || '—'} / ${time() || '—'} / ${dateTime() || '—'}`,
        )}
      </div>
    </div>
  )
}

/**
 * 弹窗里的日期选择：面板挂到 body 后仍要盖过遮罩，Tab 也要能走进日历。
 * A date picker inside a dialog: the body-mounted panel still has to sit above the mask, and Tab
 * has to reach the calendar.
 */
function DateInModalDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  const [date, setDate] = createSignal('')
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={() => setOpen(true)}>
          {t('Open dialog', '打开弹窗')}
        </Button>
        <span class="doc-note">{t(`Picked: ${date() || '—'}`, `已选：${date() || '—'}`)}</span>
      </div>
      <Modal
        open={open()}
        title={t('Schedule a slot', '安排时间')}
        onClose={() => setOpen(false)}
        footer={
          <Button variant="primary" size="sm" onClick={() => setOpen(false)}>
            {t('Done', '完成')}
          </Button>
        }
      >
        <DatePicker value={date()} onSelect={setDate} />
      </Modal>
    </div>
  )
}

/**
 * 面板挂到带 transform 的容器里：该容器是 fixed 后代的包含块，坐标必须换算到它的坐标系，
 * 否则面板会整体偏出一个容器原点（默认的 document.body 不受影响）。
 * 同时 transform 也会建立层叠上下文，面板的 z-index 出不了这个容器，容器自己要有层级，
 * 否则排在后面的内容会盖在面板上。
 * The panel mounts inside a transformed container: that element is the containing block of fixed
 * descendants, so the coordinates have to be converted into its space, otherwise the panel shifts
 * by the container origin (the default document.body is unaffected). A transform also creates a
 * stacking context, so the panel's z-index cannot escape it: the container itself needs a stacking
 * level, otherwise content that comes later paints on top of the panel.
 */
function TransformedAncestorDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('2026-12-10')
  const [box, setBox] = createSignal<HTMLElement>()
  return (
    <div class="doc-col">
      <div
        ref={el => setBox(el)}
        style={{
          transform: 'translate(24px, 12px)',
          position: 'relative',
          'z-index': 1,
          width: '280px',
          padding: '12px',
          border: '1px dashed var(--ew-line)',
          'border-radius': '8px',
        }}
      >
        <DatePicker value={date()} onSelect={setDate} appendTo={box()} />
      </div>
      <div class="doc-note">{t(`Picked: ${date() || '—'}`, `已选：${date() || '—'}`)}</div>
    </div>
  )
}

/* ---------------- ColorPicker ---------------- */
function ColorOptionsDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('#2e6fb4')
  return (
    <div class="doc-col">
      <ColorPicker
        label={t('Mini panel + horizontal hue', '迷你面板 + 横向色相')}
        value={color()}
        onChange={setColor}
        options={{ panelMode: 'mini', hueDirection: 'horizontal', alphaDirection: 'horizontal' }}
      />
      <div class="doc-note">
        {t(
          'options is forwarded straight to ew-color-picker and read once at mount; panel-level options such as panelMode, hueDirection or alphaDirection all work.',
          'options 直接透传给 ew-color-picker，挂载时读取一次；panelMode、hueDirection、alphaDirection 这类面板级选项都能用。',
        )}
      </div>
    </div>
  )
}

function ColorUnsetDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('')
  return (
    <div class="doc-col">
      <div class="doc-row">
        <ColorPicker
          label={t('Accent color', '强调色')}
          value={color()}
          onChange={setColor}
          presets={['#2e6fb4', '#2d8f73', '#c96286']}
        />
        <Button size="sm" onClick={() => setColor('')}>
          {t('Clear color', '清空色值')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          `Current color: ${color() || 'unset (empty string)'}`,
          `当前色值：${color() || '未设置（空字符串）'}`,
        )}
      </div>
    </div>
  )
}

function ColorPairDemo() {
  const t = useDocT()
  const [textColor, setTextColor] = createSignal('#1e2b3a')
  const [bgColor, setBgColor] = createSignal('#e8e4dd')
  return (
    <div class="doc-col">
      <div class="doc-row">
        <ColorPicker
          label={t('Text color', '文字色')}
          value={textColor()}
          onChange={setTextColor}
        />
        <ColorPicker
          label={t('Background color', '背景色')}
          value={bgColor()}
          onChange={setBgColor}
        />
      </div>
      <div
        class="doc-note"
        style={{
          color: textColor(),
          background: bgColor(),
          padding: '12px 16px',
          'border-radius': '8px',
        }}
      >
        {t('Live preview: text and background update together', '实时预览：文字色与背景色联动')}
      </div>
    </div>
  )
}

function ColorDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('#9a5b33')
  const presets = ['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4', '#1e2b3a', '#e8e4dd']
  return (
    <div class="doc-grid">
      <ColorPicker
        label={t('Theme color', '主题色')}
        value={color()}
        onChange={setColor}
        presets={presets}
      />
      <ColorPicker
        label={t('Disabled', '禁用')}
        value="#2d8f73"
        onChange={() => {}}
        presets={presets}
        disabled
      />
      <div class="doc-note">
        {t(`Current color: ${color() || 'unset'}`, `当前色值：${color() || '未设置'}`)}
      </div>
    </div>
  )
}

function ColorGradientDemo() {
  const t = useDocT()
  const [gradient, setGradient] = createSignal(
    'linear-gradient(90deg, #9a5b33 0%, #2d8f73 50%, #2e6fb4 100%)',
  )
  return (
    <div class="doc-col">
      <ColorPicker
        label={t('Gradient', '渐变')}
        gradient
        value={gradient()}
        onChange={setGradient}
      />
      <div class="doc-note">
        <div
          style={{
            height: '40px',
            'border-radius': 'var(--ew-radius-sm)',
            background: gradient(),
          }}
        />
        <code>{gradient()}</code>
      </div>
    </div>
  )
}


function ColorModeDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('#2e6fb4')
  const [committed, setCommitted] = createSignal('#2e6fb4')
  return (
    <div class="doc-col">
      <ColorPicker
        label={t('Hex / RGB / HSL', 'Hex / RGB / HSL')}
        value={color()}
        onChange={setColor}
        onChangeComplete={setCommitted}
        colorMode
        defaultColorMode="hsl"
        presets={['#2e6fb4', '#2d8f73', '#c96286']}
      />
      <div class="doc-note">
        {t(
          `Live: ${color()} · committed: ${committed()} (onChangeComplete fires after a drag, input commit, swatch or confirm)`,
          `实时：${color()} · 提交：${committed()}（onChangeComplete 在拖拽结束、输入提交、点色板或确定后触发）`,
        )}
      </div>
    </div>
  )
}

function ColorToolsDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('#9a5b33')
  return (
    <div class="doc-col">
      <div class="doc-row">
        <ColorPicker
          label={t('Copy + eyedropper', '复制 + 吸管')}
          value={color()}
          onChange={setColor}
          copyable
          eyedropper
        />
        <ColorPicker
          label={t('Tools disabled', '关闭工具')}
          value="#2d8f73"
          onChange={() => {}}
          copyable={false}
          eyedropper={false}
        />
      </div>
      <div class="doc-note">
        {t(
          'Copy and eyedropper buttons come from the 2.0.27 copy-color and eyedropper plugins. The eyedropper only renders where the EyeDropper API exists (Chromium), and can be disabled with eyedropper={false}.',
          '复制与吸管按钮来自 2.0.27 的 copy-color 与 eyedropper 插件。吸管只在支持 EyeDropper API 的浏览器（Chromium）渲染，可用 eyedropper={false} 关闭。',
        )}
      </div>
    </div>
  )
}

function ColorGroupedPresetDemo() {
  const t = useDocT()
  const [color, setColor] = createSignal('#9a5b33')
  return (
    <div class="doc-col">
      <ColorPicker
        label={t('Grouped presets', '分组预置色')}
        value={color()}
        onChange={setColor}
        presets={[
          {
            label: t('Brand', '品牌'),
            limit: 3,
            colors: [
              { color: '#9a5b33', label: t('Clay', '陶土') },
              { color: '#2d8f73', label: t('Pine', '松绿') },
              { color: '#c96286', label: t('Rose', '玫瑰') },
              { color: '#2e6fb4', label: t('Ocean', '海蓝') },
            ],
          },
          {
            label: t('Neutral', '中性'),
            colors: [
              { color: '#1e2b3a', label: t('Ink', '墨色') },
              { color: '#e8e4dd', label: t('Sand', '沙色') },
            ],
          },
        ]}
      />
      <div class="doc-note">
        {t(
          'presets accepts grouped palettes with labels, per-group limit and showIn: solid | gradient; groups are collapsed to the limit until expanded.',
          'presets 支持带标题、每组折叠上限与 showIn: solid | gradient 的分组色板；超过 limit 的色块默认折叠。',
        )}
      </div>
    </div>
  )
}

function NumberVendorOptionsDemo() {
  const t = useDocT()
  const [amount, setAmount] = createSignal(1234567)
  const withComma = (value: number | string) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <NumberInput
          value={amount()}
          min={0}
          step={1000}
          options={{
            formatter: value => withComma(value),
            parser: display => Number(display.replace(/,/g, '')),
          }}
          onChange={value => setAmount(value ?? 0)}
        />
      </div>
      <div class="doc-note">
        {t(
          `options is forwarded to @ew-color-picker/input-number; formatter / parser add thousand separators. Current value: ${amount()}`,
          `options 原样透传给 @ew-color-picker/input-number，formatter / parser 实现了千分位展示。当前值：${amount()}`,
        )}
      </div>
    </div>
  )
}

/* ---------------- NumberInput ---------------- */

function NumberInputDemo() {
  const t = useDocT()
  const [count, setCount] = createSignal(3)
  const [price, setPrice] = createSignal(199)

  return (
    <div class="doc-col">
      <div class="doc-grid">
        <NumberInput value={count()} min={0} max={10} onChange={value => setCount(value ?? 0)} />
        <NumberInput
          value={price()}
          min={0}
          step={10}
          precision={0}
          controlsPosition="horizontal"
          allowClear
          onChange={value => setPrice(value ?? 0)}
        />
        <NumberInput value={1.5} step={0.1} precision={1} size="small" onChange={() => {}} />
        <NumberInput
          value={null}
          placeholder={t('Disabled', '禁用')}
          disabled
          onChange={() => {}}
        />
        <NumberInput value={-5} status="error" onChange={() => {}} />
      </div>
      <div class="doc-note">
        {t(`Current values: ${count()} / ${price()}`, `当前值：${count()} / ${price()}`)}
      </div>
    </div>
  )
}

function NumberPrecisionDemo() {
  const t = useDocT()
  const [ratio, setRatio] = createSignal(12.5)
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <NumberInput
          value={ratio()}
          step={0.01}
          precision={2}
          suffixContent="%"
          onChange={value => setRatio(value ?? 0)}
        />
        <NumberInput
          value={ratio()}
          step={0.1}
          precision={1}
          variant="filled"
          onChange={value => setRatio(value ?? 0)}
        />
      </div>
      <div class="doc-note">
        {t(
          `Current ratio: ${ratio()}% (both inputs share one controlled value)`,
          `当前比例：${ratio()}%（两个输入框共享同一受控值）`,
        )}
      </div>
    </div>
  )
}

function NumberBoundaryDemo() {
  const t = useDocT()
  const [count, setCount] = createSignal(5)
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <NumberInput
          value={count()}
          min={1}
          max={10}
          controls={false}
          addonBefore={t('Quantity', '数量')}
          onChange={value => setCount(value ?? 1)}
        />
        <NumberInput value={count()} min={1} max={10} readOnly onChange={() => {}} />
        <NumberInput
          value={99}
          min={1}
          max={10}
          status="warning"
          controlsPosition="horizontal"
          onChange={() => {}}
        />
      </div>
      <Text type="secondary">
        {t(
          'Values outside min / max are clamped to the bounds.',
          '超出 min / max 时输入值会收敛到边界。',
        )}
      </Text>
    </div>
  )
}

/* ---------------- 导出 ---------------- */

function FormInlineDemo() {
  const t = useDocT()
  const form = createForm({ initialValues: { keyword: '', host: '', owner: '' } })
  const options = (): SelectOption[] => [
    { label: t('ew-snack-convenient', 'ew-snack-convenient'), value: 'snack' },
    { label: t('ew-solid-ui', 'ew-solid-ui'), value: 'solid' },
  ]
  return (
    <div class="doc-col" style={{ 'max-width': '540px' }}>
      <Form form={form} layout="inline">
        <FormItem name="keyword" label={t('Keyword', '关键词')}>
          <InputField placeholder={t('Search by name', '请输入名称搜索')} />
        </FormItem>
        <FormItem name="host" label={t('Host', '虚拟主机')}>
          <Select options={options()} placeholder={t('Pick a host', '选择主机')} />
        </FormItem>
        <FormItem name="owner" label={t('Owner', '负责人')}>
          <InputField placeholder={t('Assignee', '请输入负责人')} />
        </FormItem>
        <Button variant="primary" onClick={() => form.submit()}>
          {t('Query', '查询')}
        </Button>
      </Form>
      <Text type="secondary" size="sm">
        {t(
          'With a narrow container each item wraps as a whole, so controls keep their width instead of being squeezed.',
          '容器变窄时整项换行，控件保持自己的宽度，不会被压扁。',
        )}
      </Text>
    </div>
  )
}

function FormVerticalDemo() {
  const t = useDocT()
  const form = createForm({
    initialValues: { name: '', role: 'developer', bio: '' },
    rules: {
      name: [{ required: true, message: t('Please enter your name', '请输入姓名') }],
    },
    onSubmit: () => {
      toast.success(t('Saved', '已保存'))
    },
  })

  return (
    <Form form={form} layout="vertical">
      <FormItem
        label={t('Name', '姓名')}
        name="name"
        required
        help={t('Shown on your profile', '用于展示在个人主页')}
      >
        <InputField
          placeholder={t('Please enter your name', '请输入姓名')}
          value={String(form.values().name ?? '')}
          onInput={value => form.setField('name', value)}
          onBlur={() => void form.validateField('name')}
        />
      </FormItem>
      <FormItem label={t('Role', '角色')} name="role">
        <RadioGroup
          value={String(form.values().role ?? '')}
          onChange={value => form.setField('role', String(value))}
          options={[
            { label: t('Developer', '开发'), value: 'developer' },
            { label: t('Designer', '设计'), value: 'designer' },
          ]}
        />
      </FormItem>
      <FormItem
        label={t('Bio', '简介')}
        name="bio"
        extra={t('Up to 80 characters, shown on the profile card', '最多 80 字，显示在名片上')}
      >
        <TextareaField
          rows={3}
          maxLength={80}
          value={String(form.values().bio ?? '')}
          onInput={value => form.setField('bio', value)}
        />
      </FormItem>
      <FormItem>
        <Button variant="primary" onClick={() => form.submit()}>
          {t('Save', '保存')}
        </Button>
      </FormItem>
    </Form>
  )
}

function FormA11yDemo() {
  const t = useDocT()
  const form = createForm({ initialValues: { scope: 'public', date: '', agree: false } })
  return (
    <Form form={form} layout="vertical" labelWidth="96px">
      <FormItem label={t('Visibility', '可见范围')}>
        <Select
          value={String(form.values().scope ?? '')}
          options={[
            { label: t('Public', '公开'), value: 'public' },
            { label: t('Private', '私密'), value: 'private' },
          ]}
          onSelect={value => form.setField('scope', value)}
        />
      </FormItem>
      <FormItem label={t('Publish date', '发布日期')}>
        <DatePicker
          value={String(form.values().date ?? '')}
          onSelect={value => form.setField('date', value)}
        />
      </FormItem>
      <FormItem label={t('Agreement', '协议')}>
        <Checkbox
          checked={!!form.values().agree}
          label={t('I have read the terms', '我已阅读并同意条款')}
          onChange={value => form.setField('agree', value)}
        />
      </FormItem>
    </Form>
  )
}

function FormLabelExtraDemo() {
  const t = useDocT()
  const form = createForm({ initialValues: { body: '' } })
  return (
    // 标签行要同时放下标签文案与右侧按钮，96px 会挤到重叠 / the row holds both the label and the trailing button, so 96px is too narrow
    <Form form={form} labelWidth="160px">
      <FormItem
        label={t('Body', '正文')}
        labelExtra={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => toast.info(t('Reading aloud', '开始朗读'))}
          >
            <Icon name="volume" size="sm" />
            {t('Read aloud', '朗读')}
          </Button>
        }
        name="body"
      >
        <TextareaField
          rows={3}
          placeholder={t('Write the article body', '请输入正文')}
          value={String(form.values().body ?? '')}
          onInput={value => form.setField('body', value)}
        />
      </FormItem>
    </Form>
  )
}

function FormAutoBindDemo() {
  const t = useDocT()
  const form = createForm({
    initialValues: { name: '', role: 'developer', agree: false, notify: true, score: 3 },
    rules: {
      name: [{ required: true, message: t('Please enter your name', '请输入姓名') }],
    },
    onSubmit: values => {
      toast.success(t(`Submitted: ${JSON.stringify(values)}`, `已提交：${JSON.stringify(values)}`))
    },
  })
  return (
    <Form form={form} layout="vertical">
      <FormItem label={t('Name', '姓名')} name="name" required>
        <InputField placeholder={t('Please enter your name', '请输入姓名')} />
      </FormItem>
      <FormItem label={t('Role', '角色')} name="role">
        <RadioGroup
          options={[
            { label: t('Developer', '开发'), value: 'developer' },
            { label: t('Designer', '设计'), value: 'designer' },
          ]}
        />
      </FormItem>
      <FormItem label={t('Agreement', '协议')} name="agree">
        <Checkbox label={t('I have read the terms', '我已阅读并同意条款')} />
      </FormItem>
      <FormItem label={t('Notifications', '通知')} name="notify">
        <Switch />
      </FormItem>
      <FormItem label={t('Score', '评分')} name="score">
        <Slider min={0} max={10} showValue ariaLabel={t('Score', '评分')} />
      </FormItem>
      <FormItem>
        <Button variant="primary" onClick={() => form.submit()}>
          {t('Submit', '提交')}
        </Button>
      </FormItem>
    </Form>
  )
}

function FormRulesDemo() {
  const t = useDocT()
  const form = createForm({
    initialValues: { site: '', age: '' },
    rules: {
      site: [
        { required: true, message: t('Please enter a URL', '请输入链接') },
        { type: 'url', message: t('Must start with http(s)://', '需以 http(s):// 开头') },
      ],
      age: [
        { required: true, message: t('Please enter your age', '请输入年龄') },
        { type: 'number', message: t('Please enter a number', '请输入数字') },
        {
          validator: value =>
            Number(value) < 18 ? t('Must be at least 18 years old', '需年满 18 岁') : undefined,
        },
      ],
    },
    onSubmit: () => {
      toast.success(t('Validation passed, submitted', '校验通过，已提交'))
    },
  })

  return (
    <Form form={form} labelWidth="88px">
      <FormItem label={t('Site', '站点')} name="site" required help="https://example.com">
        <InputField
          placeholder={t('Please enter the site URL', '请输入站点地址')}
          value={String(form.values().site ?? '')}
          onInput={value => form.setField('site', value)}
          onBlur={() => void form.validateField('site')}
        />
      </FormItem>
      <FormItem label={t('Age', '年龄')} name="age" required>
        <InputField
          type="number"
          placeholder="18"
          value={String(form.values().age ?? '')}
          onInput={value => form.setField('age', value)}
          onBlur={() => void form.validateField('age')}
        />
      </FormItem>
      <FormItem label=" ">
        <div class="doc-row">
          <Button variant="primary" disabled={form.submitting()} onClick={() => form.submit()}>
            {form.submitting() ? t('Validating', '校验中') : t('Submit', '提交')}
          </Button>
          <Button onClick={() => form.reset()}>{t('Reset', '重置')}</Button>
        </div>
      </FormItem>
    </Form>
  )
}

function FormDemo() {
  const t = useDocT()
  const form = createForm({
    initialValues: { title: '', email: '' },
    rules: {
      title: [
        { required: true, message: t('Please enter a title', '请输入标题') },
        { min: 3, message: t('The title needs at least 3 characters', '标题至少 3 个字符') },
      ],
      email: [
        { required: true, message: t('Please enter an email', '请输入邮箱') },
        { type: 'email' },
      ],
    },
    onSubmit: values => {
      toast.success(t(`Submitted: ${String(values.title)}`, `提交成功：${String(values.title)}`))
    },
  })

  return (
    <Form form={form} labelWidth="72px">
      <FormItem
        label={t('Title', '标题')}
        name="title"
        required
        help={t('At least 3 characters', '3 个字符以上')}
      >
        <InputField
          placeholder={t('Please enter a title', '请输入标题')}
          value={String(form.values().title ?? '')}
          onInput={value => form.setField('title', value)}
          onBlur={() => void form.validateField('title')}
        />
      </FormItem>
      <FormItem label={t('Email', '邮箱')} name="email" required>
        <InputField
          type="email"
          placeholder="name@example.com"
          value={String(form.values().email ?? '')}
          onInput={value => form.setField('email', value)}
          onBlur={() => void form.validateField('email')}
        />
      </FormItem>
      <FormItem label=" ">
        <div class="doc-row">
          <Button variant="primary" onClick={() => form.submit()}>
            {t('Submit', '提交')}
          </Button>
          <Button onClick={() => form.reset()}>{t('Reset', '重置')}</Button>
        </div>
      </FormItem>
    </Form>
  )
}

function RadioNumberDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal<string | number>(2)
  return (
    <div class="doc-col">
      <RadioGroup
        value={value()}
        onChange={setValue}
        options={[
          { label: t('1 person', '1 人'), value: 1 },
          { label: t('2 people', '2 人'), value: 2 },
          { label: t('3 people', '3 人'), value: 3 },
          { label: t('4+ (contact support)', '4 人以上（联系客服）'), value: 4, disabled: true },
        ]}
      />
      <div class="doc-note">
        {t(
          `Current value: ${value()} (number type; the disabled option cannot be picked)`,
          `当前值：${value()}（number 类型，禁用项不可选）`,
        )}
      </div>
    </div>
  )
}

function RadioGroupScopeDemo() {
  const t = useDocT()
  const [size, setSize] = createSignal<string | number>('md')
  const [tone, setTone] = createSignal<string | number>('warm')
  return (
    <div class="doc-col">
      <RadioGroup
        name="doc-size"
        value={size()}
        onChange={setSize}
        options={[
          { label: t('Small', '小'), value: 'sm' },
          { label: t('Medium', '中'), value: 'md' },
          { label: t('Large', '大'), value: 'lg' },
        ]}
      />
      <RadioGroup
        name="doc-tone"
        value={tone()}
        onChange={setTone}
        options={[
          { label: t('Warm', '暖色'), value: 'warm' },
          { label: t('Cool', '冷色'), value: 'cool' },
        ]}
      />
      <div class="doc-note">
        {t(
          `Size: ${size()}; tone: ${tone()} (isolated by name, no interference)`,
          `尺寸：${size()}；色调：${tone()}（name 隔离，互不影响）`,
        )}
      </div>
    </div>
  )
}

function RadioDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal<string | number>('public')
  return (
    <div class="doc-col">
      <RadioGroup
        value={value()}
        onChange={setValue}
        options={[
          { label: t('Public', '公开'), value: 'public' },
          { label: t('Draft', '草稿'), value: 'draft' },
          { label: t('Visible to selected users', '指定可见'), value: 'private' },
        ]}
      />
      <RadioGroup direction="vertical" value={value()} onChange={setValue}>
        <Radio value="public">{t('Public', '公开')}</Radio>
        <Radio value="draft">{t('Draft', '草稿')}</Radio>
        <Radio value="private">{t('Visible to selected users', '指定可见')}</Radio>
      </RadioGroup>
      <RadioGroup
        disabled
        value="public"
        options={[{ label: t('Disabled state', '禁用态'), value: 'public' }]}
      />
    </div>
  )
}

function SwitchSizeDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Switch
          aria-label={t('Small switch', '小号开关')}
          size="sm"
          checked={checked()}
          onChange={setChecked}
          uncheckedText={t('Off', '关')}
          checkedText={t('On', '开')}
        />
        <Switch
          aria-label={t('Default switch', '默认开关')}
          checked={checked()}
          onChange={setChecked}
          uncheckedText={t('Off', '关闭')}
          checkedText={t('On', '开启')}
        />
        <Switch
          aria-label={t('Large switch', '大号开关')}
          size="lg"
          checked={checked()}
          onChange={setChecked}
        />
      </div>
      <Text type="secondary">
        {t(
          'The three sizes share one state, making labels and track proportions easy to compare.',
          '三种尺寸共享同一状态，便于对比文案与轨道比例。',
        )}
      </Text>
    </div>
  )
}

function SwitchLoadingDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(false)
  const [loading, setLoading] = createSignal(false)

  const toggle = (next: boolean) => {
    setLoading(true)
    setTimeout(() => {
      setChecked(next)
      setLoading(false)
    }, 800)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Switch
          aria-label={t('Sync switch', '同步开关')}
          checked={checked()}
          loading={loading()}
          onChange={toggle}
          uncheckedText={t('Not synced', '未同步')}
          checkedText={t('Synced', '已同步')}
        />
        <Switch aria-label={t('Loading switch', '加载中开关')} loading checked />
      </div>
      <Text type="secondary">
        {loading()
          ? t('Syncing…', '正在同步…')
          : t('Toggling enters an 800ms loading state first', '点击开关会先进入 800ms 加载态')}
      </Text>
    </div>
  )
}

function SwitchLabelDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  return (
    <div class="doc-col">
      <Switch
        label={t('Night mode', '夜间模式')}
        checked={checked()}
        onChange={setChecked}
      />
      <Text type="secondary">
        {t(
          'Clicking the text toggles the switch, and the label also serves as its accessible name.',
          '点击文字即可切换，label 同时作为开关的可访问名称。',
        )}
      </Text>
    </div>
  )
}

function SwitchFormDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  const [submitted, setSubmitted] = createSignal('—')
  return (
    <form
      class="doc-col"
      onSubmit={event => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get('notify')
        setSubmitted(value === null ? t('not submitted', '未提交') : String(value))
      }}
    >
      <Switch
        name="notify"
        value="on"
        label={t('Email notifications', '邮件通知')}
        checked={checked()}
        onChange={setChecked}
      />
      <div class="doc-row">
        <Button type="submit" size="sm">
          {t('Submit', '提交')}
        </Button>
        <Text type="secondary">{submitted()}</Text>
      </div>
      <Text type="secondary">
        {t(
          'name / value let the native checkbox inside the switch join the form, so submitData reads the same state as the switch.',
          'name / value 让开关自身的原生 checkbox 参与表单提交，提交时拿到的值与开关状态一致。',
        )}
      </Text>
    </form>
  )
}

function SwitchDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  return (
    <div class="doc-row">
      <Switch
        aria-label={t('Notifications', '通知')}
        checked={checked()}
        onChange={setChecked}
        checkedText={t('On', '已开启')}
        uncheckedText={t('Off', '已关闭')}
      />
      <Switch
        aria-label={t('Compact notifications', '紧凑通知')}
        size="sm"
        checked={checked()}
        onChange={setChecked}
      />
      <Switch aria-label={t('Syncing notifications', '同步通知')} loading checked />
      <Switch aria-label={t('Disabled switch', '禁用开关')} disabled />
    </div>
  )
}

function SliderStepDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(30)
  const [committed, setCommitted] = createSignal(30)
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Slider
        value={value()}
        step={10}
        showValue
        onChange={setValue}
        onAfterChange={setCommitted}
        ariaLabel={t('Step slider', '步进滑块')}
      />
      <div class="doc-note">
        {t(
          `Dragging: ${value()}; after release: ${committed()} (step=10)`,
          `拖动中：${value()}；松手后：${committed()}（step=10）`,
        )}
      </div>
    </div>
  )
}

function SliderRangeDemo() {
  const t = useDocT()
  const [temp, setTemp] = createSignal(24)
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Slider
        value={temp()}
        min={16}
        max={32}
        step={0.5}
        showValue
        onChange={setTemp}
        ariaLabel={t('Temperature', '温度')}
      />
      <Slider
        value={temp()}
        min={16}
        max={32}
        step={0.5}
        disabled
        ariaLabel={t('Temperature (disabled)', '温度（禁用）')}
      />
      <Text type="secondary">
        {t(`Current temperature: ${temp()} ℃`, `当前温度：${temp()} ℃`)}
      </Text>
    </div>
  )
}

function SliderDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(40)
  const [ratio, setRatio] = createSignal(0.1 + 0.2)
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Slider
        value={value()}
        onChange={setValue}
        showValue
        ariaLabel={t('Basic slider', '基础滑块')}
      />
      <Slider
        value={value()}
        onChange={setValue}
        showValue
        min={0}
        max={10}
        step={0.5}
        ariaLabel={t('Zero to ten', '0 到 10')}
      />
      {/* 读数交给 formatValue，浮点尾巴不会漏到界面上 / The readout goes through formatValue, so float noise never reaches the UI */}
      <Slider
        value={ratio()}
        onChange={setRatio}
        min={0}
        max={1}
        step={0.05}
        showValue
        formatValue={next => `${Math.round(next * 100)}%`}
        ariaLabel={t('Percentage', '百分比')}
      />
      <Slider value={30} disabled ariaLabel={t('Disabled slider', '禁用滑块')} />
    </div>
  )
}

function SliderProDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(40)
  const [range, setRange] = createSignal<number[]>([20, 60])
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <SliderPro value={value()} onChange={next => setValue(next as number)} />
      <SliderPro range value={range()} onChange={next => setRange(next as number[])} />
      <Text type="secondary">
        {t(`Single: ${value()}; range: ${range().join(' ~ ')}`, `单值：${value()}；区间：${range().join(' ~ ')}`)}
      </Text>
    </div>
  )
}

function SliderProMarksDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(30)
  const [fixed, setFixed] = createSignal(37)
  const marks = { 0: '0°C', 26: '26°C', 37: '37°C', 100: '100°C' }
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <SliderPro
        value={value()}
        step={10}
        dots
        marks={marks}
        onChange={next => setValue(next as number)}
      />
      <SliderPro
        value={fixed()}
        step={null}
        marks={marks}
        onChange={next => setFixed(next as number)}
      />
      <Text type="secondary">
        {t(
          'step=null only allows marks, min and max (keyboard jumps between them).',
          'step=null 时仅能取 marks、min、max（键盘在刻度间跳转）。',
        )}
      </Text>
    </div>
  )
}

function SliderProTooltipDemo() {
  const [value, setValue] = createSignal(30)
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <SliderPro
        value={value()}
        tooltip={{ formatter: current => `${current}%` }}
        onChange={next => setValue(next as number)}
      />
      <SliderPro
        value={value()}
        tooltip={{ open: false }}
        onChange={next => setValue(next as number)}
      />
      <SliderPro
        range
        defaultValue={[20, 60]}
        tooltip={{ open: true, formatter: current => `¥${current}` }}
      />
    </div>
  )
}

function SliderProVerticalDemo() {
  const t = useDocT()
  const [range, setRange] = createSignal<number[]>([20, 70])
  const [single, setSingle] = createSignal(40)
  return (
    <div class="doc-col">
      <div style={{ display: 'flex', gap: '48px', height: '180px' }}>
        <SliderPro
          orientation="vertical"
          range
          value={range()}
          onChange={next => setRange(next as number[])}
        />
        <SliderPro
          orientation="vertical"
          reverse
          value={single()}
          onChange={next => setSingle(next as number)}
        />
      </div>
      <Text type="secondary">
        {t(
          `Vertical range: ${range().join(' ~ ')}; reversed: ${single()}`,
          `垂直区间：${range().join(' ~ ')}；反向：${single()}`,
        )}
      </Text>
    </div>
  )
}

function SliderProTrackDemo() {
  const t = useDocT()
  const [draggable, setDraggable] = createSignal<number[]>([25, 55])
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <SliderPro
        range={{ draggableTrack: true }}
        value={draggable()}
        marks={{ 0: '0', 25: '25', 55: '55', 100: '100' }}
        onChange={next => setDraggable(next as number[])}
      />
      <SliderPro
        range={{ draggableTrack: true }}
        included={false}
        value={draggable()}
        marks={{ 0: '0', 25: '25', 55: '55', 100: '100' }}
        onChange={next => setDraggable(next as number[])}
      />
      <Text type="secondary">
        {t(
          'draggableTrack moves the whole selected interval; included={false} keeps marks in parallel.',
          'draggableTrack 可整段拖动区间；included={false} 时刻度为并列关系。',
        )}
      </Text>
    </div>
  )
}

function RateHalfDemo() {
  const t = useDocT()
  const [score, setScore] = createSignal(3.5)
  return (
    <div class="doc-col">
      <Rate allowHalf allowClear value={score()} onChange={setScore} />
      <Text type="secondary">
        {t(
          `Score: ${score() || 'unrated'} (clicking the same value again resets it)`,
          `得分：${score() || '未评分'}（再次点击同一分值会清零）`,
        )}
      </Text>
    </div>
  )
}

function RateCountDemo() {
  const t = useDocT()
  const [score, setScore] = createSignal(7)
  return (
    <div class="doc-col">
      <Rate count={10} value={score()} onChange={setScore} />
      <Rate count={10} value={score()} disabled />
      <div class="doc-note">
        {t(
          `10-star rating: ${score()} / 10 (the second row is read-only)`,
          `10 星制评分：${score()} / 10（第二行只读）`,
        )}
      </div>
    </div>
  )
}

function RateDemo() {
  const [score, setScore] = createSignal(3)
  return (
    <div class="doc-row">
      <Rate value={score()} onChange={setScore} />
      <Rate allowHalf value={4.5} />
      <Rate disabled value={3} />
    </div>
  )
}

function RateSizeDemo() {
  const t = useDocT()
  const sizes = [
    { size: 11, label: t('11px · list row', '11px · 列表行') },
    { size: 14, label: t('14px · card meta', '14px · 卡片信息') },
    { size: 15, label: t('15px · form', '15px · 表单') },
    { size: 22, label: t('22px · detail header', '22px · 详情页头') },
  ]
  return (
    <div class="doc-col">
      <For each={sizes}>
        {item => (
          <div class="doc-row">
            <Rate size={item.size} value={4} />
            <Text type="secondary">{item.label}</Text>
          </div>
        )}
      </For>
      <div class="doc-row">
        <Rate size="1.5rem" value={3.5} allowHalf />
        <Text type="secondary">{t('CSS length (1.5rem)', 'CSS 长度（1.5rem）')}</Text>
      </div>
      <div class="doc-note">
        {t(
          'size takes a number (px) or any CSS length such as 1.5rem, so one component covers every business size instead of one class per size.',
          'size 支持数字（按 px）或 1.5rem 等任意 CSS 长度，一个组件即可覆盖所有业务尺寸，不必为每个尺寸写一套类。',
        )}
      </div>
    </div>
  )
}

function UploadLimitDemo() {
  const t = useDocT()
  return (
    <Upload
      drag
      multiple
      accept="image/*"
      maxCount={2}
      hint={t('Up to 2 images, each under 2MB', '最多 2 张，单张不超过 2MB')}
      beforeUpload={file => {
        const ok = file.size <= 2 * 1024 * 1024
        if (!ok) toast.warning(t(`${file.name} exceeds 2MB`, `${file.name} 超过 2MB`))
        return ok
      }}
      customRequest={() =>
        new Promise<void>(resolve => {
          setTimeout(() => resolve(), 700)
        })
      }
    />
  )
}

function UploadControlledDemo() {
  const t = useDocT()
  const [files, setFiles] = createSignal<UploadFileItem[]>([
    { uid: 'a', name: 'cover.png', status: 'done', percent: 100 },
    {
      uid: 'b',
      name: 'draft.pdf',
      status: 'error',
      error: t('Unsupported format', '格式不支持'),
    },
  ])
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Upload
        multiple
        files={files()}
        onChange={setFiles}
        onRemove={file => toast.info(t(`Removed ${file.name}`, `已移除 ${file.name}`))}
        customRequest={() =>
          new Promise<void>(resolve => {
            setTimeout(() => resolve(), 500)
          })
        }
      />
      <Text type="secondary">
        {t(
          'The list is owned by external state; removals write back to files.',
          '列表由外部状态托管，移除后会回写 files。',
        )}
      </Text>
    </div>
  )
}

function UploadDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Upload
        drag
        multiple
        customRequest={file =>
          new Promise<void>(resolve => {
            setTimeout(() => {
              toast.success(t(`${file.name} uploaded`, `${file.name} 上传完成`))
              resolve()
            }, 900)
          })
        }
      />
      <Upload accept="image/*" hint={t('Images only', '仅支持图片文件')}>
        {t('Upload an image', '上传图片')}
      </Upload>
    </div>
  )
}

function UploadProgressDemo() {
  const t = useDocT()
  return (
    <Upload
      multiple
      customRequest={(file, { onProgress, signal }) =>
        new Promise<void>((resolve, reject) => {
          let percent = 0
          const timer = setInterval(() => {
            percent = Math.min(100, percent + 20)
            onProgress(percent)
            if (percent < 100) return
            clearInterval(timer)
            toast.success(t(`${file.name} uploaded`, `${file.name} 上传完成`))
            resolve()
          }, 200)
          signal.addEventListener('abort', () => {
            clearInterval(timer)
            reject(new Error('aborted'))
          })
        })
      }
    />
  )
}

function UploadHeadlessDemo() {
  const t = useDocT()
  const [api, setApi] = createSignal<UploadRef>()
  const [files, setFiles] = createSignal<UploadFileItem[]>([])
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Upload
        headless
        multiple
        accept="image/*"
        files={files()}
        onChange={setFiles}
        ref={value => setApi(() => value)}
        customRequest={() => new Promise<void>(resolve => setTimeout(resolve, 600))}
      />
      <Button onClick={() => api()?.open()}>
        {t('Choose cover images', '选择作品图')}
      </Button>
      <Text type="secondary">
        {t(`${files().length} files selected`, `已选择 ${files().length} 个文件`)}
      </Text>
    </div>
  )
}

const createTreeData = (t: (en: string, zh: string) => string) => [
  {
    key: 'root',
    title: t('Product docs', '产品文档'),
    children: [
      { key: 'child-1', title: t('Quick start', '快速开始') },
      {
        key: 'child-2',
        title: t('Component guide', '组件规范'),
        children: [{ key: 'leaf-1', title: t('Button', '按钮') }],
      },
      { key: 'child-3', title: t('Archived chapter (not selectable)', '归档章节（不可选）'), disabled: true },
    ],
  },
  { key: 'other', title: t('Design resources', '设计资源') },
]

function TreeDisabledDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal<string[]>(['child-1'])
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <Tree
        defaultExpandedKeys={['root']}
        selectedKeys={selected()}
        onSelect={setSelected}
        data={createTreeData(t)}
      />
      <Text type="secondary">
        {t(
          `Selected: ${selected()[0] ?? 'none'} (disabled nodes ignore clicks)`,
          `已选：${selected()[0] ?? '无'}（禁用节点点击无响应）`,
        )}
      </Text>
    </div>
  )
}

function TreeCheckedDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal<string[]>(['child-1'])
  return (
    <div class="doc-col" style={{ 'max-width': '360px' }}>
      <Tree
        checkable
        checkedKeys={checked()}
        onCheck={setChecked}
        defaultExpandedKeys={['root', 'child-2']}
        data={createTreeData(t)}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setChecked([])}>
          {t('Clear', '清空')}
        </Button>
        <Text type="secondary">
          {t(
            `${checked().length} nodes selected (with parent-child linkage)`,
            `已选 ${checked().length} 个节点（含父级联动）`,
          )}
        </Text>
      </div>
    </div>
  )
}

function TreeDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal<string[]>(['child-1'])
  return (
    <div class="doc-col">
      <Tree
        checkable
        defaultExpandedKeys={['root']}
        selectedKeys={selected()}
        onSelect={setSelected}
        data={[
          {
            key: 'root',
            title: t('Product docs', '产品文档'),
            children: [
              { key: 'child-1', title: t('Quick start', '快速开始') },
              {
                key: 'child-2',
                title: t('Component guide', '组件规范'),
                children: [{ key: 'leaf-1', title: t('Button', '按钮') }],
              },
            ],
          },
          { key: 'other', title: t('Design resources', '设计资源') },
        ]}
      />
      <Text type="secondary">
        {t(
          `Selected: ${selected().join(', ') || 'none'}`,
          `已选：${selected().join(', ') || '无'}`,
        )}
      </Text>
    </div>
  )
}

const createCascaderOptions = (t: (en: string, zh: string) => string) => [
  {
    value: 'east',
    label: t('East China', '华东'),
    children: [
      { value: 'shanghai', label: t('Shanghai', '上海') },
      { value: 'hangzhou', label: t('Hangzhou', '杭州') },
    ],
  },
  {
    value: 'north',
    label: t('North China (not available)', '华北（暂不可选）'),
    disabled: true,
    children: [{ value: 'beijing', label: t('Beijing', '北京') }],
  },
  {
    value: 'south',
    label: t('South China', '华南'),
    children: [
      {
        value: 'guangdong',
        label: t('Guangdong', '广东'),
        children: [
          { value: 'shenzhen', label: t('Shenzhen', '深圳') },
          { value: 'guangzhou', label: t('Guangzhou', '广州') },
        ],
      },
    ],
  },
]

function CascaderDisabledDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Cascader options={createCascaderOptions(t)} placeholder={t('Select a city', '请选择城市')} />
      <Cascader
        options={createCascaderOptions(t)}
        value={['east', 'hangzhou']}
        disabled
      />
      <Text type="secondary">
        {t(
          'Disabled options cannot expand; a disabled picker keeps showing its value.',
          '禁用项无法展开选择，禁用组件保留显示值。',
        )}
      </Text>
    </div>
  )
}

function CascaderPathDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal<string[]>(['south', 'guangdong', 'shenzhen'])
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Cascader
        clearable
        value={value()}
        onChange={setValue}
        options={createCascaderOptions(t)}
      />
      <div class="doc-note">
        {t(
          `Path: ${value().join(' / ') || 'not selected'}`,
          `路径：${value().join(' / ') || '未选择'}`,
        )}
      </div>
    </div>
  )
}

function CascaderDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal<string[]>(['zhejiang', 'hangzhou'])
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Cascader
        clearable
        value={value()}
        onChange={setValue}
        options={[
          {
            value: 'zhejiang',
            label: t('Zhejiang', '浙江'),
            children: [
              { value: 'hangzhou', label: t('Hangzhou', '杭州') },
              { value: 'ningbo', label: t('Ningbo', '宁波') },
            ],
          },
          {
            value: 'jiangsu',
            label: t('Jiangsu', '江苏'),
            children: [
              {
                value: 'nanjing',
                label: t('Nanjing', '南京'),
                children: [{ value: 'xuanwu', label: t('Xuanwu District', '玄武区') }],
              },
              { value: 'suzhou', label: t('Suzhou', '苏州') },
            ],
          },
        ]}
      />
      <Text type="secondary">
        {t(`Current value: ${value().join(' / ') || 'empty'}`, `当前值：${value().join(' / ') || '空'}`)}
      </Text>
    </div>
  )
}

function TreeSelectStateDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <TreeSelect disabled value={['child-1']} data={createTreeData(t)} />
      <TreeSelect
        clearable
        placeholder={t('Select a directory (clearable)', '请选择目录（可清空）')}
        data={createTreeData(t)}
      />
      <Text type="secondary">
        {t(
          'The disabled state keeps its value; an empty one falls back to the placeholder.',
          '禁用态保留已选值；空值显示占位文案。',
        )}
      </Text>
    </div>
  )
}

function TreeSelectCheckableDemo() {
  const t = useDocT()
  const [keys, setKeys] = createSignal<string[]>(['child-1', 'leaf-1'])
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <TreeSelect
        checkable
        clearable
        value={keys()}
        onChange={setKeys}
        defaultExpandedKeys={['root']}
        data={createTreeData(t)}
      />
      <div class="doc-row">
        <For each={keys()}>{key => <Text code>{key}</Text>}</For>
      </div>
      <Text type="secondary">
        {t(
          `${keys().length} items selected; multi-select writes back live inside the panel.`,
          `已选 ${keys().length} 项，面板内多选实时回写。`,
        )}
      </Text>
    </div>
  )
}

function TreeSelectDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal<string[]>(['child-1'])
  const [checked, setChecked] = createSignal<string[]>(['leaf-1'])
  const data = [
    {
      key: 'root',
      title: t('Product docs', '产品文档'),
      children: [
        { key: 'child-1', title: t('Quick start', '快速开始') },
        {
          key: 'child-2',
          title: t('Component guide', '组件规范'),
          children: [{ key: 'leaf-1', title: t('Button', '按钮') }],
        },
      ],
    },
    { key: 'other', title: t('Design resources', '设计资源') },
  ]
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <TreeSelect
        clearable
        value={value()}
        onChange={setValue}
        defaultExpandedKeys={['root']}
        data={data}
      />
      <TreeSelect
        checkable
        clearable
        value={checked()}
        onChange={setChecked}
        defaultExpandedKeys={['root']}
        data={data}
      />
      <Text type="secondary">
        {t(
          `Single: ${value().join(' / ') || 'empty'}; checked: ${checked().length} items`,
          `单选：${value().join(' / ') || '空'}；复选：${checked().length} 项`,
        )}
      </Text>
    </div>
  )
}

const createTransferData = (t: (en: string, zh: string) => string) => [
  { key: 'a', title: t('Alice', '张一'), description: t('Frontend engineer', '前端工程师') },
  { key: 'b', title: t('Bob', '李二'), description: t('Visual designer', '视觉设计师') },
  { key: 'c', title: t('Carol', '王三'), description: t('Product manager', '产品经理') },
  {
    key: 'd',
    title: t('Dave', '赵四'),
    description: t('Not available (disabled)', '暂不开放（禁用）'),
    disabled: true,
  },
  { key: 'e', title: t('Eve', '钱五'), description: t('QA engineer', '测试工程师') },
]

function TransferTitlesDemo() {
  const t = useDocT()
  const [target, setTarget] = createSignal(['a'])
  return (
    <Transfer
      titles={[t('Pending', '待分配'), t('Assigned', '已分配')]}
      data={createTransferData(t)}
      targetKeys={target()}
      onChange={keys => setTarget(keys)}
    />
  )
}

function TransferDirectionDemo() {
  const t = useDocT()
  const [target, setTarget] = createSignal<string[]>([])
  const [last, setLast] = createSignal('')
  return (
    <div class="doc-col">
      <Transfer
        searchable
        titles={[t('Candidates', '候选人'), t('Onboarded', '已入职')]}
        data={createTransferData(t)}
        targetKeys={target()}
        onChange={(keys, direction, moved) => {
          setTarget(keys)
          setLast(
            t(
              `${direction === 'right' ? 'Moved in' : 'Moved out'} ${moved.length} items`,
              `${direction === 'right' ? '移入' : '移出'} ${moved.length} 项`,
            ),
          )
        }}
      />
      <div class="doc-note">
        {t(
          `Last operation: ${last() || '—'}; ${target().length} items on the right`,
          `最近一次操作：${last() || '—'}；右侧共 ${target().length} 项`,
        )}
      </div>
    </div>
  )
}

function TransferDemo() {
  const t = useDocT()
  const [target, setTarget] = createSignal(['b'])
  return (
    <Transfer
      searchable
      data={[
        { key: 'a', title: t('Option A', '选项 A'), description: t('Description A', '描述 A') },
        { key: 'b', title: t('Option B', '选项 B') },
        { key: 'c', title: t('Option C (disabled)', '选项 C（禁用）'), disabled: true },
        { key: 'd', title: t('Option D', '选项 D') },
      ]}
      targetKeys={target()}
      onChange={keys => setTarget(keys)}
    />
  )
}

function AutoCompleteFilterDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <AutoComplete
        value={value()}
        onInput={setValue}
        placeholder={t('Type a Chinese or English name', '输入中文或英文名')}
        options={[
          { value: 'Button', label: t('Button', 'Button 按钮') },
          { value: 'Checkbox', label: t('Checkbox', 'Checkbox 复选框') },
          { value: 'Cascader', label: t('Cascader', 'Cascader 级联选择') },
          { value: 'Card', label: t('Card (disabled)', 'Card 卡片（禁用）'), disabled: true },
        ]}
        filter={(input, option) =>
          String(option.label ?? option.value)
            .toLowerCase()
            .includes(input.trim().toLowerCase())
        }
      />
      <Text type="secondary">
        {t(
          'Filters by label; disabled options are listed but cannot be picked.',
          '按 label 过滤；禁用项会展示但不可选择。',
        )}
      </Text>
    </div>
  )
}

function AutoCompleteDisabledDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('Button')
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <AutoComplete
        value={value()}
        onInput={setValue}
        options={[{ value: 'Button' }, { value: 'Checkbox' }]}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setValue('Checkbox')}>
          {t('Fill Checkbox', '填入 Checkbox')}
        </Button>
        <Button size="sm" onClick={() => setValue('')}>
          {t('Clear value', '清空值')}
        </Button>
      </div>
      <AutoComplete
        disabled
        value=""
        options={[{ value: 'Button' }]}
        placeholder={t('Disabled state', '禁用状态')}
      />
      <div class="doc-note">
        {t(`Current value: ${value() || 'empty'}`, `当前值：${value() || '空'}`)}
      </div>
    </div>
  )
}

function AutoCompleteDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  return (
    <div style={{ 'max-width': '320px' }}>
      <AutoComplete
        value={value()}
        onInput={setValue}
        placeholder={t('Search component names', '搜索组件名')}
        options={['Button', 'Checkbox', 'Cascader', 'ColorPicker', 'Card'].map(item => ({
          value: item,
        }))}
        onSelect={option => toast.success(t(`Selected ${option.value}`, `选择了 ${option.value}`))}
      />
    </div>
  )
}

function OTPLengthDemo() {
  const t = useDocT()
  const [short, setShort] = createSignal('')
  const [long, setLong] = createSignal('')
  return (
    <div class="doc-col">
      <InputOTP length={4} size="sm" value={short()} onChange={setShort} />
      <InputOTP length={4} size="lg" mask value={long()} onChange={setLong} />
      <div class="doc-note">
        {t(
          `4 plain digits: ${short() || 'not filled'}; 4 masked digits: ${long() ? 'filled' : 'not filled'}`,
          `4 位明码：${short() || '未填写'}；4 位密文：${long() ? '已填写' : '未填写'}`,
        )}
      </div>
    </div>
  )
}

function OTPAlphanumericDemo() {
  const t = useDocT()
  const [code, setCode] = createSignal('')
  return (
    <div class="doc-col">
      <InputOTP length={5} numeric={false} value={code()} onChange={setCode} />
      <InputOTP length={6} disabled value="1234" onChange={() => {}} />
      <Text type="secondary">
        {t(
          `numeric=false allows letters; the disabled state keeps its content. Current input: ${code() || 'empty'}`,
          `numeric=false 允许字母；禁用态保留已有内容，当前输入：${code() || '空'}`,
        )}
      </Text>
    </div>
  )
}

function InputOTPDemo() {
  const t = useDocT()
  const [code, setCode] = createSignal('')
  const [pin, setPin] = createSignal('12')
  const [done, setDone] = createSignal('')

  return (
    <div class="doc-col">
      <InputOTP
        value={code()}
        onChange={setCode}
        onComplete={value => setDone(value)}
        autoFocus
      />
      <InputOTP
        length={4}
        mask
        size="lg"
        value={pin()}
        onChange={setPin}
        invalid={pin().length === 4 && pin() !== '1234'}
      />
      <Text type="secondary">
        {done()
          ? t(`6-digit code complete: ${done()}`, `6 位验证码已完成：${done()}`)
          : t(
              'Supports pasting a whole code, arrow-key movement and backspace retreat',
              '支持粘贴整段验证码、方向键移动与退格回退',
            )}
      </Text>
    </div>
  )
}

function MentionsTriggerDemo() {
  const t = useDocT()
  const [text, setText] = createSignal('')
  return (
    <div class="doc-col">
      <Mentions
        value={text()}
        onChange={setText}
        trigger="#"
        rows={3}
        placeholder={t('Type # to pick a tag', '输入 # 选择标签')}
        items={[
          { key: 'bug', label: t('Bug', '缺陷') },
          { key: 'feat', label: t('Feature', '新功能') },
          { key: 'docs', label: t('Docs', '文档') },
        ]}
      />
      <Text type="secondary">
        {t(
          'The trigger must follow a line start or whitespace, so emails never open the list.',
          '触发符前必须是行首或空白，避免邮箱等误触发。',
        )}
      </Text>
    </div>
  )
}

function MentionsDisabledDemo() {
  const t = useDocT()
  const [text, setText] = createSignal(t('Notified @alice to handle it', '已通知 @alice 处理'))
  return (
    <div class="doc-col">
      <Mentions
        value={text()}
        onChange={setText}
        rows={6}
        placeholder={t('Shift + Enter for a new line, Enter to pick a member', 'Shift + Enter 换行，Enter 选择成员')}
        items={[
          { key: 'alice', label: t('Alice', '爱丽丝') },
          { key: 'bob', label: t('Bob', '鲍勃') },
        ]}
      />
      <Mentions
        value={t('Disabled content', '禁用状态的内容')}
        rows={2}
        disabled
        items={[{ key: 'alice', label: t('Alice', '爱丽丝') }]}
      />
    </div>
  )
}

function MentionsDemo() {
  const t = useDocT()
  const [text, setText] = createSignal('')
  const [picked, setPicked] = createSignal('')

  return (
    <div class="doc-col">
      <Mentions
        value={text()}
        onChange={setText}
        rows={4}
        placeholder={t('Type @ to mention a member', '输入 @ 提及成员')}
        items={[
          { key: 'alice', label: t('Alice', '爱丽丝'), value: 'alice' },
          { key: 'bob', label: t('Bob', '鲍勃'), value: 'bob' },
          { key: 'carol', label: t('Carol', '卡罗尔'), value: 'carol', disabled: true },
        ]}
        onSelect={item => setPicked(item.key)}
      />
      <Text type="secondary">
        {picked()
          ? t(`Picked: ${picked()}`, `已选择：${picked()}`)
          : t(
              'Keep typing after @ to filter, Enter to pick, Esc to close',
              '输入 @ 后继续输入字母可过滤，Enter 选择、Esc 关闭',
            )}
      </Text>
    </div>
  )
}

/* ---------------- SliderCaptcha ---------------- */

const svgDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`

/** 演示原图：内联 SVG 的山景，组件会从这张图上抠出拼图块并留下缺口 */
const CAPTCHA_IMAGE = svgDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="280" height="150" viewBox="0 0 280 150">
  <defs>
    <linearGradient id="captcha-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3e6da"/>
      <stop offset="1" stop-color="#d8cfc0"/>
    </linearGradient>
  </defs>
  <rect width="280" height="150" fill="url(#captcha-sky)"/>
  <circle cx="224" cy="42" r="22" fill="#9a5b33" opacity="0.32"/>
  <path d="M0 118 L58 72 L104 106 L150 62 L206 112 L280 78 V150 H0 Z" fill="#7d4523" opacity="0.32"/>
  <path d="M0 134 L70 100 L132 128 L196 96 L280 124 V150 H0 Z" fill="#4a443e" opacity="0.26"/>
</svg>`)

function SliderCaptchaDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <SliderCaptcha src={CAPTCHA_IMAGE} token="demo-token" />
      <Text type="secondary">
        {t(
          'Pass one image and the component cuts the puzzle piece out of it, leaving a gap behind; refresh makes a new random gap.',
          '传一张图，组件会从图上抠出拼图块并在原位留下缺口；点击换图会随机生成新的缺口位置。',
        )}
      </Text>
    </div>
  )
}

function SliderCaptchaResultDemo() {
  const t = useDocT()
  const [result, setResult] = createSignal<SliderCaptchaResult | null>(null)

  return (
    <div class="doc-col">
      <SliderCaptcha
        src={CAPTCHA_IMAGE}
        token="demo-token"
        onFinish={setResult}
        onRefresh={() => setResult(null)}
      />
      <Text type="secondary">
        {result()
          ? t(
              `x = ${result()!.x} · max = ${result()!.max} · token = ${result()!.token}`,
              `x = ${result()!.x} · max = ${result()!.max} · token = ${result()!.token}`,
            )
          : t('Drag the slider and release to see the result.', '拖动滑块后松手，这里会显示回传结果。')}
      </Text>
      <div class="doc-note">
        {t(
          'onFinish only fires on release, then the captcha locks itself; click refresh to reload and reset the offset.',
          'onFinish 只在松手时触发，之后组件自动锁定；点击「换一张」重新加载并复位偏移。',
        )}
      </div>
    </div>
  )
}

/* ---------------- RichTextEditor ---------------- */

function RichTextEditorDemo() {
  const t = useDocT()
  const [html, setHtml] = createSignal(
    t(
      '<p>Hello <strong>ew-solid-ui</strong>, the default contenteditable adapter needs no dependency.</p>',
      '<p>你好 <strong>ew-solid-ui</strong>，默认 contenteditable 适配器不引入任何依赖。</p>',
    ),
  )

  return (
    <div class="doc-col">
      <RichTextEditor
        value={html()}
        onChange={setHtml}
        minHeight={160}
        placeholder={t('Type something…', '输入内容…')}
        ariaLabel={t('Rich text demo', '富文本示例')}
      />
      <div class="doc-note">{html() || t('(empty HTML)', '（空 HTML）')}</div>
    </div>
  )
}

function RichTextEditorReadOnlyDemo() {
  const t = useDocT()
  const [readOnly, setReadOnly] = createSignal(false)
  const [html, setHtml] = createSignal(
    t(
      '<p>Edit me, then lock the editor with readOnly.</p>',
      '<p>先编辑内容，再用 readOnly 锁定编辑器。</p>',
    ),
  )

  return (
    <div class="doc-col">
      <RichTextEditor
        value={html()}
        onChange={setHtml}
        readOnly={readOnly()}
        minHeight={160}
        ariaLabel={t('Controlled rich text', '受控富文本')}
      />
      <div class="doc-row">
        <Button size="sm" variant="ghost" onClick={() => setReadOnly(value => !value)}>
          {t(`readOnly = ${readOnly()}`, `readOnly = ${readOnly()}`)}
        </Button>
      </div>
    </div>
  )
}

function RichTextEditorWangEditorDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <RichTextEditor
        readOnly
        minHeight={160}
        value="<h3>wangEditor</h3><p>The adapter owns both the toolbar and the editable area.</p>"
        ariaLabel={t('wangEditor content', 'wangEditor 内容')}
      />
      <div class="doc-note">
        {t(
          '@wangeditor/editor is not installed in this docs site, so the snippet below only shows how the module is handed to createWangEditorAdapter.',
          '文档站没有安装 @wangeditor/editor，下方片段只展示如何把模块交给 createWangEditorAdapter。',
        )}
      </div>
    </div>
  )
}

/* ---------------- CodeEditor ---------------- */

const CODE_SAMPLES: Record<string, string> = {
  html: `<section class="card">
  <h2>ew-solid-ui</h2>
  <p>默认适配器嵌入 ew-code-editor，编辑内容通过 postMessage 同步回组件。</p>
</section>`,
  css: `.card {
  padding: 24px;
  border-radius: 12px;
  background: var(--ew-surface, #fff);
}`,
  js: `const card = document.querySelector('.card')

card?.addEventListener('click', () => {
  card.classList.toggle('is-active')
})`,
}

/** 默认适配器用 language 决定写入哪个编辑区 / The default adapter maps language to a pane */
const CODE_TARGETS = ['html', 'css', 'js']

const TYPESCRIPT_SAMPLE = `export interface User {
  id: string
  name: string
}

export const greet = (user: User) => 'Hello, ' + user.name`

function CodeEditorDemo() {
  const t = useDocT()
  const [target, setTarget] = createSignal('html')
  const [code, setCode] = createSignal(CODE_SAMPLES.html)

  const handleTarget = (value: string) => {
    setTarget(value)
    setCode(CODE_SAMPLES[value] ?? '')
  }

  const stats = () => {
    const text = code()
    const lines = text ? text.split('\n').length : 0
    return t(`${lines} lines · ${text.length} characters`, `${lines} 行 · ${text.length} 个字符`)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Select
          size="sm"
          value={target()}
          options={CODE_TARGETS.map(value => ({ label: value, value }))}
          onSelect={handleTarget}
        />
        <Text type="secondary">{stats()}</Text>
      </div>
      <CodeEditor
        value={code()}
        onChange={setCode}
        language={target()}
        minHeight={260}
        ariaLabel={t('Code demo', '代码示例')}
      />
      <div class="doc-note">
        {t(
          'No adapter here: the default adapter embeds ew-code-editor, and language picks which pane (html / css / js) receives the value.',
          '这里没有传 adapter：默认适配器直接嵌入 ew-code-editor，language 决定写入哪个编辑区（html / css / js）。',
        )}
      </div>
    </div>
  )
}

function CodeEditorMonacoDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <CodeEditor
        readOnly
        minHeight={200}
        value={TYPESCRIPT_SAMPLE}
        ariaLabel={t('TypeScript sample', 'TypeScript 示例')}
      />
      <div class="doc-note">
        {t(
          'The preview runs on the default iframe adapter; monaco-editor is injected by the caller, so the library never depends on it. The snippet below wires it through createMonacoAdapter.',
          '预览用的是默认 iframe 适配器；monaco-editor 由使用方注入，组件库本身不依赖它。下方片段展示如何通过 createMonacoAdapter 接入。',
        )}
      </div>
    </div>
  )
}

export const formEntries: DocEntry[] = [
  {
    id: 'tree-select',
    group: 'form',
    name: { zh: 'TreeSelect 树选择', en: 'TreeSelect' },
    desc: {
      zh: '触发器 + 下拉树，单选选中即关闭，checkable 模式实时多选。',
      en: 'Trigger with dropdown tree; single select closes, checkable mode writes back live.',
    },
    demo: () => <TreeSelectDemo />,
    code: `import { TreeSelect } from 'ew-solid-ui'

<TreeSelect
  clearable
  value={value()}
  onChange={setValue}
  defaultExpandedKeys={['root']}
  data={treeData}
/>

<TreeSelect checkable value={checked()} onChange={setChecked} data={treeData} />`,
    demos: [
      {
        title: { zh: '禁用与占位', en: 'Disabled and placeholder' },
        desc: {
          zh: '禁用态保留已选值；无值时显示 placeholder，点击不会展开面板。',
          en: 'Disabled keeps the current value; an empty select falls back to the placeholder.',
        },
        demo: () => <TreeSelectStateDemo />,
        code: `import { TreeSelect } from 'ew-solid-ui'

<TreeSelect disabled value={['child-1']} data={treeData} />
<TreeSelect clearable placeholder="Select a directory (clearable)" data={treeData} />`,
      },
      {
        title: { zh: '复选与已选回显', en: 'Checkable with selected keys' },
        desc: {
          zh: 'checkable 模式勾选后立即通过 onChange 回写，可直接渲染已选 key 列表。',
          en: 'Checkable mode writes back on every check, so selected keys can be rendered live.',
        },
        demo: () => <TreeSelectCheckableDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { Text, TreeSelect } from 'ew-solid-ui'

const [keys, setKeys] = createSignal(['child-1', 'leaf-1'])

<TreeSelect
  checkable
  clearable
  value={keys()}
  onChange={setKeys}
  defaultExpandedKeys={['root']}
  data={treeData}
/>

<For each={keys()}>{key => <Text code>{key}</Text>}</For>`,
      },
    ],
    props: [
      { name: 'data', type: 'TreeNode[]', desc: { zh: '树数据', en: 'Tree data' } },
      { name: 'value / onChange', type: 'string[] / (keys) => void', desc: { zh: '受控值', en: 'Controlled value' } },
      { name: 'checkable', type: 'boolean', default: 'false', desc: { zh: '复选模式', en: 'Checkable' } },
      { name: 'clearable / disabled', type: 'boolean', desc: { zh: '清空 / 禁用', en: 'Clearable / disabled' } },
      { name: 'defaultExpandedKeys', type: 'string[]', desc: { zh: '默认展开', en: 'Default expanded' } },
      {
        name: 'appendTo',
        type: 'HTMLElement | string | false',
        default: 'document.body',
        desc: {
          zh: '面板挂载节点，默认挂到 body 以避免被 overflow: hidden 的祖先裁剪；传 false 回到就地定位（0.0.14-beta.20 起生效）',
          en: 'Panel mount target, body by default so overflow: hidden ancestors cannot clip it; pass false for in-place positioning (since 0.0.14-beta.20)',
        },
      },
    ],
  },
  {
    id: 'transfer',
    group: 'form',
    name: { zh: 'Transfer 穿梭框', en: 'Transfer' },
    desc: {
      zh: '左右列表勾选移动，支持搜索、全选、半选与禁用项。',
      en: 'Two-panel moving list with search, select-all, indeterminate and disabled items.',
    },
    demo: () => <TransferDemo />,
    code: `import { Transfer } from 'ew-solid-ui'

<Transfer
  searchable
  data={items}
  targetKeys={target()}
  onChange={keys => setTarget(keys)}
/>`,
    demos: [
      {
        title: { zh: '自定义两侧标题', en: 'Custom panel titles' },
        desc: {
          zh: 'titles 替换默认的「源 / 目标」文案，适合业务语境的分配场景。',
          en: 'titles replaces the default panel names for domain-specific assignment flows.',
        },
        demo: () => <TransferTitlesDemo />,
        code: `import { Transfer } from 'ew-solid-ui'

<Transfer
  titles={['Pending', 'Assigned']}
  data={items}
  targetKeys={target()}
  onChange={keys => setTarget(keys)}
/>`,
      },
      {
        title: { zh: '移动方向回调', en: 'Direction callback' },
        desc: {
          zh: 'onChange 第二个参数是移动方向，第三个参数是本次移动的 key，可用于埋点或提示。',
          en: 'The second argument is the direction and the third the moved keys — handy for logging.',
        },
        demo: () => <TransferDirectionDemo />,
        code: `import { Transfer } from 'ew-solid-ui'

<Transfer
  searchable
  data={items}
  targetKeys={target()}
  onChange={(keys, direction, moved) => {
    setTarget(keys)
    setLast(\`\${direction === 'right' ? 'Moved in' : 'Moved out'} \${moved.length} items\`)
  }}
/>`,
      },
    ],
    props: [
      { name: 'data', type: 'TransferItem[]', desc: { zh: '全部数据', en: 'Data' } },
      { name: 'targetKeys / defaultTargetKeys', type: 'string[]', desc: { zh: '右侧 key 集合', en: 'Target keys' } },
      { name: 'titles', type: '[string, string]', desc: { zh: '两侧标题', en: 'Panel titles' } },
      { name: 'searchable', type: 'boolean', default: 'false', desc: { zh: '搜索框', en: 'Searchable' } },
      { name: 'onChange', type: '(keys, direction, moved) => void', desc: { zh: '移动回调', en: 'Change handler' } },
    ],
  },
  {
    id: 'auto-complete',
    group: 'form',
    name: { zh: 'AutoComplete 自动完成', en: 'AutoComplete' },
    desc: {
      zh: '输入过滤候选，支持上下键选择、Enter 确认与自定义过滤。',
      en: 'Filtered suggestions with arrow keys, Enter confirm and custom filter.',
    },
    demo: () => <AutoCompleteDemo />,
    code: `import { AutoComplete } from 'ew-solid-ui'

<AutoComplete
  value={value()}
  onInput={setValue}
  placeholder="Search component names"
  options={[{ value: 'Button' }, { value: 'Checkbox' }]}
  onSelect={option => console.log(option)}
/>`,
    demos: [
      {
        title: { zh: '自定义过滤', en: 'Custom filter' },
        desc: {
          zh: 'filter 接收当前输入与候选项，示例按 label 做中英文包含匹配。',
          en: 'filter receives the input and option; the sample matches both Chinese and English labels.',
        },
        demo: () => <AutoCompleteFilterDemo />,
        code: `import { AutoComplete } from 'ew-solid-ui'

<AutoComplete
  value={value()}
  onInput={setValue}
  options={[
    { value: 'Button', label: 'Button' },
    { value: 'Checkbox', label: 'Checkbox' },
    { value: 'Card', label: 'Card (disabled)', disabled: true },
  ]}
  filter={(input, option) =>
    String(option.label ?? option.value).toLowerCase().includes(input.trim().toLowerCase())
  }
/>`,
      },
      {
        title: { zh: '受控写入与禁用', en: 'Controlled writes and disabled' },
        desc: {
          zh: 'value 完全受控，可由外部按钮写入或清空；disabled 时不再弹出候选。',
          en: 'The value is fully controlled and can be set or cleared externally; disabled stops the panel.',
        },
        demo: () => <AutoCompleteDisabledDemo />,
        code: `import { Button, AutoComplete } from 'ew-solid-ui'

<AutoComplete value={value()} onInput={setValue} options={options} />
<Button size="sm" onClick={() => setValue('Checkbox')}>Fill Checkbox</Button>
<Button size="sm" onClick={() => setValue('')}>Clear value</Button>

<AutoComplete disabled value="" options={options} placeholder="Disabled state" />`,
      },
    ],
    props: [
      { name: 'options', type: 'AutoCompleteOption[]', desc: { zh: '候选项', en: 'Options' } },
      { name: 'value / onInput', type: 'string / (value) => void', desc: { zh: '受控输入', en: 'Controlled value' } },
      { name: 'onSelect', type: '(option) => void', desc: { zh: '选中回调', en: 'Select handler' } },
      { name: 'filter', type: '(input, option) => boolean', desc: { zh: '自定义过滤', en: 'Custom filter' } },
      { name: 'placeholder / disabled', type: 'string / boolean', desc: { zh: '占位 / 禁用', en: 'Placeholder / disabled' } },
      {
        name: 'appendTo',
        type: 'HTMLElement | string | false',
        default: 'document.body',
        desc: {
          zh: '面板挂载节点，默认挂到 body 以避免被 overflow: hidden 的祖先裁剪；传 false 回到就地定位（0.0.14-beta.20 起生效）',
          en: 'Panel mount target, body by default so overflow: hidden ancestors cannot clip it; pass false for in-place positioning (since 0.0.14-beta.20)',
        },
      },
    ],
  },
  {
    id: 'upload',
    group: 'form',
    name: { zh: 'Upload 上传', en: 'Upload' },
    desc: {
      zh: '点击或拖拽上传，自定义请求、beforeUpload、数量限制与进度列表。',
      en: 'Click or drag upload with custom request, beforeUpload, max count and progress list.',
    },
    demo: () => <UploadDemo />,
    code: `import { Upload } from 'ew-solid-ui'

<Upload
  drag
  multiple
  customRequest={file => new Promise(resolve => {
    setTimeout(() => resolve(), 900)
  })}
/>

<Upload accept="image/*" hint="Images only">Upload an image</Upload>`,
    demos: [
      {
        title: { zh: '数量限制与上传前校验', en: 'Max count and beforeUpload' },
        desc: {
          zh: 'beforeUpload 返回 false 时文件不会进入列表，maxCount 限制列表长度。',
          en: 'beforeUpload returning false drops the file; maxCount caps the list length.',
        },
        demo: () => <UploadLimitDemo />,
        code: `import { Upload, toast } from 'ew-solid-ui'

<Upload
  drag
  multiple
  accept="image/*"
  maxCount={2}
  hint="Up to 2 images, each under 2MB"
  beforeUpload={file => {
    const ok = file.size <= 2 * 1024 * 1024
    if (!ok) toast.warning(\`\${file.name} exceeds 2MB\`)
    return ok
  }}
  customRequest={() =>
    new Promise<void>(resolve => {
      setTimeout(() => resolve(), 700)
    })
  }
/>`,
      },
      {
        title: { zh: '受控文件列表', en: 'Controlled file list' },
        desc: {
          zh: '传入 files 后列表完全由外部状态托管，onChange / onRemove 负责回写。',
          en: 'With files the list is fully controlled; onChange / onRemove write the new state back.',
        },
        demo: () => <UploadControlledDemo />,
        code: `import { createSignal } from 'solid-js'
import { Upload, toast, type UploadFileItem } from 'ew-solid-ui'

const [files, setFiles] = createSignal<UploadFileItem[]>([
  { uid: 'a', name: 'cover.png', status: 'done', percent: 100 },
  { uid: 'b', name: 'draft.pdf', status: 'error', error: 'Unsupported format' },
])

<Upload
  multiple
  files={files()}
  onChange={setFiles}
  onRemove={file => toast.info(\`Removed \${file.name}\`)}
/>`,
      },
      {
        title: { zh: '进度与取消', en: 'Progress and cancellation' },
        desc: {
          zh: 'customRequest 的第二个参数提供 onProgress 与 signal：进度同步到列表项与内置进度条，移除文件或卸载组件时会 abort。',
          en: 'The second customRequest argument exposes onProgress and signal: progress syncs to the item and built-in bar, and removing a file or unmounting aborts the request.',
        },
        since: '0.0.13',
        demo: () => <UploadProgressDemo />,
        code: `import { Upload } from 'ew-solid-ui'

<Upload
  multiple
  customRequest={(_file, { onProgress, signal }) =>
    new Promise<void>((resolve, reject) => {
      let percent = 0
      const timer = setInterval(() => {
        percent = Math.min(100, percent + 20)
        onProgress(percent)
        if (percent < 100) return
        clearInterval(timer)
        resolve()
      }, 200)
      signal.addEventListener('abort', () => {
        clearInterval(timer)
        reject(new Error('aborted'))
      })
    })
  }
/>`,
      },
      {
        title: { zh: 'headless 与自定义触发区', en: 'Headless and custom trigger' },
        desc: {
          zh: 'headless 只保留隐藏 input 与选择 / 校验 / 上传逻辑，用 ref 拿到的 open() 触发选择；受控 files 时 maxCount 只统计组件自身列表。',
          en: 'headless keeps only the hidden input and the pick / validate / upload logic; the ref exposes open(). With controlled files, maxCount only counts this list.',
        },
        since: '0.0.13',
        demo: () => <UploadHeadlessDemo />,
        code: `import { Button, Upload, type UploadRef } from 'ew-solid-ui'

const [api, setApi] = createSignal<UploadRef>()
const [files, setFiles] = createSignal<UploadFileItem[]>([])

<Upload
  headless
  multiple
  accept="image/*"
  files={files()}
  onChange={setFiles}
  ref={value => setApi(() => value)}
  customRequest={() => new Promise<void>(resolve => setTimeout(resolve, 600))}
/>

<Button onClick={() => api()?.open()}>Choose cover images</Button>`,
      },
    ],
    props: [
      { name: 'files / defaultFiles', type: 'UploadFileItem[]', desc: { zh: '受控 / 默认文件列表；受控时 maxCount 只统计组件自身列表', en: 'Controlled / default files; with controlled files, maxCount only counts this list' } },
      { name: 'customRequest', type: '(file, { onProgress, signal }) => Promise<string | void> | void', desc: { zh: '自定义上传，可上报进度与响应取消', en: 'Custom request with progress and cancellation' } },
      { name: 'beforeUpload', type: '(file: File) => boolean | Promise<boolean>', desc: { zh: '上传前校验', en: 'Before upload' } },
      { name: 'drag', type: 'boolean', default: 'false', desc: { zh: '拖拽区', en: 'Drag zone' } },
      { name: 'showFileList', type: 'boolean', default: 'true', desc: { zh: '是否渲染内置列表', en: 'Render the built-in list' } },
      { name: 'trigger / headless / ref', type: 'JSX.Element / boolean / (api) => void', desc: { zh: '自定义触发区、headless 模式与 open() 入口', en: 'Custom trigger, headless mode and the open() entry' } },
      { name: 'accept / multiple / maxCount', type: 'string / boolean / number', desc: { zh: '文件约束', en: 'File constraints' } },
      { name: 'onChange / onRemove', type: '(files) => void', desc: { zh: '列表变化 / 移除', en: 'Change / remove' } },
    ],
  },
  {
    id: 'tree',
    group: 'form',
    name: { zh: 'Tree 树形控件', en: 'Tree' },
    desc: {
      zh: '展开 / 选中 / 复选，父子联动与半选态，支持键盘与图标。',
      en: 'Expand / select / check with parent-child linkage, indeterminate, keyboard and icons.',
    },
    demo: () => <TreeDemo />,
    code: `import { Tree } from 'ew-solid-ui'

<Tree
  checkable
  defaultExpandedKeys={['root']}
  selectedKeys={selected()}
  onSelect={setSelected}
  data={[
    { key: 'root', title: 'Product docs', children: [
      { key: 'child-1', title: 'Quick start' },
      { key: 'child-2', title: 'Component guide' },
    ] },
  ]}
/>`,
    demos: [
      {
        title: { zh: '禁用节点与选中回显', en: 'Disabled node and selection' },
        desc: {
          zh: 'TreeNode 的 disabled 让节点不可选中，选中结果通过 onSelect 回写。',
          en: 'TreeNode.disabled makes a node unselectable; onSelect writes the selection back.',
        },
        demo: () => <TreeDisabledDemo />,
        code: `import { createSignal } from 'solid-js'
import { Text, Tree } from 'ew-solid-ui'

const [selected, setSelected] = createSignal(['child-1'])

<Tree
  defaultExpandedKeys={['root']}
  selectedKeys={selected()}
  onSelect={setSelected}
  data={treeData}
/>
<Text type="secondary">Selected: {selected()[0] ?? 'none'}</Text>`,
      },
      {
        title: { zh: '受控复选', en: 'Controlled checkable' },
        desc: {
          zh: 'checkedKeys 受控时，父子联动结果仍由组件计算后回调，可直接配合外部按钮清空。',
          en: 'With controlled checkedKeys the linkage result is emitted; an external button can clear it.',
        },
        demo: () => <TreeCheckedDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Tree } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(['child-1'])

<Tree
  checkable
  checkedKeys={checked()}
  onCheck={setChecked}
  defaultExpandedKeys={['root', 'child-2']}
  data={treeData}
/>
<Button size="sm" onClick={() => setChecked([])}>Clear</Button>`,
      },
    ],
    props: [
      { name: 'data', type: 'TreeNode[]', desc: { zh: '树数据', en: 'Tree data' } },
      { name: 'selectedKeys / defaultSelectedKeys', type: 'string[]', desc: { zh: '选中项', en: 'Selected keys' } },
      { name: 'defaultExpandedKeys', type: 'string[]', desc: { zh: '默认展开', en: 'Default expanded' } },
      { name: 'checkable', type: 'boolean', default: 'false', desc: { zh: '复选模式', en: 'Checkable' } },
      { name: 'checkedKeys', type: 'string[]', desc: { zh: '受控复选', en: 'Controlled checked keys' } },
      { name: 'onSelect / onCheck', type: '(keys: string[]) => void', desc: { zh: '选中 / 复选回调', en: 'Select / check handler' } },
    ],
  },
  {
    id: 'cascader',
    group: 'form',
    name: { zh: 'Cascader 级联选择', en: 'Cascader' },
    desc: {
      zh: '多列逐级选择，选中叶子提交，支持清空与禁用项。',
      en: 'Multi-column cascading selection with clear and disabled options.',
    },
    demo: () => <CascaderDemo />,
    code: `import { Cascader } from 'ew-solid-ui'

<Cascader
  clearable
  value={value()}
  onChange={setValue}
  options={[
    { value: 'zhejiang', label: 'Zhejiang', children: [
      { value: 'hangzhou', label: 'Hangzhou' },
    ] },
  ]}
/>`,
    demos: [
      {
        title: { zh: '禁用项与占位', en: 'Disabled option and placeholder' },
        desc: {
          zh: 'disabled 选项无法展开；组件禁用时只读展示当前路径。',
          en: 'A disabled option cannot expand; a disabled picker shows the current path read-only.',
        },
        demo: () => <CascaderDisabledDemo />,
        code: `import { Cascader } from 'ew-solid-ui'

<Cascader options={options} placeholder="Select a city" />
<Cascader options={options} value={['east', 'hangzhou']} disabled />`,
      },
      {
        title: { zh: '三级路径回显', en: 'Three-level path' },
        desc: {
          zh: 'value 是从根到叶的完整路径数组，清空后变为空数组。',
          en: 'value is the full root-to-leaf path; clearing yields an empty array.',
        },
        demo: () => <CascaderPathDemo />,
        code: `import { createSignal } from 'solid-js'
import { Cascader } from 'ew-solid-ui'

const [value, setValue] = createSignal(['south', 'guangdong', 'shenzhen'])

<Cascader clearable value={value()} onChange={setValue} options={options} />
<div class="doc-note">Path: {value().join(' / ') || 'not selected'}</div>`,
      },
    ],
    props: [
      { name: 'options', type: 'CascaderOption[]', desc: { zh: '级联数据', en: 'Options' } },
      { name: 'value', type: 'string[]', desc: { zh: '受控路径', en: 'Value path' } },
      { name: 'onChange', type: '(value: string[]) => void', desc: { zh: '选择回调', en: 'Change handler' } },
      { name: 'placeholder', type: 'string', desc: { zh: '占位文案', en: 'Placeholder' } },
      { name: 'clearable / disabled', type: 'boolean', desc: { zh: '清空 / 禁用', en: 'Clearable / disabled' } },
      {
        name: 'appendTo',
        type: 'HTMLElement | string | false',
        default: 'document.body',
        desc: {
          zh: '面板挂载节点，默认挂到 body 以避免被 overflow: hidden 的祖先裁剪；传 false 回到就地定位（0.0.14-beta.20 起生效）',
          en: 'Panel mount target, body by default so overflow: hidden ancestors cannot clip it; pass false for in-place positioning (since 0.0.14-beta.20)',
        },
      },
    ],
  },
  {
    id: 'form',
    group: 'form',
    name: { zh: 'Form 表单', en: 'Form' },
    desc: {
      zh: 'createForm 管理值与校验，Form 提供布局上下文与提交拦截，FormItem 负责标签与错误展示；FormItem 传 name 后，内部受控组件自动读写表单值，不必再手写 value 与 onChange。',
      en: 'createForm manages values and validation; Form provides layout context and submit interception; FormItem renders label and errors. With a name, the controls inside read and write through the form automatically, so no hand-written value / onChange is needed.',
    },
    demo: () => <FormDemo />,
    code: `import { Button, Form, FormItem, InputField, createForm } from 'ew-solid-ui'

const form = createForm({
  initialValues: { title: '' },
  rules: {
    title: [{ required: true, message: 'Please enter a title' }, { min: 3 }],
  },
  onSubmit: values => console.log(values),
})

<Form form={form} labelWidth="72px">
  <FormItem label="Title" name="title" required>
    <InputField
      value={String(form.values().title ?? '')}
      onInput={value => form.setField('title', value)}
      onBlur={() => form.validateField('title')}
    />
  </FormItem>
  <Button variant="primary" onClick={() => form.submit()}>Submit</Button>
</Form>`,
    demos: [
      {
        title: { zh: '行内布局', en: 'Inline layout' },
        since: '0.0.14',
        desc: {
          zh: 'layout="inline" 让多个表单项排成一行并按需换行。容器变窄时整项换行，控件保持自己的宽度，不再被 flex 压扁；labelWidth 只控制标签宽度，表单项总宽 = 标签宽 + 控件宽。',
          en: 'layout="inline" lays items out on one row and wraps as needed. When the container narrows, an item wraps as a whole so the control keeps its width instead of being squeezed; labelWidth only sets the label width, and the item width is the label plus the control.',
        },
        demo: () => <FormInlineDemo />,
        code: `import { Button, Form, FormItem, InputField, Select, createForm } from 'ew-solid-ui'

const form = createForm({ initialValues: { keyword: '', host: '', owner: '' } })

<Form form={form} layout="inline" labelWidth="64px">
  <FormItem name="keyword" label="Keyword">
    <InputField placeholder="Search by name" />
  </FormItem>
  <FormItem name="host" label="Host">
    <Select options={hosts} placeholder="Pick a host" />
  </FormItem>
  <FormItem name="owner" label="Owner">
    <InputField placeholder="Assignee" />
  </FormItem>
  <Button variant="primary">Query</Button>
</Form>`,
      },
      {
        title: { zh: '纵向布局', en: 'Vertical layout' },
        desc: {
          zh: 'layout="vertical" 让标签位于控件上方，适合窄容器与移动端；extra 用于补充说明。',
          en: 'layout="vertical" stacks labels above controls — good for narrow containers; extra adds notes.',
        },
        demo: () => <FormVerticalDemo />,
        code: `import {
  Button, Form, FormItem, InputField, RadioGroup, TextareaField, createForm, toast,
} from 'ew-solid-ui'

const form = createForm({
  initialValues: { name: '', role: 'developer', bio: '' },
  rules: { name: [{ required: true, message: 'Please enter your name' }] },
  onSubmit: () => toast.success('Saved'),
})

<Form form={form} layout="vertical">
  <FormItem label="Name" name="name" required help="Shown on your profile">
    <InputField
      value={String(form.values().name ?? '')}
      onInput={value => form.setField('name', value)}
      onBlur={() => void form.validateField('name')}
    />
  </FormItem>
  <FormItem label="Role" name="role">
    <RadioGroup
      value={String(form.values().role ?? '')}
      onChange={value => form.setField('role', String(value))}
      options={[{ label: 'Developer', value: 'developer' }, { label: 'Designer', value: 'designer' }]}
    />
  </FormItem>
  <FormItem label="Bio" name="bio" extra="Up to 80 characters, shown on the profile card">
    <TextareaField
      rows={3}
      maxLength={80}
      value={String(form.values().bio ?? '')}
      onInput={value => form.setField('bio', value)}
    />
  </FormItem>
  <FormItem>
    <Button variant="primary" onClick={() => form.submit()}>Save</Button>
  </FormItem>
</Form>`,
      },
      {
        title: { zh: '规则组合与提交状态', en: 'Rule composition and submitting' },
        desc: {
          zh: 'type: "url" 与自定义 validator 可叠加；提交期间用 submitting() 禁用按钮。',
          en: 'type: "url" stacks with a custom validator; use submitting() to disable the button while running.',
        },
        demo: () => <FormRulesDemo />,
        code: `const form = createForm({
  initialValues: { site: '', age: '' },
  rules: {
    site: [{ required: true, message: 'Please enter a URL' }, { type: 'url', message: 'Must start with http(s)://' }],
    age: [
      { required: true, message: 'Please enter your age' },
      { type: 'number', message: 'Please enter a number' },
      { validator: value => (Number(value) < 18 ? 'Must be at least 18 years old' : undefined) },
    ],
  },
  onSubmit: () => toast.success('Validation passed, submitted'),
})

<Button variant="primary" disabled={form.submitting()} onClick={() => form.submit()}>
  {form.submitting() ? 'Validating' : 'Submit'}
</Button>
<Button onClick={() => form.reset()}>Reset</Button>`,
      },
      {
        title: { zh: 'FormItem 与非 Input 控件', en: 'FormItem with non-input controls' },
        since: '0.0.13',
        desc: {
          zh: 'Select / DatePicker / Checkbox 等控件会复用 FormItem 生成的 controlId，点击标签即可聚焦或打开控件；也可显式传 id 覆盖。',
          en: 'Select, DatePicker, Checkbox and friends reuse the FormItem controlId, so clicking the label focuses or opens the control; pass id explicitly to override.',
        },
        demo: () => <FormA11yDemo />,
        code: `import { Checkbox, DatePicker, Form, FormItem, Select, createForm } from 'ew-solid-ui'

const form = createForm({ initialValues: { scope: 'public', date: '', agree: false } })

<Form form={form}>
  <FormItem label="Visibility">
    <Select
      value={String(form.values().scope ?? '')}
      options={options}
      onSelect={value => form.setField('scope', value)}
    />
  </FormItem>
  <FormItem label="Publish date">
    <DatePicker
      value={String(form.values().date ?? '')}
      onSelect={value => form.setField('date', value)}
    />
  </FormItem>
  <FormItem label="Agreement">
    <Checkbox
      checked={!!form.values().agree}
      label="I have read the terms"
      onChange={value => form.setField('agree', value)}
    />
  </FormItem>
</Form>`,
      },
      {
        title: { zh: '标签行右侧插槽', en: 'Label row slot' },
        since: '0.0.13',
        desc: {
          zh: 'labelExtra 与 label 同行渲染，适合「朗读」「复制」这类操作；label 也支持 JSX，但交互按钮建议放 labelExtra，避免点击通过 label 传导到控件。',
          en: 'labelExtra shares the label line for actions such as read-aloud or copy; label also accepts JSX, but interactive buttons belong in labelExtra so clicks do not reach the control through the label.',
        },
        demo: () => <FormLabelExtraDemo />,
        code: `import { Button, Form, FormItem, Icon, TextareaField, createForm } from 'ew-solid-ui'

const form = createForm({ initialValues: { body: '' } })

<Form form={form} labelWidth="160px">
  <FormItem
    label="Body"
    labelExtra={
      <Button size="sm" variant="ghost">
        <Icon name="volume" size="sm" />
        Read aloud
      </Button>
    }
    name="body"
  >
    <TextareaField
      rows={3}
      value={String(form.values().body ?? '')}
      onInput={value => form.setField('body', value)}
    />
  </FormItem>
</Form>`,
      },
      {
        title: { zh: '字段自动绑定', en: 'Automatic field binding' },
        since: '0.0.13',
        desc: {
          zh: 'FormItem 传了 name 后，InputField / TextareaField / Select / Checkbox / Switch / RadioGroup / Slider / NumberInput 自动从表单读写值，不用再手写 value 与 onChange；失焦会触发该字段校验。显式传入 value / checked 时由调用方接管，不再写回表单，避免组合组件内部控件覆盖字段。',
          en: 'Once a FormItem has a name, InputField / TextareaField / Select / Checkbox / Switch / RadioGroup / Slider / NumberInput read and write through the form with no hand-written value / onChange, and blur validates the field. An explicit value / checked hands ownership back to the caller and stops form writes, so inner controls of composite components cannot overwrite the field.',
        },
        demo: () => <FormAutoBindDemo />,
        code: `import { Button, Checkbox, Form, FormItem, InputField, RadioGroup, Slider, Switch, createForm } from 'ew-solid-ui'

const form = createForm({
  initialValues: { name: '', role: 'developer', agree: false, notify: true, score: 3 },
  rules: { name: [{ required: true, message: 'Please enter your name' }] },
  onSubmit: values => console.log(values),
})

<Form form={form} layout="vertical">
  <FormItem label="Name" name="name" required>
    <InputField placeholder="Please enter your name" />
  </FormItem>
  <FormItem label="Role" name="role">
    <RadioGroup options={[{ label: 'Developer', value: 'developer' }, { label: 'Designer', value: 'designer' }]} />
  </FormItem>
  <FormItem label="Agreement" name="agree">
    <Checkbox label="I have read the terms" />
  </FormItem>
  <FormItem label="Notifications" name="notify">
    <Switch />
  </FormItem>
  <FormItem label="Score" name="score">
    <Slider min={0} max={10} showValue ariaLabel="Score" />
  </FormItem>
  <FormItem>
    <Button variant="primary" onClick={() => form.submit()}>Submit</Button>
  </FormItem>
</Form>`,
      },
    ],
    props: [
      { name: 'form', type: 'FormInstance', desc: { zh: 'createForm 返回值', en: 'Returned by createForm' } },
      { name: 'FormItem.label / labelExtra', type: 'string | JSX.Element / JSX.Element', desc: { zh: '标签文案（支持 JSX）与标签行右侧插槽', en: 'Label copy (JSX allowed) and the slot on the right of the label row' } },
      { name: 'FormItem.name', type: 'string', desc: { zh: '字段名；提供后内部受控组件自动绑定值与校验，同时决定错误文案来源', en: 'Field name; controls inside bind their value and validation automatically, and it selects the error copy' } },
      { name: 'layout', type: "'horizontal' | 'vertical' | 'inline'", default: "'horizontal'", desc: { zh: '布局', en: 'Layout' } },
      { name: 'labelWidth', type: 'string', desc: { zh: '标签宽度（horizontal / inline 生效）。注意它只决定标签那一部分：表单项总宽 = 标签宽 + 控件宽，行内布局下整项不收缩、空间不足时换行（0.0.14-beta.12）', en: 'Label width (horizontal and inline). It only sets the label part: an item is as wide as label plus control, and inline items never shrink — they wrap instead (0.0.14-beta.12)' } },
      { name: 'colon', type: 'boolean', default: 'true', desc: { zh: '标签冒号', en: 'Label colon' } },
      { name: 'disabled', type: 'boolean', desc: { zh: '统一禁用', en: 'Disabled context' } },
      { name: 'rules', type: 'Record<string, FormRule[]>', desc: { zh: 'createForm 配置：required / min / max / type / pattern / validator', en: 'createForm rules' } },
      { name: 'createForm<T>(config)', type: 'FormInstance<T>', desc: { zh: '泛型随 initialValues 推断：values() 与 field(name) 直接带出字段类型，未声明的字段名会报错（0.0.13 起）', en: 'The generic is inferred from initialValues, so values() and field(name) carry the field types and unknown names fail to compile (since 0.0.13)' } },
    ],
  },
  {
    id: 'radio',
    group: 'form',
    name: { zh: 'Radio 单选框', en: 'Radio' },
    desc: {
      zh: 'Radio + RadioGroup，支持选项数组或子元素、横向/纵向与禁用态。',
      en: 'Radio and RadioGroup with options or children, horizontal / vertical and disabled.',
    },
    demo: () => <RadioDemo />,
    code: `import { Radio, RadioGroup } from 'ew-solid-ui'

<RadioGroup value={value()} onChange={setValue} options={[{ label: 'Public', value: 'public' }]} />

<RadioGroup direction="vertical" value={value()} onChange={setValue}>
  <Radio value="public">Public</Radio>
  <Radio value="draft">Draft</Radio>
</RadioGroup>`,
    demos: [
      {
        title: { zh: '数字值与禁用项', en: 'Number values and disabled option' },
        desc: {
          zh: 'RadioValue 支持 string | number；选项对象上的 disabled 只禁用单项。',
          en: 'RadioValue accepts string | number; a per-option disabled only disables that item.',
        },
        demo: () => <RadioNumberDemo />,
        code: `import { createSignal } from 'solid-js'
import { RadioGroup } from 'ew-solid-ui'

const [value, setValue] = createSignal<string | number>(2)

<RadioGroup
  value={value()}
  onChange={setValue}
  options={[
    { label: '1 person', value: 1 },
    { label: '2 people', value: 2 },
    { label: '3 people', value: 3 },
    { label: '4+ (contact support)', value: 4, disabled: true },
  ]}
/>`,
      },
      {
        title: { zh: 'name 隔离的多组单选', en: 'Isolated radio groups' },
        desc: {
          zh: '多个 RadioGroup 各自维护 value；显式 name 可避免原生 radio 互相抢占。',
          en: 'Each RadioGroup keeps its own value; an explicit name prevents native radios from clashing.',
        },
        demo: () => <RadioGroupScopeDemo />,
        code: `import { createSignal } from 'solid-js'
import { RadioGroup } from 'ew-solid-ui'

const [size, setSize] = createSignal<string | number>('md')
const [tone, setTone] = createSignal<string | number>('warm')

<RadioGroup
  name="doc-size"
  value={size()}
  onChange={setSize}
  options={[{ label: 'Small', value: 'sm' }, { label: 'Medium', value: 'md' }, { label: 'Large', value: 'lg' }]}
/>
<RadioGroup
  name="doc-tone"
  value={tone()}
  onChange={setTone}
  options={[{ label: 'Warm', value: 'warm' }, { label: 'Cool', value: 'cool' }]}
/>`,
      },
    ],
    props: [
      { name: 'options', type: '(RadioOption | string | number)[]', desc: { zh: '选项列表', en: 'Options' } },
      { name: 'value / onChange', type: 'string | number / (v) => void', desc: { zh: '受控值', en: 'Controlled value' } },
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", desc: { zh: '排列方向', en: 'Direction' } },
      { name: 'disabled', type: 'boolean', desc: { zh: '禁用整组', en: 'Disable group' } },
      {
        name: 'Radio 的 id / name',
        type: 'string / string',
        desc: {
          zh: '透传到原生 input；id 未传时复用 FormItemContext，name 缺省复用 RadioGroup 的 name',
          en: 'Forwarded to the native input; id falls back to the FormItemContext and name to the RadioGroup name',
        },
      },
    ],
  },
  {
    id: 'switch',
    group: 'form',
    name: { zh: 'Switch 开关', en: 'Switch' },
    desc: {
      zh: 'role=switch 的开关，支持尺寸、加载态与开关文案。',
      en: 'role=switch toggle with sizes, loading state and labels.',
    },
    demo: () => <SwitchDemo />,
    code: `import { Switch } from 'ew-solid-ui'

<Switch aria-label="Notifications" checked={checked()} onChange={setChecked} checkedText="On" uncheckedText="Off" />
<Switch aria-label="Compact notifications" size="sm" checked={checked()} onChange={setChecked} />
<Switch aria-label="Disabled switch" loading checked />`,
    demos: [
      {
        title: { zh: '尺寸与开关文案', en: 'Sizes and labels' },
        desc: {
          zh: 'size 支持 sm / md / lg，checkedText 与 uncheckedText 可分别展示开 / 关文案。',
          en: 'size takes sm / md / lg, and checkedText / uncheckedText render the on / off labels.',
        },
        demo: () => <SwitchSizeDemo />,
        code: `import { createSignal } from 'solid-js'
import { Switch } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(false)

<Switch aria-label="Small switch" size="sm" checked={checked()} onChange={setChecked} uncheckedText="Off" checkedText="On" />
<Switch aria-label="Default switch" checked={checked()} onChange={setChecked} uncheckedText="Off" checkedText="On" />
<Switch aria-label="Large switch" size="lg" checked={checked()} onChange={setChecked} />`,
      },
      {
        title: { zh: '加载态', en: 'Loading state' },
        desc: {
          zh: 'loading 期间开关不可点击并展示 spinner，适合异步写入场景。',
          en: 'While loading the switch is not clickable and shows a spinner — good for async writes.',
        },
        demo: () => <SwitchLoadingDemo />,
        code: `import { createSignal } from 'solid-js'
import { Switch } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(false)
const [loading, setLoading] = createSignal(false)

const toggle = (next: boolean) => {
  setLoading(true)
  setTimeout(() => {
    setChecked(next)
    setLoading(false)
  }, 800)
}

<Switch aria-label="Sync switch" checked={checked()} loading={loading()} onChange={toggle} checkedText="Synced" />
<Switch aria-label="Loading switch" loading checked />`,
      },
      {
        title: { zh: '整行可点与可访问名称', en: 'Clickable label and accessible name' },
        since: '0.0.12',
        desc: {
          zh: 'label 会把整行包进 <label>，点文字也能切换；字符串 label 同时作为开关的可访问名称，复杂节点用 aria-label 指定。',
          en: 'label wraps the row in a <label> so clicking the text toggles it; a string label doubles as the accessible name, while rich content uses aria-label.',
        },
        demo: () => <SwitchLabelDemo />,
        code: `import { createSignal } from 'solid-js'
import { Switch } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(true)

<Switch label="Night mode" checked={checked()} onChange={setChecked} />
<Switch label={<Icon name="moon" />} aria-label="Night mode" checked={checked()} onChange={setChecked} />`,
      },
      {
        title: { zh: '表单提交', en: 'Form submission' },
        since: '0.0.12',
        desc: {
          zh: '传 name / value 后开关自身的原生 checkbox 会参与提交，配合原生 form 或 Form 组件都能直接拿到值；disabled 时不参与提交。',
          en: 'With name / value the native checkbox inside the switch submits itself, so native forms and the Form component both read it; a disabled switch is left out.',
        },
        demo: () => <SwitchFormDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Switch } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(true)

<form onSubmit={event => {
  event.preventDefault()
  const value = new FormData(event.currentTarget).get('notify')
}}>
  <Switch name="notify" value="on" label="Email notifications" checked={checked()} onChange={setChecked} />
  <Button type="submit" size="sm">Submit</Button>
</form>`,
      },
    ],
    props: [
      { name: 'checked', type: 'boolean', desc: { zh: '受控状态', en: 'Controlled state' } },
      { name: 'onChange', type: '(checked: boolean) => void', desc: { zh: '变化回调', en: 'Change handler' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'loading / disabled', type: 'boolean', desc: { zh: '加载 / 禁用', en: 'Loading / disabled' } },
      { name: 'checkedText / uncheckedText', type: 'string', desc: { zh: '开关文案', en: 'Labels' } },
      { name: 'name / value / required', type: 'string / string / boolean', desc: { zh: '表单字段名、提交值与必填标记，由开关自身的原生 checkbox 承载', en: 'Form field name, submitted value and required flag, carried by the switch native checkbox' } },
      { name: 'label', type: 'JSX.Element', desc: { zh: '整行包进 <label>，点文字也能切换；字符串同时作为可访问名称', en: 'Wraps the row in a <label> so clicking the text toggles it; a string also becomes the accessible name' } },
      { name: 'aria-label / id', type: 'string', desc: { zh: 'label 为复杂节点时的可访问名称，以及原生 checkbox 的 id（未传时复用 FormItemContext）', en: 'Accessible name for rich labels, plus the native checkbox id (falls back to the FormItemContext)' } },
    ],
  },
  {
    id: 'slider',
    group: 'form',
    name: { zh: 'Slider 滑块', en: 'Slider' },
    desc: {
      zh: '原生 range 承载交互，轨道用渐变显示进度，支持步长与拖动结束回调。',
      en: 'Native range input with gradient track, step and after-change callback.',
    },
    demo: () => <SliderDemo />,
    code: `import { Slider } from 'ew-solid-ui'

<Slider value={value()} onChange={setValue} showValue ariaLabel="Volume" />
<Slider value={value()} onChange={setValue} min={0} max={10} step={0.5} ariaLabel="Score" />
<Slider
  value={ratio()}
  onChange={setRatio}
  min={0}
  max={1}
  step={0.05}
  showValue
  ariaLabel="Progress"
  formatValue={value => \`\${Math.round(value * 100)}%\`}
/>`,
    demos: [
      {
        title: { zh: '步长与拖动结束', en: 'Step and after-change' },
        desc: {
          zh: 'onChange 在拖动过程中持续触发，onAfterChange 在松手 / 按键结束时触发。',
          en: 'onChange fires while dragging; onAfterChange fires on pointerup / keyup.',
        },
        demo: () => <SliderStepDemo />,
        code: `import { createSignal } from 'solid-js'
import { Slider } from 'ew-solid-ui'

const [value, setValue] = createSignal(30)
const [committed, setCommitted] = createSignal(30)

<Slider
  value={value()}
  step={10}
  showValue
  onChange={setValue}
  onAfterChange={setCommitted}
  ariaLabel="Step slider"
/>`,
      },
      {
        title: { zh: '自定义范围与禁用', en: 'Custom range and disabled' },
        desc: {
          zh: '通过 min / max 定义区间（示例为 16–32 ℃），disabled 只读展示当前进度。',
          en: 'min / max define the range (16–32 ℃ here); disabled renders the progress read-only.',
        },
        demo: () => <SliderRangeDemo />,
        code: `import { createSignal } from 'solid-js'
import { Slider } from 'ew-solid-ui'

const [temp, setTemp] = createSignal(24)

<Slider
  value={temp()}
  min={16}
  max={32}
  step={0.5}
  showValue
  onChange={setTemp}
  ariaLabel="Temperature"
/>
<Slider value={temp()} min={16} max={32} step={0.5} disabled ariaLabel="Temperature (disabled)" />`,
      },
    ],
    props: [
      { name: 'value', type: 'number', desc: { zh: '受控值', en: 'Value' } },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', desc: { zh: '范围与步长', en: 'Range and step' } },
      { name: 'showValue', type: 'boolean', default: 'false', desc: { zh: '显示当前值', en: 'Show value' } },
      {
        name: 'formatValue',
        type: '(value: number) => string',
        desc: {
          zh: '读数格式化（0.0.13 新增）：右侧显示值与 aria-valuetext 都走这里，可修掉 0.1 + 0.2 这类浮点尾巴或拼百分比后缀',
          en: 'Readout formatter (added in 0.0.13) for both the displayed value and aria-valuetext, handy for float noise such as 0.1 + 0.2 or a percent suffix',
        },
      },
      {
        name: 'id',
        type: 'string',
        desc: {
          zh: '内部 range 的 id，外层读数可用 for 关联；缺省自动生成',
          en: 'Id of the inner range so an external output can link it with for; generated when omitted',
        },
      },
      { name: 'onChange / onAfterChange', type: '(v: number) => void', desc: { zh: '变化 / 拖动结束', en: 'Change / after change' } },
      { name: 'ariaLabel', type: 'string', desc: { zh: '无可见文字时的可访问名称；放在 FormItem 内由 label 自动命名，其余场景缺失时开发期告警（0.0.13 起）', en: 'Accessible name when no visible label is present; inside a FormItem the label names it, elsewhere a dev warning is emitted (since 0.0.13)' } },
    ],
  },
  {
    id: 'slider-pro',
    group: 'form',
    name: { zh: 'SliderPro 滑动输入条', en: 'SliderPro' },
    desc: {
      zh: '按 antd Slider 的结构自定义实现：双滑块、多节点、刻度、Tooltip、垂直与键盘操作。',
      en: 'Custom slider built like antd Slider: range, multiple handles, marks, tooltip, vertical and keyboard.',
    },
    demo: () => <SliderProDemo />,
    code: `import { SliderPro } from 'ew-solid-ui'

<SliderPro value={value()} onChange={setValue} />
<SliderPro range value={range()} onChange={setRange} />
<SliderPro range={{ draggableTrack: true }} value={range()} marks={{ 0: '0', 50: '50', 100: '100' }} />`,
    demos: [
      {
        title: { zh: '刻度与可选值', en: 'Marks and allowed values' },
        desc: {
          zh: 'marks 标注刻度，dots 按 step 显示圆点；step=null 时可选值只有 marks、min 与 max。',
          en: 'marks label the scale and dots renders step points; step=null restricts values to marks, min and max.',
        },
        demo: () => <SliderProMarksDemo />,
        code: `import { SliderPro } from 'ew-solid-ui'

const marks = { 0: '0°C', 26: '26°C', 37: '37°C', 100: '100°C' }

<SliderPro value={value()} step={10} dots marks={marks} onChange={setValue} />
<SliderPro value={fixed()} step={null} marks={marks} onChange={setFixed} />`,
      },
      {
        title: { zh: '自定义 Tooltip', en: 'Custom tooltip' },
        desc: {
          zh: 'tooltip.formatter 决定浮层内容，open 控制常显 / 常隐，formatter 返回 null 直接隐藏。',
          en: 'tooltip.formatter formats the bubble, open forces it on or off, returning null hides it.',
        },
        demo: () => <SliderProTooltipDemo />,
        code: `import { SliderPro } from 'ew-solid-ui'

<SliderPro value={value()} tooltip={{ formatter: current => \`\${current}%\` }} onChange={setValue} />
<SliderPro value={value()} tooltip={{ open: false }} onChange={setValue} />
<SliderPro range defaultValue={[20, 60]} tooltip={{ open: true, formatter: current => \`¥\${current}\` }} />`,
      },
      {
        title: { zh: '垂直与反向', en: 'Vertical and reverse' },
        desc: {
          zh: 'orientation="vertical" 开启垂直模式（需要外层给定高度），reverse 反转坐标轴。',
          en: 'orientation="vertical" enables the vertical axis (give the parent a height), reverse flips the axis.',
        },
        demo: () => <SliderProVerticalDemo />,
        code: `import { SliderPro } from 'ew-solid-ui'

<div style={{ display: 'flex', gap: '48px', height: '180px' }}>
  <SliderPro orientation="vertical" range value={range()} onChange={setRange} />
  <SliderPro orientation="vertical" reverse value={single()} onChange={setSingle} />
</div>`,
      },
      {
        title: { zh: '区间整体拖动', en: 'Draggable track' },
        desc: {
          zh: 'range.draggableTrack 让已选区整体平移；included={false} 表示刻度之间为并列关系。',
          en: 'range.draggableTrack moves the selected interval as a whole; included={false} keeps marks in parallel.',
        },
        demo: () => <SliderProTrackDemo />,
        code: `import { SliderPro } from 'ew-solid-ui'

<SliderPro range={{ draggableTrack: true }} value={range()} marks={marks} onChange={setRange} />
<SliderPro range={{ draggableTrack: true }} included={false} value={range()} marks={marks} />`,
      },
    ],
    props: [
      { name: 'value / defaultValue', type: 'number | number[]', default: 'min | [min, min]', desc: { zh: '受控 / 初始值，range 模式使用数组', en: 'Controlled / initial value, array in range mode' } },
      { name: 'min / max / step', type: 'number / number / number | null', default: '0 / 100 / 1', desc: { zh: '范围与步长，step=null 时只取 marks、min、max', en: 'Range and step; null restricts values to marks, min and max' } },
      { name: 'range', type: 'boolean | { draggableTrack }', default: 'false', desc: { zh: '双滑块 / 多节点模式，可整段拖动', en: 'Range or multi-handle mode, optionally draggable as a whole' } },
      { name: 'orientation / vertical', type: "'horizontal' | 'vertical' / boolean", default: "'horizontal'", desc: { zh: '排列方向，orientation 优先于 vertical', en: 'Axis direction; orientation wins over vertical' } },
      { name: 'reverse / included / dots', type: 'boolean', default: 'false / true / false', desc: { zh: '反向坐标轴 / 包含区间 / 步长圆点', en: 'Reversed axis / included interval / step dots' } },
      { name: 'marks', type: 'Record<number, JSX.Element | string | { label, style }>', desc: { zh: '刻度标记，键需落在 [min, max]', en: 'Scale marks, keys must be within [min, max]' } },
      { name: 'tooltip', type: '{ open?, placement?, formatter? }', desc: { zh: '浮层常显 / 位置 / 内容格式化，formatter 返回 null 隐藏', en: 'Tooltip open state / placement / formatter; null hides it' } },
      { name: 'disabled / keyboard', type: 'boolean', default: 'false / true', desc: { zh: '禁用 / 键盘操作', en: 'Disabled / keyboard support' } },
      { name: 'classNames / styles', type: 'Record<Slot, string | CSSProperties> | (info) => Record<Slot, ...>', desc: { zh: '语义化结构（root / rail / track / tracks / handle）样式', en: 'Semantic slot (root / rail / track / tracks / handle) classes and styles' } },
      { name: 'onChange / onChangeComplete', type: '(value: number | number[]) => void', desc: { zh: '值变化 / 拖动、按键结束', en: 'Value change / drag or key end' } },
    ],
  },
  {
    id: 'rate',
    group: 'form',
    name: { zh: 'Rate 评分', en: 'Rate' },
    desc: {
      zh: '固定数量星星，支持半星、再次点击清零与键盘操作；评分组有可访问名称，星星名称带单位，小数分值由读屏专用文本读出。',
      en: 'Fixed star count with half stars, clear-on-click and keyboard support; the group has an accessible name, star names carry the unit, and fractional scores are read from screen-reader-only text.',
    },
    demo: () => <RateDemo />,
    code: `import { Rate } from 'ew-solid-ui'

<Rate value={score()} onChange={setScore} />
<Rate allowHalf value={4.5} />
<Rate disabled value={3} />`,
    demos: [
      {
        title: { zh: '半星与清零', en: 'Half star and clear' },
        desc: {
          zh: 'allowHalf 允许 0.5 步进；allowClear 下再次点击同一分值会清零。',
          en: 'allowHalf enables 0.5 steps; with allowClear a repeated click resets to zero.',
        },
        demo: () => <RateHalfDemo />,
        code: `import { createSignal } from 'solid-js'
import { Rate } from 'ew-solid-ui'

const [score, setScore] = createSignal(3.5)

<Rate allowHalf allowClear value={score()} onChange={setScore} />`,
      },
      {
        title: { zh: '自定义星数与只读', en: 'Custom count and read-only' },
        desc: {
          zh: 'count 控制星星数量（示例为 10 星制），disabled 展示不可编辑的评分。',
          en: 'count sets the star amount (10 here); disabled shows a read-only score.',
        },
        demo: () => <RateCountDemo />,
        code: `import { createSignal } from 'solid-js'
import { Rate } from 'ew-solid-ui'

const [score, setScore] = createSignal(7)

<Rate count={10} value={score()} onChange={setScore} />
<Rate count={10} value={score()} disabled />`,
      },
      {
        title: { zh: '自定义星星尺寸', en: 'Custom star size' },
        since: '0.0.13',
        desc: {
          zh: 'size 写入 --ew-rate-size：数字按 px 处理，也可以传 rem 等 CSS 长度，不同业务尺寸不必各写一套类。',
          en: 'size writes --ew-rate-size: numbers are treated as px and any CSS length works, so no per-size class is needed.',
        },
        demo: () => <RateSizeDemo />,
        code: `import { Rate } from 'ew-solid-ui'

<Rate size={14} value={3} />
<Rate size={22} value={4} allowHalf />
<Rate size="1.25rem" value={5} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'number / (v: number) => void', desc: { zh: '分值', en: 'Score' } },
      { name: 'count', type: 'number', default: '5', desc: { zh: '星星数量', en: 'Star count' } },
      { name: 'size', type: 'number | string', desc: { zh: '星星尺寸，数字按 px 写入 --ew-rate-size', en: 'Star size; numbers are written as px into --ew-rate-size' } },
      { name: 'ariaLabel', type: 'string', default: "'评分'", desc: { zh: '评分组的可访问名称；星星名称带单位，「1 星」，当前分值由读屏专用文本暴露', en: 'Accessible name of the group; star names include the unit ("1 Star") and the current score is exposed through screen-reader-only text' } },
      { name: 'allowHalf', type: 'boolean', default: 'false', desc: { zh: '允许半星', en: 'Allow half' } },
      { name: 'allowClear', type: 'boolean', default: 'true', desc: { zh: '再次点击清零', en: 'Clear on repeat click' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用', en: 'Disabled' } },
    ],
  },
  {
    id: 'field',
    group: 'form',
    name: { zh: 'Field 输入框', en: 'Field' },
    desc: {
      zh: 'InputField / PasswordField / TextareaField 三个输入组件，统一 label、hint、error 与尺寸。',
      en: 'InputField / PasswordField / TextareaField, sharing label, hint, error and sizing.',
    },
    demo: () => <FieldDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-color-picker/',
      label: { zh: '更多 API（@ew-color-picker/input）', en: 'More API (@ew-color-picker/input)' },
    },
    code: `import { InputField, PasswordField, TextareaField } from 'ew-solid-ui'

<InputField label="Title" placeholder="Enter a title" value={title()} onInput={setTitle} />
<InputField label="Required field" error="This field is required" value="" />
<PasswordField label="Password" value={password()} onInput={setPassword} showStrength />
<TextareaField label="Summary" value={summary()} onInput={setSummary} maxLength={120} />`,
    demos: [
      {
        title: { zh: '尺寸与前缀', en: 'Sizes and prefix' },
        desc: {
          zh: '三个尺寸可混排；prefix / suffix 用于放图标或单位，不改变输入值。',
          en: 'The three sizes mix freely; prefix / suffix host icons or units without altering the value.',
        },
        demo: () => <FieldSizeDemo />,
        code: `import { Icon, InputField } from 'ew-solid-ui'

<InputField size="sm" label="Small" placeholder="size=sm" />
<InputField label="Medium (default)" placeholder="size=md" />
<InputField
  size="lg"
  label="Large"
  placeholder="https://example.com"
  prefix={<Icon name="link" size="sm" />}
/>`,
      },
      {
        title: { zh: '只读 / 禁用 / 字数统计', en: 'Readonly, disabled and counter' },
        desc: {
          zh: 'readonly 与 disabled 视觉与交互不同；TextareaField 的 maxLength 会附带字数统计。',
          en: 'readonly and disabled differ in look and interaction; maxLength adds a live counter.',
        },
        demo: () => <FieldStateDemo />,
        code: `import { InputField, TextareaField } from 'ew-solid-ui'

<InputField label="Readonly" readonly value="Readonly content cannot be edited" />
<InputField label="Disabled" disabled value="Disabled state" />
<TextareaField label="Summary" rows={3} maxRows={5} maxLength={50} value={summary()} onInput={setSummary} />`,
      },
      {
        title: { zh: '清空与透传底层选项', en: 'Clearable and vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'clearable 现在由 InputField 自带：按钮样式、可访问名称与回调都在库内，清空会同时触发 onInput / onChange / onSelect 并回调 onClear；options 继续透传其余底层选项（如 onEnter），并且不会再生成第二个清空按钮。',
          en: 'clearable is built into InputField now: the button, its accessible name and the callbacks all live in the library, clearing fires onInput / onChange / onSelect plus onClear, while options still forwards the rest (such as onEnter) without creating a second clear button.',
        },
        demo: () => <FieldVendorOptionsDemo />,
        code: `import { createSignal } from 'solid-js'
import { InputField } from 'ew-solid-ui'

const [value, setValue] = createSignal('')

<InputField
  label="Clearable, Enter to submit"
  value={value()}
  onInput={setValue}
  onChange={setValue}
  clearable
  onClear={() => console.log('cleared')}
  options={{ onEnter: text => console.log(text) }}
/>`,
      },
      {
        title: { zh: '原生 ref 与容器 class', en: 'Native ref and control class' },
        since: '0.0.11',
        desc: {
          zh: 'ref 直接拿到原生 textarea，可用于聚焦、选区与测量；controlClass 落在描边与背景所在的容器上，不必依赖内部类名。',
          en: 'ref exposes the native textarea for focusing, selecting or measuring, while controlClass lands on the border/background container so internal class names are not needed.',
        },
        demo: () => <FieldControlDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, TextareaField } from 'ew-solid-ui'

let textarea: HTMLTextAreaElement | undefined
const [value, setValue] = createSignal('')

<TextareaField
  value={value()}
  onInput={setValue}
  controlClass="my-control"
  ref={el => (textarea = el)}
/>
<Button size="sm" onClick={() => textarea?.focus()}>Focus</Button>
<Button size="sm" variant="ghost" onClick={() => textarea?.select()}>Select all</Button>`,
      },
      {
        title: { zh: '无边框输入', en: 'Borderless input' },
        since: '0.0.12',
        desc: {
          zh: 'variant="plain" 去掉描边、圆角与背景，交给外层容器承载样式，适合聊天输入框等场景；文本域的高度与内边距可通过 --ew-field-textarea-* 变量调整。',
          en: 'variant="plain" removes the border, radius and background so an outer container owns the styling, ideal for chat composers. The textarea height and padding are exposed through --ew-field-textarea-* variables.',
        },
        demo: () => <FieldPlainDemo />,
        code: `import { TextareaField } from 'ew-solid-ui'

<TextareaField variant="plain" rows={2} placeholder="Write a message…" />`,
      },
    ],
    props: [
      { name: 'label', type: 'string', desc: { zh: '字段标题', en: 'Field label' } },
      { name: 'value', type: 'string', desc: { zh: '受控值', en: 'Controlled value' } },
      {
        name: 'options',
        type: 'Partial<InputComponentOptions>',
        desc: {
          zh: '透传给 @ew-color-picker/input 的其余选项（如 clearable / required / minLength / prefix / onEnter），挂载时读取一次；受控项与回调由组件接管',
          en: 'Extra options forwarded to @ew-color-picker/input (clearable, required, minLength, prefix, onEnter…), read once at mount; controlled values and callbacks stay owned by this component',
        },
      },
      {
        name: 'onInput',
        type: '(value: string) => void',
        desc: { zh: '输入回调（已剥离事件对象）', en: 'Input handler with raw value' },
      },
      {
        name: 'clearable',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '显示库内清空按钮；清空会触发 onInput / onChange / onSelect 与 onClear（0.0.13-beta.10 起内置，options.clearable 仍兼容）',
          en: 'Show the built-in clear button; clearing fires onInput / onChange / onSelect and onClear (built in since 0.0.13-beta.10, options.clearable still works)',
        },
      },
      {
        name: 'onClear',
        type: '() => void',
        desc: { zh: '清空回调，与 onChange(\'\') 同时触发', en: 'Clear handler, fired together with onChange(\'\')' },
      },
      {
        name: 'onSelect',
        type: '(value: string, event: Event) => void',
        desc: {
          zh: 'onChange 的兼容别名，两者同步触发',
          en: 'Compatibility alias for onChange, fired together with it',
        },
      },
      {
        name: 'controlClass',
        type: 'string',
        desc: {
          zh: '输入框容器 class（描边与背景所在层），不必依赖 .ew-field__control 这类内部类名',
          en: 'Class for the control container (the border and background layer), so you do not target internal class names such as .ew-field__control',
        },
      },
      {
        name: 'ref',
        type: '(el: HTMLTextAreaElement) => void',
        desc: {
          zh: 'TextareaField 专有：拿到原生 textarea，便于聚焦、测量或接入第三方库',
          en: 'TextareaField only: receives the native textarea for focusing, measuring or third-party integration',
        },
      },
      { name: 'hint', type: 'string', desc: { zh: '辅助说明', en: 'Helper text' } },
      { name: 'error', type: 'string', desc: { zh: '错误文案，优先于 hint', en: 'Error text, takes precedence over hint' } },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md'",
        desc: { zh: '控件尺寸', en: 'Control size' },
      },
      {
        name: 'variant',
        type: "'default' | 'ghost' | 'plain'",
        default: "'default'",
        desc: {
          zh: '外观：描边 / 仅下划线 / 完全无边框',
          en: 'Appearance: bordered, underline only, or fully borderless',
        },
      },
    ],
  },
  {
    id: 'checkbox',
    group: 'form',
    name: { zh: 'Checkbox 复选框', en: 'Checkbox' },
    desc: {
      zh: '隐藏原生外观的自定义复选框，支持半选态与禁用。',
      en: 'Custom checkbox with indeterminate and disabled states.',
    },
    demo: () => <CheckboxDemo />,
    code: `import { Checkbox } from 'ew-solid-ui'

<Checkbox checked={checked()} onChange={setChecked} label="Checked" />
<Checkbox checked={false} indeterminate onChange={() => {}} label="Indeterminate" />
<Checkbox checked={false} disabled onChange={() => {}} label="Disabled" />`,
    demos: [
      {
        title: { zh: '全选与半选联动', en: 'Select-all with indeterminate' },
        desc: {
          zh: '用一个 Checkbox 承载全选：部分选中时置 indeterminate，点击后整体切换。',
          en: 'One checkbox drives select-all: indeterminate when partial, toggling every item on click.',
        },
        demo: () => <CheckboxGroupDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { Checkbox } from 'ew-solid-ui'

const items = ['Email', 'SMS', 'In-app message']
const [picked, setPicked] = createSignal(['Email'])
const all = () => picked().length === items.length

<Checkbox
  checked={all()}
  indeterminate={picked().length > 0 && !all()}
  onChange={next => setPicked(next ? [...items] : [])}
  label="All notifications"
/>
<For each={items}>
  {item => (
    <Checkbox
      checked={picked().includes(item)}
      onChange={next =>
        setPicked(next ? [...picked(), item] : picked().filter(value => value !== item))
      }
      label={item}
    />
  )}
</For>`,
      },
      {
        title: { zh: 'JSX 文案与禁用', en: 'JSX label and disabled' },
        desc: {
          zh: 'label 接受 JSX 节点，可嵌入链接或说明文本；禁用项不触发 onChange。',
          en: 'label accepts JSX so links or hints can be nested; disabled items never fire onChange.',
        },
        demo: () => <CheckboxCustomLabelDemo />,
        code: `import { createSignal } from 'solid-js'
import { Checkbox, Text } from 'ew-solid-ui'

const [checked, setChecked] = createSignal(true)

<Checkbox
  checked={checked()}
  onChange={setChecked}
  label={<span>I have read and agree to <Text type="secondary">the Terms of Service</Text></span>}
/>
<Checkbox checked={false} disabled onChange={() => {}} label="Unchangeable option" />`,
      },
      {
        title: { zh: '属性透传与原生 ref', en: 'Attr pass-through and native ref' },
        since: '0.0.14',
        desc: {
          zh: 'inputProps 把任意属性写到隐藏 input，其中 data-* / aria-* 会镜像到根节点，方便自定义样式与埋点；ref 暴露原生 input，可直接读写 checked 并派发 change。',
          en: 'inputProps writes arbitrary attributes onto the hidden input and mirrors data-* / aria-* onto the root for styling and analytics; ref exposes the native input so checked can be read or written imperatively.',
        },
        demo: () => <CheckboxRefDemo />,
        code: `import { Checkbox } from 'ew-solid-ui'

let input: HTMLInputElement | undefined

<Checkbox
  checked={checked()}
  onChange={setChecked}
  label="Follow the changelog"
  inputProps={{ 'data-view': 'box', 'aria-describedby': 'hint' }}
  ref={el => {
    input = el
  }}
/>

// 命令式切换 / Imperative toggle
input.checked = !input.checked
input.dispatchEvent(new Event('change', { bubbles: true }))`,
      },
    ],
    props: [
      { name: 'checked', type: 'boolean', desc: { zh: '是否选中', en: 'Checked state' } },
      {
        name: 'indeterminate',
        type: 'boolean',
        default: 'false',
        desc: { zh: '半选态', en: 'Indeterminate state' },
      },
      {
        name: 'onChange',
        type: '(checked: boolean) => void',
        desc: { zh: '变化回调', en: 'Change handler' },
      },
      { name: 'label', type: 'string', desc: { zh: '右侧文案', en: 'Label' } },
      {
        name: 'id / name / value / required',
        type: 'string / string / string / boolean',
        desc: {
          zh: '透传到原生 input，可被 FormItem 的 label for 关联；id 未传时自动复用 FormItemContext',
          en: 'Forwarded to the native input and linked by the FormItem label for; id falls back to the FormItemContext',
        },
      },
      {
        name: 'inputProps',
        type: 'Record<string, string | number | boolean | null | undefined>',
        desc: {
          zh: '透传到隐藏 input 的额外属性，data-* / aria-* 会镜像到根节点（0.0.14-beta.5 起）',
          en: 'Extra attributes for the hidden input; data-* and aria-* are mirrored onto the root (since 0.0.14-beta.5)',
        },
      },
      {
        name: 'ref',
        type: '(el: HTMLInputElement) => void',
        desc: {
          zh: '原生 input 引用，便于命令式读写 checked（0.0.14-beta.5 起）',
          en: 'Native input ref for imperative checked access (since 0.0.14-beta.5)',
        },
      },
    ],
  },
  {
    id: 'select',
    group: 'form',
    name: { zh: 'Select 下拉选择', en: 'Select' },
    desc: {
      zh: '轻量自定义下拉：键盘导航、点击外部关闭、Esc 关闭，选项支持禁用；支持搜索过滤与空态 / 加载态文案。',
      en: 'Lightweight custom select: keyboard navigation, outside click and Esc to close, disabled options, plus search filtering and empty / loading copy.',
    },
    demo: () => <SelectDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-color-picker/',
      label: { zh: '更多 API（@ew-color-picker/select）', en: 'More API (@ew-color-picker/select)' },
    },
    code: `import { Select } from 'ew-solid-ui'

const options = [
  { label: 'Public', value: 'public' },
  { label: 'Visible to signed-in users', value: 'login' },
  { label: 'Archived (not selectable)', value: 'archived', disabled: true },
]

<Select value={value()} options={options} onSelect={setValue} />`,
    demos: [
      {
        title: { zh: '放进 FormItem 自动绑定', en: 'Auto-binding inside a FormItem' },
        since: '0.0.14',
        desc: {
          zh: 'FormItem 带 name 时，Select 不传 value / onSelect 也会自动读写表单字段；一次点击展开、一次点击选中，filterable 选中后同样回填。',
          en: 'With a named FormItem the Select reads and writes the form field without explicit value / onSelect; one click opens, one click selects, and filterable keeps the chosen value.',
        },
        demo: () => <SelectFormItemDemo />,
        code: `import { Form, FormItem, Select, createForm } from 'ew-solid-ui'

const form = createForm({ initialValues: { host: '', visibility: '' } })

<Form form={form} layout="inline">
  <FormItem name="host" label="Host">
    <Select options={hosts} />
  </FormItem>
  <FormItem name="visibility" label="Visibility">
    <Select options={hosts} filterable />
  </FormItem>
</Form>`,
      },
      {
        title: { zh: '长选项省略与悬停提示', en: 'Truncated labels with a hover tooltip' },
        since: '0.0.14',
        desc: {
          zh: '选项超出触发器宽度时显示省略号，悬停弹出完整文案（只对被截断的项出现）；触发器里的选中值同样省略并可悬停查看。',
          en: 'Options wider than the trigger are ellipsized and reveal the full text on hover (only when actually truncated); the selected value in the trigger behaves the same way.',
        },
        demo: () => <SelectTruncateDemo />,
        code: `import { Select } from 'ew-solid-ui'

/* 触发器定宽后，超长选项自动省略并在悬停时给出完整文案。
   .ew-select-host 是 display: contents，宽度要写给内层 .ewcp-select。
   With a fixed-width trigger, long options ellipsize and reveal the full text on hover.
   .ew-select-host is display: contents, so the width goes on the inner .ewcp-select. */
<div class="narrow-select">
  <Select
    options={[
      { label: 'ew-snack-convenient-production', value: 'snack' },
      { label: 'ew-solid-ui-docs-preview', value: 'solid' },
    ]}
    value={value()}
    onSelect={setValue}
  />
</div>

/* CSS */
.narrow-select .ewcp-select { width: 220px; }`,
      },
      {
        title: { zh: '浮层默认挂到 body', en: 'Portalled to body by default' },
        since: '0.0.14',
        desc: {
          zh: '浮层默认挂到 document.body，Card / Table 这类 overflow: hidden 的祖先不会再把它裁掉；需要浮层跟着容器一起滚时传 appendTo={false} 回到就地定位。',
          en: 'The popup mounts to document.body by default, so ancestors such as Card / Table with overflow: hidden can no longer clip it; pass appendTo={false} for in-place positioning when it has to scroll with the container.',
        },
        demo: () => <SelectInCardDemo />,
        code: `import { Card, Select } from 'ew-solid-ui'

/* Card 默认 overflow: hidden，浮层挂到 body 后完整可见
   Card clips its content, but the portalled dropdown stays visible */
<Card title="Environments">
  <Select options={environments} value={value()} onSelect={setValue} />
</Card>

/* 需要跟着容器滚动时就地定位 / In place when it must scroll with the container */
<Select options={environments} value={value()} onSelect={setValue} appendTo={false} />

/* 也可以挂到自己的浮层容器 / Or mount into your own container */
<Select options={environments} appendTo="#popover-root" />`,
      },
      {
        title: { zh: '尺寸与占满', en: 'Sizes and full width' },
        desc: {
          zh: 'size 支持 sm / md / lg，full 让触发器占满父容器宽度。',
          en: 'size takes sm / md / lg, and full stretches the trigger to the parent width.',
        },
        demo: () => <SelectSizeDemo />,
        code: `import { createSignal } from 'solid-js'
import { Select } from 'ew-solid-ui'

const [value, setValue] = createSignal('md')

<Select size="sm" value={value()} options={options} onSelect={setValue} />
<Select size="lg" full value={value()} options={options} onSelect={setValue} />`,
      },
      {
        title: { zh: '自定义选项内容', en: 'Custom option content' },
        desc: {
          zh: 'renderLabel 同时作用于下拉项与选中回显，可渲染富文本。',
          en: 'renderLabel applies to both the dropdown items and the selected display, allowing rich content.',
        },
        demo: () => <SelectRenderDemo />,
        code: `import { Select, Text } from 'ew-solid-ui'

<Select
  value={value()}
  onSelect={setValue}
  options={options}
  renderLabel={option => (
    <span class="doc-row">
      <Text strong>{option.label}</Text>
      <Text type="secondary">{option.value}</Text>
    </span>
  )}
/>`,
      },
      {
        title: { zh: '搜索过滤', en: 'Searchable' },
        since: '0.0.6',
        desc: {
          zh: 'filterable 开启关键词过滤，本地直接过滤 options；远程场景用 remote + onSearch，由使用方拉取后回写 options。',
          en: 'filterable filters the local options by keyword; for remote lists use remote + onSearch and write the fetched options back.',
        },
        demo: () => <SelectSearchDemo />,
        code: `import { Select } from 'ew-solid-ui'

<Select
  value={value()}
  options={options}
  filterable
  placeholder="Search visibility"
  onSelect={setValue}
/>

// 远程搜索：本地不过滤，只触发 onSearch
<Select
  value={value()}
  options={options()}
  filterable
  remote
  searchDelay={300}
  onSearch={keyword => search(keyword).then(setOptions)}
  onSelect={setValue}
/>`,
      },
      {
        title: { zh: '空态与加载态', en: 'Empty and loading' },
        since: '0.0.6',
        desc: {
          zh: 'emptyText / noMatchText / loadingText 可覆盖默认文案；不传时取 locale（zh-CN / en-US）。',
          en: 'emptyText, noMatchText and loadingText override the defaults; when omitted they come from the locale (zh-CN / en-US).',
        },
        demo: () => <SelectStateDemo />,
        code: `import { Select } from 'ew-solid-ui'

<Select value="" options={[]} emptyText="No scopes available" onSelect={() => {}} />
<Select value="" options={[]} loading loadingText="Loading scopes…" onSelect={() => {}} />`,
      },
      {
        title: { zh: '透传底层选项', en: 'Forward vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'vendorOptions 会原样透传给 @ew-color-picker/select，用来补齐 name / required / appendTo / popperClass / filterMethod / onOpenChange 这类选项；options 这个属性已被选项列表占用，所以单独命名。',
          en: 'vendorOptions is forwarded as-is to @ew-color-picker/select for name, required, appendTo, popperClass, filterMethod, onOpenChange and friends; it is named separately because options already holds the item list.',
        },
        demo: () => <SelectVendorOptionsDemo />,
        code: `import { createSignal } from 'solid-js'
import { Select } from 'ew-solid-ui'

const [value, setValue] = createSignal('public')
const [open, setOpen] = createSignal(false)

<Select
  value={value()}
  options={options}
  onSelect={setValue}
  vendorOptions={{ name: 'visibility', required: true, onOpenChange: setOpen }}
/>`,
      },
    ],
    props: [
      { name: 'value', type: 'string', desc: { zh: '当前值', en: 'Current value' } },
      { name: 'options', type: 'SelectOption[]', desc: { zh: '选项列表', en: 'Options' } },
      {
        name: 'id',
        type: 'string',
        desc: {
          zh: '触发器按钮 id，配合 FormItem 的 label for 使用；未传时自动复用 FormItemContext',
          en: 'Trigger button id for the FormItem label for wiring; falls back to the FormItemContext',
        },
      },
      {
        name: 'appendTo',
        type: 'HTMLElement | string | false',
        default: 'document.body',
        desc: {
          zh: '浮层挂载节点，默认挂到 body 以避免被 overflow: hidden 的祖先裁剪；传 false 回到就地定位（0.0.14-beta.11 起生效）',
          en: 'Popup mount target, body by default so overflow: hidden ancestors cannot clip it; pass false for in-place positioning (since 0.0.14-beta.11)',
        },
      },
      {
        name: 'vendorOptions',
        type: 'Partial<SelectOptions>',
        desc: {
          zh: '透传给 @ew-color-picker/select 的其余选项（如 clearable / tooltip / appendTo / popperClass / name / filterMethod / onOpenChange），可序列化项变化时重建实例，函数需重新挂载才生效',
          en: 'Extra options forwarded to @ew-color-picker/select (clearable, tooltip, appendTo, popperClass, name, filterMethod, onOpenChange…); the instance is rebuilt when serializable ones change, while functions take effect on the next mount',
        },
      },
      {
        name: 'onSelect',
        type: '(value: string) => void',
        desc: { zh: '选中回调', en: 'Select handler' },
      },
      {
        name: 'onChange',
        type: '(value: string) => void',
        desc: {
          zh: 'onSelect 的兼容别名，两者同步触发（0.0.13-beta.10 新增）',
          en: 'Compatibility alias for onSelect, fired together with it (added in 0.0.13-beta.10)',
        },
      },
      { name: 'placeholder', type: 'string', desc: { zh: '占位文案', en: 'Placeholder' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      {
        name: 'filterable / remote',
        type: 'boolean',
        default: 'false',
        desc: { zh: '开启搜索 / 远程搜索（本地不过滤）', en: 'Enable search / remote search without local filtering' },
      },
      {
        name: 'onSearch',
        type: '(query: string) => void',
        desc: { zh: '关键词变化回调（已防抖）', en: 'Debounced keyword change callback' },
      },
      {
        name: 'searchDelay / searchPosition',
        type: 'number / "trigger" | "dropdown" | "all"',
        default: '300 / "trigger"',
        desc: { zh: '搜索防抖与搜索框位置', en: 'Search debounce and search box position' },
      },
      {
        name: 'emptyText / noMatchText',
        type: 'string',
        desc: { zh: '无数据 / 无匹配文案，默认取 locale', en: 'Empty and no-match copy, defaults to the locale' },
      },
      {
        name: 'loading / loadingText',
        type: 'boolean / string',
        desc: { zh: '加载态与加载文案', en: 'Loading state and copy' },
      },
    ],
  },
  {
    id: 'date-picker',
    group: 'form',
    name: { zh: 'DatePicker 日期时间', en: 'Date & Time Pickers' },
    desc: {
      zh: 'DatePicker / TimePicker / DateTimePicker 三个受控组件，值均为字符串；面板默认向下展开，下方空间不足时自动向上翻转。',
      en: 'DatePicker / TimePicker / DateTimePicker, all controlled with string values; panels open downward and flip up automatically when space below is short.',
    },
    demo: () => <DateDemo />,
    code: `import { DatePicker, TimePicker, DateTimePicker } from 'ew-solid-ui'

<DatePicker value={date()} onSelect={setDate} clearable />
<DatePicker value={date()} onSelect={setDate} minDate="2026-11-01" maxDate="2026-12-31" />
<TimePicker value={time()} onSelect={setTime} />
<DateTimePicker value={dateTime()} onSelect={setDateTime} />`,
    demos: [
      {
        title: { zh: '可选范围与外部写入', en: 'Date range and external writes' },
        desc: {
          zh: 'minDate / maxDate 限制可选区间，clearable 允许清空；值也可由按钮写入。',
          en: 'minDate / maxDate bound the range and clearable allows resetting; buttons can also write the value.',
        },
        demo: () => <DateRangeDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, DatePicker } from 'ew-solid-ui'

const [date, setDate] = createSignal('2026-12-01')

<DatePicker
  value={date()}
  onSelect={setDate}
  minDate="2026-12-01"
  maxDate="2026-12-31"
  clearable
/>
<Button size="sm" onClick={() => setDate('2026-12-25')}>Select 12-25</Button>
<Button size="sm" onClick={() => setDate('')}>Clear</Button>`,
      },
      {
        title: { zh: '时间与日期时间', en: 'Time and datetime' },
        desc: {
          zh: 'TimePicker 输出 HH:mm；DateTimePicker 输出 YYYY-MM-DDTHH:mm，requireTime 控制是否强制带时间。',
          en: 'TimePicker emits HH:mm; DateTimePicker emits YYYY-MM-DDTHH:mm, with requireTime toggling the time part.',
        },
        demo: () => <DateTimeDemo />,
        code: `import { createSignal } from 'solid-js'
import { DateTimePicker, TimePicker } from 'ew-solid-ui'

const [time, setTime] = createSignal('09:30')
const [value, setValue] = createSignal('2026-12-01T09:30')

<TimePicker value={time()} onSelect={setTime} />
<DateTimePicker value={value()} onSelect={setValue} requireTime={false} />
<TimePicker value="" onSelect={() => {}} disabled />`,
      },
      {
        title: { zh: '弹窗里的日期选择', en: 'Inside a dialog' },
        desc: {
          zh: '面板默认挂到 document.body：放进 Modal / Drawer 时会自动并入该弹层的层级（盖过遮罩）与焦点环，Tab 从触发器直接走进日历。',
          en: 'The panel mounts on document.body by default: inside a Modal / Drawer it joins that layer’s stacking level (above the mask) and focus loop, so Tab goes straight from the trigger into the calendar.',
        },
        demo: () => <DateInModalDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, DatePicker, Modal } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)
const [date, setDate] = createSignal('')

<Button onClick={() => setOpen(true)}>Open dialog</Button>
<Modal open={open()} title="Schedule a slot" onClose={() => setOpen(false)}>
  <DatePicker value={date()} onSelect={setDate} />
</Modal>`,
      },
      {
        title: { zh: '挂到 transform 容器里', en: 'Mounted inside a transformed container' },
        desc: {
          zh: 'appendTo 指向带 transform / filter / contain 的容器时，该容器会成为 fixed 后代的包含块；面板会把视口坐标换算到它的坐标系，仍然贴着触发器。这类容器同时是层叠边界，记得给它（或面板所在那层）一个 z-index，否则排在后面的内容会盖住面板。',
          en: 'When appendTo points at a container with transform / filter / contain, that element becomes the containing block of fixed descendants; the panel converts its viewport coordinates into that space and still sticks to the trigger. Such a container is also a stacking boundary, so give it (or the layer holding the panel) a z-index, otherwise later content paints over the panel.',
        },
        demo: () => <TransformedAncestorDemo />,
        code: `import { createSignal } from 'solid-js'
import { DatePicker } from 'ew-solid-ui'

const [date, setDate] = createSignal('2026-12-10')
const [box, setBox] = createSignal<HTMLElement>()

<div
  ref={el => setBox(el)}
  style={{ transform: 'translate(24px, 12px)', position: 'relative', 'z-index': 1 }}
>
  <DatePicker value={date()} onSelect={setDate} appendTo={box()} />
</div>`,
      },
    ],
    props: [
      { name: 'value', type: 'string', desc: { zh: '日期值（YYYY-MM-DD）', en: 'Value (YYYY-MM-DD)' } },
      {
        name: 'onSelect',
        type: '(value: string) => void',
        desc: { zh: '选中 / 清空回调', en: 'Select / clear handler' },
      },
      {
        name: 'onChange',
        type: '(value: string) => void',
        desc: {
          zh: 'onSelect 的兼容别名，两者同步触发（0.0.13-beta.10 新增）',
          en: 'Compatibility alias for onSelect, fired together with it (added in 0.0.13-beta.10)',
        },
      },
      {
        name: 'clearable',
        type: 'boolean',
        default: 'false',
        desc: { zh: '是否可清空', en: 'Allow clearing' },
      },
      { name: 'minDate / maxDate', type: 'string', desc: { zh: '可选范围', en: 'Selectable range' } },
      {
        name: 'id',
        type: 'string',
        desc: {
          zh: '触发器按钮 id，配合 FormItem 的 label for；未传时自动复用 FormItemContext',
          en: 'Trigger button id for the FormItem label for; falls back to the FormItemContext',
        },
      },
    ],
  },
  {
    id: 'date-range-picker',
    group: 'form',
    name: { zh: 'DateRangePicker 日期范围', en: 'DateRangePicker' },
    desc: {
      zh: '先选开始、再选结束，区间内高亮并支持悬停预览；值格式 [YYYY-MM-DD, YYYY-MM-DD]。',
      en: 'Pick a start then an end date with in-range highlighting and hover preview; the value is [YYYY-MM-DD, YYYY-MM-DD].',
    },
    demo: () => <DateRangePickerDemo />,
    code: `import { createSignal } from 'solid-js'
import { DateRangePicker, type DateRangeValue } from 'ew-solid-ui'

const [range, setRange] = createSignal<DateRangeValue>(['', ''])

<DateRangePicker value={range()} onSelect={setRange} clearable />
<DateRangePicker
  value={['2026-11-10', '2026-11-18']}
  onSelect={() => {}}
  minDate="2026-11-01"
  maxDate="2026-11-30"
/>`,
    demos: [
      {
        title: { zh: '受控值与外部写入', en: 'Controlled values' },
        desc: {
          zh: 'value 完全受控，按钮或接口返回的数据都可以直接写入区间。',
          en: 'The value is fully controlled, so buttons or fetched data can write the range directly.',
        },
        demo: () => <DateRangeExternalDemo />,
        code: `const [range, setRange] = createSignal<DateRangeValue>(['2026-11-01', '2026-11-07'])

<DateRangePicker value={range()} onSelect={setRange} clearable />
<Button onClick={() => setRange(['2026-11-01', '2026-11-30'])}>Select whole month</Button>
<Button onClick={() => setRange(['', ''])}>Clear</Button>`,
      },
      {
        title: { zh: '限制可选范围', en: 'Bounded range' },
        desc: {
          zh: 'minDate / maxDate 同时约束开始与结束日期，范围外不可点击。',
          en: 'minDate / maxDate constrain both ends; out-of-range dates are disabled.',
        },
        demo: () => <DateRangeLimitDemo />,
        code: `<DateRangePicker
  value={['2026-11-15', '2026-11-25']}
  onSelect={() => {}}
  minDate="2026-11-10"
  maxDate="2026-12-10"
/>`,
      },
    ],
    props: [
      {
        name: 'value',
        type: 'DateRangeValue',
        desc: { zh: '[开始, 结束]，格式 YYYY-MM-DD', en: '[start, end] as YYYY-MM-DD' },
      },
      {
        name: 'onSelect',
        type: '(value: DateRangeValue) => void',
        desc: { zh: '区间变化回调', en: 'Range change handler' },
      },
      {
        name: 'clearable',
        type: 'boolean',
        default: 'false',
        desc: { zh: '是否可清空', en: 'Allow clearing' },
      },
      {
        name: 'placeholder',
        type: '[string, string]',
        desc: { zh: '开始 / 结束占位文案', en: 'Start / end placeholders' },
      },
      { name: 'minDate / maxDate', type: 'string', desc: { zh: '可选范围', en: 'Selectable range' } },
      {
        name: 'placement',
        type: "'bottom-left' | 'bottom-right'",
        default: "'bottom-left'",
        desc: { zh: '面板对齐方式', en: 'Panel alignment' },
      },
      {
        name: 'id',
        type: 'string',
        desc: {
          zh: '触发器按钮 id，配合 FormItem 的 label for；未传时自动复用 FormItemContext',
          en: 'Trigger button id for the FormItem label for; falls back to the FormItemContext',
        },
      },
    ],
  },
  {
    id: 'time-range-picker',
    group: 'form',
    name: { zh: 'TimeRangePicker 时间范围', en: 'TimeRangePicker' },
    desc: {
      zh: '单个触发器内同时选择开始与结束时分，确认时自动纠正倒序；值格式 [HH:mm, HH:mm]。',
      en: 'Pick start and end hours/minutes in one panel; reversed values are swapped on confirm. The value is [HH:mm, HH:mm].',
    },
    demo: () => <TimeRangePickerDemo />,
    code: `import { createSignal } from 'solid-js'
import { TimeRangePicker, type TimeRangeValue } from 'ew-solid-ui'

const [range, setRange] = createSignal<TimeRangeValue>(['09:00', '18:00'])

<TimeRangePicker value={range()} onSelect={setRange} clearable />
<TimeRangePicker value={['', '']} onSelect={() => {}} />`,
    demos: [
      {
        title: { zh: '倒序自动交换', en: 'Automatic swap' },
        desc: {
          zh: '开始晚于结束时，点击确定会自动交换成合法区间。',
          en: 'When start is later than end, confirming swaps them into a valid range.',
        },
        demo: () => <TimeRangeSwapDemo />,
        code: `const [range, setRange] = createSignal<TimeRangeValue>(['20:00', '08:00'])

<TimeRangePicker value={range()} onSelect={setRange} />`,
      },
      {
        title: { zh: '占位、禁用与清空', en: 'Placeholder, disabled and clear' },
        desc: {
          zh: '可自定义开始 / 结束占位；disabled 整体禁用，clearable 允许一键清空。',
          en: 'Customize start / end placeholders; disabled turns the control off and clearable resets it.',
        },
        demo: () => <TimeRangeDisabledDemo />,
        code: `<TimeRangePicker value={['08:30', '12:00']} onSelect={() => {}} disabled />
<TimeRangePicker
  value={['', '']}
  onSelect={() => {}}
  placeholder={['Work start', 'Work end']}
/>`,
      },
    ],
    props: [
      {
        name: 'value',
        type: 'TimeRangeValue',
        desc: { zh: '[开始, 结束]，格式 HH:mm', en: '[start, end] as HH:mm' },
      },
      {
        name: 'onSelect',
        type: '(value: TimeRangeValue) => void',
        desc: { zh: '区间变化回调', en: 'Range change handler' },
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        desc: { zh: '禁用整个控件', en: 'Disable the control' },
      },
      {
        name: 'id',
        type: 'string',
        desc: {
          zh: '触发器按钮 id，配合 FormItem 的 label for；未传时自动复用 FormItemContext',
          en: 'Trigger button id for the FormItem label for; falls back to the FormItemContext',
        },
      },
      {
        name: 'placeholder',
        type: '[string, string]',
        desc: { zh: '开始 / 结束占位文案', en: 'Start / end placeholders' },
      },
      {
        name: 'clearable',
        type: 'boolean',
        default: 'false',
        desc: { zh: '是否可清空', en: 'Allow clearing' },
      },
    ],
  },
  {
    id: 'datetime-range-picker',
    group: 'form',
    name: { zh: 'DateTimeRangePicker 日期时间范围', en: 'DateTimeRangePicker' },
    desc: {
      zh: '日期范围 + 时间范围组合：先选日期区间，再补时间区间；值格式 [YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm]。',
      en: 'Date range plus time range: pick the dates first, then the times. Values are [YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm].',
    },
    demo: () => <DateTimeRangePickerDemo />,
    code: `import { createSignal } from 'solid-js'
import { DateTimeRangePicker, type DateTimeRangeValue } from 'ew-solid-ui'

const [range, setRange] = createSignal<DateTimeRangeValue>([
  '2026-11-01T09:00',
  '2026-11-30T18:00',
])

<DateTimeRangePicker value={range()} onSelect={setRange} />`,
    demos: [
      {
        title: { zh: '只选日期', en: 'Dates only' },
        desc: {
          zh: 'requireTime=false 时只保留日期，时间范围可留空。',
          en: 'With requireTime=false the value keeps dates only and the time range is optional.',
        },
        demo: () => <DateTimeRangeDateOnlyDemo />,
        code: `const [range, setRange] = createSignal<DateTimeRangeValue>(['2026-11-05', '2026-11-12'])

<DateTimeRangePicker value={range()} onSelect={setRange} requireTime={false} />`,
      },
      {
        title: { zh: '外部写入完整区间', en: 'Write the full range' },
        desc: {
          zh: '日期与时间合并为完整字符串，外部按钮可一次性写入或清空。',
          en: 'Dates and times are merged into full strings, so external controls can set or clear both at once.',
        },
        demo: () => <DateTimeRangeExternalDemo />,
        code: `const [range, setRange] = createSignal<DateTimeRangeValue>(['', ''])

<DateTimeRangePicker value={range()} onSelect={setRange} />
<Button onClick={() => setRange(['2026-11-20T10:00', '2026-11-20T12:00'])}>
  Fill 11-20 morning
</Button>`,
      },
    ],
    props: [
      {
        name: 'value',
        type: 'DateTimeRangeValue',
        desc: {
          zh: '[开始, 结束]，格式 YYYY-MM-DDTHH:mm',
          en: '[start, end] as YYYY-MM-DDTHH:mm',
        },
      },
      {
        name: 'onSelect',
        type: '(value: DateTimeRangeValue) => void',
        desc: { zh: '区间变化回调', en: 'Range change handler' },
      },
      {
        name: 'requireTime',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否强制带时间', en: 'Whether the time part is required' },
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        desc: { zh: '禁用整个控件', en: 'Disable the control' },
      },
      { name: 'minDate / maxDate', type: 'string', desc: { zh: '日期可选范围', en: 'Selectable date range' } },
    ],
  },
  {
    id: 'color-picker',
    group: 'form',
    name: { zh: 'ColorPicker 取色器', en: 'ColorPicker' },
    desc: {
      zh: '基于 ew-color-picker 封装，面板样式全部使用本库设计令牌，6 套主题与深色模式自动适配；传 gradient 可切换成渐变取色面板。2.0.27 起支持 Hex / RGB / HSL 模式切换、吸管取色、复制颜色与分组预置色板。',
      en: 'Wraps ew-color-picker; the panel is fully themed with this library’s tokens across all 6 themes and dark mode. Pass gradient for the gradient panel. Since 2.0.27 it also supports Hex / RGB / HSL modes, eyedropper picking, copy-color and grouped presets.',
    },
    demo: () => <ColorDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-color-picker/',
      label: { zh: '更多 API（ew-color-picker）', en: 'More API (ew-color-picker)' },
    },
    code: `import { ColorPicker } from 'ew-solid-ui'

const presets = ['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4']

<ColorPicker label="Theme color" value={color()} onChange={setColor} presets={presets} />`,
    demos: [
      {
        title: { zh: '透传底层选项', en: 'Forward vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'options 会原样透传给 ew-color-picker，panelMode / panelPlacement / hueDirection / isClickOutside 这类面板级选项都可以用，只在挂载时读取一次。',
          en: 'options is forwarded as-is to ew-color-picker, so panel-level options such as panelMode, panelPlacement, hueDirection or isClickOutside all work; they are read once at mount.',
        },
        demo: () => <ColorOptionsDemo />,
        code: `import { createSignal } from 'solid-js'
import { ColorPicker } from 'ew-solid-ui'

const [color, setColor] = createSignal('#2e6fb4')

<ColorPicker
  value={color()}
  onChange={setColor}
  options={{ panelMode: 'mini', hueDirection: 'horizontal', alphaDirection: 'horizontal' }}
/>`,
      },
      {
        title: { zh: '未设置与清空', en: 'Unset value and clearing' },
        desc: {
          zh: 'value 为空串表示未设置，清空后回传空串，可由外部按钮复位。',
          en: 'An empty value means unset; clearing emits an empty string and can be triggered externally.',
        },
        demo: () => <ColorUnsetDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, ColorPicker } from 'ew-solid-ui'

const [color, setColor] = createSignal('')

<ColorPicker label="Accent color" value={color()} onChange={setColor} presets={presets} />
<Button size="sm" onClick={() => setColor('')}>Clear color</Button>`,
      },
      {
        title: { zh: '双色联动预览', en: 'Linked color preview' },
        desc: {
          zh: '两个取色器共用一个预览区，用于验证文字色与背景色的搭配。',
          en: 'Two pickers drive one preview block to check text and background pairings.',
        },
        demo: () => <ColorPairDemo />,
        code: `import { createSignal } from 'solid-js'
import { ColorPicker } from 'ew-solid-ui'

const [textColor, setTextColor] = createSignal('#1e2b3a')
const [bgColor, setBgColor] = createSignal('#e8e4dd')

<ColorPicker label="Text color" value={textColor()} onChange={setTextColor} />
<ColorPicker label="Background color" value={bgColor()} onChange={setBgColor} />

<div style={{ color: textColor(), background: bgColor() }}>Live preview</div>`,
      },
      {
        title: { zh: '渐变取色', en: 'Gradient picker' },
        desc: {
          zh: '传 gradient 打开渐变面板，value 传 CSS 渐变字符串（linear-gradient / radial-gradient），只作为初始值，后续以 onChange 回传为准。面板内可以增删色标、拖动色标位置、切换线性 / 径向与 repeating、调角度或径向中心、选插值方式，也能逐个修改色标的颜色和停靠点。拖动结束或点「确定」时回传序列化后的完整 CSS 渐变，点「清空」回传空串。注意两点：gradient 只在挂载时读取，运行中要在纯色和渐变之间切换需要重新挂载组件；渐变与纯色的值格式不同，不要用同一份 state 混着存。',
          en: 'Pass gradient to open the gradient panel. value takes a CSS gradient string (linear-gradient / radial-gradient) and is only the initial value — afterwards the onChange payload is the source of truth. Inside the panel you can add or remove stops, drag their positions, switch between linear and radial plus repeating, set the angle or radial center, pick an interpolation mode, and edit each stop’s color and offset. Dragging or pressing OK emits the serialized CSS gradient; Clear emits an empty string. Two caveats: gradient is read at mount time, so switching between solid and gradient at runtime needs a remount, and the two modes produce different value formats, so do not keep them in the same state.',
        },
        demo: () => <ColorGradientDemo />,
        code: `import { createSignal } from 'solid-js'
import { ColorPicker } from 'ew-solid-ui'

const [gradient, setGradient] = createSignal('linear-gradient(90deg, #9a5b33, #2e6fb4)')

<ColorPicker gradient value={gradient()} onChange={setGradient} />`,
      },
      {
        title: { zh: '颜色模式与提交回调', en: 'Color modes and committed value' },
        since: '0.0.12',
        desc: {
          zh: 'colorMode 打开 Hex / RGB / HSL 切换器，defaultColorMode 指定初始模式；onChange 持续回传，onChangeComplete 只在一次交互结束时触发，适合做防抖保存或表单校验。',
          en: 'colorMode renders the Hex / RGB / HSL switcher and defaultColorMode sets its initial mode. onChange keeps emitting while dragging, while onChangeComplete fires only once an interaction ends — useful for debounced saves or form validation.',
        },
        demo: () => <ColorModeDemo />,
        code: `import { createSignal } from 'solid-js'
import { ColorPicker } from 'ew-solid-ui'

const [color, setColor] = createSignal('#2e6fb4')
const [committed, setCommitted] = createSignal('#2e6fb4')

<ColorPicker
  value={color()}
  onChange={setColor}
  onChangeComplete={setCommitted}
  colorMode
  defaultColorMode="hsl"
/>`,
      },
      {
        title: { zh: '吸管取色与复制颜色', en: 'Eyedropper and copy color' },
        since: '0.0.12',
        desc: {
          zh: 'copyable 与 eyedropper 分别控制复制颜色、吸管取色按钮，默认沿用上游的开启状态；吸管依赖 EyeDropper API，只在 Chromium 系浏览器渲染，两个按钮都可以单独关闭。',
          en: 'copyable and eyedropper control the copy-color and eyedropper buttons and default to the upstream enabled state. The eyedropper relies on the EyeDropper API and only renders in Chromium browsers; either button can be disabled.',
        },
        demo: () => <ColorToolsDemo />,
        code: `<ColorPicker value={color()} onChange={setColor} copyable eyedropper />

{/* 单独关闭，例如只需要复制、不需要吸管 */}
<ColorPicker value={color()} onChange={setColor} copyable={false} eyedropper={false} />`,
      },
      {
        title: { zh: '分组预置色板', en: 'Grouped presets' },
        since: '0.0.12',
        desc: {
          zh: 'presets 除了字符串数组，也支持带标题、折叠上限与 showIn 的分组色板；单色还可以带 label，悬停时显示文案。',
          en: 'Besides a string array, presets accepts grouped palettes with a title, collapse limit and showIn. Individual colors can carry a label shown on hover.',
        },
        demo: () => <ColorGroupedPresetDemo />,
        code: `const presets = [
  {
    label: 'Brand',
    limit: 3,
    colors: [
      { color: '#9a5b33', label: 'Clay' },
      { color: '#2d8f73', label: 'Pine' },
      { color: '#c96286', label: 'Rose' },
      { color: '#2e6fb4', label: 'Ocean' },
    ],
  },
  {
    label: 'Neutral',
    colors: [
      { color: '#1e2b3a', label: 'Ink' },
      { color: '#e8e4dd', label: 'Sand' },
    ],
  },
]

<ColorPicker value={color()} onChange={setColor} presets={presets} />`,
      },
    ],
    props: [
      { name: 'value', type: 'string', desc: { zh: '色值（#rrggbb），空串表示未设置', en: 'Color (#rrggbb), empty means unset' } },
      {
        name: 'onChange',
        type: '(value: string) => void',
        desc: { zh: '选色 / 清空回调', en: 'Change / clear handler' },
      },
      {
        name: 'presets',
        type: 'string[] | PredefineColor[] | PredefineColorGroup[]',
        desc: {
          zh: '预置色板，支持字符串、带文案的单色与分组色板（label / limit / showIn）',
          en: 'Preset swatches: strings, labelled colors or grouped palettes (label / limit / showIn)',
        },
      },
      {
        name: 'colorMode',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '显示 Hex / RGB / HSL 模式切换器（ew-color-picker 2.0.27）',
          en: 'Render the Hex / RGB / HSL mode switcher (ew-color-picker 2.0.27)',
        },
      },
      {
        name: 'defaultColorMode',
        type: "'hex' | 'rgb' | 'hsl'",
        default: 'hex',
        desc: { zh: '模式切换器的初始模式', en: 'Initial mode of the switcher' },
      },
      {
        name: 'copyable',
        type: 'boolean',
        default: 'true',
        desc: { zh: '显示复制颜色按钮（copy-color 插件）', en: 'Render the copy-color button (copy-color plugin)' },
      },
      {
        name: 'eyedropper',
        type: 'boolean',
        default: 'true',
        desc: {
          zh: '显示吸管取色按钮；仅支持 EyeDropper API 的浏览器会渲染',
          en: 'Render the eyedropper button; only rendered where the EyeDropper API exists',
        },
      },
      {
        name: 'onChangeComplete',
        type: '(value: string) => void',
        desc: {
          zh: '一次交互结束（拖拽结束 / 输入提交 / 色板点击 / 确定）后回调，纯色模式生效',
          en: 'Fires once an interaction ends (drag end, input commit, swatch click, confirm) in solid mode',
        },
      },
      {
        name: 'gradient',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '渲染渐变选择器，此时 value 为 CSS 渐变字符串',
          en: 'Render the gradient picker; value becomes a CSS gradient string',
        },
      },
      { name: 'label', type: 'string', desc: { zh: '字段标题', en: 'Field label' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用', en: 'Disabled' } },
      {
        name: 'options',
        type: 'Partial<ewColorPickerOptions>',
        desc: {
          zh: '透传 ew-color-picker 的其余构造选项，挂载时读取一次：panelMode（mini / medium）、panelPlacement、autoPanelPosition、hueDirection、alphaDirection、appendTo、boundary、isClickOutside、togglePickerAnimation、pickerAnimationTime、clearText、sureText、showGradient、showColorMode、showCopyColor、showEyedropper、defaultMode 等，底层支持的选项都可以用。value / presets / disabled 请用上面的专用属性，它们需要运行时同步；el、prefix 与 changeColor / sure / clear 由组件接管，事件统一走 onChange。',
          en: 'Forwards the remaining ew-color-picker constructor options, read once at mount: panelMode (mini / medium), panelPlacement, autoPanelPosition, hueDirection, alphaDirection, appendTo, boundary, isClickOutside, togglePickerAnimation, pickerAnimationTime, clearText, sureText, showGradient, showColorMode, showCopyColor, showEyedropper, defaultMode and more. Prefer the dedicated props above for value / presets / disabled because they sync at runtime; el, prefix and changeColor / sure / clear are owned by this component, with events delivered through onChange.',
        },
      },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },
  {
    id: 'number-input',
    group: 'form',
    name: { zh: 'NumberInput 数字输入', en: 'NumberInput' },
    desc: {
      zh: '基于 @ew-color-picker/input-number 的数字输入：步进、精度、边界校验、清除、横向步进、状态与多种变体，样式全部走组件库令牌。',
      en: 'Powered by @ew-color-picker/input-number: stepping, precision, clamping, clear, horizontal controls, statuses and variants, fully token-themed.',
    },
    demo: () => <NumberInputDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-color-picker/',
      label: {
        zh: '更多 API（@ew-color-picker/input-number）',
        en: 'More API (@ew-color-picker/input-number)',
      },
    },
    code: `import { NumberInput } from 'ew-solid-ui'

<NumberInput value={count()} min={0} max={10} onChange={value => setCount(value ?? 0)} />

<NumberInput
  value={price()}
  min={0}
  step={10}
  precision={0}
  controlsPosition="horizontal"
  allowClear
  onChange={value => setPrice(value ?? 0)}
/>`,
    demos: [
      {
        title: { zh: '精度与步长', en: 'Precision and step' },
        desc: {
          zh: 'precision 固定小数位，step 控制步进粒度；suffixContent 展示单位。',
          en: 'precision fixes decimals, step controls increments, and suffixContent shows the unit.',
        },
        demo: () => <NumberPrecisionDemo />,
        code: `import { createSignal } from 'solid-js'
import { NumberInput } from 'ew-solid-ui'

const [ratio, setRatio] = createSignal(12.5)

<NumberInput value={ratio()} step={0.01} precision={2} suffixContent="%" onChange={value => setRatio(value ?? 0)} />
<NumberInput value={ratio()} step={0.1} precision={1} variant="filled" onChange={value => setRatio(value ?? 0)} />`,
      },
      {
        title: { zh: '边界与只读', en: 'Bounds and read-only' },
        desc: {
          zh: 'min / max 会收敛越界值，controls={false} 隐藏步进器，readOnly 只读展示。',
          en: 'min / max clamp out-of-range input; controls={false} hides steppers and readOnly makes it read-only.',
        },
        demo: () => <NumberBoundaryDemo />,
        code: `import { createSignal } from 'solid-js'
import { NumberInput } from 'ew-solid-ui'

const [count, setCount] = createSignal(5)

<NumberInput value={count()} min={1} max={10} controls={false} addonBefore="Quantity" onChange={value => setCount(value ?? 1)} />
<NumberInput value={count()} min={1} max={10} readOnly />
<NumberInput value={99} min={1} max={10} status="warning" controlsPosition="horizontal" />`,
      },
      {
        title: { zh: '透传底层选项', en: 'Forward vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'options 会原样透传给 @ew-color-picker/input-number，formatter / parser 可实现千分位、货币等展示；value / min / max 等受控项仍走专用属性。',
          en: 'options is forwarded as-is to @ew-color-picker/input-number, so formatter / parser can add thousand separators or currency display; controlled values still use the dedicated props.',
        },
        demo: () => <NumberVendorOptionsDemo />,
        code: `import { createSignal } from 'solid-js'
import { NumberInput } from 'ew-solid-ui'

const [amount, setAmount] = createSignal(1234567)

<NumberInput
  value={amount()}
  min={0}
  step={1000}
  options={{
    formatter: value => String(value).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','),
    parser: display => Number(display.replace(/,/g, '')),
  }}
  onChange={value => setAmount(value ?? 0)}
/>`,
      },
    ],
    props: [
      {
        name: 'value',
        type: 'number | null',
        desc: { zh: '受控值，null 表示空', en: 'Controlled value, null means empty' },
      },
      {
        name: 'onChange',
        type: '(value: number | null, info) => void',
        desc: { zh: '值变化回调', en: 'Change handler' },
      },
      {
        name: 'onSelect',
        type: '(value: number | null, info) => void',
        desc: {
          zh: 'onChange 的兼容别名，两者同步触发（0.0.13-beta.10 新增）',
          en: 'Compatibility alias for onChange, fired together with it (added in 0.0.13-beta.10)',
        },
      },
      {
        name: 'aria-label',
        type: 'string',
        desc: {
          zh: '输入框的可访问名称，缺省回退到 placeholder 与内置文案；步进、清除按钮会自动补名称',
          en: 'Accessible name of the input, falling back to placeholder and the built-in text; the step and clear buttons get their names automatically',
        },
      },
      { name: 'min / max', type: 'number', desc: { zh: '取值范围', en: 'Value bounds' } },
      { name: 'step', type: 'number', default: '1', desc: { zh: '步长', en: 'Step' } },
      { name: 'precision', type: 'number', desc: { zh: '小数位数，自动推断', en: 'Decimal precision, inferred by default' } },
      {
        name: 'controlsPosition',
        type: "'right' | 'horizontal'",
        default: "'right'",
        desc: { zh: '步进按钮布局', en: 'Stepper layout' },
      },
      {
        name: 'size',
        type: "'small' | 'default' | 'large'",
        default: "'default'",
        desc: { zh: '尺寸', en: 'Size' },
      },
      {
        name: 'variant',
        type: "'outlined' | 'filled' | 'borderless' | 'underlined'",
        default: "'outlined'",
        desc: { zh: '外观变体', en: 'Variant' },
      },
      {
        name: 'status',
        type: "'error' | 'warning'",
        desc: { zh: '校验状态', en: 'Validation status' },
      },
      { name: 'allowClear', type: 'boolean', default: 'false', desc: { zh: '允许清空', en: 'Allow clearing' } },
      { name: 'disabled / readOnly', type: 'boolean', default: 'false', desc: { zh: '禁用 / 只读', en: 'Disabled / read-only' } },
      {
        name: 'options',
        type: 'Partial<InputNumberOptions>',
        desc: {
          zh: '透传给 @ew-color-picker/input-number 的其余选项（如 formatter / parser / decimalSeparator / stringMode / mode / classNames / attrs / onStep / onClear），可序列化项变化时重建实例',
          en: 'Extra options forwarded to @ew-color-picker/input-number (formatter, parser, decimalSeparator, stringMode, mode, classNames, attrs, onStep, onClear…); the instance is rebuilt when serializable ones change',
        },
      },
    ],
  },
  {
    id: 'input-otp',
    group: 'form',
    name: { zh: 'InputOTP 验证码输入', en: 'InputOTP' },
    desc: {
      zh: '分格验证码输入：自动前进、退格回退、方向键移动、整段粘贴分发；默认只允许数字，可切换密文。',
      en: 'Segmented code input: auto advance, backspace retreat, arrow keys, paste distribution; numeric by default with mask.',
    },
    demo: () => <InputOTPDemo />,
    code: `import { InputOTP } from 'ew-solid-ui'

<InputOTP
  value={code()}
  onChange={setCode}
  length={6}
  onComplete={value => verify(value)}
/>

<InputOTP length={4} mask size="lg" numeric={false} value={pin()} onChange={setPin} />`,
    demos: [
      {
        title: { zh: '位数与尺寸', en: 'Length and size' },
        desc: {
          zh: 'length 控制格数，size 控制格子尺寸，mask 切换密文显示。',
          en: 'length sets the cell count, size scales the cells, and mask switches to masked display.',
        },
        demo: () => <OTPLengthDemo />,
        code: `import { createSignal } from 'solid-js'
import { InputOTP } from 'ew-solid-ui'

const [short, setShort] = createSignal('')
const [long, setLong] = createSignal('')

<InputOTP length={4} size="sm" value={short()} onChange={setShort} />
<InputOTP length={4} size="lg" mask value={long()} onChange={setLong} />`,
      },
      {
        title: { zh: '字母验证码与禁用', en: 'Alphanumeric and disabled' },
        desc: {
          zh: 'numeric={false} 允许字母输入；disabled 时保留内容但不可编辑。',
          en: 'numeric={false} allows letters; disabled keeps content while blocking edits.',
        },
        demo: () => <OTPAlphanumericDemo />,
        code: `import { createSignal } from 'solid-js'
import { InputOTP } from 'ew-solid-ui'

const [code, setCode] = createSignal('')

<InputOTP length={5} numeric={false} value={code()} onChange={setCode} />
<InputOTP length={6} disabled value="1234" />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string / (value: string) => void', desc: { zh: '受控内容', en: 'Controlled value' } },
      { name: 'length', type: 'number', default: '6', desc: { zh: '位数', en: 'Digit count' } },
      { name: 'numeric', type: 'boolean', default: 'true', desc: { zh: '只允许数字', en: 'Digits only' } },
      { name: 'mask', type: 'boolean', default: 'false', desc: { zh: '密文展示', en: 'Mask input' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'autoFocus', type: 'boolean', default: 'false', desc: { zh: '挂载后聚焦第一个空格', en: 'Focus first empty cell on mount' } },
      { name: 'invalid', type: 'boolean', default: 'false', desc: { zh: '异常态边框', en: 'Invalid border state' } },
      { name: 'onComplete', type: '(value: string) => void', desc: { zh: '填满时回调', en: 'Called when all cells are filled' } },
    ],
  },
  {
    id: 'mentions',
    group: 'form',
    name: { zh: 'Mentions 提及', en: 'Mentions' },
    desc: {
      zh: '文本域内输入触发字符（默认 @）弹出成员列表，支持过滤、方向键与 Enter 选择，Shift+Enter 换行。',
      en: 'Typing a trigger (default @) opens a member list with filtering, arrow keys and Enter; Shift+Enter inserts a newline.',
    },
    demo: () => <MentionsDemo />,
    code: `import { Mentions } from 'ew-solid-ui'

<Mentions
  value={text()}
  onChange={setText}
  items={[
    { key: 'alice', label: 'Alice', value: 'alice' },
    { key: 'bob', label: 'Bob', value: 'bob' },
  ]}
  onSelect={(item, value) => console.log(item.key, value)}
/>`,
    demos: [
      {
        title: { zh: '自定义触发符', en: 'Custom trigger' },
        desc: {
          zh: 'trigger 可改为 # 等字符，触发符前必须是行首或空白，因此邮箱不会误触发。',
          en: 'trigger can be any character such as #; it must follow a line start or whitespace, so emails never trigger.',
        },
        demo: () => <MentionsTriggerDemo />,
        code: `import { createSignal } from 'solid-js'
import { Mentions } from 'ew-solid-ui'

const [text, setText] = createSignal('')

<Mentions
  value={text()}
  onChange={setText}
  trigger="#"
  rows={3}
  placeholder="Type # to pick a tag"
  items={[
    { key: 'bug', label: 'Bug' },
    { key: 'feat', label: 'Feature' },
    { key: 'docs', label: 'Docs' },
  ]}
/>`,
      },
      {
        title: { zh: '多行高度与禁用', en: 'Rows and disabled' },
        desc: {
          zh: 'rows 控制输入区行数，Shift+Enter 换行、Enter 选中；disabled 关闭弹层与编辑。',
          en: 'rows sets the textarea height; Shift+Enter breaks lines while Enter picks; disabled turns off editing.',
        },
        demo: () => <MentionsDisabledDemo />,
        code: `import { createSignal } from 'solid-js'
import { Mentions } from 'ew-solid-ui'

const [text, setText] = createSignal('Notified @alice to handle it')

<Mentions value={text()} onChange={setText} rows={6} items={members} />
<Mentions value="Disabled content" rows={2} disabled items={members} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string / (value: string) => void', desc: { zh: '受控内容', en: 'Controlled value' } },
      { name: 'items', type: 'MentionItem[]', desc: { zh: '{ key, label?, value?, disabled? }', en: '{ key, label?, value?, disabled? }' } },
      { name: 'trigger', type: 'string', default: "'@'", desc: { zh: '触发字符', en: 'Trigger character' } },
      { name: 'rows', type: 'number', default: '3', desc: { zh: '文本域行数', en: 'Textarea rows' } },
      { name: 'onSelect', type: '(item: MentionItem, value: string) => void', desc: { zh: '选中成员后回调', en: 'Called after picking a member' } },
      { name: 'placeholder / disabled', type: 'string / boolean', desc: { zh: '占位与禁用', en: 'Placeholder and disabled' } },
      {
        name: 'appendTo',
        type: 'HTMLElement | string | false',
        default: 'document.body',
        desc: {
          zh: '候选面板挂载节点，默认挂到 body 以避免被 overflow: hidden 的祖先裁剪；传 false 回到就地定位（0.0.14-beta.20 起生效）',
          en: 'Suggestion panel mount target, body by default so overflow: hidden ancestors cannot clip it; pass false for in-place positioning (since 0.0.14-beta.20)',
        },
      },
    ],
  },
  {
    id: 'slider-captcha',
    group: 'form',
    name: { zh: 'SliderCaptcha 滑块验证', en: 'SliderCaptcha' },
    badge: { zh: '0.0.4 新增', en: 'New in 0.0.4' },
    desc: {
      zh: 'Pointer Events 拖动拼图块完成验证，松手后锁定并回传偏移量；只需传一张原图，组件会自动抠出拼图块并留下缺口，也支持异步挑战与禁用态。',
      en: 'Drag the puzzle piece with Pointer Events; release to lock and report the offset. Pass a single image and the component cuts out the piece with a gap behind it; async challenges and a disabled state are supported too.',
    },
    demo: () => <SliderCaptchaDemo />,
    code: `import { SliderCaptcha } from 'ew-solid-ui'

<SliderCaptcha
  src="/captcha-bg.jpg"
  onFinish={result => console.log(result.x, result.max)}
/>`,
    demos: [
      {
        title: { zh: '松手回传结果', en: 'Report the result on release' },
        desc: {
          zh: '拖动过程中只更新偏移，松手时才调用 onFinish；之后组件锁定，点击换图重新加载并复位。',
          en: 'Dragging only updates the offset; onFinish fires on release. The captcha then locks until refresh reloads and resets it.',
        },
        demo: () => <SliderCaptchaResultDemo />,
        code: `import { createSignal } from 'solid-js'
import { SliderCaptcha, Text, type SliderCaptchaResult } from 'ew-solid-ui'

const [result, setResult] = createSignal<SliderCaptchaResult | null>(null)

<SliderCaptcha
  src="/captcha-bg.jpg"
  onFinish={setResult}
  onRefresh={() => setResult(null)}
/>
<Text type="secondary">
  {result() ? \`x = \${result()!.x} · max = \${result()!.max}\` : 'Drag and release to see the result.'}
</Text>`,
      },
    ],
    props: [
      { name: 'load', type: '() => Promise<SliderCaptchaChallenge>', desc: { zh: '异步获取挑战（由后端出图），换图时重新调用', en: 'Async challenge loader from your backend, re-called on refresh' } },
      { name: 'src', type: 'string', desc: { zh: '原图：组件自动抠出拼图块并留下缺口，适合没有后端出图的场景', en: 'Source image; the component cuts out the piece and leaves a gap, for setups without backend rendering' } },
      { name: 'background / piece', type: 'string', desc: { zh: '直接提供已处理好的背景图与拼图块', en: 'Provide a pre-rendered background and piece' } },
      { name: 'targetY / token', type: 'number / string', desc: { zh: '拼图块初始顶部偏移 / 业务标识', en: 'Initial top offset / business token' } },
      { name: 'width / height / pieceSize', type: 'number', default: '280 / 150 / 50', desc: { zh: '尺寸与拼图块边长', en: 'Sizes and piece edge' } },
      { name: 'disabled', type: 'boolean', desc: { zh: '禁用拖动', en: 'Disable dragging' } },
      { name: 'onFinish', type: '(result: SliderCaptchaResult) => void', desc: { zh: '松手回调，x 为拼图块左侧偏移', en: 'Release callback, x is the piece offset' } },
      { name: 'onRefresh', type: '() => void', desc: { zh: '点击换图时的额外回调', en: 'Extra callback when refreshing' } },
    ],
  },
  {
    id: 'rich-text-editor',
    group: 'form',
    name: { zh: 'RichTextEditor', en: 'RichTextEditor' },
    desc: {
      zh: 'adapter 模式富文本容器；内置 contenteditable 兜底，可通过 createWangEditorAdapter 适配 wangEditor；支持受控值、只读/禁用、loading 与错误插槽。',
      en: 'Adapter-based rich text container; ships a contenteditable fallback and can host wangEditor through createWangEditorAdapter; supports controlled values, read-only/disabled states, plus loading and error slots.',
    },
    demo: () => <RichTextEditorDemo />,
    code: `import { createSignal } from 'solid-js'
import { RichTextEditor } from 'ew-solid-ui'

const [html, setHtml] = createSignal('<p>Hello</p>')

<RichTextEditor
  value={html()}
  onChange={setHtml}
  minHeight={160}
  placeholder="Type something…"
  ariaLabel="Rich text editor"
/>`,
    demos: [
      {
        title: { zh: '默认 contenteditable 适配器', en: 'Default contenteditable adapter' },
        since: '0.0.12',
        desc: {
          zh: '不传 adapter 时使用内置的 contenteditable 实现，无需任何第三方依赖；编辑后 onChange 回传 HTML，可直接渲染出来。',
          en: 'Without adapter the built-in contenteditable implementation takes over with no third-party dependency; onChange reports the HTML, which can be rendered as-is.',
        },
        demo: () => <RichTextEditorDemo />,
        code: `import { createSignal } from 'solid-js'
import { RichTextEditor } from 'ew-solid-ui'

const [html, setHtml] = createSignal('<p>Hello</p>')

<RichTextEditor value={html()} onChange={setHtml} minHeight={160} />
<div class="doc-note">{html()}</div>`,
      },
      {
        title: { zh: '受控 + 只读切换', en: 'Controlled with a read-only toggle' },
        since: '0.0.12',
        desc: {
          zh: 'value 完全受控；readOnly 走适配器的 setReadOnly，切换时不会重建实例，内容与光标都保持原位。',
          en: 'The value is fully controlled; readOnly goes through the adapter setReadOnly, so toggling never rebuilds the instance and the content stays put.',
        },
        demo: () => <RichTextEditorReadOnlyDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, RichTextEditor } from 'ew-solid-ui'

const [readOnly, setReadOnly] = createSignal(false)
const [html, setHtml] = createSignal('<p>Edit me, then lock the editor.</p>')

<RichTextEditor value={html()} onChange={setHtml} readOnly={readOnly()} minHeight={160} />
<Button size="sm" variant="ghost" onClick={() => setReadOnly(value => !value)}>
  {readOnly() ? 'readOnly = true' : 'readOnly = false'}
</Button>`,
      },
      {
        title: { zh: 'wangEditor 适配', en: 'wangEditor adapter' },
        since: '0.0.12',
        desc: {
          zh: '把 @wangeditor/editor 模块交给 createWangEditorAdapter 即可接管编辑区与工具栏；组件本身不依赖 wangEditor，未安装的项目不受影响。',
          en: 'Hand the @wangeditor/editor module to createWangEditorAdapter to own the editable area and toolbar; the component itself never depends on wangEditor, so projects without it are unaffected.',
        },
        demo: () => <RichTextEditorWangEditorDemo />,
        code: `import * as wangEditor from '@wangeditor/editor'
import { RichTextEditor, createWangEditorAdapter } from 'ew-solid-ui'

const adapter = createWangEditorAdapter(wangEditor, { toolbar: true })

<RichTextEditor adapter={adapter} value={html()} onChange={setHtml} minHeight={240} />`,
      },
    ],
    props: [
      {
        name: 'adapter',
        type: 'RichTextAdapter',
        default: 'defaultContentEditableAdapter',
        desc: { zh: '编辑器适配器，替换内置的 contenteditable 实现', en: 'Editor adapter replacing the built-in contenteditable one' },
      },
      { name: 'value', type: 'string', desc: { zh: '受控 HTML', en: 'Controlled HTML' } },
      { name: 'defaultValue', type: 'string', default: "''", desc: { zh: '非受控初始 HTML', en: 'Initial HTML for uncontrolled usage' } },
      { name: 'onChange', type: '(value: string) => void', desc: { zh: '内容变化回调', en: 'Change handler' } },
      { name: 'placeholder', type: 'string', desc: { zh: '占位文案', en: 'Placeholder' } },
      { name: 'readOnly', type: 'boolean', default: 'false', desc: { zh: '只读，内容保留但不可编辑', en: 'Read-only, content stays visible but locked' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用，同时应用禁用样式', en: 'Disabled, also applies the disabled style' } },
      { name: 'minHeight', type: 'number | string', default: '160', desc: { zh: '编辑区最小高度，数字按 px 处理', en: 'Minimum editor height, numbers become px' } },
      { name: 'maxHeight', type: 'number | string', desc: { zh: '编辑区最大高度，超出后内部滚动', en: 'Maximum height, the editor scrolls beyond it' } },
      { name: 'ariaLabel', type: 'string', desc: { zh: '编辑区无障碍名称', en: 'Accessible name of the editable area' } },
      { name: 'loadingFallback', type: 'JSX.Element', default: '<Spin size="sm" />', desc: { zh: '适配器就绪前的占位', en: 'Placeholder before the adapter is ready' } },
      { name: 'errorFallback', type: 'JSX.Element', desc: { zh: '挂载失败时的占位', en: 'Placeholder when mounting fails' } },
      { name: 'onReady', type: '(instance: RichTextAdapterInstance) => void', desc: { zh: '适配器就绪后回调，暴露实例供高级操作', en: 'Fired when ready, exposing the instance for advanced use' } },
      { name: 'onError', type: '(error: unknown) => void', desc: { zh: '挂载异常回调', en: 'Mount error handler' } },
      { name: 'class', type: 'string', desc: { zh: '根节点类名', en: 'Root class' } },
      { name: 'style', type: 'JSX.CSSProperties', desc: { zh: '根节点内联样式', en: 'Root inline style' } },
    ],
  },
  {
    id: 'code-editor',
    group: 'form',
    name: { zh: 'CodeEditor', en: 'CodeEditor' },
    desc: {
      zh: 'adapter 模式代码编辑器；默认通过 iframe 嵌入 ew-code-editor 并双向同步（ready / change / get / value / readonly），也可用 createMonacoAdapter 适配 Monaco；支持语言/主题切换、自动布局与受控值。',
      en: 'Adapter-based code editor; embeds ew-code-editor by default with two-way sync (ready / change / get / value / readonly), or hosts Monaco through createMonacoAdapter; supports language/theme switching, automatic layout and controlled values.',
    },
    demo: () => <CodeEditorDemo />,
    code: `import { createSignal } from 'solid-js'
import { CodeEditor } from 'ew-solid-ui'

const [code, setCode] = createSignal('const answer = 42')

<CodeEditor
  value={code()}
  onChange={setCode}
  language="html"
  minHeight={200}
  ariaLabel="Code editor"
/>`,
    demos: [
      {
        title: { zh: '编辑区切换与实时统计', en: 'Pane switch with live stats' },
        since: '0.0.12',
        desc: {
          zh: '不传 adapter 时默认嵌入 ew-code-editor；language 决定写入 html / css / js 哪个编辑区，改动经 postMessage 回传，值仍由外部状态托管。',
          en: 'Without an adapter the editor embeds ew-code-editor by default; language picks which pane (html / css / js) receives the value, edits come back over postMessage and the value stays in your own state.',
        },
        demo: () => <CodeEditorDemo />,
        code: `import { createSignal } from 'solid-js'
import { CodeEditor, Select, Text } from 'ew-solid-ui'

const samples = {
  html: '<section class="card">Hello</section>',
  css: '.card { padding: 24px }',
  js: "document.querySelector('.card')",
}

const [target, setTarget] = createSignal('html')
const [code, setCode] = createSignal(samples.html)

<Select
  size="sm"
  value={target()}
  options={['html', 'css', 'js'].map(value => ({ label: value, value }))}
  onSelect={value => {
    setTarget(value)
    setCode(samples[value])
  }}
/>
<CodeEditor value={code()} onChange={setCode} language={target()} minHeight={260} />
<Text type="secondary">
  {code().split('\\n').length} lines · {code().length} characters
</Text>`,
      },
      {
        title: { zh: 'Monaco 适配', en: 'Monaco adapter' },
        since: '0.0.12',
        desc: {
          zh: '把 monaco-editor 命名空间交给 createMonacoAdapter 即可接入；组件监听容器尺寸后调用 layout()，因此适配器里关闭了 automaticLayout。',
          en: 'Hand the monaco-editor namespace to createMonacoAdapter; the component calls layout() after observing the container, so the adapter turns automaticLayout off.',
        },
        demo: () => <CodeEditorMonacoDemo />,
        code: `import * as monaco from 'monaco-editor'
import { createSignal } from 'solid-js'
import { CodeEditor, createMonacoAdapter } from 'ew-solid-ui'

const monacoAdapter = createMonacoAdapter(monaco, {
  language: 'typescript',
  theme: 'vs-dark',
})

const [code, setCode] = createSignal('const answer: number = 42')

<CodeEditor
  adapter={monacoAdapter}
  value={code()}
  onChange={setCode}
  language="typescript"
  theme="vs-dark"
  minHeight={240}
/>`,
      },
    ],
    props: [
      {
        name: 'adapter',
        type: 'CodeEditorAdapter',
        default: 'defaultCodeEditorAdapter',
        desc: { zh: '编辑器适配器，默认为嵌入 ew-code-editor', en: 'Editor adapter, defaults to embedding ew-code-editor' },
      },
      { name: 'value', type: 'string', desc: { zh: '受控值', en: 'Controlled value' } },
      { name: 'defaultValue', type: 'string', default: "''", desc: { zh: '非受控初始值', en: 'Initial value for uncontrolled usage' } },
      { name: 'onChange', type: '(value: string) => void', desc: { zh: '内容变化回调', en: 'Change handler' } },
      { name: 'language', type: 'string', default: "'plaintext'", desc: { zh: '语言标识，透传给适配器', en: 'Language identifier forwarded to the adapter' } },
      { name: 'theme', type: 'string', default: "'light'", desc: { zh: '主题标识，透传给适配器', en: 'Theme identifier forwarded to the adapter' } },
      { name: 'readOnly', type: 'boolean', default: 'false', desc: { zh: '只读，内容保留但不可编辑', en: 'Read-only, content stays visible but locked' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用，同时应用禁用样式', en: 'Disabled, also applies the disabled style' } },
      { name: 'minHeight', type: 'number | string', default: '200', desc: { zh: '编辑区最小高度，数字按 px 处理', en: 'Minimum editor height, numbers become px' } },
      { name: 'maxHeight', type: 'number | string', desc: { zh: '编辑区最大高度', en: 'Maximum editor height' } },
      { name: 'ariaLabel', type: 'string', desc: { zh: '编辑区无障碍名称', en: 'Accessible name of the editable area' } },
      { name: 'loadingFallback', type: 'JSX.Element', default: '<Spin size="sm" />', desc: { zh: '适配器就绪前的占位', en: 'Placeholder before the adapter is ready' } },
      { name: 'errorFallback', type: 'JSX.Element', desc: { zh: '挂载失败时的占位', en: 'Placeholder when mounting fails' } },
      { name: 'onReady', type: '(instance: CodeEditorAdapterInstance) => void', desc: { zh: '适配器就绪后回调，暴露实例供高级操作', en: 'Fired when ready, exposing the instance for advanced use' } },
      { name: 'onError', type: '(error: unknown) => void', desc: { zh: '挂载异常回调', en: 'Mount error handler' } },
      { name: 'class', type: 'string', desc: { zh: '根节点类名', en: 'Root class' } },
      { name: 'style', type: 'JSX.CSSProperties', desc: { zh: '根节点内联样式', en: 'Root inline style' } },
    ],
  },
]
