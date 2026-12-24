/**
 * data/ 下是软链到 docs/data 的文件，软链路径下的 `../types` 会被 TS 解析到这里。
 * 运行时 Vite 会把软链解析成真实路径，类型侧只需要一层转发。
 * data/ holds symlinks into docs/data, so `../types` from those files lands here;
 * Vite resolves the symlink to the real path at runtime, so types only need a re-export.
 */
export * from '../docs/types'