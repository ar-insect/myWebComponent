import { debounce } from './debounce'
import { logInvocation } from './log'
import { measureTime } from './measure-time'
import { sealed } from './sealed'

@sealed
export class CounterService {
  private onValueChange?: (value: number) => void

  constructor(public value = 0) {}

  setOnValueChange(handler: (value: number) => void) {
    this.onValueChange = handler
  }

  @measureTime('increment')
  @logInvocation('CounterService')
  increment(step = 1) {
    this.value += step
    return this.value
  }

  @debounce(300)
  notifyValueChange() {
    this.onValueChange?.(this.value)
  }
}
