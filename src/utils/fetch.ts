export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | Array<string | number | boolean | null | undefined>

export type QueryParams = Record<string, QueryValue>

export interface FetchClientOptions {
  baseURL?: string
  headers?: HeadersInit
  timeout?: number
}

export interface FetchRequestOptions
  extends Omit<RequestInit, 'body' | 'headers' | 'method'> {
  body?: BodyInit | Record<string, unknown> | unknown[] | null
  headers?: HeadersInit
  params?: QueryParams
  timeout?: number
}

export class FetchClientError extends Error {
  readonly status: number
  readonly response: Response
  readonly data: unknown

  constructor(message: string, response: Response, data: unknown) {
    super(message)
    this.name = 'FetchClientError'
    this.status = response.status
    this.response = response
    this.data = data
  }
}

function isPlainBody(
  value: FetchRequestOptions['body']
): value is Record<string, unknown> | unknown[] {
  if (value === null || value === undefined) {
    return false
  }

  return !(
    value instanceof Blob ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  )
}

function mergeHeaders(...headersList: Array<HeadersInit | undefined>) {
  const headers = new Headers()

  for (const item of headersList) {
    if (!item) {
      continue
    }

    const current = new Headers(item)

    current.forEach((value, key) => {
      headers.set(key, value)
    })
  }

  return headers
}

function buildURL(input: string, params?: QueryParams, baseURL?: string) {
  const url = baseURL ? new URL(input, baseURL) : new URL(input, window.location.origin)

  if (!params) {
    return url.toString()
  }

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          url.searchParams.append(key, String(item))
        }
      }

      continue
    }

    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

function createController(signal?: AbortSignal, timeout?: number) {
  const controller = new AbortController()
  let timeoutId: ReturnType<typeof setTimeout> | undefined

  const abort = () => {
    controller.abort()
  }

  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', abort, { once: true })
    }
  }

  if (timeout && timeout > 0) {
    timeoutId = setTimeout(() => {
      controller.abort()
    }, timeout)
  }

  return {
    signal: controller.signal,
    cleanup() {
      if (signal) {
        signal.removeEventListener('abort', abort)
      }

      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }
}

async function parseResponse(response: Response) {
  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') ?? ''

  if (contentType.includes('application/json')) {
    return response.json()
  }

  if (
    contentType.includes('text/') ||
    contentType.includes('application/xml') ||
    contentType.includes('application/xhtml+xml')
  ) {
    return response.text()
  }

  return response.blob()
}

export class FetchClient {
  private readonly baseURL?: string
  private readonly headers: Headers
  private readonly timeout?: number

  constructor(options: FetchClientOptions = {}) {
    this.baseURL = options.baseURL
    this.headers = new Headers(options.headers)
    this.timeout = options.timeout
  }

  async request<T = unknown>(
    method: string,
    input: string,
    options: FetchRequestOptions = {}
  ): Promise<T> {
    const { body, headers, params, signal, timeout, ...rest } = options
    const requestHeaders = mergeHeaders(this.headers, headers)
    const requestInit: RequestInit = {
      ...rest,
      method,
      headers: requestHeaders
    }

    if (body !== undefined && body !== null) {
      if (isPlainBody(body)) {
        if (!requestHeaders.has('content-type')) {
          requestHeaders.set('content-type', 'application/json')
        }

        requestInit.body = JSON.stringify(body)
      } else {
        requestInit.body = body
      }
    }

    const controller = createController(signal ?? undefined, timeout ?? this.timeout)

    try {
      const response = await fetch(buildURL(input, params, this.baseURL), {
        ...requestInit,
        signal: controller.signal
      })
      const data = await parseResponse(response)

      if (!response.ok) {
        throw new FetchClientError(
          `Request failed with status ${response.status}`,
          response,
          data
        )
      }

      return data as T
    } finally {
      controller.cleanup()
    }
  }

  get<T = unknown>(input: string, options?: FetchRequestOptions) {
    return this.request<T>('GET', input, options)
  }

  post<T = unknown>(input: string, options?: FetchRequestOptions) {
    return this.request<T>('POST', input, options)
  }

  put<T = unknown>(input: string, options?: FetchRequestOptions) {
    return this.request<T>('PUT', input, options)
  }

  patch<T = unknown>(input: string, options?: FetchRequestOptions) {
    return this.request<T>('PATCH', input, options)
  }

  delete<T = unknown>(input: string, options?: FetchRequestOptions) {
    return this.request<T>('DELETE', input, options)
  }
}
