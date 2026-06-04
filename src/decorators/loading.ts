type AnyMethod = (...args: never[]) => unknown

export interface LoadingContext {
  args: unknown[]
  methodName: string
}

export interface LoadingOptions {
  key?: string
  onChange?: (loading: boolean, context: LoadingContext) => void
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof value.then === 'function'
  )
}

function setLoadingState(
  target: object,
  key: string,
  loading: boolean,
  context: LoadingContext,
  onChange?: (loading: boolean, context: LoadingContext) => void
) {
  ;(target as Record<string, unknown>)[key] = loading
  onChange?.(loading, context)
}

export function Loading(options: LoadingOptions = {}) {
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
      const context: LoadingContext = {
        args: args as unknown[],
        methodName: propertyKey
      }
      const stateKey = options.key ?? 'loading'
      const instance = this as object

      setLoadingState(instance, stateKey, true, context, options.onChange)

      try {
        const result = originalMethod.apply(this, args)

        if (isPromiseLike(result)) {
          return Promise.resolve(result).finally(() => {
            setLoadingState(instance, stateKey, false, context, options.onChange)
          }) as ReturnType<T>
        }

        setLoadingState(instance, stateKey, false, context, options.onChange)
        return result
      } catch (error) {
        setLoadingState(instance, stateKey, false, context, options.onChange)
        throw error
      }
    } as T

    return descriptor
  }
}
