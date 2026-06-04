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
  mockResolver?: FetchMockResolver
  timeout?: number
}

export interface FetchRequestOptions
  extends Omit<RequestInit, 'body' | 'headers' | 'method'> {
  body?: BodyInit | Record<string, unknown> | unknown[] | null
  headers?: HeadersInit
  params?: QueryParams
  timeout?: number
}

export interface FetchRequestContext {
  input: string
  method: string
  options: FetchRequestOptions
  requestInit: RequestInit
  url: string
}

export interface FetchResponseContext<T = unknown> {
  data: T
  request: FetchRequestContext
  response: Response
}

type MaybePromise<T> = Promise<T> | T

export type FetchRequestInterceptor = (
  context: FetchRequestContext
) => MaybePromise<FetchRequestContext>

export type FetchResponseInterceptor<T = unknown> = (
  context: FetchResponseContext<T>
) => MaybePromise<FetchResponseContext<T>>

export type FetchErrorInterceptor = (
  error: unknown,
  context: FetchRequestContext
) => MaybePromise<unknown>

export interface FetchMockResponse<T = unknown> {
  data: T
  delay?: number
  headers?: HeadersInit
  status?: number
}

export type FetchMockResolver = (
  context: FetchRequestContext
) => MaybePromise<FetchMockResponse | undefined>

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

function createAbortError() {
  try {
    return new DOMException('The operation was aborted.', 'AbortError')
  } catch {
    const error = new Error('The operation was aborted.')
    error.name = 'AbortError'
    return error
  }
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (ms <= 0) {
      resolve()
      return
    }

    const timeoutId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    const onAbort = () => {
      clearTimeout(timeoutId)
      reject(createAbortError())
    }

    if (signal?.aborted) {
      onAbort()
      return
    }

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function isBodyValue(value: unknown): value is BodyInit {
  return (
    typeof value === 'string' ||
    value instanceof Blob ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value)
  )
}

function createMockResponse(mock: FetchMockResponse) {
  const headers = new Headers(mock.headers)
  let body: BodyInit | null = null

  if (mock.data !== null && mock.data !== undefined) {
    if (isBodyValue(mock.data)) {
      body = mock.data
    } else {
      if (!headers.has('content-type')) {
        headers.set('content-type', 'application/json')
      }

      body = JSON.stringify(mock.data)
    }
  }

  return new Response(body, {
    headers,
    status: mock.status ?? 200
  })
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
  private readonly mockResolver?: FetchMockResolver
  private readonly timeout?: number
  private readonly requestInterceptors: FetchRequestInterceptor[] = []
  private readonly responseInterceptors: FetchResponseInterceptor[] = []
  private readonly errorInterceptors: FetchErrorInterceptor[] = []

  constructor(options: FetchClientOptions = {}) {
    this.baseURL = options.baseURL
    this.headers = new Headers(options.headers)
    this.mockResolver = options.mockResolver
    this.timeout = options.timeout
  }

  useRequestInterceptor(interceptor: FetchRequestInterceptor) {
    this.requestInterceptors.push(interceptor)

    return () => {
      const index = this.requestInterceptors.indexOf(interceptor)

      if (index >= 0) {
        this.requestInterceptors.splice(index, 1)
      }
    }
  }

  useResponseInterceptor(interceptor: FetchResponseInterceptor) {
    this.responseInterceptors.push(interceptor)

    return () => {
      const index = this.responseInterceptors.indexOf(interceptor)

      if (index >= 0) {
        this.responseInterceptors.splice(index, 1)
      }
    }
  }

  useErrorInterceptor(interceptor: FetchErrorInterceptor) {
    this.errorInterceptors.push(interceptor)

    return () => {
      const index = this.errorInterceptors.indexOf(interceptor)

      if (index >= 0) {
        this.errorInterceptors.splice(index, 1)
      }
    }
  }

  private async runRequestInterceptors(context: FetchRequestContext) {
    let nextContext = context

    for (const interceptor of this.requestInterceptors) {
      nextContext = await interceptor(nextContext)
    }

    return nextContext
  }

  private async runResponseInterceptors<T>(context: FetchResponseContext<T>) {
    let nextContext = context as FetchResponseContext<unknown>

    for (const interceptor of this.responseInterceptors) {
      nextContext = await interceptor(nextContext)
    }

    return nextContext as FetchResponseContext<T>
  }

  private async runErrorInterceptors(
    error: unknown,
    context: FetchRequestContext
  ): Promise<never> {
    let nextError = error

    for (const interceptor of this.errorInterceptors) {
      nextError = await interceptor(nextError, context)
    }

    throw nextError
  }

  private async resolveMockResponse<T>(
    context: FetchRequestContext,
    signal?: AbortSignal
  ): Promise<FetchResponseContext<T> | undefined> {
    if (!this.mockResolver) {
      return undefined
    }

    const mock = await this.mockResolver(context)

    if (!mock) {
      return undefined
    }

    await delay(mock.delay ?? 0, signal)

    const response = createMockResponse(mock)

    return {
      data: mock.data as T,
      request: context,
      response
    }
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

    const initialContext: FetchRequestContext = {
      input,
      method,
      options,
      requestInit,
      url: buildURL(input, params, this.baseURL)
    }
    const interceptedContext = await this.runRequestInterceptors(initialContext)
    const interceptedSignal = interceptedContext.options.signal ?? signal ?? undefined
    const interceptedTimeout = interceptedContext.options.timeout ?? timeout ?? this.timeout
    const controller = createController(interceptedSignal, interceptedTimeout)

    try {
      const mockResponseContext = await this.resolveMockResponse<T>(
        interceptedContext,
        controller.signal
      )

      const responseContext = mockResponseContext
        ? mockResponseContext
        : await (async () => {
            const response = await fetch(interceptedContext.url, {
              ...interceptedContext.requestInit,
              signal: controller.signal
            })
            const data = await parseResponse(response)

            return {
              data: data as T,
              request: interceptedContext,
              response
            }
          })()

      if (!responseContext.response.ok) {
        throw new FetchClientError(
          `Request failed with status ${responseContext.response.status}`,
          responseContext.response,
          responseContext.data
        )
      }

      const nextResponseContext = await this.runResponseInterceptors<T>(responseContext)

      return nextResponseContext.data
    } catch (error) {
      return this.runErrorInterceptors(error, interceptedContext)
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
