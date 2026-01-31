<template>
  <aside class="timeline-drawer" :style="drawerStyle">
    <div class="timeline-drawer__resizer" @pointerdown="$emit('resizeStart', $event)"></div>
    <div class="timeline-drawer__header">
      <div>
        <div class="timeline-drawer__title">预览队列</div>
        <div class="timeline-drawer__subtitle">悬停浮窗中手动打开</div>
      </div>
      <div class="timeline-drawer__actions">
        <div class="timeline-drawer__ratio">{{ drawerWidth.toFixed(0) }}%</div>
        <button class="timeline-drawer__close" type="button" @click="$emit('closeQueue')">关闭</button>
      </div>
    </div>
    <div class="timeline-drawer__content">
      <div v-if="drawerCards.length === 0" class="timeline-drawer__empty">
        暂无预览内容，可在事件悬停浮窗中加入队列。
      </div>
      <div v-else class="timeline-drawer__list">
        <div
          v-for="card in drawerCards"
          :key="card.id"
          :class="['timeline-drawer-card', { 'is-active': card.isPinned }]"
        >
          <div class="timeline-drawer-card__badge">{{ card.typeLabel }}</div>
          <div class="timeline-drawer-card__body">
            <div class="timeline-drawer-card__title">{{ card.title }}</div>
            <div class="timeline-drawer-card__time">{{ card.time }}</div>
            <div class="timeline-drawer-card__desc">{{ card.summary }}</div>
          </div>
          <button class="timeline-drawer-card__remove" type="button" @click="$emit('removeCard', card.id)">移除</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { PreviewCard } from '@/modules/timeline/types'

const props = defineProps<{
  drawerWidth: number
  drawerCards: PreviewCard[]
}>()

defineEmits<{
  (e: 'resizeStart', event: PointerEvent): void
  (e: 'removeCard', cardId: string): void
  (e: 'closeQueue'): void
}>()

const drawerStyle = computed(() => ({
  width: `${ props.drawerWidth }%`
}))
</script>

<style lang="scss" scoped>
.timeline-drawer {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e6eaf2;
  box-shadow: 0 10px 30px rgba(18, 24, 40, 0.06);
  padding: 12px 12px 16px 18px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  position: relative;
}

.timeline-drawer__resizer {
  position: absolute;
  top: 12px;
  left: 4px;
  width: 6px;
  bottom: 12px;
  cursor: col-resize;
}

.timeline-drawer__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  padding-left: 8px;
}

.timeline-drawer__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.timeline-drawer__title {
  font-weight: 700;
  font-size: 14px;
}

.timeline-drawer__subtitle {
  font-size: 12px;
  color: #6c7a93;
  margin-top: 4px;
}

.timeline-drawer__ratio {
  font-size: 12px;
  color: #9aa3b2;
}

.timeline-drawer__close {
  border: 1px solid #e6eaf2;
  background: #ffffff;
  border-radius: 999px;
  font-size: 12px;
  padding: 4px 10px;
  color: #6c7a93;
  cursor: pointer;
}

.timeline-drawer__content {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding-left: 8px;
}

.timeline-drawer__empty {
  border: 1px dashed #d6dbe7;
  border-radius: 12px;
  padding: 16px;
  font-size: 12px;
  color: #9aa3b2;
  background: #f8f9fd;
}

.timeline-drawer__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.timeline-drawer-card {
  border-radius: 14px;
  border: 1px solid #eef2f8;
  padding: 12px;
  background: #f8f9fd;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.timeline-drawer-card.is-active {
  border-color: #3a5ae0;
  background: #eef2ff;
}

.timeline-drawer-card__badge {
  align-self: flex-start;
  padding: 4px 8px;
  border-radius: 999px;
  background: #eef2ff;
  font-size: 11px;
  font-weight: 600;
  color: #3a5ae0;
}

.timeline-drawer-card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.timeline-drawer-card__title {
  font-weight: 600;
  font-size: 13px;
}

.timeline-drawer-card__time {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-drawer-card__desc {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-drawer-card__remove {
  border: 1px solid #e6eaf2;
  background: #ffffff;
  border-radius: 999px;
  font-size: 11px;
  padding: 2px 8px;
  color: #e24a4a;
  cursor: pointer;
}

:global(.dark) .timeline-drawer {
  background: #151a23;
  border-color: #242b3a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}

:global(.dark) .timeline-drawer-card {
  background: #1b2230;
  border-color: #2a3344;
}

:global(.dark) .timeline-drawer-card__desc,
:global(.dark) .timeline-drawer-card__time,
:global(.dark) .timeline-drawer__ratio,
:global(.dark) .timeline-drawer__subtitle {
  color: #9aa3b2;
}

:global(.dark) .timeline-drawer__close,
:global(.dark) .timeline-drawer-card__remove {
  background: #1b2230;
  border-color: #2a3344;
}

@media (max-width: 1200px) {
  .timeline-drawer {
    width: 100% !important;
  }
}
</style>
