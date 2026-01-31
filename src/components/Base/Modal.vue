<template>
  <ElDialog
    v-bind="attrs"
    :model-value="modelValue"
    :title="title"
    :width="width"
    :append-to-body="appendToBody"
    :close-on-click-modal="closeOnClickModal"
    :destroy-on-close="destroyOnClose"
    :align-center="alignCenter"
    class="base-modal"
    @update:model-value="handleUpdate"
  >
    <slot></slot>
    <template v-if="$slots.footer" #footer>
      <slot name="footer"></slot>
    </template>
  </ElDialog>
</template>

<script lang="ts" setup>
interface Props {
  modelValue: boolean
  title?: string
  width?: string | number
  appendToBody?: boolean
  closeOnClickModal?: boolean
  destroyOnClose?: boolean
  alignCenter?: boolean
}

withDefaults(defineProps<Props>(), {
  appendToBody: true,
  closeOnClickModal: false,
  destroyOnClose: true,
  alignCenter: true
})
const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
}>()
const attrs = useAttrs()

defineOptions({
  name: 'BaseModal'
})

const handleUpdate = (value: boolean) => {
  emit('update:modelValue', value)
}
</script>

<style lang="scss" scoped>
.base-modal :deep(.el-dialog) {
  border-radius: var(--app-radius-md);
}
</style>
