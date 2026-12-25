/** 组件内置文案字典：所有语言包都必须实现该结构 */

export interface LocaleMessages {
  pagination: {
    label: string
    prev: string
    next: string
    info: (total: number, current: number, totalPages: number) => string
    pageSize: (size: number) => string
    jumpTo: string
    page: string
    jump: string
  }
  table: {
    empty: string
    loading: string
    selectAll: string
    selectRow: string
    sort: string
    edit: string
    save: string
    cancel: string
    actions: string
    expand: string
    collapse: string
  }
  select: {
    placeholder: string
    empty: string
    noMatch: string
    loading: string
  }
  modal: {
    close: string
  }
  field: {
    /** 清空输入框的可访问名称 / Accessible name of the input clear button */
    clear: string
  }
  confirm: {
    title: string
    cancel: string
    confirm: string
    /** 单按钮提示弹窗的按钮文案 */
    ok: string
    infoTitle: string
    successTitle: string
    warningTitle: string
    errorTitle: string
  }
  toast: {
    close: string
  }
  codeBlock: {
    copy: string
    copied: string
    expand: string
    collapse: string
  }
  typography: {
    copy: string
    copied: string
  }
  layout: {
    collapse: string
    expand: string
  }
  alert: {
    close: string
  }
  tag: {
    close: string
  }
  empty: {
    description: string
  }
  upload: {
    text: string
    dragText: string
    hint: string
    remove: string
  }
  cascader: {
    placeholder: string
    empty: string
  }
  tree: {
    empty: string
  }
  treeSelect: {
    placeholder: string
    selectedPrefix: string
    clear: string
  }
  transfer: {
    sourceTitle: string
    targetTitle: string
    searchPlaceholder: string
    empty: string
  }
  autoComplete: {
    empty: string
  }
  bubble: {
    loading: string
    copy: string
    copied: string
    backToBottom: string
  }
  sender: {
    placeholder: string
    send: string
    cancel: string
    speech: string
  }
  conversations: {
    more: string
  }
  welcome: {
    title: string
    description: string
  }
  suggestion: {
    more: string
  }
  carousel: {
    prev: string
    next: string
  }
  notification: {
    close: string
  }
  backTop: {
    label: string
  }
  readAloud: {
    read: string
    loading: string
    pause: string
    resume: string
    stop: string
    unsupported: string
  }
  calendar: {
    prevYear: string
    nextYear: string
    backToMonth: string
  }
  otp: {
    label: (index: number, total: number) => string
  }
  mentions: {
    empty: string
  }
  qrcode: {
    failed: string
  }
  sliderCaptcha: {
    /** 验证区域的名称 */
    label: string
    /** 滑轨的可访问名称 */
    handle: string
    /** 滑轨中的操作提示 */
    hint: string
    loading: string
    failed: string
    refresh: string
  }
  sharePoster: {
    /** 默认触发器文案 */
    trigger: string
    generating: string
    /** 预览层标题与可访问名称 */
    title: string
    preview: string
    download: string
    close: string
    failed: string
    /** 二维码卡文案 */
    scan: string
    scanHint: string
  }
  tour: {
    prev: string
    next: string
    finish: string
    step: (current: number, total: number) => string
  }
  datePicker: {
    placeholder: string
    clear: string
    clearLabel: string
    today: string
    backToDate: string
    prevMonth: string
    nextMonth: string
    prevYearPage: string
    nextYearPage: string
    selectYearTitle: string
    yearUnit: string
    monthUnit: string
    yearRange: (start: number, end: number) => string
    weekdays: readonly string[]
    startDate: string
    endDate: string
    selectStart: string
    selectEnd: string
  }
  timePicker: {
    placeholder: string
    hour: string
    minute: string
    cancel: string
    confirm: string
    start: string
    end: string
  }
  colorPicker: {
    clear: string
    confirm: string
  }
  image: {
    placeholder: string
    preview: string
    close: string
  }
  password: {
    show: string
    hide: string
    /** 强度文案，下标 0-4 */
    strength: readonly string[]
  }
  tabs: {
    close: string
  }
  rate: {
    /** 评分组的可访问名称 / Accessible name of the rating group */
    label: string
    /** 单颗星的单位词，用于「1 星」/ Unit word for one star, as in "1 Star" */
    star: string
  }
  /** 主题切换器文案 */
  theme: {
    label: string
    /** 自定义主题入口 / Custom theme entry */
    custom: string
    /** 模式分组标题 / Mode group label */
    mode: string
    /** 浅色模式 / Light mode */
    light: string
    /** 深色模式 / Dark mode */
    dark: string
    /** 跟随系统 / Follow the system */
    system: string
    /** 自定义面板中的「主色」/ "Accent" in the custom panel */
    accent: string
    /** 自定义面板中的「底色」/ "Base" in the custom panel */
    paper: string
    /** 自定义面板中的「文字」/ "Text" in the custom panel */
    ink: string
    /** 自定义面板的重置按钮 / Reset button of the custom panel */
    reset: string
  }
  /** 后台管理方案（ew-solid-ui-admin）文案 */
  admin: {
    signIn: string
    signInTitle: string
    signInSubtitle: string
    username: string
    usernamePlaceholder: string
    password: string
    passwordPlaceholder: string
    usernameRequired: string
    passwordRequired: string
    signInFailed: string
    signOut: string
    profile: string
    settings: string
    theme: string
    notifications: string
    menu: string
    create: string
    edit: string
    delete: string
    save: string
    cancel: string
    actions: string
    back: string
    home: string
    empty: string
    deleteConfirm: (name: string) => string
    deleteSuccess: string
    saveSuccess: string
    forbiddenTitle: string
    forbiddenDesc: string
    notFoundTitle: string
    notFoundDesc: string
    serverErrorTitle: string
    serverErrorDesc: string
    editorLoading: string
    /** 页脚友情链接标题 */
    links: string
    /** 页脚「在线代码编辑器」链接文案 */
    codeEditor: string
  }
  /** 高级组件（ew-solid-pro）文案 */
  pro: {
    search: string
    reset: string
    submit: string
    expand: string
    collapse: string
    density: string
    densityDefault: string
    densityMiddle: string
    densitySmall: string
    /** JSON Schema 表单校验与操作文案 */
    jsonRequired: (label: string) => string
    jsonType: (label: string, type: string) => string
    jsonRange: (label: string, min?: number, max?: number) => string
    jsonLength: (label: string, min?: number, max?: number) => string
    jsonPattern: (label: string) => string
    jsonEmail: (label: string) => string
    jsonEnum: (label: string) => string
    jsonItems: (label: string, min?: number, max?: number) => string
    jsonErrors: (count: number) => string
    jsonAdd: string
    jsonRemove: string
    jsonMoveUp: string
    jsonMoveDown: string
    jsonEmpty: string
    /** 值班表（DutyRoster）文案 */
    dutyRosterSearch: string
    dutyRosterRestore: string
    dutyRosterPublish: (count: number) => string
    dutyRosterRestoreTitle: string
    dutyRosterRestoreDesc: string
    dutyRosterSwitchTitle: string
    dutyRosterSwitchDesc: string
    dutyRosterPublishSuccess: string
    dutyRosterPublishFailed: string
    dutyRosterAddShift: string
    dutyRosterEditShift: string
    dutyRosterShiftName: string
    /** 默认三班的名称 / Names of the three default shifts */
    dutyRosterShiftMorning: string
    dutyRosterShiftAfternoon: string
    dutyRosterShiftEvening: string
    dutyRosterShiftTime: string
    dutyRosterShiftPerson: string
    dutyRosterRequired: string
    dutyRosterEmpty: string
    dutyRosterWeekdays: string[]
    dutyRosterAdd: string
    dutyRosterEdit: string
    dutyRosterDelete: string
    dutyRosterCancel: string
    dutyRosterConfirm: string
    dutyRosterEditHint: string
    dutyRosterDeleteShift: string
  }
  /** 画布 / Canvas */
  canvas: {
    /** 无法创建上下文时的兜底文案 */
    fallback: string
    /** 环境没有 navigator.gpu */
    noSupport: string
    /** 拿不到 GPU 适配器 */
    noAdapter: string
    /** 适配器拒绝请求设备 */
    noDevice: string
    /** 上下文丢失 */
    lost: string
    /** 画布默认可访问名称 */
    label: string
  }
  /** 加载遮罩 / Loading overlay */
  loadingOverlay: {
    label: string
    /** 失败态文案 */
    error: string
    /** 重试按钮文案 */
    retry: string
  }
  /** 调参面板 / Control panel */
  controlPanel: {
    title: string
    toggle: string
    reset: string
  }
  /** 数字输入 / Number input */
  numberInput: {
    /** 输入框缺省可访问名称 / Default accessible name of the input */
    label: string
    /** 步进按钮名称 / Step button names */
    increase: string
    decrease: string
    /** 清除按钮名称 / Clear button name */
    clear: string
  }
}
