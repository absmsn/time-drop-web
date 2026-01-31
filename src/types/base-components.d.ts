import type BaseButton from '@/components/Base/Button.vue'
import type BaseDrawer from '@/components/Base/Drawer.vue'
import type BaseInput from '@/components/Base/Input.vue'
import type BaseLoading from '@/components/Base/Loading.vue'
import type BaseModal from '@/components/Base/Modal.vue'

declare module 'vue' {
  export interface GlobalComponents {
    BaseButton: typeof BaseButton
    BaseInput: typeof BaseInput
    BaseModal: typeof BaseModal
    BaseDrawer: typeof BaseDrawer
    BaseLoading: typeof BaseLoading
  }
}

export {}
