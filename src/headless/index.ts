export { useDismiss, type UseDismissOptions, type UseDismissReturn } from './useDismiss'
export { useDropUp, type UseDropUpReturn } from './useDropUp'
export { useCopy, type UseCopyOptions, type UseCopyReturn } from './useCopy'
export { useTextOverflow, type TextOverflowOptions } from './useTextOverflow'
export {
  useModal,
  type UseModalOptions,
  type UseModalReturn,
  type ModalOverlayProps,
  type ModalDialogProps,
} from './useModal'
export {
  useSelect,
  type SelectOption,
  type UseSelectOptions,
  type UseSelectReturn,
  type TriggerProps,
  type MenuProps,
  type ItemProps,
} from './useSelect'
export {
  useDatePicker,
  type UseDatePickerOptions,
  type UseDatePickerReturn,
  type CalendarViewMode,
} from './useDatePicker'
export {
  createVirtualizer,
  type VirtualizerOptions,
  type VirtualRange,
  type VirtualizerReturn,
} from './createVirtualizer'
export {
  createChat,
  type ChatRole,
  type ChatMessageStatus,
  type ChatMessage,
  type ChatRequestParams,
  type ChatOptions,
  type ChatInstance,
} from './createChat'
export { useStorage, type UseStorageOptions, type UseStorageReturn } from './useStorage'
export {
  useReadAloud,
  type ReadAloudState,
  type ReadAloudEngine,
  type ReadAloudSource,
  type ReadAloudAdapterContext,
  type ReadAloudAdapter,
  type UseReadAloudOptions,
  type UseReadAloudReturn,
} from './useReadAloud'
export {
  compressImage,
  useImageCompress,
  type ImageCompressMime,
  type ImageCompressOptions,
  type CompressedImage,
  type UseImageCompressReturn,
} from './useImageCompress'
export {
  createMemoryStore,
  type MemoryStore,
  type MemoryStoreOptions,
} from './createMemoryStore'
export {
  useFileView,
  type FileViewSource,
  type FileViewResolver,
  type FileViewResolveContext,
  type FileViewTypeContext,
  type FileViewLink,
  type FileViewLinkContext,
  type UseFileViewOptions,
  type UseFileViewReturn,
} from './useFileView'
export {
  useVoiceInput,
  type VoiceInputStatus,
  type VoiceInputErrorReason,
  type VoiceInputError,
  type VoiceTranscribeContext,
  type VoiceTranscriber,
  type VoiceRecorder,
  type VoiceRecorderFactory,
  type UseVoiceInputOptions,
  type UseVoiceInputReturn,
} from './useVoiceInput'
export {
  useThrottleMarkdownRender,
  type UseThrottleMarkdownOptions,
} from './useThrottleMarkdownRender'
export {
  useFileDrop,
  type UseFileDropOptions,
  type UseFileDropReturn,
} from './useFileDrop'
export {
  StoreType,
  ParseStrType,
  getStorageManager,
  retainStorageManager,
  releaseStorageManager,
  getRegisteredManagers,
  clearManagedStorage,
  clearStorageManagerRegistry,
  parseStr,
  isValidJSON,
  isStorageEnabled,
  useSolidStorage,
  useVanillaStorage,
  globalStorage,
} from '@ew-color-picker/utils/solid'
export type {
  ParseMode,
  StorageErrorContext,
  StorageUpdater,
  StorageActions,
  BaseStoreOptions,
  SolidStoreOptions,
  StorageReturn,
  IStorageManager,
} from '@ew-color-picker/utils/solid'

/* 3D / 沉浸式场景能力 / 3D and immersive capabilities */
export {
  createElementSize,
  type ElementSizeOptions,
  type ElementSizeReturn,
} from './createElementSize'
export {
  createAnimationLoop,
  type AnimationLoopFrame,
  type AnimationLoopOptions,
  type AnimationLoopReturn,
} from './createAnimationLoop'
export { createFullscreen, type FullscreenReturn } from './createFullscreen'
export {
  createDeviceOrientation,
  type DeviceOrientationStatus,
  type DeviceOrientationValue,
  type DeviceOrientationOptions,
  type DeviceOrientationReturn,
} from './createDeviceOrientation'
export { useHotkey, type HotkeyOptions } from './useHotkey'
export {
  createWebGLSupport,
  type WebGLSupport,
  type WebGLSupportOptions,
} from './createWebGLSupport'
export { createReducedMotion } from './createReducedMotion'
export {
  createPerformanceMonitor,
  type QualityLevel,
  type PerformanceMonitorOptions,
  type PerformanceMonitorReturn,
} from './createPerformanceMonitor'
export { createIdle, type IdleOptions, type IdleReturn } from './createIdle'
export { createPageVisible } from './createPageVisible'
export {
  createAssetProgress,
  type AssetProgressOptions,
  type AssetProgressReturn,
} from './createAssetProgress'
export {
  bindLoadingManager,
  type LoadingManagerLike,
} from './bindLoadingManager'
export {
  createGLTFLoader,
  type GLTFLoaderOptions,
  type GLTFLoaderHandle,
  type GLTFResultLike,
  type GLTFLoaderLike,
  type GLTFLoaderClasses,
} from './createGLTFLoader'
export {
  createPointer,
  type PointerOptions,
  type PointerReturn,
} from './createPointer'
export {
  createDisposeScope,
  type DisposableLike,
  type DisposeScopeOptions,
  type DisposeScopeReturn,
} from './createDisposeScope'
export { captureCanvas, type CaptureCanvasOptions } from './captureCanvas'
