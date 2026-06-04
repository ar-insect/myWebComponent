type VoidMethod = (...args: unknown[]) => void

export function Throttle(wait = 300) {
  return function <T extends VoidMethod>(
    _target: object,
    _propertyKey: string,
    descriptor: TypedPropertyDescriptor<T>
  ) {
    const originalMethod = descriptor.value

    if (!originalMethod) {
      return descriptor
    }

    let lastExecutedAt = 0

    descriptor.value = function (this: ThisParameterType<T>, ...args: Parameters<T>) {
      const now = Date.now()

      if (now - lastExecutedAt < wait) {
        return
      }

      lastExecutedAt = now
      originalMethod.apply(this, args)
    } as T

    return descriptor
  }
}
