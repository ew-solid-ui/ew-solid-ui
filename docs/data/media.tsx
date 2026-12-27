import { For, createSignal } from 'solid-js'
import {
  AudioPlayer,
  Button,
  Canvas,
  LoadingOverlay,
  ReadAloud,
  SharePoster,
  Text,
  VideoPlayer,
  toast,
} from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

const VIDEO_SRC = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
// 示例音频：Bob A. Feldman《Camp Wellington》，CC0 1.0，随文档本地托管
const AUDIO_SRC = 'audio/camp-wellington.mp3'

// 歌词时间轴按人声分段校准（与音频逐句对齐）
const CAMP_LRC = `[00:00.00]Oh, welcome to the camp,
[00:03.69]Camp Wellington
[00:06.00]Yes, welcome to the camp,
[00:09.12]Camp Wellington
[00:11.00]You'll find joy wherever you go
[00:15.00]At the camp that's called our
[00:19.61]Camp Wellington
[00:22.00]The counselors are all friendly at
[00:25.47]Camp Wellington
[00:27.00]The counselors are all friendly at
[00:30.47]Camp Wellington
[00:32.00]You'll find love wherever you go
[00:36.00]In the camp that's called our
[00:40.61]Camp Wellington
[00:43.00]Too bad your job ain't like Camp Wellington
[00:47.00]But instead like a joyless cage
[00:54.00]Too bad oligarchs have ruined it all
[00:58.00]For campers when they start to age
[01:04.00]There's swimming in the lake at
[01:07.37]Camp Wellington
[01:09.00]There's swimming in the lake at
[01:12.37]Camp Wellington
[01:14.00]You'll find beauty wherever you go
[01:18.00]In the camp that's called our
[01:23.27]Camp Wellington
[01:26.00]The food is free and healthy at
[01:29.37]Camp Wellington
[01:31.00]The food is free and healthy at
[01:33.70]Camp Wellington
[01:35.00]You'll find wellness wherever you go
[01:39.00]In the camp that's called our
[01:43.61]Camp Wellington
[01:46.00]Too bad your job ain't like Camp Wellington
[01:50.00]But instead like a joyless cage
[01:57.00]Too bad oligarchs have ruined it all
[02:01.00]For campers when they start to age
[02:07.00]Yes, welcome to the camp,
[02:10.12]Camp Wellington
[02:12.00]Oh, welcome to the camp,
[02:14.46]Camp Wellington
[02:16.00]You'll find joy wherever you go
[02:20.00]In the camp that's called our
[02:23.95]Camp Wellington`

function VideoDemo() {
  const t = useDocT()
  const [time, setTime] = createSignal('')

  return (
    <div class="doc-col">
      <div style={{ 'max-width': '640px' }}>
        <VideoPlayer
          src={VIDEO_SRC}
          volume={0.7}
          onTimeUpdate={(current, duration) => setTime(`${current.toFixed(1)}s / ${duration.toFixed(1)}s`)}
          customControls={[
            {
              id: 'like',
              title: t('Save to favorites', '收藏'),
              label: '♡',
              onClick: () => toast.info(t('Saved to favorites', '已收藏')),
            },
          ]}
        />
      </div>
      <Text type="secondary">{time()}</Text>
    </div>
  )
}

function VideoAutoplayDemo() {
  const t = useDocT()
  const [status, setStatus] = createSignal(t('Waiting to play', '等待播放'))

  return (
    <div class="doc-col" style={{ 'max-width': '640px' }}>
      <VideoPlayer
        src={VIDEO_SRC}
        autoplay
        volume={0}
        fitMode="contain"
        seekStep={10}
        seekStepLarge={30}
        onPlay={() => setStatus(t('Playing (muted)', '播放中（静音）'))}
        onPause={() => setStatus(t('Paused', '已暂停'))}
      />
      <div class="doc-row">
        <Text type="secondary">
          {t('Current status:', '当前状态：')} {status()}
        </Text>
        <Text type="secondary">
          {t('Arrow keys ±10s, Shift + arrow keys ±30s', '方向键 ±10s，Shift + 方向键 ±30s')}
        </Text>
      </div>
      <div class="doc-note">
        {t(
          'When the browser blocks autoplay in unmuted scenarios the vendor falls back to muted; fitMode="contain" keeps the full frame without changing the video ratio.',
          'autoplay 在有声场景被浏览器拦截时由厂商静音兜底；fitMode="contain" 保持完整画面，不改动视频比例。',
        )}
      </div>
    </div>
  )
}

function VideoCustomControlDemo() {
  const t = useDocT()
  const [liked, setLiked] = createSignal(false)
  const [showShare, setShowShare] = createSignal(true)
  const [lastAction, setLastAction] = createSignal(t('No actions yet', '还没有操作'))

  return (
    <div class="doc-col" style={{ 'max-width': '640px' }}>
      <VideoPlayer
        src={VIDEO_SRC}
        volume={0.4}
        customControls={[
          {
            id: 'like',
            title: liked() ? t('Remove from favorites', '取消收藏') : t('Save to favorites', '收藏'),
            label: liked() ? '♥' : '♡',
            active: liked(),
            onClick: () => {
              setLiked(!liked())
              setLastAction(
                liked() ? t('Saved to favorites', '已收藏') : t('Removed from favorites', '已取消收藏'),
              )
            },
          },
          {
            id: 'share',
            title: t('Share', '分享'),
            label: '⤴',
            visible: showShare(),
            onClick: () => setLastAction(t('Playback link copied', '已复制播放链接')),
          },
        ]}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setShowShare(!showShare())}>
          {showShare() ? t('Hide share button', '隐藏分享按钮') : t('Show share button', '显示分享按钮')}
        </Button>
        <Text type="secondary">{lastAction()}</Text>
      </div>
      <div class="doc-note">
        {t(
          'customControls changes are synced incrementally by the vendor: active toggles the selected state and visible controls display, without rebuilding the player or interrupting playback.',
          'customControls 变化时走厂商的增量同步：active 切换选中态、visible 控制显隐，都不会重建播放器打断播放。',
        )}
      </div>
    </div>
  )
}

function AudioDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '560px' }}>
      <AudioPlayer
        mode="cycle"
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC, lrc: CAMP_LRC }]}
      />
      <Text type="secondary">
        {t(
          'Demo audio: Bob A. Feldman — "Camp Wellington", contributed to the public domain under CC0 1.0; the lyric timeline is aligned line by line with the vocals.',
          '示例音频：Bob A. Feldman《Camp Wellington》，CC0 1.0 公共领域贡献，歌词时间轴按人声逐句校准。',
        )}
      </Text>
    </div>
  )
}

/* ---------------- AudioPlayer ---------------- */

function AudioPlayerNoLyricsDemo() {
  const t = useDocT()
  const [playing, setPlaying] = createSignal(false)

  return (
    <div class="doc-col" style={{ 'max-width': '520px' }}>
      <AudioPlayer
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC }]}
        mode="once"
        volume={0.5}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <Text type="secondary">
        {playing()
          ? t('Playing, repeating the single track (mode="once")', '播放中，单曲循环（mode="once"）')
          : t(
              'Not playing: the lyrics area hides automatically when lrc is omitted',
              '未播放：不传 lrc 时歌词区自动隐藏',
            )}
      </Text>
      <div class="doc-note">
        {t(
          'Without lyrics the vendor does not render the lyrics panel, keeping only the cover, progress, volume and mode switching.',
          '曲目没有歌词时厂商不渲染歌词面板，只保留封面、进度、音量与循环切换。',
        )}
      </div>
    </div>
  )
}

function AudioPlayerModeDemo() {
  const t = useDocT()
  const modes = () =>
    [
      { value: 'cycle', label: t('Repeat playlist', '列表循环') },
      { value: 'once', label: t('Repeat one', '单曲循环') },
      { value: 'random', label: t('Shuffle', '随机播放') },
    ] as const
  const [mode, setMode] = createSignal<'cycle' | 'once' | 'random'>('cycle')
  const [playing, setPlaying] = createSignal(false)
  const [trackLog, setTrackLog] = createSignal(t('No track change yet', '尚未触发切歌'))

  return (
    <div class="doc-col" style={{ 'max-width': '560px' }}>
      <div class="doc-row">
        <For each={modes()}>
          {item => (
            <Button
              size="sm"
              variant={mode() === item.value ? 'primary' : 'default'}
              onClick={() => setMode(item.value)}
            >
              {item.label}
            </Button>
          )}
        </For>
      </div>
      <AudioPlayer
        tracks={[{ name: 'Camp Wellington', src: AUDIO_SRC, lrc: CAMP_LRC }]}
        mode={mode()}
        volume={0.6}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTrackChange={(index, track) =>
          setTrackLog(
            t(`Track ${index + 1}: ${track.name}`, `第 ${index + 1} 首：${track.name}`),
          )
        }
      />
      <Text type="secondary">
        {playing() ? t('Playing', '播放中') : t('Not playing', '未播放')} · {t('Current mode', '当前模式')}{' '}
        {mode()} · {trackLog()}
      </Text>
      <div class="doc-note">
        {t(
          'Changing mode only calls the instance setMode, so the player is not rebuilt and playback progress is not interrupted.',
          'mode 变化只调用实例的 setMode，不会重建播放器，播放进度不会被打断。',
        )}
      </div>
    </div>
  )
}

/* ---------------- SharePoster ---------------- */

function SharePosterDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '480px' }}>
      <SharePoster
        title={t('How a component library keeps its style', '组件库如何保持风格一致')}
        subtitle={t('Tokens, composition and copy', '令牌、组合与文案')}
        description={t(
          'Every surface is built from the same tokens: paper, ink, accent and line. Compose components instead of rewriting markup, and keep copy in the locale pack.',
          '所有界面都来自同一套令牌：纸色、墨色、强调色与描边。组合现有组件而不是重写结构，文案统一交给语言包。',
        )}
        tags={[t('Design tokens', '设计令牌'), t('Composition', '组合'), t('i18n', '国际化')]}
        meta={t('2026-11-30 · 5 min read', '2026-11-30 · 阅读 5 分钟')}
        brand={t('EW Solid UI', 'EW Solid UI')}
        footer={t('Generated with ew-solid-ui', '由 ew-solid-ui 生成')}
        copyright="© EW Solid UI"
        url="https://example.com/share"
      />
      <Text type="secondary">
        {t(
          'Click the button to draw a 1080 × 1440 poster on canvas, preview it in an overlay, then download the PNG.',
          '点击按钮即在 Canvas 上绘制 1080 × 1440 海报，浮层中预览，并可下载 PNG。',
        )}
      </Text>
      <div class="doc-note">
        {t(
          'Colors and fonts fall back to the --ew-* tokens, so the poster follows the current theme. Pass url to add a QR code card, and use onGenerated / onError for your own flows.',
          '配色与字体回退到 --ew-* 令牌，海报跟随当前主题；传入 url 会绘制二维码卡，可用 onGenerated / onError 接入自己的流程。',
        )}
      </div>
    </div>
  )
}

function SharePosterActionsDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '480px' }}>
      <SharePoster
        title={t('Customize the preview footer', '自定义预览浮层底部')}
        subtitle={t('actions render prop', 'actions 渲染函数')}
        brand="EW Solid UI"
        url="https://example.com/share"
        actions={({ download, close }) => (
          <>
            <Button variant="primary" onClick={download}>
              {t('Download PNG', '下载 PNG')}
            </Button>
            <Button onClick={close}>{t('Later', '稍后再说')}</Button>
          </>
        )}
      />
      <Text type="secondary">
        {t(
          'The actions render prop receives download, close and the generated canvas, so the footer can hold any buttons.',
          'actions 会拿到 download、close 与已生成的 canvas，底部可以换成任意按钮组合。',
        )}
      </Text>
    </div>
  )
}

function SharePosterDialogDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '480px' }}>
      <SharePoster
        title={t('Fully custom preview layer', '完全自定义预览浮层')}
        subtitle={t('dialog render prop', 'dialog 渲染函数')}
        brand="EW Solid UI"
        url="https://example.com/share"
        dialog={({ preview, download, close, posterTitle }) => (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={posterTitle}
            style={{
              display: 'flex',
              'flex-direction': 'column',
              gap: '12px',
              width: 'min(420px, 100%)',
              'max-height': '82vh',
              padding: '16px',
              overflow: 'auto',
              background: 'var(--ew-card)',
              'border-radius': 'var(--ew-radius-lg)',
              'box-shadow': 'var(--ew-shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', 'align-items': 'center', 'justify-content': 'space-between' }}>
              <strong>{posterTitle}</strong>
              <Button size="sm" variant="text" onClick={close}>
                {t('Close', '关闭')}
              </Button>
            </div>
            <img src={preview} alt="" style={{ width: '100%', 'border-radius': 'var(--ew-radius-md)' }} />
            <Button variant="primary" onClick={download}>
              {t('Save PNG', '保存 PNG')}
            </Button>
          </div>
        )}
      />
      <Text type="secondary">
        {t(
          'The dialog render prop replaces the whole layer; the mask and Esc handling stay in the component.',
          'dialog 会替换整个浮层内容，遮罩与 Esc 关闭仍由组件处理。',
        )}
      </Text>
    </div>
  )
}

const READ_ALOUD_TEXT =
  'This paragraph is read by the browser speech engine. The library keeps the logic in useReadAloud: Web Speech by default, or a backend TTS adapter when you need your own voice, while the default control stays replaceable.'

function ReadAloudDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Text type="secondary">
        {t(
          'Web Speech demo: click read and the browser speaks the paragraph; the bar tracks character progress.',
          'Web Speech 示例：点击朗读由浏览器发声，进度条按字符推进。',
        )}
      </Text>
      <Text>{READ_ALOUD_TEXT}</Text>
      <ReadAloud text={READ_ALOUD_TEXT} />
      <ReadAloud text={READ_ALOUD_TEXT} compact />
    </div>
  )
}

/* ---------------- Canvas ---------------- */

function CanvasDemo() {
  const t = useDocT()
  // contextType="2d" 时 gl 实际是 CanvasRenderingContext2D
  let context: CanvasRenderingContext2D | null = null

  const draw = (elapsed: number) => {
    if (!context) return
    const { width, height } = context.canvas
    // 每帧先清空绘制缓冲区 / Clear the drawing buffer every frame
    context.clearRect(0, 0, width, height)

    const radius = Math.min(width, height) * 0.28
    // 圆心按正弦轨迹缓慢移动，渐变随之一圈圈变化 / The center follows a sine path, so the gradient loops
    const cx = width / 2 + Math.cos(elapsed / 1200) * width * 0.18
    const cy = height / 2 + Math.sin(elapsed / 900) * height * 0.18
    const gradient = context.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius)
    gradient.addColorStop(0, 'rgba(124, 156, 255, 0.95)')
    gradient.addColorStop(0.55, 'rgba(124, 156, 255, 0.35)')
    gradient.addColorStop(1, 'rgba(124, 156, 255, 0)')

    context.fillStyle = gradient
    context.beginPath()
    context.arc(cx, cy, radius, 0, Math.PI * 2)
    context.fill()
  }

  return (
    <div class="doc-col">
      <Canvas
        contextType="2d"
        ariaLabel={t('Animated gradient canvas', '动态渐变画布')}
        style={{ height: '320px' }}
        onCreated={({ gl }) => {
          context = gl as unknown as CanvasRenderingContext2D
        }}
        onFrame={({ elapsed }) => draw(elapsed)}
      >
        <Text type="secondary">{t('Preparing canvas…', '画布准备中…')}</Text>
      </Canvas>
      <Text type="secondary">
        {t(
          'contextType="2d" draws a looping radial gradient; the drawing buffer follows the container size multiplied by devicePixelRatio.',
          'contextType="2d" 绘制循环变化的径向渐变；绘制缓冲区按容器尺寸乘以 devicePixelRatio 设置。',
        )}
      </Text>
    </div>
  )
}

function CanvasProfileDemo() {
  const t = useDocT()
  const [fps, setFps] = createSignal(0)
  const [delta, setDelta] = createSignal(0)
  let context: CanvasRenderingContext2D | null = null
  // 按 500ms 窗口汇总，避免逐帧读数把掉帧抖动直接放大到界面上
  // Aggregate in 500ms windows so frame drops do not jitter the readout frame by frame
  let windowFrames = 0
  let windowDelta = 0

  const draw = (elapsed: number) => {
    if (!context) return
    const { width, height } = context.canvas
    context.clearRect(0, 0, width, height)
    context.save()
    context.translate(width / 2, height / 2)
    context.rotate((elapsed / 1000) * Math.PI * 0.5)
    context.fillStyle = 'rgba(255, 186, 92, 0.9)'
    context.fillRect(-36, -36, 72, 72)
    context.restore()
  }

  return (
    <div class="doc-col">
      <Canvas
        contextType="2d"
        dpr={[1, 2]}
        ariaLabel={t('Frame profiled canvas', '帧率监测画布')}
        style={{ height: '240px' }}
        onCreated={({ gl }) => {
          context = gl as unknown as CanvasRenderingContext2D
        }}
        onFrame={({ elapsed, delta: interval }) => {
          draw(elapsed)
          windowFrames += 1
          windowDelta += interval
          if (windowDelta < 500) return
          setFps(Math.round((windowFrames * 1000) / windowDelta))
          setDelta(Math.round((windowDelta / windowFrames) * 10) / 10)
          windowFrames = 0
          windowDelta = 0
        }}
      />
      <Text type="secondary">
        {t('Current frame rate:', '当前帧率：')}{' '}
        <span style={{ 'font-variant-numeric': 'tabular-nums' }}>{fps()}</span> fps ·{' '}
        {t('frame interval', '帧间隔')}{' '}
        <span style={{ 'font-variant-numeric': 'tabular-nums' }}>{delta()}</span> ms
      </Text>
      <div class="doc-note">
        {t(
          'onFrame receives delta / elapsed / fps. Without onFrame no render loop starts, and hiding the page pauses the loop until it is visible again. Readings are aggregated every 500ms to keep the numbers steady.',
          'onFrame 拿到 delta / elapsed / fps；不传 onFrame 就不启动渲染循环，页面隐藏时自动暂停，恢复可见后继续。读数按 500ms 汇总，数字不会逐帧闪烁。',
        )}
      </div>
    </div>
  )
}

function CanvasOverlayDemo() {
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
        style={{ height: '220px' }}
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
      <div class="doc-note">
        {t(
          'LoadingOverlay goes into the Canvas overlay slot rather than sitting beside it: the slot is absolutely positioned above the canvas and follows its size. As a sibling the overlay keeps z-index: 1, so you would have to raise it yourself.',
          'LoadingOverlay 放进 Canvas 的 overlay 插槽，而不是作为兄弟节点：插槽绝对定位在画布上方并跟随画布尺寸；作为兄弟节点时 LoadingOverlay 默认 z-index 为 1，需要自己处理层级。',
        )}
      </div>
    </div>
  )
}

function CanvasOwnContextDemo() {
  const t = useDocT()
  let context: CanvasRenderingContext2D | null = null
  let width = 0
  let height = 0

  const draw = (elapsed: number) => {
    if (!context || width <= 0 || height <= 0) return
    context.clearRect(0, 0, width, height)
    const radius = Math.min(width, height) * 0.3
    const cx = width / 2
    const cy = height / 2
    context.strokeStyle = 'rgba(124, 156, 255, 0.9)'
    context.lineWidth = Math.max(2, width * 0.006)
    context.beginPath()
    context.arc(cx, cy, radius, elapsed / 700, elapsed / 700 + Math.PI * 1.2)
    context.stroke()
    context.beginPath()
    context.arc(cx, cy, radius * 0.6, -elapsed / 900, -elapsed / 900 + Math.PI * 1.5)
    context.stroke()
  }

  return (
    <div class="doc-col">
      <Canvas
        contextType="none"
        ariaLabel={t('Canvas with a consumer-side context', '自建上下文的画布')}
        style={{ height: '260px' }}
        onCreated={({ canvas }) => {
          // 上下文由使用方自建：three 的 WebGLRenderer、WebGPU 的 getContext('webgpu') 都走这条
          // The consumer creates the context: three's WebGLRenderer or WebGPU's getContext('webgpu') both take this path
          context = canvas.getContext('2d')
        }}
        // 'none' 默认 bufferMode 为 external，尺寸由使用方按 dpr 写回
        // 'none' defaults to bufferMode external, so the consumer writes the buffer from the dpr
        onResize={size => {
          if (!context) return
          width = Math.max(1, Math.round(size.width * size.dpr))
          height = Math.max(1, Math.round(size.height * size.dpr))
          context.canvas.width = width
          context.canvas.height = height
        }}
        onFrame={({ elapsed }) => draw(elapsed)}
      >
        <Text type="secondary">{t('Preparing canvas…', '画布准备中…')}</Text>
      </Canvas>
      <div class="doc-note">
        {t(
          "contextType='none' only provides the container and the canvas: the component measures, clamps the pixel ratio, runs the loop and renders the fallback, while the context stays yours. It covers three.js, OffscreenCanvas and WebGPU; navigator.gpu being missing is not treated as a failure in this mode.",
          "contextType='none' 只提供容器与 canvas：组件负责测量、夹取像素比、渲染循环与兜底，上下文完全由使用方自建。three.js、OffscreenCanvas 与 WebGPU 都走这条；这个模式下 navigator.gpu 缺失不算失败。",
        )}
      </div>
    </div>
  )
}

function CanvasVsCssDemo() {
  const t = useDocT()
  let context: CanvasRenderingContext2D | undefined
  let view = { width: 34, height: 20, dpr: 1 }
  let theta = 0

  const drawBall = (cx: number, cy: number, r: number, squash: number, fill: string) => {
    if (!context) return
    context.beginPath()
    // 横轴半径乘 squash，等于绕 Y 轴转出来的投影宽度
    // The horizontal radius times squash is the projected width of a Y-axis turn
    context.ellipse(cx, cy, Math.max(r * squash, 0.5), r, 0, 0, Math.PI * 2)
    context.fillStyle = fill
    context.fill()
  }

  return (
    <div class="doc-col">
      <div class="doc-row doc-balls-row">
        <Text type="secondary">CSS</Text>
        <div class="doc-balls">
          <div class="doc-balls__orbit">
            <span class="doc-balls__ball doc-balls__ball--left" />
            <span class="doc-balls__ball doc-balls__ball--right" />
          </div>
        </div>
      </div>
      <div class="doc-row doc-balls-row">
        <Text type="secondary">Canvas</Text>
        <Canvas
          contextType="2d"
          fps={30}
          ariaLabel={t('Two balls loading', '双球加载')}
          style={{ width: '34px', height: '20px' }}
          onCreated={({ gl }) => {
            context = gl as unknown as CanvasRenderingContext2D
          }}
          onResize={size => {
            view = { width: size.width, height: size.height, dpr: size.dpr }
          }}
          onFrame={({ delta }) => {
            if (!context) return
            const { width, height, dpr } = view
            const r = height * 0.3
            const orbit = width / 2 - r
            const cx = width / 2
            const cy = height / 2

            // 1.2s 一圈，按 delta 推进，帧率高低于速度无影响
            // One turn every 1.2s, driven by delta so the frame rate does not affect speed
            theta = (theta + (delta / 1200) * Math.PI * 2) % (Math.PI * 2)
            const cos = Math.cos(theta)
            const squash = Math.abs(Math.sin(theta))

            context.setTransform(dpr, 0, 0, dpr, 0, 0)
            context.clearRect(0, 0, width, height)

            const left = { x: cx - orbit * cos, fill: '#e94359' }
            const right = { x: cx + orbit * cos, fill: '#74f0ed' }
            // cos 的正负决定谁在前，后画的压在先画的上面
            // The sign of cos decides who is in front, so the second draw wins
            const order = cos >= 0 ? [right, left] : [left, right]
            order.forEach(ball => drawBall(ball.x, cy, r, squash, ball.fill))
          }}
        />
      </div>
      <div class="doc-note">
        {t(
          'CSS leans on perspective + preserve-3d and lets the browser project the two dots; the Canvas version computes the horizontal radius and draw order each frame. CSS is shorter, Canvas shares one surface and controls every parameter per frame.',
          'CSS 版靠 perspective + preserve-3d 让浏览器完成投影；Canvas 版在 onFrame 里按相位算横轴半径与绘制顺序。CSS 代码更短，Canvas 能共用一块画布并逐帧控制每个参数。',
        )}
      </div>
    </div>
  )
}

export const mediaEntries: DocEntry[] = [
  {
    id: 'video-player',
    group: 'media',
    name: { zh: 'VideoPlayer 视频播放器', en: 'VideoPlayer' },
    desc: {
      zh: '封装 ew-video-player-pro：进度、音量、倍速、清晰度、全屏与自定义按钮，HLS 分包按需加载。',
      en: 'Wraps ew-video-player-pro: progress, volume, speed, qualities, fullscreen and custom controls; HLS is lazy-loaded.',
    },
    demo: () => <VideoDemo />,
    more: {
      href: 'https://www.npmjs.com/package/ew-video-player-pro',
      label: { zh: '更多 API（ew-video-player-pro）', en: 'More API (ew-video-player-pro)' },
    },
    code: `import { VideoPlayer } from 'ew-solid-ui'

<VideoPlayer
  src="https://example.com/demo.mp4"
  poster="/cover.jpg"
  volume={0.7}
  qualities={[
    { label: '720P', src: '/demo-720.mp4' },
    { label: '1080P', src: '/demo-1080.mp4', default: true },
  ]}
  customControls={[{ id: 'like', title: 'Save to favorites', label: '♡', onClick: () => collect() }]}
  onTimeUpdate={(current, duration) => console.log(current, duration)}
/>`,
    demos: [
      {
        title: { zh: '静音自动播放与填充模式', en: 'Muted autoplay and fit mode' },
        desc: {
          zh: 'autoplay 配合 volume={0} 做静音自动播放，fitMode="contain" 保留完整画面；seekStep 调整方向键步长，播放状态通过 onPlay / onPause 回传。',
          en: 'autoplay with volume={0} plays muted; fitMode="contain" keeps the full frame; seekStep tunes arrow-key seeking and onPlay / onPause report state.',
        },
        demo: () => <VideoAutoplayDemo />,
        code: `import { createSignal } from 'solid-js'
import { Text, VideoPlayer } from 'ew-solid-ui'

const [status, setStatus] = createSignal('Waiting to play')

<VideoPlayer
  src="/demo.mp4"
  autoplay
  volume={0}
  fitMode="contain"
  seekStep={10}
  seekStepLarge={30}
  onPlay={() => setStatus('Playing (muted)')}
  onPause={() => setStatus('Paused')}
/>
<Text type="secondary">Current status: {status()}</Text>`,
      },
      {
        title: { zh: '自定义按钮的激活态与显隐', en: 'Custom control active state and visibility' },
        desc: {
          zh: 'customControls 支持 active 切换选中态、visible 控制显隐；改动时增量同步到厂商实例，不会重建播放器。',
          en: 'customControls supports active and visible; changes sync into the vendor instance instead of rebuilding the player.',
        },
        demo: () => <VideoCustomControlDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Text, VideoPlayer } from 'ew-solid-ui'

const [liked, setLiked] = createSignal(false)
const [showShare, setShowShare] = createSignal(true)
const [lastAction, setLastAction] = createSignal('No actions yet')

<VideoPlayer
  src="/demo.mp4"
  volume={0.4}
  customControls={[
    {
      id: 'like',
      title: liked() ? 'Remove from favorites' : 'Save to favorites',
      label: liked() ? '♥' : '♡',
      active: liked(),
      onClick: () => {
        setLiked(!liked())
        setLastAction(liked() ? 'Saved to favorites' : 'Removed from favorites')
      },
    },
    {
      id: 'share',
      title: 'Share',
      label: '⤴',
      visible: showShare(),
      onClick: () => setLastAction('Playback link copied'),
    },
  ]}
/>
<Button size="sm" onClick={() => setShowShare(!showShare())}>
  {showShare() ? 'Hide share button' : 'Show share button'}
</Button>
<Text type="secondary">{lastAction()}</Text>`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '视频地址，支持 .m3u8', en: 'Video source, .m3u8 supported' } },
      { name: 'poster', type: 'string', desc: { zh: '封面图', en: 'Poster image' } },
      { name: 'autoplay / volume', type: 'boolean / number', default: 'false / 0.7', desc: { zh: '自动播放与初始音量', en: 'Autoplay and initial volume' } },
      { name: 'fitMode', type: "'cover' | 'contain'", default: "'cover'", desc: { zh: '填充模式', en: 'Fit mode' } },
      { name: 'qualities', type: 'PlayerQuality[]', desc: { zh: '清晰度档位', en: 'Quality presets' } },
      { name: 'customControls', type: 'PlayerControl[]', desc: { zh: '扩展按钮，变化时增量同步', en: 'Extra controls synced in place' } },
      { name: 'protected / fetchAsBlob', type: 'boolean', default: 'false', desc: { zh: '弱保护：隐藏 src、阻止右键与下载', en: 'Weak protection: hide src, block context menu and download' } },
      { name: 'blobVideoType', type: 'string', default: "'video/mp4'", desc: { zh: 'fetchAsBlob 时的 Blob MIME 类型', en: 'Blob MIME type used with fetchAsBlob' } },
      { name: 'seekStep / seekStepLarge', type: 'number', default: '5 / 15', desc: { zh: '方向键快进秒数', en: 'Arrow-key seek seconds' } },
      { name: 'theme', type: 'string', default: "'blue'", desc: { zh: '厂商主题类名', en: 'Vendor theme class' } },
      { name: 'onReady / onTimeUpdate / onError', type: 'Callback', desc: { zh: '实例、进度与异常回调', en: 'Instance, progress and error callbacks' } },
    ],
  },
  {
    id: 'audio-player',
    group: 'media',
    name: { zh: 'AudioPlayer 音频播放器', en: 'AudioPlayer' },
    desc: {
      zh: '封装 ew-audio-player：播放列表、歌词、音量与循环/单曲/随机模式均由厂商渲染，事件桥接为 Solid 回调。示例为 CC0 歌曲，歌词逐句对齐。',
      en: 'Wraps ew-audio-player: playlist, lyrics, volume and cycle/once/random modes are rendered by the vendor. The demo uses a CC0 song with line-synced lyrics.',
    },
    demo: () => <AudioDemo />,
    more: {
      href: 'https://www.npmjs.com/package/ew-audio-player',
      label: { zh: '更多 API（ew-audio-player）', en: 'More API (ew-audio-player)' },
    },
    code: `import { AudioPlayer } from 'ew-solid-ui'

<AudioPlayer
  tracks={[
    { name: 'Track one', src: '/a.mp3' },
    { name: 'Track two', src: '/b.mp3', lrc: '[00:01.00]First line of lyrics' },
  ]}
  mode="cycle"
  onTrackChange={(index, track) => console.log(index, track.name)}
/>`,
    demos: [
      {
        title: { zh: '无歌词单曲循环', en: 'Single track without lyrics' },
        desc: {
          zh: '不传 lrc 时厂商不渲染歌词面板，界面只留封面、进度、音量与模式按钮；mode="once" 为单曲循环。',
          en: 'Without lrc the vendor hides the lyrics panel, leaving cover, progress, volume and mode; mode="once" repeats one track.',
        },
        demo: () => <AudioPlayerNoLyricsDemo />,
        code: `import { createSignal } from 'solid-js'
import { AudioPlayer, Text } from 'ew-solid-ui'

const [playing, setPlaying] = createSignal(false)

<AudioPlayer
  tracks={[{ name: 'Camp Wellington', src: 'audio/camp-wellington.mp3' }]}
  mode="once"
  volume={0.5}
  onPlay={() => setPlaying(true)}
  onPause={() => setPlaying(false)}
/>
<Text type="secondary">{playing() ? 'Playing, repeating the single track' : 'Not playing: the lyrics area hides when lrc is omitted'}</Text>`,
      },
      {
        title: { zh: '切换播放模式与切歌回调', en: 'Switch play modes and track callback' },
        desc: {
          zh: 'mode 受控时只调用实例的 setMode，不会重建播放器；onTrackChange 在曲目切换后回传索引与曲目信息。',
          en: 'A controlled mode only calls the instance setMode, so playback is not interrupted; onTrackChange reports index and track.',
        },
        demo: () => <AudioPlayerModeDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { AudioPlayer, Button, Text } from 'ew-solid-ui'

const modes = [
  { value: 'cycle', label: 'Repeat playlist' },
  { value: 'once', label: 'Repeat one' },
  { value: 'random', label: 'Shuffle' },
] as const

const [mode, setMode] = createSignal<'cycle' | 'once' | 'random'>('cycle')
const [trackLog, setTrackLog] = createSignal('No track change yet')

<For each={modes}>
  {item => (
    <Button
      size="sm"
      variant={mode() === item.value ? 'primary' : 'default'}
      onClick={() => setMode(item.value)}
    >
      {item.label}
    </Button>
  )}
</For>

<AudioPlayer
  tracks={[
    {
      name: 'Camp Wellington',
      src: 'audio/camp-wellington.mp3',
      lrc: '[00:00.00]Oh, welcome to the camp,\\n[00:03.69]Camp Wellington',
    },
  ]}
  mode={mode()}
  volume={0.6}
  onTrackChange={(index, track) => setTrackLog(\`Track \${index + 1}: \${track.name}\`)}
/>
<Text type="secondary">Mode {mode()} · {trackLog()}</Text>`,
      },
    ],
    props: [
      { name: 'tracks', type: 'AudioTrack[]', desc: { zh: '{ name, src, lrc? }，至少一首', en: '{ name, src, lrc? }, at least one' } },
      { name: 'lrc', type: 'string', desc: { zh: '全局 LRC 文本，track.lrc 优先', en: 'Global LRC text; track.lrc wins' } },
      { name: 'volume / autoplay', type: 'number / boolean', default: '0.7 / false', desc: { zh: '音量与自动播放', en: 'Volume and autoplay' } },
      { name: 'mode', type: "'cycle' | 'once' | 'random'", default: "'cycle'", desc: { zh: '播放模式', en: 'Play mode' } },
      { name: 'onReady', type: '(player: AudioPlayerInstance | null) => void', desc: { zh: '拿到实例调用 play / next / select 等', en: 'Instance for play / next / select' } },
      { name: 'onPlay / onPause / onEnded', type: '() => void', desc: { zh: '播放事件', en: 'Playback events' } },
      { name: 'onTrackChange', type: '(index: number, track: AudioTrack) => void', desc: { zh: '切歌回调', en: 'Track change callback' } },
    ],
  },
  {
    id: 'share-poster',
    group: 'media',
    name: { zh: 'SharePoster 分享海报', en: 'SharePoster' },
    badge: { zh: '0.0.4 新增', en: 'New in 0.0.4' },
    desc: {
      zh: 'Canvas 绘制 1080 × 1440 分享海报：标题、摘要、标签、元信息与二维码卡，配色跟随 --ew-* 令牌，支持浮层预览与 PNG 下载。',
      en: 'Draws a 1080 × 1440 share poster on canvas (title, excerpt, tags, meta, QR card) with --ew-* tokens, overlay preview and PNG download.',
    },
    demo: () => <SharePosterDemo />,
    code: `import { SharePoster } from 'ew-solid-ui'

<SharePoster
  title="How a component library keeps its style"
  subtitle="Tokens, composition and copy"
  description="Every surface is built from the same tokens."
  tags={['Design tokens', 'Composition', 'i18n']}
  meta="2026-11-30 · 5 min read"
  brand="EW Solid UI"
  footer="Generated with ew-solid-ui"
  copyright="© EW Solid UI"
  url="https://example.com/share"
/>`,
    demos: [
      {
        title: { zh: '自定义底部操作', en: 'Custom footer actions' },
        desc: {
          zh: 'actions 渲染函数拿到 download / close / canvas，可替换默认的「下载图片 + 关闭」。',
          en: 'The actions render prop receives download / close / canvas, replacing the default download + close buttons.',
        },
        demo: () => <SharePosterActionsDemo />,
        code: `import { Button, SharePoster } from 'ew-solid-ui'

<SharePoster
  title="Customize the preview footer"
  url="https://example.com/share"
  actions={({ download, close }) => (
    <>
      <Button variant="primary" onClick={download}>Download PNG</Button>
      <Button onClick={close}>Later</Button>
    </>
  )}
/>`,
      },
      {
        title: { zh: '自定义整个浮层', en: 'Custom dialog layer' },
        desc: {
          zh: 'dialog 渲染函数替换浮层里的全部内容，遮罩与 Esc 关闭仍由组件处理。',
          en: 'The dialog render prop replaces the whole layer while the component still owns the mask and Esc handling.',
        },
        demo: () => <SharePosterDialogDemo />,
        code: `import { Button, SharePoster } from 'ew-solid-ui'

<SharePoster
  title="Fully custom preview layer"
  url="https://example.com/share"
  dialog={({ preview, download, close, posterTitle }) => (
    <div role="dialog" aria-modal="true" aria-label={posterTitle}>
      <strong>{posterTitle}</strong>
      <button onClick={close}>Close</button>
      <img src={preview} alt="" />
      <Button variant="primary" onClick={download}>Save PNG</Button>
    </div>
  )}
/>`,
      },
    ],
    props: [
      { name: 'title / subtitle / description', type: 'string', desc: { zh: '标题（最多 3 行）、副标题与摘要（最多 4 行）', en: 'Title (max 3 lines), subtitle and excerpt (max 4 lines)' } },
      { name: 'tags / meta', type: 'string[] / string', desc: { zh: '标签 chips（最多 4 个）与元信息', en: 'Tag chips (max 4) and meta line' } },
      { name: 'brand / brandMark', type: 'string', desc: { zh: '页眉品牌与方标，缺省取品牌首字', en: 'Header brand and mark; defaults to the first character' } },
      { name: 'footer / copyright', type: 'string', desc: { zh: '页脚左右两段文案', en: 'Footer left and right text' } },
      { name: 'url', type: 'string', desc: { zh: '有值时绘制二维码卡，链接自动加上来源参数', en: 'Draws the QR card and appends share params' } },
      { name: 'width / height / colors / fontFamily', type: 'number / Partial<PosterColors> / string', default: '1080 / 1440', desc: { zh: '尺寸与视觉覆盖项', en: 'Size and visual overrides' } },
      { name: 'trigger / filename / class', type: '(generate) => JSX.Element / string / string', desc: { zh: '自定义触发器（拿到 generate 自行渲染按钮）、下载文件名与根类名', en: 'Custom trigger receiving generate, download name and root class' } },
      { name: 'actions', type: '(actions: SharePosterActions) => JSX.Element', desc: { zh: '自定义预览浮层底部操作区，拿到 download / close / canvas', en: 'Custom preview footer receiving download / close / canvas' } },
      { name: 'dialog', type: '(context: SharePosterDialogContext) => JSX.Element', desc: { zh: '自定义整个浮层内容，拿到 preview / canvas / download / close / title / posterTitle', en: 'Custom dialog content receiving preview / canvas / download / close / title / posterTitle' } },
      { name: 'onGenerated / onError', type: '(canvas) => void / (error: unknown) => void', desc: { zh: '生成成功 / 失败回调', en: 'Success / failure callbacks' } },
    ],
  },
  {
    id: 'read-aloud',
    group: 'media',
    name: { zh: 'ReadAloud 语音朗读', en: 'ReadAloud' },
    desc: {
      zh: '语音朗读：默认走浏览器 Web Speech API，传入 adapter 后改播后端 TTS 音频（请求与鉴权由调用方实现）。状态与播放控制由 useReadAloud 提供，组件只是默认 UI，可用 children 整体替换或直接使用 hook 自建。',
      en: 'Read aloud: Web Speech API by default, or backend TTS audio through an adapter you implement. useReadAloud owns state and playback; this component is only the default UI, replaceable via children or by using the hook directly.',
    },
    badge: { zh: '0.0.8 新增', en: 'New in 0.0.8' },
    demo: () => <ReadAloudDemo />,
    code: `import { ReadAloud, toast } from 'ew-solid-ui'

<ReadAloud text={article} />

// 后端 TTS：适配层由调用方实现，返回音频 URL、Blob 或 ArrayBuffer
<ReadAloud
  text={article}
  adapter={async ({ text, signal }) => {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal,
    })
    return response.blob()
  }}
  onError={error => toast.error(error.message)}
/>

// 默认 UI 不合适时，用 children 完全接管
<ReadAloud text={article}>
  {api => (
    <button type="button" onClick={() => api.toggle()}>
      {api.state()} {Math.round(api.progress() * 100)}%
    </button>
  )}
</ReadAloud>`,
    props: [
      { name: 'text', type: 'string | (() => string)', desc: { zh: '朗读文本，支持访问器', en: 'Text to read; accessors supported' } },
      { name: 'adapter', type: 'ReadAloudAdapter', desc: { zh: '后端 TTS 适配器，返回音频 URL / Blob / ArrayBuffer；不传则用 Web Speech', en: 'Backend TTS adapter returning a URL, Blob or ArrayBuffer; omit to use Web Speech' } },
      { name: 'rate / pitch / volume', type: 'number', default: '1 / 1 / 1', desc: { zh: '语速、音调与音量，同时透传给 adapter', en: 'Rate, pitch and volume, also passed to the adapter' } },
      { name: 'voice / lang', type: 'string | SpeechSynthesisVoice / string', desc: { zh: 'Web Speech 音色与语言，voice 为名称时按名称匹配', en: 'Web Speech voice and language; a string is matched by name' } },
      { name: 'label / compact', type: 'string / boolean', default: "'朗读' / false", desc: { zh: '空闲态文案与只显示图标的紧凑模式', en: 'Idle label and icon-only compact mode' } },
      { name: 'progress / stoppable', type: 'boolean', default: 'true / true', desc: { zh: '是否显示进度条与停止按钮', en: 'Whether to show the progress bar and stop button' } },
      { name: 'children', type: '(api: UseReadAloudReturn) => JSX.Element', desc: { zh: '完全自定义 UI，拿到状态、进度与播放控制', en: 'Fully custom UI receiving state, progress and playback controls' } },
      { name: 'onEnd / onError', type: '() => void / (error: Error) => void', desc: { zh: '朗读结束 / 失败回调', en: 'End and failure callbacks' } },
    ],
  },
  {
    id: 'canvas',
    group: 'media',
    name: { zh: 'Canvas 画布', en: 'Canvas' },
    badge: { zh: '0.0.12 新增', en: 'New in 0.0.12' },
    desc: {
      zh: '一块只管基础设施的画布：容器尺寸、像素比夹取、上下文生命周期与渲染循环都由组件负责，绘制逻辑交给 onCreated / onFrame。contextType 支持 webgl2 / webgl / 2d，webgl2 不可用时回退 webgl，上下文丢失与恢复同样处理；另有 webgpu 与 none 两种形态，后者把上下文完全交给使用方。',
      en: 'A canvas that owns the plumbing: container size, pixel-ratio clamping, context lifecycle and the render loop, leaving drawing to onCreated / onFrame. contextType accepts webgl2 / webgl / 2d, webgl2 falls back to webgl and context loss is handled for you; webgpu and none cover WebGPU and consumer-owned contexts.',
    },
    demo: () => <CanvasDemo />,
    code: `import { Canvas } from 'ew-solid-ui'

let context: CanvasRenderingContext2D | null = null

<Canvas
  contextType="2d"
  ariaLabel="Animated gradient"
  style={{ height: '320px' }}
  onCreated={({ gl }) => {
    // contextType="2d" 时 gl 实际是 CanvasRenderingContext2D
    context = gl as unknown as CanvasRenderingContext2D
  }}
  onFrame={({ elapsed }) => draw(elapsed)}
/>`,
    demos: [
      {
        title: { zh: '帧率监测', en: 'Frame rate readout' },
        desc: {
          zh: 'onFrame 每帧回传 delta / elapsed / fps，适合把帧率直接贴到界面上做性能自查；示例按 500ms 汇总后再写信号，避免逐帧读数闪烁。不传 onFrame 时组件不会启动渲染循环。',
          en: 'onFrame reports delta / elapsed / fps per frame, handy for a visible performance readout; the demo aggregates readings in 500ms windows so the numbers do not flicker. Without onFrame no render loop is started.',
        },
        since: '0.0.12',
        demo: () => <CanvasProfileDemo />,
        code: `import { createSignal } from 'solid-js'
import { Canvas, Text } from 'ew-solid-ui'

const [fps, setFps] = createSignal(0)
const [delta, setDelta] = createSignal(0)
let windowFrames = 0
let windowDelta = 0

<Canvas
  contextType="2d"
  dpr={[1, 2]}
  style={{ height: '240px' }}
  onCreated={({ gl }) => {
    context = gl as unknown as CanvasRenderingContext2D
  }}
  onFrame={({ elapsed, delta: interval }) => {
    draw(elapsed)
    windowFrames += 1
    windowDelta += interval
    if (windowDelta < 500) return
    setFps(Math.round((windowFrames * 1000) / windowDelta))
    setDelta(Math.round((windowDelta / windowFrames) * 10) / 10)
    windowFrames = 0
    windowDelta = 0
  }}
/>
<Text type="secondary">
  Current frame rate: {fps()} fps · frame interval {delta()} ms
</Text>`,
      },
      {
        title: { zh: '叠层与加载', en: 'Overlay and loading' },
        desc: {
          zh: '把 LoadingOverlay 放进 overlay 插槽，它始终在画布上方并跟随画布尺寸；作为兄弟节点时 LoadingOverlay 默认 z-index 为 1，需要自己处理层级。',
          en: 'Put LoadingOverlay in the overlay slot so it always sits above the canvas and follows its size; as a sibling it keeps z-index: 1, so you have to raise it yourself.',
        },
        demo: () => <CanvasOverlayDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Canvas, LoadingOverlay } from 'ew-solid-ui'

const [loading, setLoading] = createSignal(true)

<Button size="sm" onClick={() => setLoading(value => !value)}>
  Toggle loading
</Button>
<Canvas
  contextType="2d"
  style={{ height: '220px' }}
  overlay={<LoadingOverlay visible={loading()} label="Rendering scene" />}
  onCreated={({ gl }) => {
    const context = gl as unknown as CanvasRenderingContext2D
    const { width, height } = context.canvas
    const gradient = context.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, '#f7d9b8')
    gradient.addColorStop(1, '#7c5cff')
    context.fillStyle = gradient
    context.fillRect(0, 0, width, height)
  }}
/>`,
      },
      {
        title: { zh: '自建上下文 / WebGPU', en: 'Own context / WebGPU' },
        desc: {
          zh: 'contextType="none" 时组件只提供容器、尺寸测量、渲染循环与兜底，上下文由使用方自建（three 的 WebGLRenderer、WebGPU 的 getContext 都是这条）。该模式默认 bufferMode 为 external，尺寸由使用方按 dpr 写回；navigator.gpu 缺失也不算失败。contextType="webgpu" 则由组件完成 adapter / device / configure，把 gpu.device 交给使用方。',
          en: 'With contextType="none" the component only provides the container, measurement, the loop and the fallback, while the context stays yours (three\'s WebGLRenderer or WebGPU\'s getContext both take this path). That mode defaults bufferMode to external, so the consumer writes the buffer from the dpr, and a missing navigator.gpu is not a failure. contextType="webgpu" instead negotiates adapter / device / configure and hands you gpu.device.',
        },
        since: '0.0.14',
        demo: () => <CanvasOwnContextDemo />,
        code: `import { Canvas } from 'ew-solid-ui'

// 形态一：'none'，场景自己建上下文，组件只管容器、尺寸、降级与叠层
// Form 1: 'none' — the scene owns the context, the component owns container, size and fallback
<Canvas
  contextType="none"
  ariaLabel="Kelp scene"
  style={{ height: '320px' }}
  onCreated={({ canvas }) => {
    mount = mountKelp({ root: stageEl!, canvas: canvas! })
  }}
  onResize={size => mount?.resize(size)}
  fallback={<WebGpuFallback />}
/>

// 形态二：'webgpu'，组件负责 adapter / device / configure，场景只拿 device 画
// Form 2: 'webgpu' — the component negotiates the device and the scene just draws
<Canvas
  contextType="webgpu"
  style={{ height: '320px' }}
  onCreated={({ canvas, gpu }) => {
    mount = mountKelp({ root: stageEl!, canvas: canvas!, device: gpu!.device, format: gpu!.format })
  }}
/>`,
      },
    {
        title: { zh: '与 CSS 实现对比', en: 'Compared with CSS' },
        since: '0.0.12',
        desc: {
          zh: '同一个「双球互绕」loading 的两种写法：CSS 版把两个圆放进 preserve-3d 容器，由 perspective 完成投影，代码只有十几行；Canvas 版在 onFrame 里按相位算横轴半径与绘制顺序，多写一点，但能和画布上其他内容共用一块绘制面、逐帧拿到 delta 控制时间。判断标准是需要逐帧控制或统一渲染时选 Canvas，纯装饰选 CSS。',
          en: 'The same two-ball loading written twice: the CSS version puts both dots in a preserve-3d container and lets perspective project them in a dozen lines; the Canvas version computes the horizontal radius and draw order from a phase each frame — a bit more code, but it shares one drawing surface and gets delta for frame-rate independent timing. Pick Canvas when you need per-frame control or a single surface, CSS for decoration.',
        },
        demo: () => <CanvasVsCssDemo />,
        code: `/* CSS：perspective 负责投影，preserve-3d 让两个圆真的在 3D 里绕 Y 轴转 */
.doc-balls {
  display: flex;
  align-items: center;
  height: 20px;
  perspective: 40px;
}

.doc-balls__orbit {
  position: relative;
  width: 22px;
  height: 12px;
  transform-style: preserve-3d;
  animation: doc-balls-orbit 1.2s linear infinite;
}

.doc-balls__ball {
  position: absolute;
  top: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.doc-balls__ball--left {
  left: 0;
  background: #e94359;
}

.doc-balls__ball--right {
  right: 0;
  background: #74f0ed;
}

@keyframes doc-balls-orbit {
  from {
    transform: rotateY(0deg);
  }
  to {
    transform: rotateY(360deg);
  }
}

// Canvas：相位驱动，绘制顺序决定前后遮挡
<Canvas
  contextType="2d"
  fps={30}
  style={{ width: '34px', height: '20px' }}
  onCreated={({ gl }) => {
    context = gl as unknown as CanvasRenderingContext2D
  }}
  onResize={size => {
    view = { width: size.width, height: size.height, dpr: size.dpr }
  }}
  onFrame={({ delta }) => {
    const { width, height, dpr } = view
    const r = height * 0.3
    const orbit = width / 2 - r
    const cx = width / 2
    const cy = height / 2

    theta = (theta + (delta / 1200) * Math.PI * 2) % (Math.PI * 2)
    const cos = Math.cos(theta)
    const squash = Math.abs(Math.sin(theta))

    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, width, height)

    const order = cos >= 0 ? [1, -1] : [-1, 1]
    order.forEach(sign => {
      context.beginPath()
      context.ellipse(cx + sign * orbit * cos, cy, Math.max(r * squash, 0.5), r, 0, 0, Math.PI * 2)
      context.fillStyle = sign > 0 ? '#74f0ed' : '#e94359'
      context.fill()
    })
  }}
/>`,
      },
    ],
    props: [
      { name: 'contextType', type: "'webgl2' | 'webgl' | '2d' | 'webgpu' | 'none'", default: "'webgl2'", desc: { zh: '上下文类型：webgl2 创建失败回退 webgl；webgpu 由组件协商设备；none 只提供容器与 canvas，上下文由使用方自建（0.0.14 新增 webgpu / none）', en: "Context type: webgl2 falls back to webgl; webgpu negotiates the device; none only provides the container and canvas and leaves the context to the consumer (webgpu / none added in 0.0.14)" } },
      { name: 'dpr', type: '[number, number]', default: '[1, 2]', desc: { zh: 'devicePixelRatio 的夹取区间，用来限制高分屏的绘制缓冲区大小', en: 'Clamp range for devicePixelRatio, capping the drawing buffer on high-density screens' } },
      { name: 'maxPixels', type: 'number', desc: { zh: '像素预算：按容器面积压低有效 DPR，使绘制缓冲区不超过该像素数（最低 0.5）；不传不限制', en: 'Pixel budget that lowers the effective DPR from the container area so the buffer stays within the given pixel count (floor 0.5); unlimited by default' } },
      { name: 'fps', type: 'number', desc: { zh: '渲染帧率上限，默认跟随刷新率；按累计时间跳帧，onFrame 的 delta 仍覆盖被跳过的帧，动画速度不变', en: 'Render frame rate cap following the refresh rate by default; frames are skipped by accumulated time while onFrame delta still spans skipped frames, keeping playback speed intact' } },
      { name: 'contextAttributes', type: 'WebGLContextAttributes', desc: { zh: '创建期读取的 WebGL 上下文属性，如 antialias: false（后处理自己做 MSAA）、stencil: false、powerPreference: high-performance；2d 忽略', en: 'WebGL context attributes read at creation such as antialias: false when post-processing owns MSAA, stencil: false or powerPreference: high-performance; ignored for 2d' } },
      { name: 'gpuOptions', type: 'CanvasGpuOptions', desc: { zh: "contextType 为 webgpu 时的创建选项：powerPreference / requiredFeatures / requiredLimits / format / alphaMode，format 默认取 getPreferredCanvasFormat()（0.0.14 新增）", en: 'Creation options for contextType webgpu: powerPreference / requiredFeatures / requiredLimits / format / alphaMode; format defaults to getPreferredCanvasFormat() (new in 0.0.14)' } },
      { name: 'bufferMode', type: "'canvas' | 'external'", default: "none 为 'external'，其余 'canvas'", desc: { zh: "canvas 模式由组件写入 canvas.width/height；external 只测量尺寸，交给 three 等渲染器 setSize/setPixelRatio。显式传入优先；WebGPU 的 configure 不传 size 时绘制缓冲区跟随 canvas 尺寸，写 buffer 正是它的 resize 路径", en: "'canvas' writes canvas.width/height; 'external' only measures and leaves sizing to a renderer such as three. An explicit value wins; a WebGPU configure without a size follows the canvas size, so writing the buffer is exactly its resize path" } },
      { name: 'quality', type: '0 | 1 | 2', default: '0', desc: { zh: '画质档位：0 不限制、1 像素比上限 1.5、2 上限 1；只降不升，可与 createPerformanceMonitor 的 level 直连', en: 'Quality level: 0 uncapped, 1 caps DPR at 1.5, 2 at 1; only lowers and can be wired to createPerformanceMonitor level' } },
      { name: 'onCreated', type: '(context: CanvasContext) => void', desc: { zh: '上下文就绪后触发，拿到 { canvas, gl, gpu? }；WebGL / 2d / none 同步触发，webgpu 等设备协商完成后触发', en: 'Fired once the context is ready with { canvas, gl, gpu? }; synchronous for WebGL / 2d / none and after device negotiation for webgpu' } },
      { name: 'onContextLost', type: '(event: Event) => void', desc: { zh: 'webglcontextlost 时触发，业务可暂停计时或逻辑；组件会同时停止渲染循环并显示 fallback', en: 'Fired on webglcontextlost so consumers can pause timers or logic; the component also stops the loop and shows the fallback' } },
      { name: 'onContextRestored', type: '(context: CanvasContext) => void', desc: { zh: 'webglcontextrestored 后触发，用于重建 GPU 资源；onCreated 仍会再触发一次', en: 'Fired after webglcontextrestored to rebuild GPU resources; onCreated still fires once more' } },
      { name: 'onError', type: '(info: CanvasFailureInfo) => void', desc: { zh: "上下文不可用时触发（含运行中丢失），reason 为 'no-support' | 'no-adapter' | 'no-device' | 'no-context' | 'lost'，与 fallback 收到的一致（0.0.14 新增）", en: "Fired when no context is available, including a loss at runtime; reason is 'no-support' | 'no-adapter' | 'no-device' | 'no-context' | 'lost', matching what the fallback receives (new in 0.0.14)" } },
      { name: 'onGpuError', type: '(error: unknown) => void', desc: { zh: 'WebGPU 的未捕获错误（uncapturederror），不影响 device.onuncapturederror 上的自有处理器（0.0.14 新增）', en: "WebGPU uncaptured errors; a consumer's own device.onuncapturederror handler keeps working (new in 0.0.14)" } },
      { name: 'onFrame', type: '(frame: CanvasFrameInfo) => void', desc: { zh: '每帧回调，参数为 { delta, elapsed, fps }；存在时才启动渲染循环', en: 'Per-frame callback receiving { delta, elapsed, fps }; the loop only starts when provided' } },
      { name: 'onStats', type: '(stats: CanvasStats) => void', desc: { zh: '每帧渲染统计 { fps, frameMs, pixels }，可单独使用或与 onFrame 并存，同样会启动渲染循环；draw calls 仍从 renderer.info 取', en: 'Per-frame render stats { fps, frameMs, pixels }, usable alone or alongside onFrame and starting the loop too; draw calls still come from renderer.info' } },
      { name: 'onResize', type: '(size: CanvasSize) => void', desc: { zh: '容器尺寸或像素比变化后触发，参数为 { width, height, dpr, canvas }，用于同步相机 aspect、renderer.setSize 或重建纹理；上下文就绪前不触发（webgpu 会等设备协商完成）', en: 'Fired when the container size or pixel ratio changes with { width, height, dpr, canvas }, for camera aspect, renderer.setSize or rebuilding textures; it waits for the context, so webgpu fires after device negotiation' } },
      { name: 'paused', type: 'boolean', default: 'false', desc: { zh: '暂停渲染循环并保留最后一帧，不销毁上下文', en: 'Pauses the render loop and keeps the last frame without destroying the context' } },
      { name: 'overlay', type: 'JSX.Element', desc: { zh: '常驻叠层，始终显示在画布上方（如 LoadingOverlay）；默认不拦截指针事件，交互子元素需自行设置 pointer-events', en: 'Always-on overlay above the canvas such as LoadingOverlay; it does not take pointer events, so interactive children opt back in' } },
      { name: 'ref', type: '(element: HTMLDivElement) => void', desc: { zh: '根容器引用，供 createPointer / createFullscreen 等需要真实元素的工具使用', en: 'Root container ref for utilities such as createPointer / createFullscreen that need a real element' } },
      { name: 'fallback', type: 'JSX.Element | ((info: CanvasFailureInfo) => JSX.Element)', default: 'locale.canvas.*', desc: { zh: '无法创建上下文或上下文丢失时的占位内容；函数形态可拿到 reason 分别渲染（0.0.14 起支持函数）', en: 'Placeholder when no context can be created or after context loss; the function form receives the reason so each case can render differently (function form since 0.0.14)' } },
      { name: 'ariaLabel', type: 'string', default: 'locale.canvas.label', desc: { zh: 'canvas 元素的可访问名称，与 role 搭配使用', en: 'Accessible name of the canvas element, paired with role' } },
      { name: 'role', type: "'img' | 'application'", default: "'img'", desc: { zh: '画布语义：静态画面用 img，可交互画布（拖拽 / 点选）用 application，读屏会进入应用模式', en: "Canvas semantics: 'img' for static content and 'application' for interactive canvases where screen readers switch into application mode" } },
      { name: 'tabindex', type: 'number', default: 'role 为 application 时 0', desc: { zh: '键盘焦点顺序；application 角色默认 0，可传 -1 等覆盖', en: 'Tab order; defaults to 0 for the application role and can be overridden with -1 and so on' } },
      { name: 'touchAction', type: 'string', default: "'none'（CSS）", desc: { zh: '触摸行为；默认由 CSS 设为 none 以免拖拽相机时页面滚动，非交互画布可传 auto 恢复', en: "Touch behavior; CSS defaults it to none so dragging the camera does not scroll the page, and non-interactive canvases can pass auto" } },
      { name: 'children', type: 'JSX.Element', desc: { zh: '上下文就绪前显示的内容，相当于 loading 插槽', en: 'Content shown before the context is ready, acting as a loading slot' } },
      { name: 'class / style', type: 'string / JSX.CSSProperties', desc: { zh: '根容器类名与样式，高度需要由调用方给定', en: 'Root container class and style; the height must be provided by the caller' } },
    ],
  },
]
