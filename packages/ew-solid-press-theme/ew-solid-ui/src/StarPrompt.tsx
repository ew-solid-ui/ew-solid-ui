import { createSignal, onCleanup, onMount } from 'solid-js'
import { Button, Icon, Modal } from 'ew-solid-ui'
import { isZh, useDocs } from 'ew-solid-press/runtime'

/** 目标 Star 数：未达成时展示进度条 / Star goal; the progress bar shows until it is reached */
const DEFAULT_GOAL = 100
/** 首次进入页面后的等待时间，先让读者看到内容 / Delay before the first prompt, so readers see content first */
const SHOW_DELAY = 8000
/** 正在输入时顺延的时长，避免抢走搜索框焦点 / Postpone while typing, so the search box never loses focus */
const RETRY_DELAY = 10000
/** 关闭后的冷却天数，避免反复打扰 / Cooldown after dismissal, so the prompt never nags */
const SNOOZE_DAYS = 14
/** Star 数缓存时长：GitHub 未登录接口每小时 60 次 / Star cache TTL: the unauthenticated GitHub API allows 60 calls per hour */
const STAR_CACHE_TTL = 6 * 60 * 60 * 1000
/**
 * 已知 Star 数兜底：公共接口按 IP 限流，被拦时仍然展示计数与进度条，
 * 数值不需要精确，接口恢复后会被真实值覆盖
 * Known-star fallback: the public API is rate limited per IP, so the count and progress bar
 * still render when it is blocked; the number need not be exact because the live value
 * replaces it once the API responds.
 */
const KNOWN_STARS = 5

interface StarCache {
  count: number
  at: number
}

const readStarCache = (key: string): StarCache | undefined => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return undefined
    const parsed = JSON.parse(raw) as StarCache
    return typeof parsed?.count === 'number' ? parsed : undefined
  } catch {
    // 隐私模式下读取会抛错，直接当作没有缓存 / Reading throws in private mode; treat it as no cache
    return undefined
  }
}

const writeStarCache = (key: string, count: number) => {
  try {
    localStorage.setItem(key, JSON.stringify({ count, at: Date.now() } satisfies StarCache))
  } catch {
    // 写不进去只影响下次的初始值 / A failed write only affects the next initial value
  }
}

const readDismissedAt = (key: string) => {
  try {
    return Number(localStorage.getItem(key) ?? 0)
  } catch {
    return 0
  }
}

const writeDismissedAt = (key: string) => {
  try {
    localStorage.setItem(key, String(Date.now()))
  } catch {
    // 隐私模式下无法持久化，本次仍然关闭 / Persisting fails in private mode, but this session still closes it
  }
}

/** 焦点是否落在可编辑控件里 / Whether focus sits inside an editable control */
const isEditing = () => {
  const el = document.activeElement as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

/**
 * Star 引导弹窗：首次访问若干秒后提示点 Star，关闭后冷却两周。仓库与目标数来自
 * `themeConfig.starPrompt`，没配就完全不渲染（本组件只在配置存在时挂载）。
 * Star prompt: asks for a star a few seconds into the first visit and snoozes for two weeks once
 * dismissed. The repo and goal come from `themeConfig.starPrompt`; the component is only mounted
 * when that config exists.
 */
export const StarPrompt = () => {
  const docs = useDocs()
  const zh = (): boolean => isZh(docs.lang)
  const settings = () => docs.themeConfig.starPrompt
  const goal = (): number => settings()?.goal ?? DEFAULT_GOAL
  const repo = (): string => settings()?.repo ?? ''
  // 存储键带上仓库名，同域部署多个文档站时互不干扰
  // Storage keys carry the repo name so several docs sites on one origin do not clash
  const promptKey = (): string => `ew-doc-star-prompt:${repo()}`
  const starKey = (): string => `ew-doc-stars:${repo()}`

  const [open, setOpen] = createSignal(false)
  const [stars, setStars] = createSignal<number>(KNOWN_STARS)

  const dismiss = () => {
    setOpen(false)
    writeDismissedAt(promptKey())
  }

  const remaining = () => Math.max(goal() - stars(), 0)
  const reached = () => stars() >= goal()
  const percent = () => Math.min(Math.round((stars() / goal()) * 100), 100)

  const loadStars = () => {
    const cached = readStarCache(starKey())
    if (cached) {
      setStars(cached.count)
      if (Date.now() - cached.at < STAR_CACHE_TTL) return
    }
    void fetch(`https://api.github.com/repos/${repo()}`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(res => (res.ok ? res.json() : undefined))
      .then((data?: { stargazers_count?: number }) => {
        if (typeof data?.stargazers_count !== 'number') return
        setStars(data.stargazers_count)
        writeStarCache(starKey(), data.stargazers_count)
      })
      .catch(() => {
        // 网络失败时沿用缓存或兜底值 / Keep the cached or fallback value when the request fails
      })
  }

  onMount(() => {
    loadStars()

    if (Date.now() - readDismissedAt(promptKey()) < SNOOZE_DAYS * 24 * 60 * 60 * 1000) return

    let timer = 0
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        if (isEditing()) {
          schedule(RETRY_DELAY)
          return
        }
        setOpen(true)
      }, delay)
    }
    schedule(SHOW_DELAY)
    onCleanup(() => window.clearTimeout(timer))
  })

  return (
    <Modal
      open={open()}
      class="ew-doc-star-prompt"
      title={
        reached()
          ? zh()
            ? '感谢你的支持'
            : 'Thanks for the support'
          : zh()
            ? `帮我们冲到 ${goal()} 个 Star`
            : `Help us reach ${goal()} stars`
      }
      onClose={dismiss}
      footer={
        <div class="ew-doc-star-prompt__actions">
          <Button variant="text" onClick={dismiss}>
            {zh() ? '稍后再说' : 'Maybe later'}
          </Button>
          <Button
            href={`https://github.com/${repo()}`}
            target="_blank"
            rel="noreferrer"
            onClick={dismiss}
          >
            <Icon name="github" size={15} />
            {zh() ? '在 GitHub 上 Star' : 'Star on GitHub'}
          </Button>
        </div>
      }
    >
      <p class="ew-doc-star-prompt__desc">
        {zh()
          ? '如果这个组件库省下了你的时间，点一个 Star 只要几秒，也能让更多开发者发现它。'
          : 'If this library saved you time, a star on GitHub only takes a moment and helps more developers find it.'}
      </p>
      <div class="ew-doc-star-prompt__stats">
        <span class="ew-doc-star-prompt__count">
          <Icon name="star" size="sm" />
          {stars().toLocaleString('en-US')}
        </span>
        <span class="ew-doc-star-prompt__left">
          {reached()
            ? zh()
              ? '目标已达成'
              : 'Goal reached'
            : zh()
              ? `还差 ${remaining()} 个`
              : `${remaining()} to go`}
        </span>
      </div>
      <div
        class="ew-doc-star-prompt__bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={goal()}
        aria-valuenow={stars()}
        aria-label={zh() ? `距离 ${goal()} 个 Star 的进度` : `Progress towards ${goal()} stars`}
      >
        <span class="ew-doc-star-prompt__bar-fill" style={{ width: `${percent()}%` }} />
      </div>
    </Modal>
  )
}