type AnyMethod = (...args: never[]) => unknown

export interface CatchContext {
  args: unknown[]
  methodName: string
}

export interface CatchOptions {
  fallback?: unknown
  label?: string
  onError?: (error: unknown, context: CatchContext) => void
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

export function Catch(options: CatchOptions = {}) {
  return function <T extends AnyMethod>(
    _target: object,
    propertyKey: string,
    descriptor: TypedPropertyDescriptor<T>
  ) {
    const originalMethod = descriptor.value

    if (!originalMethod) {
      return descriptor
    }

    descriptor.value = function (this: ThisParameterType<T>, ...args: Parameters<T>) {
      const context: CatchContext = {
        args: args as unknown[],
        methodName: propertyKey
      }
      const logLabel = options.label ?? propertyKey

      try {
        const result = originalMethod.apply(this, args)

        if (isPromiseLike(result)) {
          return Promise.resolve(result).catch((error) => {
            options.onError?.(error, context)
            console.error(`[Catch] ${logLabel}`, error)
            return options.fallback as Awaited<ReturnType<T>>
          }) as ReturnType<T>
        }

        return result
      } catch (error) {
        options.onError?.(error, context)
        console.error(`[Catch] ${logLabel}`, error)
        return options.fallback as ReturnType<T>
      }
    } as T

    return descriptor
  }
}
