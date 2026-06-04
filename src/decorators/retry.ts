type AnyMethod = (...args: never[]) => unknown

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

export function Retry(retries = 3) {
  const maxRetries = Math.max(0, retries)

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
      let attempts = 0

      const runSync = (): ReturnType<T> => {
        while (true) {
          try {
            return originalMethod.apply(this, args) as ReturnType<T>
          } catch (error) {
            if (attempts >= maxRetries) {
              throw error
            }

            attempts += 1
            console.warn(`[Retry] ${propertyKey} retry ${attempts}/${maxRetries}`, error)
          }
        }
      }

      const runAsync = async (initialResult: PromiseLike<unknown>) => {
        let lastError: unknown
        let currentResult: PromiseLike<unknown> = initialResult

        while (attempts <= maxRetries) {
          try {
            return await currentResult
          } catch (error) {
            lastError = error

            if (attempts >= maxRetries) {
              throw error
            }

            attempts += 1
            console.warn(`[Retry] ${propertyKey} retry ${attempts}/${maxRetries}`, error)
            currentResult = Promise.resolve(
              originalMethod.apply(this, args)
            ) as PromiseLike<unknown>
          }
        }

        throw lastError
      }

      try {
        const result = originalMethod.apply(this, args)

        if (isPromiseLike(result)) {
          return runAsync(result) as ReturnType<T>
        }

        return result
      } catch {
        return runSync()
      }
    } as T

    return descriptor
  }
}
