<template>
  <ElButton
    class="base-button"
    v-bind="attrs"
    :type="type"
    :size="size"
    :loading="loading"
    :disabled="disabled"
  >
    <slot></slot>
  </ElButton>
</template>

<script lang="ts" setup>
import type { ButtonProps } from 'element-plus'

interface Props {
  type?: ButtonProps['type']
  size?: ButtonProps['size']
  loading?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  type: 'default',
  size: 'default',
  loading: false,
  disabled: false
})

defineOptions({
  name: 'BaseButton'
})

const attrs = useAttrs()
</script>

<style lang="scss" scoped>
.base-button {
  border-radius: var(--app-radius-sm);
}
</style>
