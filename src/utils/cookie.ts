export interface CookieOptions {
  domain?: string
  expires?: Date | number
  maxAge?: number
  path?: string
  sameSite?: 'Strict' | 'Lax' | 'None'
  secure?: boolean
}

function isBrowser() {
  return typeof document !== 'undefined'
}

function encode(value: string) {
  return encodeURIComponent(value)
}

function decode(value: string) {
  return decodeURIComponent(value)
}

function buildCookieString(name: string, value: string, options: CookieOptions = {}) {
  const segments = [`${encode(name)}=${encode(value)}`]

  if (options.expires instanceof Date) {
    segments.push(`Expires=${options.expires.toUTCString()}`)
  } else if (typeof options.expires === 'number') {
    const expires = new Date(Date.now() + options.expires * 24 * 60 * 60 * 1000)
    segments.push(`Expires=${expires.toUTCString()}`)
  }

  if (typeof options.maxAge === 'number') {
    segments.push(`Max-Age=${options.maxAge}`)
  }

  if (options.domain) {
    segments.push(`Domain=${options.domain}`)
  }

  segments.push(`Path=${options.path ?? '/'}`)

  if (options.sameSite) {
    segments.push(`SameSite=${options.sameSite}`)
  }

  if (options.secure) {
    segments.push('Secure')
  }

  return segments.join('; ')
}

export class CookieManager {
  get(name: string) {
    if (!isBrowser()) {
      return null
    }

    const target = `${encode(name)}=`
    const parts = document.cookie ? document.cookie.split('; ') : []

    for (const part of parts) {
      if (part.startsWith(target)) {
        return decode(part.slice(target.length))
      }
    }

    return null
  }

  getAll() {
    if (!isBrowser() || !document.cookie) {
      return {} as Record<string, string>
    }

    const result: Record<string, string> = {}

    for (const part of document.cookie.split('; ')) {
      const index = part.indexOf('=')
      const key = index >= 0 ? part.slice(0, index) : part
      const value = index >= 0 ? part.slice(index + 1) : ''
      result[decode(key)] = decode(value)
    }

    return result
  }

  set(name: string, value: string, options?: CookieOptions) {
    if (!isBrowser()) {
      return
    }

    document.cookie = buildCookieString(name, value, options)
  }

  has(name: string) {
    return this.get(name) !== null
  }

  remove(name: string, options: Omit<CookieOptions, 'expires' | 'maxAge'> = {}) {
    this.set(name, '', {
      ...options,
      expires: new Date(0)
    })
  }

  clear() {
    const cookies = this.getAll()

    for (const name of Object.keys(cookies)) {
      this.remove(name)
    }
  }
}

export const cookie = new CookieManager()
