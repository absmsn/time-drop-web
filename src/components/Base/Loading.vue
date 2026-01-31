<template>
  <div class="base-loading" :class="{ 'base-loading--active': active }">
    <div v-if="active" class="base-loading__overlay">
      <div class="base-loading__spinner">
        <ElIcon class="base-loading__icon">
          <Loading />
        </ElIcon>
        <span v-if="text" class="base-loading__text">{{ text }}</span>
      </div>
    </div>
    <div class="base-loading__content">
      <slot></slot>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Loading } from '@element-plus/icons-vue'

interface Props {
  active?: boolean
  text?: string
}

withDefaults(defineProps<Props>(), {
  active: false
})

defineOptions({
  name: 'BaseLoading'
})
</script>

<style lang="scss" scoped>
.base-loading {
  position: relative;
}

.base-loading__content {
  transition: opacity 0.2s ease;
}

.base-loading--active .base-loading__content {
  opacity: 0.4;
  pointer-events: none;
}

.base-loading__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.08);
  border-radius: var(--app-radius-md);
}

.base-loading__spinner {
  display: flex;
  align-items: center;
  gap: var(--app-space-2);
  color: var(--app-text);
}

.base-loading__icon {
  animation: base-loading-spin 1.1s linear infinite;
}

.base-loading__text {
  font-size: 13px;
}

@keyframes base-loading-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
