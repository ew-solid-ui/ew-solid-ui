import { afterEach, describe, expect, it, vi } from 'vitest'
import { installSsrStorage, muteSsrStorageNotice } from './ssr-storage'

type StorageName = 'localStorage' | 'sessionStorage'

const descriptors = new Map<StorageName, PropertyDescriptor | undefined>()

const override = (name: StorageName, descriptor: PropertyDescriptor): void => {
  if (!descriptors.has(name)) descriptors.set(name, Object.getOwnPropertyDescriptor(globalThis, name))
  Object.defineProperty(globalThis, name, { configurable: true, ...descriptor })
}

afterEach(() => {
  for (const [name, descriptor] of descriptors) {
    if (descriptor) Object.defineProperty(globalThis, name, descriptor)
    else delete (globalThis as Record<string, unknown>)[name]
  }
  descriptors.clear()
  vi.restoreAllMocks()
})

const readStorage = (): Storage => (globalThis as unknown as { localStorage: Storage }).localStorage

describe('installSsrStorage', () => {
  it('installs a memory backed storage when none exists', () => {
    override('localStorage', { value: undefined, writable: true })

    installSsrStorage()

    const storage = readStorage()
    expect(storage.getItem('missing')).toBeNull()
    storage.setItem('key', 'value')
    expect(storage.getItem('key')).toBe('value')
    expect(storage.length).toBe(1)
    expect(storage.key(0)).toBe('key')
    storage.removeItem('key')
    expect(storage.getItem('key')).toBeNull()
    storage.setItem('other', '1')
    storage.clear()
    expect(storage.length).toBe(0)
  })

  it('keeps a storage that is already available', () => {
    const existing = { getItem: () => 'kept' } as unknown as Storage
    override('localStorage', { value: existing, writable: true })

    installSsrStorage()

    expect(readStorage()).toBe(existing)
    expect(readStorage().getItem('anything')).toBe('kept')
  })

  it('falls back to memory storage when the native getter throws', () => {
    override('localStorage', {
      get() {
        throw new TypeError('localStorage is not configured')
      },
    })

    expect(() => installSsrStorage()).not.toThrow()
    expect(typeof readStorage().getItem).toBe('function')
  })
})

describe('muteSsrStorageNotice', () => {
  it('drops the SSR storage notice and keeps other errors', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    muteSsrStorageNotice()

    console.error('[rds error]: (unavailable)', new Error('localStorage is not available!'))
    console.error('real failure')

    expect(spy).toHaveBeenCalledTimes(1)
    expect(spy).toHaveBeenCalledWith('real failure')
  })
})