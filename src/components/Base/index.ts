import type { App } from 'vue'
import BaseButton from './Button.vue'
import BaseInput from './Input.vue'
import BaseModal from './Modal.vue'
import BaseDrawer from './Drawer.vue'
import BaseLoading from './Loading.vue'

const components = [
  BaseButton,
  BaseInput,
  BaseModal,
  BaseDrawer,
  BaseLoading
]

export default {
  install(app: App) {
    components.forEach((component) => {
      app.component(component.name, component)
    })
  }
}

export {
  BaseButton,
  BaseInput,
  BaseModal,
  BaseDrawer,
  BaseLoading
}
export * from './toast'
