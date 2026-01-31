<template>
  <div class="timeline-page" :class="{ 'is-resizing': isResizing }">
    <TimelineTopbar
      :search-query="searchQuery"
      :search-mode="searchMode"
      :show-search-panel="showSearchPanel"
      :search-results="searchResults"
      :search-history="searchHistory"
      :hot-keywords="hotKeywords"
      :is-searching="isSearching"
      :notifications="notifications"
      :notification-unread="notificationUnread"
      :theme-icon="themeIcon"
      :user-initial="userInitial"
      :realtime-count="realtimeCount"
      @go-project-list="handleGoProjectList"
      @update:search-query="searchQuery = $event"
      @open-search-panel="openSearchPanel"
      @close-search-panel="closeSearchPanel"
      @toggle-search-mode="toggleSearchMode"
      @search-clear="handleSearchClear"
      @search-submit="handleSearchSubmit"
      @select-search-result="handleSelectSearchResult"
      @apply-search-keyword="applySearchKeyword"
      @toggle-theme="toggleTheme"
    />

    <div class="timeline-body" :class="{ 'is-sidebar-collapsed': isSidebarCollapsed }">
      <TimelineSidebar
        :project-list="projectList"
        :active-project-id="projectId"
        :collapsed="isSidebarCollapsed"
        @project-switch="handleProjectSwitch"
        @go-project-list="handleGoProjectList"
        @toggle-collapse="isSidebarCollapsed = !isSidebarCollapsed"
      />

      <section class="timeline-center" :class="{ 'is-controls-collapsed': isControlsCollapsed }">
        <TimelineControls
          :calendar-date="calendarDate"
          :calendar-level="calendarLevel"
          :calendar-level-label="calendarLevelLabel"
          :axes="axes"
          :merge-options="mergeOptions"
          :active-axis-id="activeAxisId"
          :highlighted-axis-id="highlightedAxisId"
          :collapsed="isControlsCollapsed"
          @calendar-level-change="handleCalendarLevelChange"
          @calendar-select="handleCalendarSelect"
          @axis-select="setActiveAxis"
          @axis-split-item="splitAxisItem"
          @axis-merge="mergeAxis"
          @toggle-collapse="isControlsCollapsed = !isControlsCollapsed"
        />

        <TimelineCanvas
          ref="canvasRef"
          :range="range"
          :zoom-level="zoomLevel"
          :zoom-label="zoomLabel"
          :controls-collapsed="isControlsCollapsed"
          :timeline-direction="timelineDirection"
          :axes="axes"
          :events="events"
          :active-axis-id="activeAxisId"
          :highlighted-axis-id="highlightedAxisId"
          :highlighted-event-id="highlightedEventId"
          @select-event="handleSelectEvent"
          @open-preview="openDrawerPreview"
          @toggle-direction="toggleDirection"
          @reload-timeline="reloadTimeline"
          @toggle-fullscreen="toggleFullscreen"
          @update:zoom-level="zoomLevel = $event"
          @toggle-controls="isControlsCollapsed = !isControlsCollapsed"
          @visible-range-change="handleVisibleRangeChange"
        />
      </section>

      <TimelineDrawer
        v-if="showDrawer"
        :drawer-width="drawerWidth"
        :drawer-cards="drawerCards"
        @resize-start="handleResizeStart"
        @remove-card="removePreviewCard"
        @close-queue="closePreviewQueue"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue'
import { Moon, Sunny } from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { formatDateTime } from '@/utils/format'
import { useProjectStore } from '@/modules/Project/store'
import { useAppStore } from '@/store/modules/app'
import { getProjectNotifications, getTimelineAxes, getTimelineEvents, searchTimeline, updateTimelineAxes } from '@/modules/timeline/api'
import TimelineTopbar from '@/modules/timeline/components/TimelineTopbar.vue'
import TimelineSidebar from '@/modules/timeline/components/TimelineSidebar.vue'
import TimelineControls from '@/modules/timeline/components/TimelineControls.vue'
import TimelineCanvas from '@/modules/timeline/components/TimelineCanvas.vue'
import TimelineDrawer from '@/modules/timeline/components/TimelineDrawer.vue'
import type { CalendarLevel, NotificationItem, PreviewCard, SearchResultItem, TimelineAxis, TimelineAxisItem, TimelineEvent, TimelineRange } from '@/modules/timeline/types'
import { getTypeLabel } from '@/modules/timeline/utils'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const appStore = useAppStore()
const { projectDetail, projectList } = storeToRefs(projectStore)
const { timelineDirection, calendarLevel } = storeToRefs(appStore)

const projectId = computed(() => route.params.projectId as string)
const localePrefix = computed(() => (route.params.locale ? `/${ route.params.locale }` : ''))

const activeAxisId = ref<string | null>(null)
const axes = ref<TimelineAxis[]>([])
const events = ref<TimelineEvent[]>([])
const range = ref<TimelineRange | null>(null)
const highlightedEventId = ref<string | null>(null)
const highlightedAxisId = ref<string | null>(null)
const pendingScrollEventId = ref<string | null>(null)

const zoomLevel = ref(60)
const isSidebarCollapsed = ref(false)
const isControlsCollapsed = ref(false)
const calendarDate = ref(new Date())
const suppressCalendarLoad = ref(false)

const searchQuery = ref('')
const searchMode = ref<'simple' | 'semantic'>('simple')
const showSearchPanel = ref(false)
const searchResults = ref<SearchResultItem[]>([])
const searchHistory = ref<string[]>([])
const hotKeywords = ref<string[]>([])
const isSearching = ref(false)
const isRefreshing = ref(false)
const realtimeCount = ref(0)

const notifications = ref<NotificationItem[]>([])
const notificationUnread = computed(() => notifications.value.filter((item) => !item.isRead).length)
const userInitial = computed(() => (projectDetail.value?.name || 'U').slice(0, 1).toUpperCase())
const previewQueue = ref<PreviewCard[]>([])

const themeIcon = computed(() => (appStore.theme === 'light' ? Moon : Sunny))
const zoomLabel = computed(() => {
  if (zoomLevel.value >= 85) return '1 小时'
  if (zoomLevel.value >= 70) return '3 小时'
  if (zoomLevel.value >= 55) return '6 小时'
  if (zoomLevel.value >= 40) return '1 天'
  if (zoomLevel.value >= 30) return '1 周'
  return '1 月'
})
const calendarLevelLabel = computed(() => {
  if (calendarLevel.value === 'week') return '周视图'
  if (calendarLevel.value === 'month') return '月视图'
  return '日视图'
})

const getWeekStart = (date: Date) => {
  const base = new Date(date)
  const day = (base.getDay() + 6) % 7
  base.setDate(base.getDate() - day)
  base.setHours(0, 0, 0, 0)
  return base
}

const normalizeCalendarDate = (date: Date, level: CalendarLevel) => {
  if (level === 'month') return new Date(date.getFullYear(), date.getMonth(), 1)
  if (level === 'week') return getWeekStart(date)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

const mergeOptions = computed<Record<string, TimelineAxisItem[]>>(() => {
  const itemMap = new Map<string, TimelineAxisItem>()
  axes.value.forEach((axis) => {
    axis.items?.forEach((item) => {
      if (!itemMap.has(item.dataSourceId)) {
        itemMap.set(item.dataSourceId, item)
      }
    })
  })
  const allItems = Array.from(itemMap.values())
  return axes.value.reduce<Record<string, TimelineAxisItem[]>>((acc, axis) => {
    const used = new Set(axis.dataSourceIds)
    acc[axis.id] = allItems.filter((item) => !used.has(item.dataSourceId))
    return acc
  }, {})
})

const loadDrawerWidth = () => {
  if (typeof window === 'undefined') return 30
  const cached = window.localStorage.getItem('timeline:drawer-width')
  const value = cached ? Number(cached) : 30
  if (!Number.isFinite(value)) return 30
  return Math.min(Math.max(value, 22), 45)
}

const drawerWidth = ref(loadDrawerWidth())
const isResizing = ref(false)

const drawerCards = computed<PreviewCard[]>(() => previewQueue.value)
const showDrawer = computed(() => drawerCards.value.length > 0)

const canvasRef = ref<InstanceType<typeof TimelineCanvas> | null>(null)

const handleGoProjectList = () => {
  router.push(`${ localePrefix.value }/project`)
}

const handleProjectSwitch = (nextProjectId: string) => {
  if (nextProjectId === projectId.value) return
  router.push(`${ localePrefix.value }/timeline/${ nextProjectId }`)
}

const handleCalendarLevelChange = (level: CalendarLevel) => {
  appStore.setCalendarLevel(level)
}

const handleCalendarSelect = (date: Date) => {
  calendarDate.value = normalizeCalendarDate(date, calendarLevel.value)
}

const toggleDirection = () => {
  const nextDirection = timelineDirection.value === 'horizontal' ? 'vertical' : 'horizontal'
  appStore.setTimelineDirection(nextDirection)
}

const toggleTheme = () => {
  appStore.setTheme(appStore.theme === 'light' ? 'dark' : 'light')
}

const openSearchPanel = () => {
  showSearchPanel.value = true
}

const closeSearchPanel = () => {
  showSearchPanel.value = false
}

const toggleSearchMode = () => {
  searchMode.value = searchMode.value === 'simple' ? 'semantic' : 'simple'
}

const handleSearchClear = () => {
  searchResults.value = []
}

const handleSearchSubmit = async () => {
  if (!searchQuery.value.trim()) {
    searchResults.value = []
    return
  }
  isSearching.value = true
  try {
    const res = await searchTimeline(projectId.value, {
      query: searchQuery.value,
      mode: searchMode.value,
      limit: 20
    })
    searchResults.value = res.data?.items || []
    if (!searchHistory.value.includes(searchQuery.value)) {
      searchHistory.value.unshift(searchQuery.value)
    }
    showSearchPanel.value = true
  } finally {
    isSearching.value = false
  }
}

const applySearchKeyword = (keyword: string) => {
  searchQuery.value = keyword
  handleSearchSubmit()
}

const resolveRange = () => {
  const base = new Date(calendarDate.value)
  if (calendarLevel.value === 'month') {
    const start = new Date(base.getFullYear(), base.getMonth(), 1, 0, 0, 0, 0)
    const end = new Date(base.getFullYear(), base.getMonth() + 1, 0, 23, 59, 59, 999)
    return {
      startAt: start.toISOString(),
      endAt: end.toISOString()
    }
  }
  if (calendarLevel.value === 'week') {
    const day = (base.getDay() + 6) % 7
    const start = new Date(base)
    start.setDate(base.getDate() - day)
    start.setHours(0, 0, 0, 0)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    end.setHours(23, 59, 59, 999)
    return {
      startAt: start.toISOString(),
      endAt: end.toISOString()
    }
  }
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0)
  const end = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 23, 59, 59, 999)
  return {
    startAt: start.toISOString(),
    endAt: end.toISOString()
  }
}

const loadTimeline = async () => {
  const nextRange = resolveRange()
  isRefreshing.value = true
  try {
    const [eventsRes, axesRes] = await Promise.all([
      getTimelineEvents(projectId.value, {
        startAt: nextRange.startAt,
        endAt: nextRange.endAt,
        axisMode: 'split'
      }),
      getTimelineAxes(projectId.value)
    ])
    range.value = eventsRes.data?.range || nextRange
    events.value = eventsRes.data?.events || []
    axes.value = axesRes.data?.axes || eventsRes.data?.axes || []
    if (!axes.value.some((axis) => axis.id === activeAxisId.value)) {
      activeAxisId.value = axes.value[0]?.id || null
    }
    if (pendingScrollEventId.value) {
      const targetId = pendingScrollEventId.value
      pendingScrollEventId.value = null
      await canvasRef.value?.scrollToEvent(targetId)
    }
  } finally {
    isRefreshing.value = false
  }
}

const highlightEvent = (eventId: string, dataSourceId: string) => {
  highlightedEventId.value = eventId
  const axis = axes.value.find((item) => item.dataSourceIds.includes(dataSourceId))
  highlightedAxisId.value = axis?.id || null
  window.setTimeout(() => {
    if (highlightedEventId.value === eventId) {
      highlightedEventId.value = null
    }
    if (highlightedAxisId.value === axis?.id) {
      highlightedAxisId.value = null
    }
  }, 1500)
}

const toPreviewCard = (event: TimelineEvent, isPinned: boolean): PreviewCard => {
  const time = event.endAt
    ? `${ formatDateTime(event.startAt) } - ${ formatDateTime(event.endAt) }`
    : formatDateTime(event.startAt)
  return {
    id: event.id,
    title: event.title || event.dataSourceName,
    time,
    summary: event.summary || '暂无摘要内容，后续将展示原始数据详情。',
    typeLabel: getTypeLabel(event.type),
    isPinned
  }
}

const addPreviewCard = (event: TimelineEvent) => {
  const card = toPreviewCard(event, true)
  const rest = previewQueue.value.filter((item) => item.id !== card.id).map((item) => ({
    ...item,
    isPinned: false
  }))
  previewQueue.value = [card, ...rest]
}

const handleSelectSearchResult = async (item: SearchResultItem) => {
  const target = events.value.find((event) => event.id === item.eventId)
  if (!target) {
    pendingScrollEventId.value = item.eventId
    calendarDate.value = new Date(item.timestamp)
    await loadTimeline()
    showSearchPanel.value = false
    return
  }
  highlightEvent(target.id, target.dataSourceId)
  await canvasRef.value?.scrollToEvent(target.id)
  showSearchPanel.value = false
}

const handleSelectEvent = (event: TimelineEvent) => {
  highlightEvent(event.id, event.dataSourceId)
}

const openDrawerPreview = (event: TimelineEvent) => {
  addPreviewCard(event)
  highlightEvent(event.id, event.dataSourceId)
}

const splitAxisItem = async (axis: TimelineAxis, item: TimelineAxisItem) => {
  if (!axis.isMerged) return
  const nextAxes: TimelineAxis[] = []
  axes.value.forEach((current) => {
    if (current.id !== axis.id) {
      nextAxes.push(current)
      return
    }
    const remainingSourceIds = current.dataSourceIds.filter((sourceId) => sourceId !== item.dataSourceId)
    const remainingItems = current.items?.filter((axisItem) => axisItem.dataSourceId !== item.dataSourceId) || []
    if (remainingSourceIds.length > 0) {
      nextAxes.push({
        ...current,
        dataSourceIds: remainingSourceIds,
        items: remainingItems,
        isMerged: remainingSourceIds.length > 1
      })
    }
    nextAxes.push({
      id: `${ current.id }-${ item.dataSourceId }`,
      name: item.name,
      dataSourceIds: [item.dataSourceId],
      isMerged: false,
      items: [item]
    })
  })
  axes.value = nextAxes
  if (activeAxisId.value && !nextAxes.some((axisItem) => axisItem.id === activeAxisId.value)) {
    activeAxisId.value = nextAxes[0]?.id || null
  }
  await updateTimelineAxes(projectId.value, {
    axes: nextAxes.map((axisItem) => ({
      id: axisItem.id,
      name: axisItem.name,
      dataSourceIds: axisItem.dataSourceIds,
      isMerged: axisItem.isMerged
    }))
  })
}

const mergeAxis = async (targetAxis: TimelineAxis, item: TimelineAxisItem) => {
  if (targetAxis.dataSourceIds.includes(item.dataSourceId)) return
  const nextAxes = axes.value.map((axis) => ({
    ...axis,
    dataSourceIds: [...axis.dataSourceIds],
    items: axis.items ? [...axis.items] : []
  }))
  const sourceAxis = nextAxes.find((axis) => axis.dataSourceIds.includes(item.dataSourceId))
  if (sourceAxis) {
    sourceAxis.dataSourceIds = sourceAxis.dataSourceIds.filter((id) => id !== item.dataSourceId)
    sourceAxis.items = sourceAxis.items?.filter((axisItem) => axisItem.dataSourceId !== item.dataSourceId)
    if (sourceAxis.dataSourceIds.length === 1 && sourceAxis.items?.length === 1) {
      sourceAxis.isMerged = false
      sourceAxis.name = sourceAxis.items[0]?.name || sourceAxis.name
    }
  }
  const target = nextAxes.find((axis) => axis.id === targetAxis.id)
  if (!target) return
  target.dataSourceIds.push(item.dataSourceId)
  target.items = [...(target.items || []), item]
  target.isMerged = true
  const filteredAxes = nextAxes.filter((axis) => axis.dataSourceIds.length > 0)
  axes.value = filteredAxes
  if (activeAxisId.value && !filteredAxes.some((axis) => axis.id === activeAxisId.value)) {
    activeAxisId.value = target.id
  }
  await updateTimelineAxes(projectId.value, {
    axes: filteredAxes.map((axis) => ({
      id: axis.id,
      name: axis.name,
      dataSourceIds: axis.dataSourceIds,
      isMerged: axis.isMerged
    }))
  })
}

const setActiveAxis = (axisId: string) => {
  activeAxisId.value = axisId
}

const reloadTimeline = async () => {
  await loadTimeline()
}

const loadNotifications = async () => {
  const res = await getProjectNotifications(projectId.value, {
    limit: 20
  })
  notifications.value = res.data?.items || []
}

const removePreviewCard = (cardId: string) => {
  previewQueue.value = previewQueue.value.filter((item) => item.id !== cardId).map((item, index) => ({
    ...item,
    isPinned: index === 0
  }))
}

const closePreviewQueue = () => {
  previewQueue.value = []
}

const toggleFullscreen = () => {
  const target = document.querySelector('.timeline-canvas') as HTMLElement | null
  if (!target) return
  if (document.fullscreenElement) {
    document.exitFullscreen?.()
    return
  }
  target.requestFullscreen?.()
}

const handleVisibleRangeChange = (payload: { startAt: string; }) => {
  if (isRefreshing.value) return
  suppressCalendarLoad.value = true
  const nextDate = normalizeCalendarDate(new Date(payload.startAt), calendarLevel.value)
  calendarDate.value = nextDate
  window.setTimeout(() => {
    suppressCalendarLoad.value = false
  }, 0)
}

const handleResizeStart = (event: PointerEvent) => {
  event.preventDefault()
  isResizing.value = true
  const startX = event.clientX
  const startWidth = drawerWidth.value
  const container = document.querySelector('.timeline-body') as HTMLElement | null
  if (!container) {
    isResizing.value = false
    return
  }
  const containerRect = container.getBoundingClientRect()
  const handleMove = (moveEvent: PointerEvent) => {
    const delta = startX - moveEvent.clientX
    const deltaPercent = (delta / containerRect.width) * 100
    const nextWidth = Math.min(Math.max(startWidth + deltaPercent, 22), 45)
    drawerWidth.value = nextWidth
  }
  const handleUp = () => {
    isResizing.value = false
    window.localStorage.setItem('timeline:drawer-width', drawerWidth.value.toFixed(2))
    window.removeEventListener('pointermove', handleMove)
    window.removeEventListener('pointerup', handleUp)
  }
  window.addEventListener('pointermove', handleMove)
  window.addEventListener('pointerup', handleUp)
}

onMounted(async () => {
  await projectStore.getProjectList({
    pageSize: 12
  })
  await projectStore.getProjectDetail(projectId.value)
  await Promise.all([loadTimeline(), loadNotifications()])
})

watch(calendarDate, () => {
  if (suppressCalendarLoad.value) return
  loadTimeline()
})

watch(calendarLevel, () => {
  calendarDate.value = normalizeCalendarDate(calendarDate.value, calendarLevel.value)
  loadTimeline()
})

watch(projectId, async () => {
  await projectStore.getProjectDetail(projectId.value)
  await loadTimeline()
})
</script>

<style lang="scss" scoped>
.timeline-page {
  height: 100%;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fb;
  color: #1f2a44;
  font-family: 'Manrope', 'Space Grotesk', 'IBM Plex Sans', 'PingFang SC', 'Microsoft Yahei', sans-serif;
}

:global(.dark) .timeline-page {
  background: #0f1218;
  color: #e6eaf2;
}

.timeline-page.is-resizing {
  cursor: col-resize;
  user-select: none;
}

.timeline-body {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px 20px 20px;
  min-height: 0;
}

.timeline-center {
  flex: 1;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
  min-width: 0;
}

.timeline-center.is-controls-collapsed {
  grid-template-columns: 0 minmax(0, 1fr);
  gap: 0;
}

.timeline-center.is-controls-collapsed :deep(.timeline-controls) {
  width: 0;
  min-width: 0;
  padding: 0;
  overflow: hidden;
}

.timeline-center.is-controls-collapsed :deep(.timeline-controls__header),
.timeline-center.is-controls-collapsed :deep(.timeline-controls__body) {
  display: none;
}

@media (max-width: 1200px) {
  .timeline-body {
    flex-direction: column;
  }

  .timeline-center {
    grid-template-columns: 1fr;
  }
}
</style>
