# Changelog

All notable changes to this project are documented in this file. Versions follow
[Semantic Versioning](https://semver.org/) and the format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.0.14-beta.20] - 2027-01-02

### Added

- `TreeSelect`, `Cascader`, `Mentions` and `AutoComplete` gain `appendTo`: the panel now mounts on
  `document.body` so ancestors such as Card and Table with `overflow: hidden` no longer clip it.
  Pass `false` to keep it in place, for panels that should follow their scroll container or sit
  inside a Popover / Dropdown that treats outside clicks as dismissal

### Fixed

- `TreeSelect` floors the panel width at the trigger's visible width and `Mentions` /
  `AutoComplete` take it outright, instead of resolving against the viewport (Cascader still sizes
  from its columns); the value is converted into the mount container's space, so a
  `transform: scale()` ancestor cannot inflate it
- A panel that grows no longer keeps its old coordinates: when Cascader adds a column or the
  filtered options grow, `useDropUp` re-measures through a `ResizeObserver`, so the panel cannot
  cover the trigger or run past the viewport
- Keyboard users could not reach a portalled panel with Tab: `Cascader` / `TreeSelect` now move
  focus into the first panel item when opened from the keyboard and hand it back to the trigger on
  Esc / pick / outside click (Mentions and AutoComplete keep focus in the input on purpose)
- A portalled panel no longer loses its styling: the component variables used by the panel and its
  options carry global fallbacks, so the background and border stay instead of turning transparent;
  stacking and coordinates reuse the existing `useDropUp` rules (the owning layer's `z-index` plus
  one, geometry converted into the containing block); Mentions / AutoComplete now portal on the same
  condition they render with, so a `disabled` toggle that rebuilds the panel re-registers the layer

## [0.0.14-beta.19] - 2026-12-31

### Fixed

- A `DatePicker` / `TimePicker` panel portalled into `document.body` from inside a `Modal` or
  `Drawer` no longer hides behind the mask: the panel takes the layer's own `z-index` plus one
  instead of falling back to the popover level
- That panel is back inside the layer's focus loop: `useModal` splices portalled panels after the
  dialog's own controls, so Tab reaches the calendar and Shift+Tab inside the panel is no longer
  mistaken for focus escaping the dialog
- Portalling into a container with `transform`, `filter`, `perspective` or `contain` used to offset
  the panel by the container's origin; `useDropUp` now converts the viewport geometry into that
  containing block's space before writing `top` / `left`

## [0.0.14-beta.18] - 2026-12-31

### Added

- `DatePicker`, `TimePicker`, `DateRangePicker`, `TimeRangePicker`, `DateTimePicker` and
  `DateTimeRangePicker` gain `appendTo`: the panel now mounts on `document.body` so ancestors such
  as Card and Table with `overflow: hidden` no longer clip it. Pass `false` to keep it in place,
  for panels that should follow their scroll container or sit inside a Popover / Dropdown that
  treats outside clicks as dismissal

### Changed

- `useDropUp` supports portalling: new `appendTo` / `panel` / `anchor` options plus `teleported`
  and `panelStyle` returns. A portalled panel switches to `fixed` positioning that follows the
  trigger and re-anchors on scroll and resize

## [0.0.14-beta.17] - 2026-12-31

### Fixed

- Popup flip and height were measured against the viewport only, so a panel inside an
  `overflow: hidden` ancestor flipped the wrong way or lost its bottom edge. `useDropUp` now
  measures against the viewport intersected with hard-clipping ancestors (`hidden` / `clip`);
  `auto` and `scroll` are skipped, and the viewport wins when clipping leaves under 160px, so the
  panel is never squeezed into an unusable sliver.
  This also fixes `DatePicker`, `TimePicker`, `DateRangePicker`, `TimeRangePicker`, `TreeSelect`,
  `Cascader`, `Mentions` and `AutoComplete`

### Added

- `useDropUp` is exported from `ew-solid-ui/headless`, so custom popups can reuse the same flip and
  height cap instead of recomputing it

## [0.0.14-beta.16] - 2026-12-31

### Changed

- `@ew-color-picker/*` dependencies move from `2.0.31` (a few packages were on `2.0.30`) to
  `2.0.32`. Its `select` package fixes `setDisabled(false)` writing `disabled="false"`, a disabled
  state left behind after `attrs` are cleared, the dropdown not repositioning on scroll and viewport
  changes in `appendTo` mode, and trigger text losing literal angle brackets as if they were tags
- `Select` is simplified accordingly: the manual `disabled` attribute cleanup after
  `setDisabled(false)` and the private `repositionDropdown()` wrapper are gone, left to the vendor in
  2.0.32. Theme variable bridging, the `maxHeight` cap and the in-place dropup check stay
- New `Select` unit test: the trigger becomes usable again after `disabled` goes from `true` to `false`

## [0.0.14-beta.15] - 2026-12-31

### Added

- `Text` / `Title` / `Paragraph` reveal the full label in a `Tooltip` once it is really truncated:
  `ellipsis={{ tooltip: true }}`, or an object with `content` / `placement` / `showAfter`. A single
  line is measured with `isTextTruncated` from `@ew-color-picker/utils`; `-webkit-line-clamp` keeps
  `scrollWidth` inside, so multi-line compares `scrollHeight`. Nothing shows while the text fits, and
  the Tooltip layer only wraps the text when the option is on, so existing layouts are untouched.
- `IconText` gained `ellipsis` with the same semantics, including the `tooltip` config, and now doubles
  as a compound label for tags: `trailing` (an icon or badge that never shrinks), `description` (a
  secondary line that switches it to a main-row plus description layout) and `dot` (a status dot in
  ok / warn / danger / muted). Truncation applies to the label and the icon never shrinks, matching
  the behaviour of the `icon` prop on Text.

## [0.0.14-beta.13] - 2026-12-29

### Fixed

- `Tooltip`: the tooltip layer now uses its own `--ew-z-tooltip` token (3100) instead of reusing
  `--ew-z-toast` (1100). Since 0.0.14-beta.11 portalled the `Select` dropdown to body with a fixed
  `z-index: 3000` from the vendor, the full-text hint of a truncated option was covered by the panel

## [0.0.14-beta.12] - 2026-12-29

### Fixed

- `Form`: items in `layout="inline"` no longer shrink. A narrow container used to squeeze the
  controls until a Select trigger showed a single character and input placeholders were cut off;
  items now keep their content width and wrap as a whole, with `max-width: 100%` capping a single
  over-wide item. `labelWidth` keeps its meaning: it only sets the label width, and an item is as
  wide as its label plus its control

### Docs

- New "Inline layout" demo for `Form` (fixed 540px container, so the wrapping is visible right away)

## [0.0.14-beta.11] - 2026-12-29

### Changed

- `Select`: the dropdown now mounts to `document.body` by default, so ancestors with
  `overflow: hidden` (Card, Table, Modal bodies) can no longer clip it. When portalled it is
  re-anchored to the trigger on scroll and resize, since the vendor only places it once on open

### Added

- `Select`: new `appendTo` prop (`HTMLElement | string | false`). `false` keeps the previous
  in-place positioning for containers that must scroll together with the dropdown;
  `vendorOptions.appendTo` keeps working as a fallback. Inside a Popover / Dropdown that closes on
  outside clicks, pass `false` — a body-mounted panel counts as an outside click for that parent

### Docs

- New "Portalled to body by default" demo for `Select` (Card with `overflow: hidden`, badged
  `0.0.14-beta.11`) and an `appendTo` props row

## [0.0.14-beta.10] - 2026-12-29

### Added

- `Text` / `Title` / `Paragraph`: new `icon` prop for a leading icon. It is rendered as a decorative
  element (`aria-hidden`), vertically centred with the label and separated by `--ew-icon-text-gap`
  (6px by default); combined with `ellipsis` the label truncates first while the icon never shrinks.
  Labels inside `Button` / `Tag` / `Tab` should still use `IconText`, which stays a pure layout atom
  without Typography font sizes and colours

### Docs

- New "With an icon" demo for Typography, plus a note on the `IconText` page about when to use the
  `icon` prop instead

## [0.0.14-beta.9] - 2026-12-29

### Fixed

- `Select`: options are no longer rebuilt on every form-state change. The sync effect used to call
  `setLoading()` unconditionally and the vendor rebuilds every option node inside it, so within a
  named `FormItem` the nodes were replaced between pointerdown and pointerup, the browser skipped the
  `click`, and both opening and selecting needed two clicks; `filterable` looked like the value was
  cleared after selecting. Placeholder and loading are now pushed only when they really change
- `Select`: long option labels are ellipsized instead of hard-clipped (`.ew-select__label-content` is
  now block-level with `text-overflow: ellipsis`), and the built-in tooltip is enabled by default so
  hovering a truncated option (or the truncated selected value) shows the full text
- `Select`: `vendorOptions.clearable` / `vendorOptions.tooltip` are no longer overridden by hard-coded
  defaults, so callers can disable the tooltip or enable the clear button again
- `Select`: clearing through the vendor clear button now writes an empty value back to the form and
  fires `onSelect` / `onChange`

### Docs

- New "Auto-binding inside a FormItem" and "Truncated labels with a hover tooltip" demos for `Select`
  (badged `0.0.14-beta.9`)

## [0.0.14-beta.8] - 2026-12-29

### Fixed

- `Modal` / `Drawer`: mask close now requires the pointerdown to start on the mask as well. Pressing
  inside the dialog and releasing on the mask (selecting text or dragging an input value) used to
  dispatch `click` on the mask and close the dialog by mistake; the press start is recorded on
  `pointerdown` and cleared on every click, so a normal mask click still closes immediately
- `Modal`: the dialog is now capped to the visible area (`max-height: 100%` with a flex column). With
  many fields only the body scrolls, while the header and footer stay in place; previously the mobile
  breakpoint dropped the body `max-height` and the footer buttons were pushed out of the viewport
- `Modal`: below 640px the mask uses a flat 16px gutter plus `env(safe-area-inset-*)` instead of the
  fixed `8vh` top padding, so the height eaten on small screens is no longer wasted under notches or
  home indicators

### Docs

- New "Press must start on the mask" and "Long dialog on small screens" demos for `Modal` (badged
  `0.0.14-beta.8`) plus a note on the `closeOnMask` row

## [0.0.14-beta.7] - 2026-12-28

### Fixed

- `Form`: labels of horizontal forms now center against single-line controls. The label row takes the
  height of a medium control and the control wrapper centers its content, so labels no longer sit a few
  pixels too high for radio groups, checkboxes and single-line inputs; vertical forms still keep the
  label on a line of its own

## [0.0.14-beta.5] - 2026-12-26

### Added

- `Checkbox`: new `inputProps` and `ref`. `inputProps` forwards arbitrary attributes to the hidden input
  (`data-*` / `aria-*` are also mirrored onto the root), while `ref` exposes the native input so `checked`
  can be read or written imperatively; both are optional and the default behavior is unchanged

### Docs

- New "Attr pass-through and native ref" demo for `Checkbox` (badged `0.0.14-beta.5`) plus `inputProps` / `ref`
  rows in the API table

## [0.0.14-beta.4] - 2026-12-26

### Added

- `Sender`: new `loadingIcon` accepting `'stop'` (default, stays clickable to cancel) or `'spinner'` (only spins and
  disables the button), so "always interruptible" and "busy and read-only" are both expressible

### Docs

- New "Loading button form" demo for `Sender` (badged `0.0.14-beta.4`) and a `loadingIcon` row in the API table

## [0.0.14-beta.3] - 2026-12-26

### Added

- `Anchor`: new `duration` and `onEnd`. `duration` sets the jump animation length in ms (frame-based
  easing), while `onEnd` fires when the scroll stops, e.g. to close a menu or report analytics; without
  either prop the native smooth scroll is kept
- `BackTop`: new `duration` and `onEnd` as well, so the back-to-top animation length is controllable and
  its completion is observable

### Fixed

- `BackTop`: `smooth={false}` and the reduced-motion case now jump instantly for real. It used to pass
  `behavior: 'auto'`, which still animated whenever the page sets `scroll-behavior: smooth`
- `Anchor`: anchor jumps now respect the reduced-motion setting as well and jump instantly instead of always
  animating

### Changed

- `Anchor`, `BackTop`, `BubbleList`: scroll positioning now goes through a new internal `scrollTo` helper, so the
  custom-container vs. page branch lives in a single place. `duration` / `onEnd` are reachable through the
  `Anchor` and `BackTop` props; the helper itself stays internal

### Docs

- Four new demos on `Anchor` and `BackTop` (all badged `0.0.14-beta.3`): custom duration & end callback,
  adjustable jump duration and instant back-to-top; both API tables now list `duration` / `onEnd`
- New unit tests and an E2E spec for `scrollTo` (`e2e/components/scroll-to.spec.ts`) covering click-to-scroll,
  adjustable duration, window and container back-to-top and the `onEnd` timing

## [0.0.14-beta.2] - 2026-12-25

### Added

- `Canvas`: `contextType` accepts `'none'`, which only provides the container and the canvas while the
  context stays yours. It covers three.js (`new WebGLRenderer({ canvas })`), OffscreenCanvas and WebGPU.
  That mode defaults to `bufferMode: 'external'` (measure only, fire `onResize`, leave sizing to the
  consumer), a missing `navigator.gpu` is not a failure and `onCreated` still fires
- `Canvas`: `contextType` accepts `'webgpu'`, so the component runs `requestAdapter` / `requestDevice` /
  `getContext('webgpu')` / `configure` and hands over `gpu: { adapter, device, context, format, alphaMode }`.
  New `gpuOptions` (`powerPreference` / `requiredFeatures` / `requiredLimits` / `format` / `alphaMode`,
  with `format` defaulting to `getPreferredCanvasFormat()`) and `onGpuError` (`uncapturederror`; a
  consumer's own `device.onuncapturederror` handler is left alone)
- `Canvas`: `fallback` accepts a function receiving `{ reason }` (`'no-support' | 'no-adapter' |
  'no-device' | 'no-context' | 'lost'`), and the new `onError` reports the same reason. `locale.canvas`
  gains `noSupport` / `noAdapter` / `noDevice` / `lost` default copy
- `Canvas`: `onResize` now receives `canvas` alongside the size, for rebuilding textures, and it only
  fires once the context is ready — WebGPU waits for device negotiation while WebGL / 2d / none keep
  their timing

### Fixed

- `Canvas`: building a `'webgpu'` context is async, so an unmount or a fast route round-trip could hand
  back a stale device. A generation counter now drops late results and calls `device.destroy()`, cleanup
  destroys the current device, `device.lost` feeds the existing lost signal (the `'destroyed'` reason
  from our own destroy is ignored), and a `requestDevice` rejection for unsupported features or limits
  lands on the `'no-device'` fallback instead of an unhandled promise rejection
- `Canvas`: `webglcontextlost` / `webglcontextrestored` are only bound for webgl / 2d; `'webgpu'` and
  `'none'` no longer add listeners they can never use

## [0.0.14-beta.1] - 2026-12-24

### Fixed

- `ThemeProvider`: the light-dark choice now survives a reload. The vendor manager was always created
  with `mode: 'light'` and `ThemeManager` writes that over the persisted state, so a page switched to
  dark came back light after refreshing. `mode` is only passed when a legacy storage value is migrated;
  otherwise the stored choice wins
- `ThemeProvider`: `data-ew-dark` is now the only source of truth for dark mode. Writing `data-theme`
  by hand (as the docs theme nav used to) is overwritten by the provider's effect, so shells should
  toggle brightness through `setMode()` / `setTheme()`

## [0.0.13] - 2026-12-23

### Added

- `DataTable`: new `showOverflowTooltip` clamps overflowing cells with an ellipsis and reveals the full
  text in a `Tooltip` on hover, measured on demand, so short cells never get a redundant tooltip; edited
  cells are left alone. The table mounts one tooltip and anchors it to the hovered cell. Turning it on
  switches the table to a fixed layout, so widths come from `width` or an even split, and
  `TableColumn.showOverflowTooltip` overrides the table-level switch per column
- `Button`: new `loading` renders a built-in spinner, blocks clicks and sets `aria-busy` without switching
  to `disabled`, so the variant colours survive while an async submit is in flight; new `hostClass` targets
  the host span of non-plain variants for whole-button layout, while `class` keeps targeting the inner
  button (the native element for plain)
- New `Container`: owns max width, horizontal padding and centring only, equivalent to
  `width: min(1180px, 100% - 32px)` and safe to nest; `size="none"` drops those constraints and keeps the
  rendered tag, for `as="section"` / `as="article"` inside cards
- New `IconText` atom (91 core components) with `icon`, `size`, `gap` and `as`; the icon is `aria-hidden`,
  so Text / Title no longer need per-case flex and gap styles
- `InputField`: built-in `clearable` button plus `onClear`; clearing follows the input semantics and fires
  `onInput` / `onChange` / `onSelect`. The legacy `options.clearable` still works and is stripped from the
  forwarded options so only one button renders
- Controlled callback aliases: `InputField` / `NumberInput` gain `onSelect` as an alias of `onChange`,
  while `Select` / `DatePicker` / `TimePicker` / `DateTimePicker` gain `onChange` as an alias of
  `onSelect`; both names fire together and no removal date is set (0.1.x is reserved for solid-js 2.x)
- `Tabs`: `TabItem.icon` places an `<Icon />` before the label, consistent with `Menu.icon`; new `keepAlive`
  keeps inactive panels mounted and hides them with `hidden` plus an inline `display: none`, so scroll
  position, form input and inner component state survive tab switches
- `Modal` / `Drawer`: `title` now accepts `JSX.Element` instead of only `string`, so headers can carry icons
  or rich text while `aria-labelledby` still points at the title element
- `Text` / `Paragraph`: new `size` (`xs` / `sm` / `md` / `lg`) from the `--ew-font-size-*` tokens, mirroring
  `Title.level`; `classList` works like `Button` / `Switch` / `Segmented`; native attributes, `as` and
  `inherit` (colour, font size, family and line height follow the parent) are forwarded as well
- `Progress`: new `strokeWidth` — track height on the line form and ring thickness on the circle form,
  overriding the default that `size` would give
- `Flex`: new `as` (`div` / `section` / `article` / `header` / `footer` / `aside` / `nav` / `main` / `ul` /
  `ol` / `li` / `form` / `fieldset`) and `display` (`flex` / `inline-flex` / `grid` / `inline-grid`), so card
  flows and stat grids can be grid containers directly; `direction` / `gap` / `align` / `justify` / `wrap`
  accept breakpoint maps (`base / sm / md / lg / xl`) rendered through CSS variables and media queries,
  correct on the first SSR paint
- `Flex` / `Layout` / `List.Item`: accept native attributes and forward them to the root element, so `ref` /
  `onClick` / `tabindex` / `aria-*` / `style` work directly; `style` merges with the built-in layout rules
- New `Row` `templateColumns` / `templateGap` pass a CSS Grid template straight through, covering card flows
  such as `repeat(auto-fit, minmax(230px, 1fr))`
- `createForm` is now generic: `createForm<T>(config)` infers the shape from `initialValues`, so `values()`,
  `field(name)`, `setField(name, value)` and `setValues(patch)` carry the field types and unknown names fail
  to compile; dynamic forms can still use `FormValues`, and `Form` / `FormItem` accept any instance through
  the new `AnyFormInstance`
- `FormItem` now supports automatic field binding: with a `name`, `InputField` / `TextareaField` / `Select` /
  `Checkbox` / `Switch` / `RadioGroup` / `Slider` / `NumberInput` read and write the form value through
  context and validate on blur; an explicit `value` / `checked` hands ownership back to the caller and stops
  form writes, so inner controls of composite components cannot overwrite the field. `label` accepts
  `JSX.Element` and the new `labelExtra` slot renders on the right of the label row, keeping the
  `for={controlId}` wiring
- `Checkbox` / `Select` / `RadioGroup`: `checked` / `value` / `onChange` are optional, so those props can be
  omitted inside a named `FormItem`
- `Menu` / `Breadcrumb` / `Tabs`: new `onNavigate`; when provided, a plain left click on an item with `href`
  prevents the browser navigation and calls back, while modifier keys and middle clicks are let through, so
  `@solidjs/router` can be wired directly
- `Menu`: new `currentPath` and `matchPath`, matching the longest `href` prefix to select the item and
  writing `aria-current` (`selectedKey` still wins); new `ariaCurrent` (defaults to `page`) controls that
  attribute, skips parent items and can be turned off with `false`
- `Menu` / `Tabs`: items accept `href` / `target` / `rel` and render a native `<a>` while keeping menu / tab
  semantics, so new-tab opening, copy-link and SEO work; `Menu` gains `ariaLabel`
- `Segmented`: literal generics (`Segmented<T extends string>`), so `onChange` params need no assertion
- `Statistic`: new `layout`; `value-first` puts the value before the label so the DOM order matches the
  screen-reader order
- `List` / `List.Item`: new `variant="plain"`, dropping wrappers, padding and separators to restore a
  bulleted semantic list
- `ThemeSwitcher`: new `size` (preset or a number in px), no more private `--ew-theme-switcher-size` tweaks
- `Rate`: new `size` writes `--ew-rate-size` (numbers as px, any CSS length accepted) and new `ariaLabel`
  gives the rating group an accessible name; star names carry the unit ("1 Star") and the current score,
  including fractions such as 4.2, is exposed through screen-reader-only text
- `Slider`: new `formatValue` hook used by both the displayed value and `aria-valuetext`, so float noise
  such as `0.1 + 0.2 = 0.30000000000000004` can be fixed and percent suffixes added without patching `value`
- `Icon`: nine new business icons — `bulb`, `book`, `graduation-cap`, `puzzle`, `flame`, `trophy`, `music`,
  `disc`, `waveform` — and an unknown `name` now warns in development (once per name) instead of silently
  rendering nothing
- `AudioPlayer` / `VideoPlayer`: new `onTimeUpdate` / `onPlayingChange` / `onDurationChange` and
  `controllerRef` (`play` / `pause` / `seek` / `instance`), so consumers no longer touch the underlying audio
  or video element
- `Upload`: `customRequest` receives a second context argument with `onProgress(percent)` and `signal`, so
  progress syncs to `UploadFileItem.percent` and the built-in `Progress`; new `showFileList`, `trigger`,
  `headless` and `ref` (`open()`) support headless and custom-trigger usage
- Overlay flipping: `useDropUp` picks the roomier side when neither side fits and writes the available height
  to `--ew-dropup-max-height`; date/time pickers, select, auto-complete, cascader, tree-select and mentions
  panels cap their height and scroll internally instead of being clipped
- Form controls: `Select`, `DatePicker` / `DateRangePicker` / `TimePicker` / `TimeRangePicker`, `Checkbox`
  and `Radio` accept `id` (plus `name` / `value` / `required` where relevant) and fall back to the
  `FormItemContext` controlId, so a `FormItem` label focuses or opens the right control
- `useStorage`: new `raw` (shorthand for `parse: 'auto'`, for bare strings written by other systems) and
  `silent` (no parse-error log while the instance is created, the error still reaches `onError`); `raw` and
  `parse` are mutually exclusive in the type
- `useCopy`: new `feedback` reusing the toast and the locale copy for a success hint
- New `ew-solid-ui/storage` and `ew-solid-ui/headless/*` build entries, so a single hook no longer pulls in
  the main bundle

### Changed

- Vendor packages upgraded to `@ew-color-picker/*` 2.0.31
- `Button`: class syncing now goes through the vendor's `setClassName`, so only the classes the component owns
  are added or removed and classes added by the host are never stripped; `loading` is delegated to the vendor,
  which writes `aria-busy` and adds `ewcp-button--loading` without writing `disabled`, and `ew-btn--loading`
  stays as the library style hook

### Fixed

- `styles/core.css` now ships the vendor variable bridge (`--ewcp-*` → `--ew-*`). On the on-demand setup
  (`styles/core.css` + `components/*.css`), components that only use vendor class names in their own
  stylesheet — `switch`, `tabs` and similar — got no bridge, so the rules were present while the variables
  were empty, which looked like "styles only half applied"
- Per-component entries are now discovered by scanning `src/components` for directories with an `index.ts`
  instead of a hand-maintained list, restoring `container`, `markdown`, `scrollbar` and `slider-pro`; those
  subpaths now build their own chunk (1.6 kB for `Container`) instead of dragging the whole main entry
  (133.2 kB module scope) into the app bundle
- `Tabs`: inactive `keepAlive` panels carry an inline `display: none` in addition to `hidden`, so a consumer
  `display: flex` on `.ew-tabs__panel` no longer reveals them; syncing a controlled `activeKey` into the core
  no longer calls `onChange`, so route-driven tabs do not navigate back and overwrite the current page
- `createFullscreen`: a missing target (not mounted, unmounted or an unmatched selector) makes `enter()` /
  `toggle()` reject with `code: 'no-target'` instead of resolving silently; `documentElement` is only used as
  a fallback when no `target` was given
- Layer order: `useModal`, shared by `Modal` / `Drawer`, keeps a layer stack so only the topmost layer reacts
  to `Esc`; a confirm dialog inside a drawer no longer closes both at once, and `Tab` / `Shift+Tab` cycle
  inside the current layer instead of escaping to `body`
- `Upload`: after a cancel or unmount, a rejected adapter puts the item back to `ready`, while a request that
  already returned a URL keeps the done state and address; a pending `beforeUpload` no longer writes the list
  after unmount; `headless` hides the built-in list as well; a plain-text `trigger` renders as a focusable
  button that opens the picker with Enter / Space
- `Select`: compares the space above and below on open, opens upward with the matching
  `--ew-dropup-max-height` when the space below is short, and re-measures on scroll or resize
- `FormItem`: the label's `for` follows an explicit inner control `id`; `RadioGroup` options keep unique ids
  and the group links the label through `aria-labelledby`; `DateTimePicker` / `DateTimeRangePicker` accept
  `id` and no longer share one id between the date and time triggers
- `Checkbox` / `Switch`: instance signatures compare field by field, so `undefined` and an empty string are no
  longer treated as equal; the `Checkbox` SSR markup keeps an explicit `value=""`
- Overlay panels use `box-sizing: border-box`, so `--ew-dropup-max-height` constrains the outer box instead of
  being overflowed by padding and borders

### Docs

- New "0.0.13 upgrade map": the three deliberately kept breaking defaults (`useStorage` parsing, `Typography`
  default colours, `Flex` inline direction and gap) are listed with the prop that solves each
- New examples for `Container`, `Flex` breakpoint maps, `Menu` path matching with in-app navigation, and
  `Typography` native attributes / `as` / `inherit` (all tagged `since: '0.0.13'`), plus the "Automatic field
  binding" example and updated `FormItem.name` notes
- Cover the `Tabs` panel hiding mechanism and `keepAlive`, `Menu` `ariaCurrent`, `Rate` `ariaLabel` / `size`
  and star naming, native attribute forwarding for `Flex` / `Layout` / `List.Item`, the `bare` header keeping
  its flex row, and the layer / focus behaviour
- The docs (guide, llms.txt, AI best practices) say `styles/core.css` already carries the vendor bridge and
  `styles/vendor/*` needs no manual import

## [ew-solid-pro@0.0.7-beta.1] - 2026-12-23

### Changed

- `ProTable` forwards `showOverflowTooltip` to the underlying `DataTable`, so the advanced table gets the same
  clamped cells and hover tooltip as the plain one (released on its own, root version unchanged)

## [0.0.12] - 2026-12-10

### Added

- Eight new components: `Canvas` (WebGL / 2D surface with DPR cap, `fps` / `maxPixels` /
  `quality` limits, `onStats`, context-loss recovery, `paused`, `overlay` and `onResize`),
  `LoadingOverlay` (`overlay | inline | bar` variants, determinate / indeterminate progress and an
  `error` state with retry), `ControlPanel` (schema rows, `inline | stacked` layout, popover / drawer
  mode, hotkeys and `storageKey` persistence), `RichTextEditor` and `CodeEditor` (adapter based,
  WangEditor / Monaco factories and the bundled ew-code-editor iframe bridge), `Kbd`, `Scrollbar`
  (draggable custom thumb, track clicks, `always` and `native` modes) and `ThemeSwitcher`
  (`dots | tabs | select`)
- New `glass` theme: a translucent look where cards, popups, inputs, buttons, tabs, layout chrome and
  table headers gain backdrop blur, an inner rim, an outer border and a specular sheen; it ships in
  `styles.css` and standalone as `ew-solid-ui/styles/glass.css`, with an opaque fallback when
  `backdrop-filter` is unavailable or reduced transparency is on
- `ThemeProvider` / `useTheme`: four theme modes (`light` / `dark` / `system` / `custom`) through
  `mode` / `setMode`, with persistence, cross-tab sync and system preference delegated to
  `@ew-color-picker/theme`; `vars` and `isDark` expose the current variables and dark flag, while
  `custom` / `setCustom` take the vendor semantic input (`baseColor` plus `textColor` /
  `background` / `scheme` / `gradient`) and derive the full `--ew-*` set through `deriveTokens`
- New `ew-solid-ui/theme/vendor` sub-path: re-exports `createThemeManager`, `createThemeSwitcher`,
  `createThemePanel` / `createThemeTabs` / `createThemeSelect`, `resolveTheme`, `deriveTokens` and
  the related types, so the vendor switcher forms need no separate install while their UI
  dependencies stay out of the main entry; `useThemeSwitcher` is the Solid adapter
- On-demand styles: `dist/styles/core.css` (reset + tokens + themes), self-contained
  `dist/components/*.css` that now start with `@import`s for the components they depend on (e.g.
  `tabs.css` pulls in `button.css` / `icon.css`), and separately importable
  `dist/styles/vendor/*.css`, so an app can ship tokens plus only the components it uses
- Ten headless capabilities: `createElementSize`, `createAnimationLoop`, `createFullscreen`,
  `createDeviceOrientation`, `useHotkey`, `createWebGLSupport`, `createReducedMotion`,
  `createPerformanceMonitor`, `createIdle` and `createPageVisible`
- Canvas and three helpers: `captureCanvas`, `createAssetProgress` (with `setExpected`),
  `createPointer`, `createDisposeScope`, `bindLoadingManager` and `createGLTFLoader` with optional
  Draco / KTX2 / meshopt and unified disposal; `three` and `highlight.js` stay optional peers
- `Button`: `shape="circle"`, `iconOnly`, `classList`, `contentClass`, a `ref` that points at the
  native `button` / `a` for plain and at the inner button otherwise, plus declared pointer / wheel
  handlers so custom drag controls need no `@ts-nocheck`
- `Switch`: `label`, `aria-label`, `id` and `size="lg"`; `name` / `value` / `required` render a
  hidden checkbox so native forms and `Form` submit the same state
- `Dropdown`: `virtualRef` plus controlled `open` / `onOpenChange`, so any
  `getBoundingClientRect` anchor (such as the pointer on right click) opens the menu without
  binding the default trigger events; `children` becomes optional
- `Statistic`: `as="output"`, `for` and `live`, letting live readouts use the native `<output>`
  semantics while static statistics stay a `div`; `Slider` gains `ariaLabel`, a `for` readout and an
  external `id`
- `Icon`: `paths` for inline custom shapes, `registerIcon` / `unregisterIcon` for runtime names,
  `fillRule` / `clipRule` on `IconShapeStyle`, five new tool glyphs and a `bullet` marker
- Field and layout outlets: `variant="plain"` on `InputField` / `TextareaField`,
  `Typography.Link` `bare`, `Empty` `align`, `List` `grid.column="auto-fit"`,
  `Card` `bare` / `bodyStyle`, `Layout` `bare` plus `ref` on every region, `Tooltip` / `Popover`
  `hostClass` / `hostStyle` / `kbd`, and `target` accepting a selector string on `Affix`,
  `Anchor`, `BackTop`, `Tour` and `ThemeProvider`
- `Spin`: the `dots` variant accepts `size` (numbers map to a dot diameter at 1/4) and `paused`
  (keeps the dots but freezes the animation), and exposes `--ew-spin-dot-color-1/2/3` plus
  `--ew-spin-dot-size`
- `EWImage`: `previewMode="minimal"` passes the viewer's minimal mode through, so a click opens the
  mask-and-image preview without toolbar, thumbnails, title or close button; `ColorPicker` gains
  `colorMode` / `defaultColorMode` / `copyable` / `eyedropper` / `onChangeComplete`, and `presets`
  now accepts labelled colors and grouped palettes
- `Segmented` gains `minItemWidth`; `ThemeSwitcher` loads its color pickers on demand, so
  `custom={false}` or a closed panel keeps the picker out of the first paint bundle

### Changed

- `Switch` and `Tabs` now sit on `@ew-color-picker/switch` and `@ew-color-picker/tabs/core`: the
  switch control, native checkbox, `role=switch`, disabled state and sizes come from the vendor
  while loading, `checkedText` / `uncheckedText` and rich labels are rendered into the vendor slots;
  the public props are unchanged (`size` still takes `sm | md`, now plus `lg`, and every
  `--ew-switch-*` variable is kept) but the internal class names moved to `.ewcp-switch*`, so
  consumer overrides on `.ew-switch__track` / `__thumb` / `--checked` / `--disabled` / `--sm` no
  longer apply; tab state, roving tabindex and `aria-*` come from the DOM-free core, ids normalize
  the key, a missing or disabled `activeKey` falls back to the first enabled tab, and clicking the
  active tab no longer fires `onChange`
- Theme customisation is now semantic: `ThemeSwitcher` offers the four modes plus accent / text /
  base pickers instead of four raw `--ew-*` variables, and `ThemeProvider` derives shadow, glass and
  semantic tokens from the vendor baseline presets when a gradient background is used
- Upgraded `@ew-color-picker/*` to `2.0.30` and regenerated the vendored styles (compare rows and a
  contrast badge in the picker); `useStorage` / `ThemeProvider` now import from
  `@ew-color-picker/utils/solid`, so `ew-responsive-store` is no longer a direct dependency
- `CodeBlock` ships a built-in lightweight synchronous highlighter (`id: 'ew'`) covering
  ts / tsx / js / jsx / css / html / json / bash / md and auto-detection, so the main entry no longer
  depends on highlight.js; the `highlighter` prop and `CodeHighlighter` contract are unchanged, and
  `highlightJsHighlighter` / `registerCodeLanguages` moved to
  `ew-solid-ui/components/code-block/hljs`
- Default copy for `Canvas`, `LoadingOverlay`, `ControlPanel` and the picker panels now comes from
  `useLocale` and can still be overridden by props; `Masonry`, `Mentions` and `BubbleList` reuse the
  headless size / frame helpers, and `canUseDOM` reuses the call-time check from
  `@ew-color-picker/utils`
- `TextareaField` exposes its shell min height, shell padding and input min height through
  `--ew-field-textarea-control-min-height`, `--ew-field-textarea-padding` and
  `--ew-field-textarea-min-height`, and its shell rule uses `:where()` so a single consumer class can
  override it
- Companions shipped during the beta line keep their prerelease numbers: `ew-solid-bits@0.0.6-beta.3`
  and `create-ew-solid-ui@0.0.8-beta.1`; the `ew-solid-press` framework and its themes keep their
  release notes in the docs changelog instead of this file
- Shipped with this release: `ew-viewer@0.0.4` (minimal preview mode) and
  `ew-auto-image@0.0.3` (template helpers from `@ew-color-picker/utils`), so the main package depends
  on stable versions of both; `ew-solid-bits` and `create-ew-solid-ui` stay on their prerelease lines
  until they are verified and promoted separately

### Fixed

- `Popover`: the `padding: 0` reset lost to the equally weighted tooltip rule, so the card was
  inset and the arrow sat above it; the reset now wins, and the arrow picks up `--ew-card` /
  `--ew-line` (with a glass override) instead of the tooltip's transparent fill; `Button` `plain`
  now forwards `style`
- Picker, range and dropdown panels (`DatePicker` / `TimePicker`, `AutoComplete` / `Mentions` /
  `Cascader` / `TreeSelect`) measure the space below on open and flip above the trigger instead of
  running out of the viewport, and `Tour` uses the same geometry with cross-axis clamping instead of
  `translate(-50%)` centering
- `Tooltip`: dropped the `requestHide` override needed by older vendor releases, so click-triggered
  popovers close again through outside click, Esc and `autoClose`
- `Scrollbar` styles were missing from both `styles.css` and `components/scrollbar.css`; the build
  script now discovers component styles from the sources and orders them by their imports instead of
  a hand-maintained list, so newly added components can no longer be left out
- `NumberInput` names its input through `aria-label` / `placeholder` / built-in copy, its step and
  clear buttons get `aria-label` right after mount, and `ControlPanel` number rows use the row label
  as the name, clearing the axe `label` / `button-name` violations
- `FormItem` associates its label with the inner field via `for` / `id`, and the hidden file input of
  `Upload` has an accessible name
- `EWImage` plain mode honours `class`, the collapsed `ProLayout` sider hides the brand title and
  centers the logo, `DataTable` aligns the header select-all checkbox with the rows, and
  `PasswordField` no longer shows a stray divider before the eye button
- `Canvas`: the render loop only runs with a live context while not paused, the `overlay` slot no
  longer swallows pointer events, and `ref` exposes the root container
- The `--ewcp-*` bridge now covers `.ewcp-select`, `.ewcp-select__dropdown` and
  `.ew-control-panel`, and the scoped vendor theme switcher stylesheet ships inside `styles.css`
  plus `styles/vendor/ew-color-picker-theme.css`
- `Dropdown`: the popper shows its arrow again, repeating the card fill and outward border, and the
  arrow base meets the menu's straight edge again when it is clamped to the viewport edge
- `Tabs`: items without `children` no longer render an empty `role="tabpanel"` or an
  `aria-controls` pointing at a missing panel

### Docs

- Adds an "AI best practices" page, a "Migrating from Ant Design / Element Plus" section with 18 antd
  and 22 Element Plus mappings, pages for `ThemeSwitcher`, `Kbd`, `Scrollbar`, `Canvas`,
  `LoadingOverlay`, `ControlPanel`, `RichTextEditor` and `CodeEditor`, guides for the glass theme and
  on-demand CSS, and a "Mounting inside Shadow DOM" section; the theme docs cover the 6 themes and
  the four modes, `llms.txt` moves to 0.0.12 with the full package list, and the README / Bits page
  spell out that `ew-solid-bits` is opt-in (`ew-solid-ui/bits` only re-exports it, so it still needs
  its own install)

## [ew-solid-bits@0.0.6] - 2026-12-10

### Changed

- The controlled `Typewriter` (`value` / `setValue` / `skip(text)` / `render` / `cursor`) is out of
  beta and published on its own, so hosts can leave the beta range

## [0.0.11] - 2026-12-05

### Added

- Field components (`InputField` / `PasswordField` / `TextareaField`) gain `controlClass` for the
  container that owns the border and background, so product code no longer targets internal names
  such as `.ew-field__control`
- `TextareaField` gains `ref`, which hands back the native `textarea` for focusing, measuring or
  third-party integration instead of a `querySelector('textarea')` fallback
- `Sender` gains `status` and `footer` slots: `status` sits below the input and above the toolbar
  (attachments, counters, model hints), and `footer` renders after the toolbar, so a real chat
  composer has fixed places for its status row and extra area
- New headless `useFileView`: resolves a `File` or a business key (such as an IndexedDB record id) into
  an object URL ready for `img.src` / `a.href`, classifies images and PDFs by extension and returns an
  open-or-download link. Object URLs are revoked on source changes and unmount, and SVG goes through a
  `data:` URL isolated from the page. A `resolver` adapter supplies business originals, while
  `resolveType` / `openInTab` / `toLink` override type detection and link policy
- New headless `useVoiceInput`: a one-shot voice input state machine (idle / recording / transcribing)
  that records with `MediaRecorder` by default and keeps the elapsed time while transcription goes
  through a `transcribe` adapter. Denied permission, missing devices, insecure contexts, no captured
  audio (`no-audio`), empty results and failed transcription all report a `reason`; recording stops at
  `maxDuration`, a `recorder` adapter replaces the default encoding (e.g. 16kHz WAV), and
  `getAnalyser` drives waveforms
- New headless `useThrottleMarkdownRender`: throttles Markdown updates by the last render cost while
  streaming and collapses bursts into the latest value; with throttling off the latest content is
  returned directly, and re-enabling syncs to the latest text instead of flashing older content
- New `readServerSentEvents` / `ServerSentEventDecoder` (imported from `ew-solid-ui`): incremental
  `text/event-stream` parsing per the WHATWG spec, covering multi-line `data`, comment lines, CRLF
  across chunks, multi-byte characters and reader cancellation on abort
- New headless `useFileDrop`: page-level drag and drop that listens on document by default, counts
  enter/leave depth so children do not flicker the state, accepts only drags carrying `Files` and
  hands the file list to a callback. `enabled` turns it off, `target` points at a container,
  `setHandler` replaces the callback, and listeners are removed on dispose

### Fixed

- The `--ewcp-*` bridge moved from `:root` down to the vendor mount points (`.ew-btn-host`,
  `.ew-checkbox-host`, `.ew-field`, `.ewcp-scope`): custom properties are substituted on the element
  that declares them, so aliases resolved on `:root` snapshotted the root values and a scoped
  `--ew-accent` override never reached vendor components, which kept rendering default brown
  buttons and checkboxes

### Changed

- Upgraded `ew-message` to `0.1.13`: toast type icons now render through a CSS mask and follow the
  text color, while the message markup and options stay the same; the vendored
  `src/styles/vendor/ew-message.css` was regenerated
- Upgraded `@ew-color-picker/*` to `2.0.25` (Button, Checkbox, Field, ColorPicker, Select, Tooltip
  and other vendor-backed components); `useCopy` now reuses `copyText` from
  `@ew-color-picker/utils` instead of a local clipboard implementation, so fallback behavior matches
  upstream
- Shipped in the same release: `create-ew-solid-ui@0.0.7` (scaffolds `ew-solid-ui@^0.0.11`)

## [0.0.10] - 2026-12-03

### Added

- `CodeBlock` accepts any `CodeHighlighter` through the new `highlighter` prop or
  `setDefaultCodeHighlighter`. highlight.js stays the default and `language` may now be omitted to use
  `highlightAuto` detection; `registerCodeLanguages` / `registerCodeLanguageAlias` extend the built-in
  grammar set, and `createPrismHighlighter(Prism)` adapts Prism without adding a dependency
- The published package ships an SSR bundle (`dist/ssr`) behind the `"ssr"` export condition. Solid JSX
  output is render-mode specific, so SSG consumers such as `ew-solid-press` can bundle the server build
  instead of the client artifact
- `ew-solid-press` gains a `plugins` config and the `DocsPlugin` contract: `configResolved`, `markdownIt`,
  `transformHtml`, `extendRoutes`, `buildStart` and `buildEnd` hooks, executed in `enforce` order
  (`pre` → default → `post`, declaration order within the same tier)
- `themeConfig.footer.links` adds friend links to the documentation footer, rendered between the
  copyright and the social icons in both themes

### Changed

- Documentation typography breathes more: larger gaps below the page title and section headings, a 1.85
  line height for body text, and Markdown blocks keep their own spacing instead of collapsing every
  paragraph margin to zero

### Fixed

- `Spin` merges `class` into the standalone `.ew-spin` root when no `children` are passed, so a
  `variant="dots"` indicator can be sized and colored through its own class instead of global overrides
- Locale-specific theme config: `locales[key].themeConfig` overrides nav, sidebar and footer, and
  in-site links in `nav`, `sidebar` and hero actions resolve against the current locale. Chinese pages
  keep Chinese labels, links stay under `/zh/`, and sidebar active state plus auto grouping follow the
  locale prefix
- Language switching keeps the current page in both directions: switching away from the root locale
  no longer drops the path, and `zh` → root resolves to `/guide/start` instead of a `//guide/start`
  candidate
- Previous/next links follow the sidebar order instead of the route path order, so the first guide page
  has no previous link and the chain matches what the sidebar shows
- Canonical links and `sitemap.xml` keep the configured `base`: a site mounted under a sub-path no
  longer emits URLs at the domain root. The `ew-solid-press` demo accepts `EW_SOLID_PRESS_BASE` and
  `EW_SOLID_PRESS_SITE_URL` to move its mount path for other deployments

### Docs

- The `CodeBlock` page documents auto detection, the `highlighter` prop, Prism wiring and grammar
  registration, with a side-by-side default vs custom highlighter demo
- `ew-solid-press` and `ew-solid-press-theme-ew-solid-ui` ship as standalone packages: stable releases
  publish both after the root package, and the docs workflow deploys the framework demo under
  `/ew-solid-ui/ew-solid-press/`
- Fixed the layout of pages without a sidebar or outline: the body grid now collapses to the columns
  that actually exist, so the home page and mobile article pages no longer render inside a 264px column
- The documentation framework is renamed from `ew-solid-docs` to `ew-solid-press` (CLI `ew-solid-press`,
  config `ew-solid-press.config.ts`, package directory `packages/ew-solid-press`); its theme package is
  now `ew-solid-press-theme-ew-solid-ui`
- Fixed language switching on prerendered pages: the runtime context is reactive again after SPA
  navigation, the alternate-locale link normalizes the locale base (`/zh` vs `/zh/`), and `<html lang>`
  follows the current locale
- The demo site now documents the framework itself (getting started, configuration, writing content,
  component pages, theming) in English and Chinese instead of reusing the ew-solid-ui content
- New Plugins guide covering every hook, a custom markdown-it syntax and `extendRoutes`, plus how
  documentation plugins differ from Vite plugins
- The configuration guide documents locale-level `themeConfig` and the locale-aware link resolution
- The configuration guide documents `themeConfig.footer.links`; the press demo footer links to
  ew-solid-ui and the related eveningwater libraries, and the ew-solid-ui docs footer links back to
  ew-solid-press
- The component docs gain a dedicated ew-solid-press introduction page with a sidebar entry, quick
  start, config sample, capability table and prominent links to the official docs

## [0.0.9] - 2026-12-03

### Added

- `Icon` now supports multi-color pictures: every `IconPart` node (`path` / `rect` / `line` / `circle` /
  `polyline` / `g`) may declare `fill` / `stroke` / `strokeWidth` / `transform` / `opacity` /
  `strokeLinecap` / `strokeLinejoin` (`IconShapeStyle`, all optional, no change to existing icons)
- New `picturePaths` registry with `PictureEntry` (`viewBox` / `defaultSize` / `parts`) and its first
  entry `upload-picture`: a 115×84 drag-to-upload illustration, 84px tall by default with width derived
  from the viewBox ratio, built from three rotated cards, a white arrow and a wave line. `PictureName`
  is folded into `IconName`. The line `upload` icon is kept so the two never clash
- When rendering a picture, `Icon` takes the registered `viewBox` and `defaultSize` and the root stops
  forcing `stroke` / `stroke-width`, so colors come entirely from the nodes and themes cannot tint them
  through `currentColor`
- `Markdown` gains `mathInline` / `mathBlock` / `citation` render hooks and forwards the remaining
  attributes to its root element
- Headless `createMemoryStore`: in-memory state shared across modules. `state` is a read-only proxy
  that tracks top-level keys, `setState` shallow-merges and ignores empty patches, `replaceState`
  swaps the whole object, and `subscribe` calls immediately by default and cleans up with its owner.
  `getState()` returns a plain snapshot ready for IndexedDB / `JSON.stringify`
- CLI (`0.0.6`) gains a `mini` template: a single `Hello, World` plus one button that runs as-is

### Changed

- `Markdown` now uses `isString` / `isNumber` from `@ew-color-picker/utils` instead of `typeof` checks
- `CodeBlock`'s `bash` grammar gains a line-start command rule, so third-party commands (`pnpm`, `npm`),
  `$ cmd` prompts and tree roots are colored like built-ins instead of leaving only comments and `cd`
- `create-ew-solid-ui@0.0.6` now injects `ew-solid-ui@0.0.9` into generated projects instead of pinning
  the previous release

### Docs

- Component demos and guide sections now carry version badges (`DocDemo.since`): newly added capabilities
  show their release next to the title, backfilled for 0.0.1 through 0.0.9. The Headless hooks table gains
  a "Since" column and now also lists `createVirtualizer` (0.0.6)
- The Icon page gains a "Multi-color pictures" demo with a 0.0.9 badge and documents `picturePaths` plus
  how pictures pick their `viewBox` / `defaultSize`; the README icon table gains a picture group
- The CLI guide documents the `mini` template
- The Headless guide gains a `createMemoryStore` example and return table; the README headless section follows

## [0.0.8] - 2026-12-02

### Added

- `ReadAloud` plus headless `useReadAloud`: Web Speech API by default, a caller-provided backend
  TTS adapter (URL / Blob / ArrayBuffer) for custom voices, pause / resume / stop, character or
  playback progress, sentence chunking for long text, and a fully replaceable UI via `children`
- Headless `useImageCompress` / `compressImage`: long-edge limit, WebP encoding with a JPEG
  fallback, byte-size back-off, EXIF orientation, and `compressing` / `error` / `result` state

### Fixed

- The root package now ships the `pro.dutyRoster*` locale keys. The `0.0.7` release was missing
  them, so `ProDutyRoster` rendered its buttons, search placeholder and hints as `undefined`
  when combined with `ew-solid-pro@0.0.5`

### Changed

- `ew-solid-pro` now requires `ew-solid-ui >=0.0.8` (was `>=0.0.4`), shipped as
  `ew-solid-pro@0.0.6` so the broken combination can no longer be installed; the admin peer
  ranges are aligned as well

## [0.0.7] - 2026-12-02

### Added

- `Masonry` aligned with antd: `items` / `itemRender`, responsive `columns` and `gutter` (including
  `[horizontal, vertical]`), `fresh` for continuous measurement, `onLayoutChange` to write columns
  back, plus `classNames` / `styles` semantic slots
- `Tag` aligned with antd v6: preset / status / custom `color`, `variant` (filled / solid / outlined),
  `icon`, `href`, `disabled`, object form `closable`, and `Tag.CheckableTagGroup`
- `Button` gains a `plain` variant: renders the native `button` / `a` with no vendor instance or
  wrapper, leaving the look entirely to your classes (calendar cells, tags, triggers)
- `Anchor` gains `linkAs="button"`, reusing the `Button` link variant while keeping the jump logic
- `Icon` accepts multi-part nodes (`rect` / `line` / `circle` / `polyline` / `g`) and a `viewBox`;
  the `console-illustration` artwork is registered
- `EWImage` gains `plain` (bare `<img>`) and an `onError` callback; `Avatar` now renders its image
  through plain mode with the same failure fallback
- `ColorPicker` gains `options` to forward the remaining `ew-color-picker` constructor options
  (`panelMode` / `panelPlacement` / `hueDirection` / `appendTo` / `boundary` and more)
- `Select` gains `vendorOptions`, while `NumberInput` and `InputField` gain `options`, forwarding the
  remaining `@ew-color-picker/select` / `input-number` / `input` constructor options as-is
  (`clearable` / `tooltip` / `appendTo` / `name` / `formatter` / `parser` / `stringMode` /
  `onEnter`…); controlled values and callbacks stay owned by the components
- `toast.success / error / info / warning` and `pushToast` accept an `options` argument forwarding
  `ew-message` options (`duration` / `position` / `offset` / `gap` / `maxCount` / `zIndex` /
  `showClose` / `showTypeIcon` / `html`…); `<Toasts options>` sets global defaults and the old
  numeric `duration` form still works
- `VideoPlayer` gains `blobVideoType` (the MIME type used with `fetchAsBlob`), completing the
  `ew-video-player-pro` constructor options; `AudioPlayer` already exposed every vendor option
- `Tooltip` gains `options` to forward the remaining `@ew-color-picker/tooltip` options
  (`popperStyle` / `appendTo` / `teleported` / `triggerKeys` / `arrowOffset` / `autoClose` /
  `fallbackPlacements` / `ariaLabel` / `onShow` / `onHide`…), synced to the instance on change
- Headless `useStorage` (backed by `ew-responsive-store`) is exported from `ew-solid-ui/headless`
- New design tokens: `--ew-font-size-2xs` / `-md`, `--ew-radius-2xs` / `-xs`,
  `--ew-duration-fast/base/slow`, `--ew-ease`, `--ew-hover-bg` / `-active-bg` / `-selected-bg` /
  `-disabled-bg` / `-disabled-color`, the aliases `--ew-text-color*` / `--ew-surface` /
  `--ew-border-color`, and `--ew-on-dark` for media surfaces
- 83 component stylesheets now declare `--ew-<component>-<property>` variables at their root
  selector (454 in total), enabling per-component theming
- `CodeBlock` gains controlled `open` / `onOpenChange`, so a single button can expand or collapse
  many code blocks at once
- `ew-solid-pro` gains `ProDutyRoster` (shipped with `ew-solid-pro@0.0.5`, root version unchanged):
  a per-date scheduling grid with search filtering, inline editing (shift presets with derived
  ranges), change badges and counters, publish aggregation by date and restore-to-baseline;
  the default three shifts are localized

### Changed

- Hard-coded font sizes, radii and colors in component CSS now reference tokens with no visual
  change; vendor variables (`--btn-*`, `--select-*`, `--checkbox-*`…) keep their names and only
  point back to tokens
- `Bubble` loading state now uses `Spin variant="dots"`, dropping the bespoke dot animation
- Colored solid `Tag` text uses `--ew-tag-on-color`; `Drawer` / `Tour` masks use `--ew-mask`
- Every component comment now carries an English counterpart alongside the Chinese one
  (85 CSS + 89 TSX files)
- `CodeBlock` folding now transitions `max-height` and fades the mask instead of jumping, and
  respects `prefers-reduced-motion`
- `Collapse` panels now animate a `grid-template-rows` 0fr → 1fr transition with a fade, and the
  arrow uses the shared duration tokens; panels stay mounted so the exit animation can play and are
  marked `inert` + `aria-hidden` while closed

### Fixed

- Hard-coded colors on the `ColorPicker` handle shadow, `Progress` stripes and `Spin` mask now use
  tokens, so dark themes no longer show mismatched highlights
- `Icon` now sizes itself by the `viewBox` aspect ratio when one is provided, so wide illustrations
  are no longer rendered as squares and the home illustration keeps its original height
- `ColorPicker` input styles were applied to the `.ewcp-select` wrapper instead of
  `.ewcp-select__trigger`; the trigger is now targeted directly, the interpolation dropdown got an
  opaque surface with a raised stacking level, and option hover / selected states use the state
  tokens
- JSX content on `Bubble` / `BubbleList` (`content={<Text>…</Text>}`) was dropped as an empty
  string, leaving only a hollow outlined pill; non-string content is now rendered as-is
- `Tooltip` `trigger="focus"` never fired: the vendor binds focus / blur on the host `span`, and
  focus events do not bubble, so a focused input or button never notified it; focusin / focusout
  are now proxied into focus / blur on the host, and the demo uses an input

### Docs

- The controlled `Tooltip` demo now splits into separate expand / collapse actions: clicking outside
  first reports `onVisibleChange(false)`, so the previous negating toggle cancelled itself out and
  the button looked dead
- `Field` / `Select` / `NumberInput` / `Tooltip` / `Toast` each gained a “Forward vendor options” demo plus an
  `options` (or `vendorOptions` for `Select`) API row, along with a “More API” link to the
  ew-color-picker / ew-message docs
- The headless guide's `useStorage` and `AudioPlayer` / `VideoPlayer` now link to
  ew-responsive-store / ew-audio-player / ew-video-player-pro; `useStorage` already forwards its
  options untouched, so no extra passthrough was needed
- Added a “Design variables” page that extracts 77 global tokens and the variable tables of 83
  components (454 entries) straight from CSS comment blocks, searchable by name, component,
  selector or description
- Added `docs/public/llms.txt`, an AI coding assistant index covering install, Solid conventions,
  the three theming layers, headless hooks, SSR and every component id with doc links
- Component pages now show two buttons next to the title: Hide code / Show code unmounts every
  demo's code block, and Expand all / Collapse all controls their folded state
- Added an “Expand and collapse in batches” CodeBlock demo: each block keeps its own state by index
  while the batch button writes all indexes at once
- Added a “Hide and show code” CodeBlock demo showing how `Show` unmounts a block without leaving a
  placeholder
- Added `scripts/build-variables.mjs`, run before `docs:dev` / `docs:build`, which emits
  `docs/data/variables.generated.ts` so the docs can never drift from the CSS
- The theme page now shows the three override layers (global / component / scoped)
- Documented `EWImage` `plain` / `onError`, and `Icon` `viewBox` / `strokeWidth` / `spin` with an
  illustration example
- Refreshed the demos and props of `Masonry`, `Tag`, `Anchor`, `Button` and `SliderPro`
- New “ProDutyRoster” page with the demo, API table and the row / shift data shapes
- `Tag` demos now match antd: dynamic add/remove (array + Enter in an input), unremovable tags
  (`preventDefault` in `onClose`) and add/remove animation (Web Animations API, zero dependency,
  respects reduced motion)

### Verification notes

- Manual verification needed (visible or behavioral changes):
  - Tokenization: spot-check spacing, font size and radius in `Card` / `Field` / `Tag` / `Table` /
    `Modal` / `DatePicker` against the previous build (pixel-identical by design)
  - `Masonry`: responsive columns, two-value `gutter`, dynamic add/remove and `onLayoutChange`
  - `Tag`: filled / solid / outlined across presets, status and custom colors, plus `disabled`,
    `href` and `closable`
  - `Button` `plain`, `Anchor` `linkAs` and `SliderPro` interactions and keyboard behavior
  - `Icon` illustration `viewBox`, `EWImage` `plain` / `onError`, `Avatar` failure fallback
  - The “Design variables” page search/tables and the `docs:dev` / `docs:build` generation step
- No verification needed (no behavior change):
  - English comments added to components (comment-only diff)
  - `docs/data/variables.generated.ts` (build artifact, regenerated by the script)
  - This changelog itself

## [0.0.6] - 2026-12-02

### Added

- `List` virtual scrolling: `virtual={{ height, itemHeight, overscan }}` renders only the visible
  window, with `padding` on the `ul` standing in for the full height. Conflicts with `children`,
  `grid` and `pagination` are reported once in development and ignored
- Headless `createVirtualizer` (`ew-solid-ui/headless`): `count` / `itemHeight` / `container` /
  `overscan` → `range()`, `offset()`, `totalSize()` and `scrollToIndex()`. Fixed heights are O(1);
  a function `itemHeight(index)` switches to prefix sums with binary search for variable rows
- `DataTable` sorting: `columns[].sorter` (`true` compares `field`, or pass a comparator) plus the
  controlled `sortKey` / `sortOrder` / `onSortChange` trio; clicking a header cycles
  ascending → descending → none, and `ProTable` inherits it
- `DataTable` tree rows: `childrenField` renders an indent + expand column, with
  `defaultExpandedKeys` / `expandedKeys` / `onExpand`; sorting only reorders siblings
- `DataTable` editable rows: `editable` + `columns[].renderEditor(draft, { setValue, setDraft, save, cancel })`,
  with `onSave` receiving the merged row
- `DataTable` virtual scrolling: `virtual={{ height, rowHeight }}` shares the same headless kernel
- `Select` search and state copy: `filterable`, `remote`, `onSearch`, `searchDelay`,
  `searchPosition`, `emptyText`, `noMatchText`, `loading`, `loadingText`; new locale keys
  `select.empty` / `select.noMatch` / `select.loading`
- Server-side rendering for `Button`, `Checkbox`, `Select`, `InputField` and `NumberInput`: they call
  the upstream `renderStatic` with `prefix: 'ewcp-'`, so the first HTML response already contains
  the button text, options and inputs. `DatePicker`, `Sender`, `Conversations` and `Pagination`
  inherit this through the controls they compose
- `src/utils/prefix.ts`: `UI_PREFIX` (`'ewcp-'`) and `withStaticPrefix(options)` keep runtime and
  static markup on the same class prefix
- SSR smoke suite: `vitest.ssr.config.ts` + `src/ssr/smoke.spec.tsx` (`pnpm test:ssr`), wired into
  the release workflow
- `scripts/check-peers.mjs` (`pnpm check:peers`): fails the release when an extension package still
  uses a `workspace:` peer range or a range that excludes the current core version

### Changed

- `cn`, `clamp` and the internal logger now re-export `@ew-color-picker/utils` (`classnames`,
  `clamp`, `createConsoleLogger`) instead of keeping local copies; `devWarn` relies on the upstream
  `isDev()` check, so production builds are silent
- Extension packages declare `ew-solid-ui` / `ew-solid-pro` as `>=0.0.4 <0.1.0` instead of
  `workspace:*`
- Docs landing header no longer wraps: nav items are `nowrap`, the search box absorbs the remaining
  space, and the CTA / version badge / search drop out at 1100px / 960px

### Fixed

- SSR markup is cleared from the host node right before the vendor instance mounts, so the static
  button, checkbox, select or input never shows up twice after hydration

### Upgraded

- `ew-color-picker` and all `@ew-color-picker/*` packages upgraded to `2.0.24` (SSR-friendly
  `renderStatic`, working `createConsoleLogger` `dev` flag, exported `classnames` and `clamp`)

### Docs

- Added virtual scrolling examples for `List` and `DataTable`
- Added sorting, tree-row and editable-row sections to the `DataTable` page, plus their props
- Added search, empty-state and loading demos to the `Select` page
- Rewrote the SSR chapter: which components degrade on the server, why `ColorPicker` /
  `SliderCaptcha` / the players are intentionally left out, and how hydration avoids duplicates

## [0.0.5] - 2026-12-01

### Added

- 43 new bundled icons, 123 in total (120 24×24 line icons + 3 brand marks):
  - Analytics: `dashboard`, `chart-pie`, `trending-up`, `trending-down`, `activity`, `table`
  - Organization: `users`, `user-plus`, `building`, `briefcase`, `log-in`, `log-out`, `key`
  - Commerce: `credit-card`, `wallet`, `money`, `shopping-cart`, `package`, `truck`, `receipt`, `gift`
  - Devices: `phone`, `mobile`, `printer`, `wifi`, `server`
  - Files: `save`, `share`, `undo`, `redo`, `history`, `archive`, `inbox`, `clipboard`, `qr-code`
  - Media & misc: `play`, `pause`, `volume-x`, `help`, `dots-vertical`
  - Brand marks (filled): `github`, `gitee`, `gitcode`
- The docs icon wall tags icons added in 0.0.5 with a `0.0.5` version badge
- `Markdown` component: `marked` only tokenizes the source and Solid renders the nodes, so every node
  renderer (`image`, `code`, `link`, `heading`…) can be replaced — images can use `EWImage` previews and
  code blocks `CodeBlock` highlighting
- Changelog: `CHANGELOG.md`, `CHANGELOG.zh-CN.md` and a Changelog page on the docs site

### Changed

- `Collapse`, `Menu`, `Dropdown`, `Tabs`, `Tree` and `Carousel` now reuse `Button` for row items and
  icon buttons instead of raw `<button>`; existing hover / focus-visible / disabled behavior is unchanged
- `Button` forwards `id`, `tabindex`, `aria-controls` and `onKeyDown`, enabling roving tabindex and
  arrow-key navigation inside composite widgets

### Fixed

- Upgraded `ew-auto-image` and `ew-viewer` to `0.0.2`: `AutoImage` no longer paints a dark mask over the
  image on hover — it pans the long image inside the crop frame instead and keeps the bottom progress hint.
  The temporary `direction` / `zoom` props were dropped to follow upstream

### Upgraded

- `ew-auto-image` and `ew-viewer` upgraded to `0.0.2`
- `ew-color-picker` and all `@ew-color-picker/*` packages upgraded to `2.0.23`

### Docs

- Component count is now a single source of truth: 84 core components (= directories under
  `src/components` = rows in the README component tables). The gallery page reports 97 component pages
  separately, since it also lists the pro / bits / charts packages and the date-range variants
- Rewrote both READMEs: table of contents, packages table, requirements, and an icon section grouped
  by purpose with version marks
- Filled the missing ProComponents / JSON Schema Form / Icons chapters in the Chinese README and fixed
  outdated statements
- Added the MIT `LICENSE`

## [0.0.4] - 2026-11-30

### Added

- `SliderCaptcha` slider captcha component
- `SharePoster` share poster component

### Docs

- Component overview page regrouped by category (the count itself was unified in 0.0.5: 84 core components)
- Added an entry for the online admin demo

## [0.0.3] - 2026-11-30

### Added

- New `ew-solid-ui-admin` package: `AdminLayout`, `createAuth` sign-in state, CRUD / form / detail /
  exception pages and a router adapter
- Playground embeds an online editor (`ew-iframe-editor`) and injects the matching Solid TypeScript
  code when switching samples

### Docs

- Updated the online examples URL
- Added admin and CLI guide entries

## [0.0.2] - 2026-11-30

### Changed

- `@ew-color-picker/*` dependencies aligned to `2.0.18`
- Editor assets are loaded from npm, with the default CDN on GitHub Pages

## [0.0.1] - 2026-11-30

### Added

- First release: the complete Solid.js component library with components, 5 themes, zh/en copy,
  headless hooks and pure utils

[0.0.5]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/ew-solid-ui/ew-solid-ui/releases
