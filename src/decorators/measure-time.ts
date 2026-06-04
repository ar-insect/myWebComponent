type AnyMethod = (...args: never[]) => unknown

function now() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now()
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

export function measureTime(label?: string) {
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
      const start = now()
      const logLabel = label ?? propertyKey

      try {
        const result = originalMethod.apply(this, args)

        if (isPromiseLike(result)) {
          return Promise.resolve(result).finally(() => {
            console.info(`[measureTime] ${logLabel}: ${(now() - start).toFixed(2)}ms`)
          }) as ReturnType<T>
        }

        console.info(`[measureTime] ${logLabel}: ${(now() - start).toFixed(2)}ms`)
        return result
      } catch (error) {
        console.info(`[measureTime] ${logLabel}: ${(now() - start).toFixed(2)}ms`)
        throw error
      }
    } as T

    return descriptor
  }
}
