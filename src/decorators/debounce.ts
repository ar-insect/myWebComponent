type VoidMethod = (...args: unknown[]) => void

export function debounce(wait = 300) {
  return function <T extends VoidMethod>(
    _target: object,
    _propertyKey: string,
    descriptor: TypedPropertyDescriptor<T>
  ) {
    const originalMethod = descriptor.value

    if (!originalMethod) {
      return descriptor
    }

    let timer: ReturnType<typeof setTimeout> | undefined

    descriptor.value = function (this: ThisParameterType<T>, ...args: Parameters<T>) {
      if (timer) {
        clearTimeout(timer)
      }

      timer = setTimeout(() => {
        originalMethod.apply(this, args)
      }, wait)
    } as T

    return descriptor
  }
}
