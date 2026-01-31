<template>
  <ElDrawer
    v-bind="attrs"
    :model-value="modelValue"
    :title="title"
    :size="size"
    :append-to-body="appendToBody"
    :destroy-on-close="destroyOnClose"
    class="base-drawer"
    @update:model-value="handleUpdate"
  >
    <slot></slot>
    <template v-if="$slots.footer" #footer>
      <slot name="footer"></slot>
    </template>
  </ElDrawer>
</template>

<script lang="ts" setup>
interface Props {
  modelValue: boolean
  title?: string
  size?: string | number
  appendToBody?: boolean
  destroyOnClose?: boolean
}

withDefaults(defineProps<Props>(), {
  size: '30%',
  appendToBody: true,
  destroyOnClose: true
})
const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
}>()
const attrs = useAttrs()

defineOptions({
  name: 'BaseDrawer'
})

const handleUpdate = (value: boolean) => {
  emit('update:modelValue', value)
}
</script>

<style lang="scss" scoped>
.base-drawer :deep(.el-drawer) {
  background: var(--app-surface);
}
</style>
