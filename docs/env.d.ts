/// <reference types="vite/client" />

// 本文件需要是模块，下面的 declare module 才会被当作「扩展」而不是「重新定义」
// This file must be a module so the declaration below augments the real typings
export {}

/**
 * 接单合作广告位 Web Component（由线上脚本 ew-coop-banner.js 在页面加载时注册）。
 * Solid 的 JSX 命名空间从 solid-js/jsx-runtime 导出而非全局声明，因此按模块扩展；
 * 直接写全局 declare namespace JSX 不会被编译器采用。
 * Coop banner custom element registered by the hosted ew-coop-banner.js script. Solid exports
 * its JSX namespace from solid-js/jsx-runtime rather than declaring it globally, so the element
 * is added through a module augmentation; a global JSX namespace would be ignored.
 */
declare module 'solid-js/jsx-runtime' {
  namespace JSX {
    interface IntrinsicElements {
      'ew-coop-banner': {
        variant?: 'full' | 'compact'
        lang?: 'zh' | 'en'
        email?: string
        wechat?: string
        github?: string
        site?: string
        title?: string
        sub?: string
      }
    }
  }
}
