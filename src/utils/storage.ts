type StorageValue = string | number | boolean | null | Record<string, unknown> | unknown[]

function isBrowser() {
  return typeof window !== 'undefined'
}

function createMemoryStorage() {
  const store = new Map<string, string>()

  return {
    getItem(key: string) {
      return store.get(key) ?? null
    },
    setItem(key: string, value: string) {
      store.set(key, value)
    },
    removeItem(key: string) {
      store.delete(key)
    },
    clear() {
      store.clear()
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null
    },
    get length() {
      return store.size
    }
  } satisfies Storage
}

function resolveStorage(type: 'local' | 'session') {
  if (!isBrowser()) {
    return createMemoryStorage()
  }

  return type === 'local' ? window.localStorage : window.sessionStorage
}

function safeParse<T>(value: string | null, fallback: T | null = null) {
  if (value === null) {
    return fallback
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return value as T
  }
}

export interface StorageManagerOptions {
  namespace?: string
  type?: 'local' | 'session'
}

export class StorageManager {
  private readonly namespace?: string
  private readonly storage: Storage

  constructor(options: StorageManagerOptions = {}) {
    this.namespace = options.namespace
    this.storage = resolveStorage(options.type ?? 'local')
  }

  private formatKey(key: string) {
    return this.namespace ? `${this.namespace}:${key}` : key
  }

  set(key: string, value: StorageValue) {
    this.storage.setItem(this.formatKey(key), JSON.stringify(value))
  }

  get<T = unknown>(key: string, fallback: T | null = null) {
    return safeParse<T>(this.storage.getItem(this.formatKey(key)), fallback)
  }

  getString(key: string, fallback = '') {
    const value = this.get<string>(key)
    return typeof value === 'string' ? value : fallback
  }

  getNumber(key: string, fallback = 0) {
    const value = this.get<number>(key)
    return typeof value === 'number' ? value : fallback
  }

  getBoolean(key: string, fallback = false) {
    const value = this.get<boolean>(key)
    return typeof value === 'boolean' ? value : fallback
  }

  has(key: string) {
    return this.storage.getItem(this.formatKey(key)) !== null
  }

  remove(key: string) {
    this.storage.removeItem(this.formatKey(key))
  }

  clear() {
    if (!this.namespace) {
      this.storage.clear()
      return
    }

    const keys = this.keys()

    for (const key of keys) {
      this.remove(key)
    }
  }

  keys() {
    const keys: string[] = []

    for (let index = 0; index < this.storage.length; index += 1) {
      const rawKey = this.storage.key(index)

      if (!rawKey) {
        continue
      }

      if (!this.namespace) {
        keys.push(rawKey)
        continue
      }

      const prefix = `${this.namespace}:`

      if (rawKey.startsWith(prefix)) {
        keys.push(rawKey.slice(prefix.length))
      }
    }

    return keys
  }
}

export const localStorageManager = new StorageManager({ type: 'local' })
export const sessionStorageManager = new StorageManager({ type: 'session' })
