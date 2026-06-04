export function sealed<T extends abstract new (...args: never[]) => object>(
  constructor: T
) {
  Object.seal(constructor)
  Object.seal(constructor.prototype)
}
