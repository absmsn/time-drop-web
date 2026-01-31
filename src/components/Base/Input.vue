<template>
  <ElInput
    v-bind="attrs"
    :model-value="modelValue"
    :size="size"
    :clearable="clearable"
    class="base-input"
    @update:model-value="handleUpdate"
  />
</template>

<script lang="ts" setup>
import type { InputProps } from 'element-plus'

interface Props {
  modelValue?: string | number
  size?: InputProps['size']
  clearable?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'default',
  clearable: true
})
const emit = defineEmits<{
  (event: 'update:modelValue', value: string | number | undefined): void
}>()

defineOptions({
  name: 'BaseInput'
})

const attrs = useAttrs()

const handleUpdate = (value: string | number) => {
  emit('update:modelValue', value)
}
</script>

<style lang="scss" scoped>
.base-input :deep(.el-input__wrapper) {
  border-radius: var(--app-radius-sm);
}
</style>
