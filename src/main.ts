import { defineCustomElement } from 'vue'
import MyGreetingElement from './MyGreeting.ce.vue'
import './styles/index.scss'

const MyGreeting = defineCustomElement(MyGreetingElement)

if (!customElements.get('my-greeting')) {
  customElements.define('my-greeting', MyGreeting)
}

export { MyGreeting }
