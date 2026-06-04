import { defineCustomElement } from 'vue'
import MyGreetingElement from './MyGreeting.ce.vue'

const MyGreeting = defineCustomElement(MyGreetingElement)

if (!customElements.get('my-greeting')) {
  customElements.define('my-greeting', MyGreeting)
}

export { MyGreeting }
