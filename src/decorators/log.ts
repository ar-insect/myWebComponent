export function logInvocation(label: string) {
  return function (
    _target: object,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value as (...args: unknown[]) => unknown

    descriptor.value = function (...args: unknown[]) {
      console.info(`[${label}] ${propertyKey}`, ...args)
      return originalMethod.apply(this, args)
    }

    return descriptor
  }
}
