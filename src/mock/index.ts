import type {
  FetchMockResolver,
  FetchMockResponse,
  FetchRequestContext
} from '../utils/fetch'

type MockMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | '*'
type MockMatcher = RegExp | string

export interface MockHandlerContext {
  body: unknown
  method: string
  params: URLSearchParams
  pathname: string
  request: FetchRequestContext
}

export type MockHandler = (
  context: MockHandlerContext
) => FetchMockResponse | Promise<FetchMockResponse>

interface MockRoute {
  handler: MockHandler
  matcher: MockMatcher
  method: MockMethod
}

function parseBody(body: BodyInit | Record<string, unknown> | unknown[] | null | undefined) {
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as unknown
    } catch {
      return body
    }
  }

  return body ?? null
}

export function mockResponse<T>(
  data: T,
  options: Omit<FetchMockResponse<T>, 'data'> = {}
): FetchMockResponse<T> {
  return {
    ...options,
    data
  }
}

export class MockServer {
  private readonly routes: MockRoute[] = []

  on(method: MockMethod, matcher: MockMatcher, handler: MockHandler) {
    const route: MockRoute = {
      handler,
      matcher,
      method
    }

    this.routes.push(route)

    return () => {
      const index = this.routes.indexOf(route)

      if (index >= 0) {
        this.routes.splice(index, 1)
      }
    }
  }

  resolve: FetchMockResolver = async (request) => {
    const url = new URL(request.url)
    const pathname = url.pathname
    const method = request.method.toUpperCase()

    for (const route of this.routes) {
      const methodMatched = route.method === '*' || route.method === method
      const pathMatched =
        typeof route.matcher === 'string'
          ? route.matcher === pathname
          : route.matcher.test(pathname)

      if (!methodMatched || !pathMatched) {
        continue
      }

      return route.handler({
        body: parseBody(request.options.body),
        method,
        params: url.searchParams,
        pathname,
        request
      })
    }

    return undefined
  }
}

export const mockServer = new MockServer()

mockServer.on('POST', '/login', ({ body }) => {
  const payload =
    typeof body === 'object' && body !== null
      ? (body as { password?: string; username?: string })
      : {}

  const username = payload.username?.trim() || 'admin'
  const password = payload.password?.trim() || '123456'
  const success = username === 'admin' && password === '123456'

  if (!success) {
    return mockResponse(
      {
        code: 401,
        message: '用户名或密码错误',
        success: false
      },
      {
        delay: 300,
        status: 401
      }
    )
  }

  return mockResponse(
    {
      code: 200,
      data: {
        expiresIn: 7200,
        token: 'mock-token-admin',
        userId: 1,
        username
      },
      message: '登录成功',
      success: true
    },
    { delay: 300 }
  )
})

mockServer.on('GET', '/user/info', () => {
  return mockResponse(
    {
      code: 200,
      data: {
        avatar: 'https://dummyimage.com/120x120/2563eb/ffffff&text=A',
        id: 1,
        nickname: '管理员',
        permissions: ['dashboard:view', 'user:list', 'user:edit'],
        roles: ['admin'],
        username: 'admin'
      },
      message: '获取用户信息成功',
      success: true
    },
    { delay: 200 }
  )
})

mockServer.on('GET', '/users', ({ params }) => {
  const page = Number(params.get('page') ?? '1')
  const pageSize = Number(params.get('pageSize') ?? '10')

  return mockResponse(
    {
      list: [
        { id: 1, name: 'Tom' },
        { id: 2, name: 'Jerry' }
      ],
      page,
      pageSize,
      total: 2
    },
    { delay: 300 }
  )
})

mockServer.on('GET', '/health', () => {
  return mockResponse(
    {
      message: 'mock server is running',
      ok: true
    },
    { delay: 120 }
  )
})
