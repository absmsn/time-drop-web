<template>
  <div class="timeline-canvas" :class="`timeline-canvas--${ timelineDirection }`">
    <div class="timeline-canvas__header">
      <div class="timeline-canvas__range">{{ rangeLabel }}</div>
      <div class="timeline-canvas__header-right">
        <div class="timeline-canvas__status">{{ visibleRangeLabel }}</div>
        <div class="timeline-canvas__toolbar">
          <div class="timeline-zoom">
            <el-slider
              :model-value="zoomLevel"
              :min="20"
              :max="100"
              :show-tooltip="false"
              size="small"
              @update:model-value="handleZoomUpdate"
            />
            <span class="timeline-zoom__label">{{ zoomLabel }}</span>
          </div>
          <button
            class="timeline-tool-icon timeline-tool-icon--controls"
            type="button"
            :class="{ 'is-collapsed': controlsCollapsed }"
            @click="$emit('toggleControls')"
          >
            ☰
          </button>
          <button class="timeline-tool-icon" type="button" @click="$emit('toggleDirection')">↔</button>
          <button class="timeline-tool-icon" type="button" @click="$emit('reloadTimeline')">⟳</button>
          <button class="timeline-tool-icon" type="button" @click="$emit('toggleFullscreen')">⛶</button>
        </div>
      </div>
    </div>

    <div
      ref="viewportRef"
      class="timeline-canvas__viewport"
      @wheel.prevent="handleWheel"
      @pointerdown="handlePointerDown"
    >
      <div class="timeline-scale">
        <div class="timeline-scale__viewport">
          <div class="timeline-scale__track" :style="trackStyle">
            <div
              v-for="tick in ticks"
              :key="tick.key"
              class="timeline-scale__tick"
              :style="tick.style"
            >
              <span class="timeline-scale__primary">{{ tick.primary }}</span>
              <span v-if="tick.secondary" class="timeline-scale__secondary">{{ tick.secondary }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="timeline-axes">
        <div
          v-for="axis in axisRows"
          :key="axis.axis.id"
          :class="['timeline-axis-row', { 'is-active': activeAxisId === axis.axis.id, 'is-highlighted': highlightedAxisId === axis.axis.id }]"
        >
          <div class="timeline-axis-row__label">
            <div class="timeline-axis-row__name">{{ axis.axis.name }}</div>
          </div>
          <div class="timeline-axis-row__viewport">
            <div
              class="timeline-axis-row__track"
              :class="{ 'is-highlighted': highlightedAxisId === axis.axis.id }"
              :style="trackStyle"
            >
              <div class="timeline-axis-line"></div>
              <template v-for="event in axis.events" :key="event.id">
                <el-tooltip
                  placement="top"
                  effect="light"
                  :show-after="200"
                  popper-class="timeline-tooltip"
                >
                  <template #content>
                    <div class="timeline-event-tooltip">
                      <div class="timeline-event-tooltip__badge">{{ event.dataSourceName }}</div>
                      <div class="timeline-event-tooltip__title">{{ event.title || event.dataSourceName }}</div>
                      <div class="timeline-event-tooltip__time">
                        {{ formatDateTime(event.startAt) }}
                        <span v-if="event.endAt"> - {{ formatDateTime(event.endAt) }}</span>
                      </div>
                      <div v-if="event.summary" class="timeline-event-tooltip__summary">{{ event.summary }}</div>
                      <button class="timeline-event-tooltip__action" type="button" @click.stop="$emit('openPreview', event)">
                        加入预览队列
                      </button>
                    </div>
                  </template>
                  <button
                    class="timeline-event"
                    :class="[
                      `is-${ event.type }`,
                      event.isContinuous ? 'is-continuous' : 'is-discrete',
                      { 'is-highlighted': highlightedEventId === event.id }
                    ]"
                    :style="getEventStyle(event)"
                    @click="$emit('selectEvent', event)"
                  >
                    <div v-if="event.isContinuous && event.showLabel" class="timeline-event__title">
                      {{ event.title || event.dataSourceName }}
                    </div>
                  </button>
                </el-tooltip>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { formatDate, formatDateTime, formatTime } from '@/utils/format'
import type { TimelineAxis, TimelineDirection, TimelineEvent, TimelineRange } from '@/modules/timeline/types'

type TickItem = {
  key: string
  primary: string
  secondary?: string
  style: Record<string, string>
}

type RenderEvent = TimelineEvent & {
  position: number
  size: number
  showLabel: boolean
}

const props = defineProps<{
  range: TimelineRange | null
  zoomLevel: number
  zoomLabel: string
  controlsCollapsed: boolean
  timelineDirection: TimelineDirection
  axes: TimelineAxis[]
  events: TimelineEvent[]
  activeAxisId: string | null
  highlightedAxisId: string | null
  highlightedEventId: string | null
}>()

const emit = defineEmits<{
  (e: 'selectEvent', event: TimelineEvent): void
  (e: 'openPreview', event: TimelineEvent): void
  (e: 'toggleDirection'): void
  (e: 'reloadTimeline'): void
  (e: 'toggleFullscreen'): void
  (e: 'update:zoomLevel', value: number): void
  (e: 'toggleControls'): void
  (e: 'visibleRangeChange', payload: { startAt: string
    endAt: string }): void
}>()

const viewportRef = ref<HTMLElement | null>(null)
const viewportSize = ref(0)
const scrollOffset = ref(0)
const isDragging = ref(false)
const dragStart = ref(0)
const scrollStart = ref(0)
let emitRaf = 0
let resizeObserver: ResizeObserver | null = null

const getViewportSize = () => {
  const el = viewportRef.value
  if (!el) return 0
  return props.timelineDirection === 'horizontal' ? el.clientWidth : el.clientHeight
}

const updateViewportSize = () => {
  viewportSize.value = getViewportSize()
}

onMounted(() => {
  updateViewportSize()
  if (typeof ResizeObserver === 'undefined') return
  resizeObserver = new ResizeObserver(() => updateViewportSize())
  if (viewportRef.value) {
    resizeObserver.observe(viewportRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  if (emitRaf) {
    window.cancelAnimationFrame(emitRaf)
  }
})

const zoomScale = computed(() => {
  const ratio = (props.zoomLevel - 20) / 80
  return 0.7 + ratio * 2.1
})

const virtualSize = computed(() => {
  const base = Math.max(viewportSize.value, 1)
  return Math.max(base * zoomScale.value, base)
})

const maxScroll = computed(() => Math.max(virtualSize.value - viewportSize.value, 0))

watch([virtualSize, viewportSize], () => {
  if (scrollOffset.value > maxScroll.value) {
    scrollOffset.value = maxScroll.value
  }
})

watch(
  () => [props.range?.startAt, props.range?.endAt, props.timelineDirection],
  () => {
    scrollOffset.value = 0
  }
)

const rangeInfo = computed(() => {
  if (!props.range) return null
  const startMs = new Date(props.range.startAt).getTime()
  const endMs = new Date(props.range.endAt).getTime()
  return {
    startMs,
    endMs,
    duration: Math.max(endMs - startMs, 1)
  }
})

const visibleRange = computed(() => {
  const info = rangeInfo.value
  if (!info) return null
  const startRatio = scrollOffset.value / virtualSize.value
  const endRatio = (scrollOffset.value + viewportSize.value) / virtualSize.value
  const startMs = info.startMs + info.duration * startRatio
  const endMs = info.startMs + info.duration * endRatio
  return {
    startMs,
    endMs
  }
})
const scheduleVisibleRangeEmit = () => {
  if (emitRaf) return
  emitRaf = window.requestAnimationFrame(() => {
    emitRaf = 0
    const value = visibleRange.value
    if (!value) return
    const startAt = new Date(value.startMs).toISOString()
    const endAt = new Date(value.endMs).toISOString()
    emit('visibleRangeChange', {
      startAt,
      endAt
    })
  })
}

const rangeLabel = computed(() => {
  if (!props.range) return '加载中...'
  return `${ formatDate(props.range.startAt) } - ${ formatDate(props.range.endAt) }`
})

const visibleRangeLabel = computed(() => {
  const visible = visibleRange.value
  if (!visible) return '加载中...'
  return `${ formatDateTime(visible.startMs) } - ${ formatDateTime(visible.endMs) }`
})

const pickTickUnit = () => {
  const visible = visibleRange.value
  if (!visible) return {
    unit: 'day',
    step: 1
  }
  const visibleDuration = Math.max(visible.endMs - visible.startMs, 1)
  const maxLabels = Math.max(Math.floor(viewportSize.value / 70), 2)
  const candidates = [
    {
      unit: 'hour',
      step: 1,
      ms: 60 * 60 * 1000
    },
    {
      unit: 'hour',
      step: 3,
      ms: 3 * 60 * 60 * 1000
    },
    {
      unit: 'hour',
      step: 6,
      ms: 6 * 60 * 60 * 1000
    },
    {
      unit: 'day',
      step: 1,
      ms: 24 * 60 * 60 * 1000
    },
    {
      unit: 'week',
      step: 1,
      ms: 7 * 24 * 60 * 60 * 1000
    },
    {
      unit: 'month',
      step: 1,
      ms: 30 * 24 * 60 * 60 * 1000
    }
  ]
  for (const candidate of candidates) {
    const count = Math.ceil(visibleDuration / (candidate.ms * candidate.step))
    if (count <= maxLabels) return {
      unit: candidate.unit,
      step: candidate.step
    }
  }
  return {
    unit: 'month',
    step: 1
  }
}

const roundToUnit = (date: Date, unit: string) => {
  const rounded = new Date(date)
  if (unit === 'month') {
    rounded.setDate(1)
    rounded.setHours(0, 0, 0, 0)
    return rounded
  }
  if (unit === 'week') {
    const day = (rounded.getDay() + 6) % 7
    rounded.setDate(rounded.getDate() - day)
    rounded.setHours(0, 0, 0, 0)
    return rounded
  }
  if (unit === 'day') {
    rounded.setHours(0, 0, 0, 0)
    return rounded
  }
  rounded.setMinutes(0, 0, 0)
  return rounded
}

const addUnit = (date: Date, unit: string, step: number) => {
  const next = new Date(date)
  if (unit === 'month') {
    next.setMonth(next.getMonth() + step)
    return next
  }
  if (unit === 'week') {
    next.setDate(next.getDate() + step * 7)
    return next
  }
  if (unit === 'day') {
    next.setDate(next.getDate() + step)
    return next
  }
  next.setHours(next.getHours() + step)
  return next
}

const formatTick = (date: Date, unit: string) => {
  if (unit === 'month') {
    return {
      primary: formatDate(date, 'zh-CN', {
        year: 'numeric',
        month: '2-digit'
      })
    }
  }
  if (unit === 'week') {
    return {
      primary: formatDate(date, 'zh-CN', {
        month: '2-digit',
        day: '2-digit'
      }),
      secondary: '周'
    }
  }
  if (unit === 'day') {
    return {
      primary: formatDate(date, 'zh-CN', {
        month: '2-digit',
        day: '2-digit'
      })
    }
  }
  return {
    primary: formatDate(date, 'zh-CN', {
      month: '2-digit',
      day: '2-digit'
    }),
    secondary: formatTime(date, 'zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

const ticks = computed<TickItem[]>(() => {
  const info = rangeInfo.value
  if (!info) return []
  const { unit, step } = pickTickUnit()
  const startDate = roundToUnit(new Date(info.startMs), unit)
  const endDate = new Date(info.endMs)
  const items: TickItem[] = []
  let cursor = new Date(startDate)
  let guard = 0
  while (cursor <= endDate && guard < 200) {
    const ratio = (cursor.getTime() - info.startMs) / info.duration
    const pos = ratio * virtualSize.value
    const formatted = formatTick(cursor, unit)
    items.push({
      key: `${ cursor.getTime() }-${ unit }`,
      primary: formatted.primary,
      secondary: formatted.secondary,
      style: props.timelineDirection === 'horizontal'
        ? {
          left: `${ pos }px`
        }
        : {
          top: `${ pos }px`
        }
    })
    cursor = addUnit(cursor, unit, step)
    guard += 1
  }
  return items
})

const getEventPosition = (event: TimelineEvent) => {
  const info = rangeInfo.value
  if (!info) return {
    position: 0,
    size: 0
  }
  const eventStart = new Date(event.startAt).getTime()
  const eventEnd = event.endAt ? new Date(event.endAt).getTime() : eventStart
  const clampedStart = Math.max(eventStart, info.startMs)
  const clampedEnd = Math.min(eventEnd, info.endMs)
  const startRatio = (clampedStart - info.startMs) / info.duration
  const endRatio = (clampedEnd - info.startMs) / info.duration
  const position = Math.max(startRatio * virtualSize.value, 0)
  const size = Math.max((endRatio - startRatio) * virtualSize.value, 10)
  return {
    position,
    size
  }
}

const axisRows = computed(() => {
  const info = rangeInfo.value
  if (!info) {
    return props.axes.map((axis) => ({
      axis,
      events: [] as RenderEvent[]
    }))
  }
  const visible = visibleRange.value
  const bufferMs = info.duration * 0.1
  const minTime = visible ? visible.startMs - bufferMs : info.startMs
  const maxTime = visible ? visible.endMs + bufferMs : info.endMs
  return props.axes.map((axis) => {
    const axisEvents = props.events
      .filter((event) => axis.dataSourceIds.includes(event.dataSourceId))
      .filter((event) => {
        const start = new Date(event.startAt).getTime()
        const end = event.endAt ? new Date(event.endAt).getTime() : start
        return end >= minTime && start <= maxTime
      })
      .map((event) => {
        const { position, size } = getEventPosition(event)
        return {
          ...event,
          position,
          size,
          showLabel: event.isContinuous && size >= 90
        }
      })
    return {
      axis,
      events: axisEvents
    }
  })
})

const trackStyle = computed(() => {
  const size = `${ virtualSize.value }px`
  const translate = props.timelineDirection === 'horizontal'
    ? `translateX(-${ scrollOffset.value }px)`
    : `translateY(-${ scrollOffset.value }px)`
  return props.timelineDirection === 'horizontal'
    ? {
      width: size,
      transform: translate
    }
    : {
      height: size,
      transform: translate
    }
})

const getEventStyle = (event: RenderEvent) => {
  if (props.timelineDirection === 'horizontal') {
    return event.isContinuous
      ? {
        left: `${ event.position }px`,
        width: `${ event.size }px`
      }
      : {
        left: `${ event.position }px`
      }
  }
  return event.isContinuous
    ? {
      top: `${ event.position }px`,
      height: `${ event.size }px`
    }
    : {
      top: `${ event.position }px`
    }
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const handleZoomUpdate = (value: number | number[]) => {
  const nextValue = Array.isArray(value) ? value[0] : value
  emit('update:zoomLevel', nextValue)
}

const handleWheel = (event: WheelEvent) => {
  if (maxScroll.value <= 0) return
  const delta = props.timelineDirection === 'horizontal'
    ? (Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : event.deltaY)
    : event.deltaY
  scrollOffset.value = clamp(scrollOffset.value + delta, 0, maxScroll.value)
  scheduleVisibleRangeEmit()
}

const handlePointerMove = (event: PointerEvent) => {
  if (!isDragging.value) return
  const current = props.timelineDirection === 'horizontal' ? event.clientX : event.clientY
  const delta = dragStart.value - current
  scrollOffset.value = clamp(scrollStart.value + delta, 0, maxScroll.value)
  scheduleVisibleRangeEmit()
}

const handlePointerUp = () => {
  isDragging.value = false
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerup', handlePointerUp)
}

const handlePointerDown = (event: PointerEvent) => {
  if (maxScroll.value <= 0) return
  isDragging.value = true
  dragStart.value = props.timelineDirection === 'horizontal' ? event.clientX : event.clientY
  scrollStart.value = scrollOffset.value
  window.addEventListener('pointermove', handlePointerMove)
  window.addEventListener('pointerup', handlePointerUp)
}

const scrollToEvent = async (eventId: string) => {
  await nextTick()
  const target = props.events.find((event) => event.id === eventId)
  if (!target || !rangeInfo.value) return
  const { position } = getEventPosition(target)
  const nextOffset = clamp(position - viewportSize.value / 2, 0, maxScroll.value)
  scrollOffset.value = nextOffset
}

defineExpose({
  scrollToEvent
})
</script>

<style lang="scss" scoped>
.timeline-canvas {
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e6eaf2;
  padding: 16px 16px 12px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  box-shadow: 0 10px 30px rgba(18, 24, 40, 0.06);
}

.timeline-canvas__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.timeline-canvas__range {
  font-size: 13px;
  font-weight: 600;
}

.timeline-canvas__header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.timeline-canvas__status {
  font-size: 12px;
  color: #9aa3b2;
}

.timeline-canvas__toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
}

.timeline-zoom {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #e6eaf2;
  background: #ffffff;
}

.timeline-zoom__label {
  font-size: 11px;
  color: #6c7a93;
  min-width: 44px;
}

:deep(.timeline-zoom .el-slider) {
  width: 120px;
}

:deep(.timeline-zoom .el-slider__runway) {
  height: 4px;
}

:deep(.timeline-zoom .el-slider__bar) {
  height: 4px;
}

:deep(.timeline-zoom .el-slider__button) {
  width: 12px;
  height: 12px;
}

.timeline-tool-icon {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  border: 1px solid #e6eaf2;
  background: #ffffff;
  display: grid;
  place-items: center;
  font-size: 12px;
  color: #6c7a93;
  cursor: pointer;
}

.timeline-tool-icon--controls.is-collapsed {
  background: #eef2ff;
  border-color: #3a5ae0;
  color: #3a5ae0;
}

.timeline-canvas__viewport {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
  cursor: grab;
}

.timeline-canvas__viewport:active {
  cursor: grabbing;
}

.timeline-canvas--vertical .timeline-canvas__viewport {
  gap: 0;
  flex-direction: row;
}

.timeline-scale {
  height: 46px;
  border-bottom: 1px dashed #e6eaf2;
  background: #f9fafc;
  border-radius: 12px;
  padding: 8px 0;
}

.timeline-scale__viewport {
  position: relative;
  height: 100%;
  overflow: hidden;
}

.timeline-scale__track {
  position: absolute;
  inset: 0 auto auto 0;
  height: 100%;
  will-change: transform;
}

.timeline-canvas--vertical .timeline-scale {
  width: 46px;
  height: auto;
  border-bottom: none;
  border-right: 1px dashed #e6eaf2;
}

.timeline-canvas--vertical .timeline-scale__track {
  width: 100%;
}

.timeline-scale__tick {
  position: absolute;
  top: 0;
  transform: translateX(-50%);
  font-size: 11px;
  color: #6c7a93;
  display: flex;
  flex-direction: column;
  gap: 2px;
  white-space: nowrap;
}

.timeline-scale__primary {
  font-weight: 600;
  color: #1f2a44;
}

.timeline-scale__secondary {
  font-size: 10px;
  color: #9aa3b2;
}

.timeline-canvas--vertical .timeline-scale__tick {
  left: 0;
  transform: translateY(-50%);
}

.timeline-canvas--vertical .timeline-scale__primary,
.timeline-canvas--vertical .timeline-scale__secondary {
  writing-mode: vertical-rl;
}

.timeline-axes {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  min-height: 0;
}

.timeline-canvas--vertical .timeline-axes {
  flex-direction: row;
  gap: 16px;
}

.timeline-axis-row {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 16px;
  align-items: center;
}

.timeline-canvas--vertical .timeline-axis-row {
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr;
  min-width: 180px;
}

.timeline-axis-row.is-highlighted .timeline-axis-row__track {
  box-shadow: 0 0 0 2px rgba(58, 90, 224, 0.25);
}

.timeline-axis-row__label {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.timeline-axis-row__name {
  font-weight: 600;
  font-size: 13px;
}

.timeline-axis-row__viewport {
  position: relative;
  height: 72px;
  background: #f8f9fd;
  border-radius: 12px;
  overflow: hidden;
}

.timeline-canvas--vertical .timeline-axis-row__viewport {
  width: 140px;
  height: 420px;
}

.timeline-axis-row__track {
  position: absolute;
  inset: 0 auto auto 0;
  height: 100%;
  will-change: transform;
}

.timeline-canvas--vertical .timeline-axis-row__track {
  width: 100%;
}

.timeline-axis-line {
  position: absolute;
  top: 50%;
  left: 12px;
  right: 12px;
  height: 2px;
  background: #e6eaf2;
}

.timeline-canvas--vertical .timeline-axis-line {
  top: 12px;
  bottom: 12px;
  left: 50%;
  right: auto;
  width: 2px;
  height: auto;
}

.timeline-event {
  position: absolute;
  height: 44px;
  border-radius: 10px;
  padding: 6px 8px;
  text-align: left;
  border: 1px solid transparent;
  background: #eef2ff;
  color: #1f2a44;
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.timeline-canvas--horizontal .timeline-event {
  top: 50%;
  transform: translateY(-50%);
}

.timeline-canvas--vertical .timeline-event {
  left: 50%;
  transform: translateX(-50%);
}

.timeline-event.is-continuous.is-highlighted {
  box-shadow: 0 0 0 2px rgba(58, 90, 224, 0.35);
}

.timeline-event.is-discrete {
  width: 10px;
  height: 10px;
  padding: 0;
  border-radius: 999px;
  background: #3a5ae0;
  transform: translate(-50%, -50%);
}

.timeline-event.is-discrete.is-highlighted {
  box-shadow: 0 0 0 3px rgba(58, 90, 224, 0.35);
}

.timeline-event.is-audio {
  background: #e6f6f0;
  border-color: #2dbe87;
}

.timeline-event.is-photo {
  background: #fff4e0;
  border-color: #f2b84b;
}

.timeline-event.is-git {
  background: #f3ecff;
  border-color: #8b6cd9;
}

.timeline-event.is-chat {
  background: #e9f3ff;
  border-color: #3a7bd5;
}

.timeline-event.is-location {
  background: #eaf6f2;
  border-color: #2dbfa4;
}

.timeline-event.is-browser {
  background: #ffeef0;
  border-color: #e24a4a;
}

.timeline-event.is-unknown {
  background: #eff1f6;
  border-color: #9aa3b2;
}

.timeline-canvas--vertical .timeline-event {
  width: 44px;
  height: auto;
}

.timeline-canvas--vertical .timeline-event.is-discrete {
  transform: translate(-50%, -50%);
}

.timeline-event__title {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.timeline-tooltip) {
  padding: 0;
  border-radius: 16px;
  border: 1px solid rgba(230, 234, 242, 0.6);
  box-shadow: 0 16px 32px rgba(18, 24, 40, 0.18);
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(12px);
}

:deep(.timeline-tooltip .timeline-event-tooltip) {
  max-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: transparent;
  border-radius: 16px;
}

:deep(.timeline-tooltip .timeline-event-tooltip__badge) {
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(58, 90, 224, 0.12);
  color: #3a5ae0;
  font-size: 11px;
  font-weight: 600;
}

:deep(.timeline-tooltip .timeline-event-tooltip__title) {
  font-weight: 600;
}

:deep(.timeline-tooltip .timeline-event-tooltip__time) {
  font-size: 12px;
  color: #6c7a93;
}

:deep(.timeline-tooltip .timeline-event-tooltip__summary) {
  font-size: 12px;
  color: #1f2a44;
  line-height: 1.4;
}

:deep(.timeline-tooltip .timeline-event-tooltip__action) {
  align-self: flex-start;
  border: 1px solid rgba(58, 90, 224, 0.2);
  background: rgba(255, 255, 255, 0.7);
  color: #3a5ae0;
  border-radius: 999px;
  font-size: 11px;
  padding: 4px 10px;
  cursor: pointer;
}

:global(.dark) .timeline-canvas {
  background: #151a23;
  border-color: #242b3a;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
}

:global(.dark) .timeline-scale {
  background: #1b2230;
  border-bottom-color: #2a3344;
}

:global(.dark) .timeline-axis-row__viewport {
  background: #1b2230;
}

:global(.dark) .timeline-axis-line {
  background: #2a3344;
}

:global(.dark) .timeline-tool-icon {
  background: #1b2230;
  border-color: #2a3344;
  color: #9aa3b2;
}

:global(.dark) .timeline-zoom {
  background: #1b2230;
  border-color: #2a3344;
}

:global(.dark) .timeline-zoom__label {
  color: #9aa3b2;
}

:global(.dark) .timeline-scale__primary {
  color: #e6eaf2;
}

:global(.dark) .timeline-scale__secondary,
:global(.dark) .timeline-canvas__status {
  color: #9aa3b2;
}

:global(.dark) .timeline-event {
  color: #e6eaf2;
}

:global(.dark) :deep(.timeline-tooltip) {
  border-color: rgba(42, 51, 68, 0.8);
  background: rgba(21, 26, 35, 0.8);
}

:global(.dark) :deep(.timeline-tooltip .timeline-event-tooltip__summary) {
  color: #e6eaf2;
}

:global(.dark) :deep(.timeline-tooltip .timeline-event-tooltip__action) {
  background: rgba(27, 34, 48, 0.8);
  border-color: rgba(90, 120, 255, 0.35);
  color: #cdd6ff;
}
</style>
