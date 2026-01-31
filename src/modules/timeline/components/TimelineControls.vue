<template>
  <div class="timeline-controls" :class="{ 'is-collapsed': collapsed }">
    <div class="timeline-controls__header">
      <div class="timeline-controls__title">操作栏</div>
    </div>
    <div class="timeline-controls__body" :class="{ 'is-collapsed': collapsed }">
      <div class="timeline-panel">
        <div class="timeline-panel__header" @click="toggleSection('calendar')">
          <div class="timeline-panel__title">日历</div>
        <button class="timeline-panel__toggle" type="button" :class="{ 'is-open': sections.calendar }">
          <el-icon><ArrowDown /></el-icon>
        </button>
      </div>
      <div v-show="sections.calendar" class="timeline-panel__body">
        <div class="timeline-calendar">
          <div class="timeline-calendar__top">
            <button class="timeline-calendar__nav" type="button" @click.stop="handleNavigate('prev')">
              <el-icon><ArrowLeft /></el-icon>
            </button>
            <div class="timeline-calendar__title">
              <el-select
                v-model="selectedYear"
                size="small"
                class="timeline-calendar__select"
                @change="handleYearMonthChange"
              >
                <el-option
                  v-for="year in yearOptions"
                  :key="year"
                  :label="`${ year }年`"
                  :value="year"
                />
              </el-select>
              <el-select
                v-if="calendarLevel === 'day'"
                v-model="selectedMonth"
                size="small"
                class="timeline-calendar__select"
                @change="handleYearMonthChange"
              >
                <el-option
                  v-for="month in 12"
                  :key="month"
                  :label="`${ month }月`"
                  :value="month"
                />
              </el-select>
            </div>
            <button class="timeline-calendar__nav" type="button" @click.stop="handleNavigate('next')">
              <el-icon><ArrowRight /></el-icon>
            </button>
          </div>
          <div class="timeline-calendar__header">
            <div>
              <div class="timeline-calendar__date">{{ formatDate(calendarDate) }}</div>
              <div class="timeline-calendar__sub">{{ calendarLevelLabel }}</div>
            </div>
            <el-button-group class="timeline-calendar__levels">
              <el-button
                :type="calendarLevel === 'day' ? 'primary' : 'default'"
                size="small"
                @click.stop="$emit('calendarLevelChange', 'day')"
              >
                日
              </el-button>
              <el-button
                :type="calendarLevel === 'week' ? 'primary' : 'default'"
                size="small"
                @click.stop="$emit('calendarLevelChange', 'week')"
              >
                周
              </el-button>
              <el-button
                :type="calendarLevel === 'month' ? 'primary' : 'default'"
                size="small"
                @click.stop="$emit('calendarLevelChange', 'month')"
              >
                月
              </el-button>
            </el-button-group>
          </div>
          <div v-if="calendarLevel === 'day'" class="timeline-calendar__weekdays">
            <span v-for="label in weekdayLabels" :key="label">{{ label }}</span>
          </div>
          <div class="timeline-calendar__grid" :class="`is-${ calendarLevel }`">
            <el-tooltip
              v-for="day in calendarGrid"
              :key="day.key"
              placement="top"
              effect="light"
              :show-after="200"
            >
              <template #content>
                <div class="timeline-calendar__preview">
                  <div class="timeline-calendar__preview-title">摘要占位</div>
                  <div class="timeline-calendar__preview-text">未来会展示当日摘要与关键事件。</div>
                </div>
              </template>
              <button
                type="button"
                :class="[
                  'timeline-calendar__cell',
                  { 'is-active': day.isActive, 'is-muted': !day.isCurrentMonth, 'is-today': day.isToday }
                ]"
                @click.stop="handleSelect(day.date)"
              >
                <span class="timeline-calendar__cell-day">{{ day.label }}</span>
                <span v-if="day.weekdayLabel" class="timeline-calendar__cell-week">{{ day.weekdayLabel }}</span>
                <span v-if="day.metaLabel" class="timeline-calendar__cell-meta">{{ day.metaLabel }}</span>
              </button>
            </el-tooltip>
          </div>
          <div class="timeline-calendar__hint">{{ calendarHint }}</div>
        </div>
      </div>
    </div>

      <div class="timeline-panel">
      <div class="timeline-panel__header" @click="toggleSection('axes')">
        <div class="timeline-panel__title">分轴列表</div>
        <button class="timeline-panel__toggle" type="button" :class="{ 'is-open': sections.axes }">
          <el-icon><ArrowDown /></el-icon>
        </button>
      </div>
      <div v-show="sections.axes" class="timeline-panel__body">
        <div class="timeline-axis-list">
          <div
            v-for="axis in axes"
            :key="axis.id"
            :class="['timeline-axis-item', { 'is-active': activeAxisId === axis.id, 'is-highlighted': highlightedAxisId === axis.id }]"
            @click="$emit('axisSelect', axis.id)"
          >
            <div class="timeline-axis-item__header">
              <span class="timeline-axis-item__name">{{ axis.name }}</span>
            </div>
            <div v-if="axis.isMerged" class="timeline-axis-item__merged">
              <div class="timeline-axis-item__chips">
                <span
                  v-for="item in axis.items || []"
                  :key="item.id"
                  :class="['timeline-axis-chip', `is-${ item.type }`]"
                >
                  <span class="timeline-axis-chip__text">{{ item.name }}</span>
                  <button
                    class="timeline-axis-chip__split"
                    type="button"
                    @click.stop="$emit('axisSplitItem', axis, item)"
                  >
                    <el-icon><Close /></el-icon>
                  </button>
                </span>
              </div>
              <el-popover placement="bottom-end" trigger="click" :width="220">
                <template #reference>
                  <button class="timeline-axis-item__merge" type="button" @click.stop>
                    <el-icon><Plus /></el-icon>
                  </button>
                </template>
                <div class="timeline-axis-merge">
                  <div class="timeline-axis-merge__title">选择可合并的数据源</div>
                  <div class="timeline-axis-merge__list">
                    <button
                      v-for="item in mergeOptions?.[axis.id] || []"
                      :key="item.id"
                      type="button"
                      class="timeline-axis-merge__item"
                      @click="$emit('axisMerge', axis, item)"
                    >
                      <span class="timeline-axis-merge__name">{{ item.name }}</span>
                      <span class="timeline-axis-merge__type">{{ item.type }}</span>
                    </button>
                    <div v-if="(mergeOptions?.[axis.id] || []).length === 0" class="timeline-axis-merge__empty">
                      暂无可合并的数据源
                    </div>
                  </div>
                </div>
              </el-popover>
            </div>
            <div v-else class="timeline-axis-item__single">
              <div class="timeline-axis-item__chips">
                <span :class="['timeline-axis-chip', `is-${ axis.items?.[0]?.type || 'unknown' }`]">
                  {{ axis.items?.[0]?.name || axis.name }}
                </span>
              </div>
              <el-popover placement="bottom-end" trigger="click" :width="220">
                <template #reference>
                  <button class="timeline-axis-item__merge" type="button" @click.stop>
                    <el-icon><Plus /></el-icon>
                  </button>
                </template>
                <div class="timeline-axis-merge">
                  <div class="timeline-axis-merge__title">选择可合并的数据源</div>
                  <div class="timeline-axis-merge__list">
                    <button
                      v-for="item in mergeOptions?.[axis.id] || []"
                      :key="item.id"
                      type="button"
                      class="timeline-axis-merge__item"
                      @click="$emit('axisMerge', axis, item)"
                    >
                      <span class="timeline-axis-merge__name">{{ item.name }}</span>
                      <span class="timeline-axis-merge__type">{{ item.type }}</span>
                    </button>
                    <div v-if="(mergeOptions?.[axis.id] || []).length === 0" class="timeline-axis-merge__empty">
                      暂无可合并的数据源
                    </div>
                  </div>
                </div>
              </el-popover>
            </div>
          </div>
        </div>
      </div>

      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { ArrowDown, ArrowLeft, ArrowRight, Close, Plus } from '@element-plus/icons-vue'
import { formatDate } from '@/utils/format'
import type { CalendarLevel, TimelineAxis, TimelineAxisItem } from '@/modules/timeline/types'

type CalendarGridItem = {
  key: string
  label: string
  date: Date
  isCurrentMonth: boolean
  isActive: boolean
  isToday: boolean
  weekdayLabel?: string
  metaLabel?: string
}

const props = defineProps<{
  calendarDate: Date
  calendarLevel: CalendarLevel
  calendarLevelLabel: string
  axes: TimelineAxis[]
  mergeOptions?: Record<string, TimelineAxisItem[]>
  activeAxisId: string | null
  highlightedAxisId: string | null
  collapsed: boolean
}>()

const emit = defineEmits<{
  (e: 'calendarLevelChange', level: CalendarLevel): void
  (e: 'calendarSelect', date: Date): void
  (e: 'axisSelect', axisId: string): void
  (e: 'axisSplitItem', axis: TimelineAxis, item: TimelineAxisItem): void
  (e: 'axisMerge', axis: TimelineAxis, item: TimelineAxisItem): void
  (e: 'toggleCollapse'): void
}>()

const sections = ref({
  calendar: true,
  axes: true
})

const toggleSection = (key: keyof typeof sections.value) => {
  sections.value[key] = !sections.value[key]
}

const weekdayLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const viewYear = ref(props.calendarDate.getFullYear())
const viewMonth = ref(props.calendarDate.getMonth())
const selectedYear = ref(props.calendarDate.getFullYear())
const selectedMonth = ref(props.calendarDate.getMonth() + 1)

const calendarHint = computed(() => {
  if (props.calendarLevel === 'day') {
    return '切换月份查看每日概览，悬停可查看当天事件'
  }
  if (props.calendarLevel === 'week') {
    return '切换年份查看全年的周概览'
  }
  return '切换年份查看全年的月概览'
})

const yearOptions = computed(() => {
  const year = viewYear.value
  return Array.from({
    length: 7
  }).map((_, index) => year - 3 + index)
})

const syncViewFromSelected = (date: Date) => {
  viewYear.value = date.getFullYear()
  viewMonth.value = date.getMonth()
  selectedYear.value = date.getFullYear()
  selectedMonth.value = date.getMonth() + 1
}

watch(
  () => props.calendarDate,
  (value) => {
    syncViewFromSelected(value)
  },
  {
    immediate: true
  }
)

watch(
  () => props.calendarLevel,
  () => {
    syncViewFromSelected(props.calendarDate)
  }
)

const getWeekStart = (date: Date) => {
  const base = new Date(date)
  const day = (base.getDay() + 6) % 7
  base.setDate(base.getDate() - day)
  base.setHours(0, 0, 0, 0)
  return base
}

const normalizeDate = (date: Date) => {
  if (props.calendarLevel === 'month') return new Date(date.getFullYear(), date.getMonth(), 1)
  if (props.calendarLevel === 'week') return getWeekStart(date)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

const buildDayModeGrid = (viewDate: Date, selectedDate: Date): CalendarGridItem[] => {
  const base = new Date(viewDate)
  const selected = new Date(selectedDate)
  const month = base.getMonth()
  const year = base.getFullYear()
  const firstDay = new Date(year, month, 1)
  const startOffset = (firstDay.getDay() + 6) % 7
  const gridStart = new Date(year, month, 1 - startOffset)
  const today = new Date()
  return Array.from({
    length: 42
  }).map((_, index) => {
    const cell = new Date(gridStart)
    cell.setDate(gridStart.getDate() + index)
    return {
      key: `${ cell.getFullYear() }-${ cell.getMonth() }-${ cell.getDate() }`,
      label: String(cell.getDate()),
      date: cell,
      isCurrentMonth: cell.getMonth() === month,
      isActive: cell.toDateString() === selected.toDateString(),
      isToday: cell.toDateString() === today.toDateString()
    }
  })
}

const buildWeekModeGrid = (viewDate: Date, selectedDate: Date): CalendarGridItem[] => {
  const base = new Date(viewDate)
  const selected = new Date(selectedDate)
  const year = base.getFullYear()
  const start = getWeekStart(new Date(year, 0, 1))
  const end = getWeekStart(new Date(year, 11, 31))
  const today = new Date()
  const items: CalendarGridItem[] = []
  const cursor = new Date(start)
  for (let index = 1; index <= 54; index += 1) {
    const weekStart = new Date(cursor)
    if (weekStart > end) break
    const weekEnd = new Date(cursor)
    weekEnd.setDate(weekEnd.getDate() + 6)
    const isActive = selected >= weekStart && selected <= weekEnd
    const metaLabel = `${ weekStart.getMonth() + 1 }/${ weekStart.getDate() } - ${ weekEnd.getMonth() + 1 }/${ weekEnd.getDate() }`
    items.push({
      key: `${ year }-week-${ index }`,
      label: `第${ index }周`,
      date: weekStart,
      isCurrentMonth: true,
      isActive,
      isToday: today >= weekStart && today <= weekEnd,
      metaLabel
    })
    cursor.setDate(cursor.getDate() + 7)
  }
  return items
}

const buildMonthModeGrid = (viewDate: Date, selectedDate: Date): CalendarGridItem[] => {
  const base = new Date(viewDate)
  const selected = new Date(selectedDate)
  const year = base.getFullYear()
  const today = new Date()
  return Array.from({
    length: 12
  }).map((_, index) => {
    const monthDate = new Date(year, index, 1)
    const isActive = selected.getFullYear() === year && selected.getMonth() === index
    const monthDays = new Date(year, index + 1, 0).getDate()
    return {
      key: `${ year }-${ index + 1 }`,
      label: `${ index + 1 }月`,
      date: monthDate,
      isCurrentMonth: true,
      isActive,
      isToday: today.getFullYear() === year && today.getMonth() === index,
      metaLabel: `${ monthDays }天`
    }
  })
}

const calendarGrid = computed(() => {
  if (props.calendarLevel === 'day') {
    return buildDayModeGrid(new Date(viewYear.value, viewMonth.value, 1), props.calendarDate)
  }
  if (props.calendarLevel === 'week') {
    return buildWeekModeGrid(new Date(viewYear.value, 0, 1), props.calendarDate)
  }
  return buildMonthModeGrid(new Date(viewYear.value, 0, 1), props.calendarDate)
})

const handleSelect = (date: Date) => {
  const normalized = normalizeDate(date)
  syncViewFromSelected(normalized)
  emit('calendarSelect', normalized)
}

const handleNavigate = (direction: 'prev' | 'next') => {
  const delta = direction === 'prev' ? -1 : 1
  if (props.calendarLevel === 'day') {
    const next = new Date(viewYear.value, viewMonth.value + delta, 1)
    syncViewFromSelected(next)
    emit('calendarSelect', normalizeDate(next))
    return
  }
  const nextYear = viewYear.value + delta
  const nextDate = new Date(nextYear, 0, 1)
  syncViewFromSelected(nextDate)
  emit('calendarSelect', normalizeDate(nextDate))
}

const handleYearMonthChange = () => {
  const year = selectedYear.value
  const month = selectedMonth.value
  if (!year) return
  if (props.calendarLevel === 'day') {
    const next = new Date(year, (month || 1) - 1, 1)
    syncViewFromSelected(next)
    emit('calendarSelect', normalizeDate(next))
    return
  }
  const next = new Date(year, 0, 1)
  syncViewFromSelected(next)
  emit('calendarSelect', normalizeDate(next))
}
</script>

<style lang="scss" scoped>
.timeline-controls {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.timeline-controls__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 4px 0;
}

.timeline-controls__title {
  font-size: 13px;
  font-weight: 600;
}

.timeline-controls__toggle {
  border: 1px solid #e6eaf2;
  background: #ffffff;
  border-radius: 10px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  color: #6c7a93;
  cursor: pointer;
}

.timeline-controls__toggle :deep(.el-icon) {
  transition: transform 0.2s ease;
}

.timeline-controls__toggle :deep(.el-icon.is-collapsed) {
  transform: rotate(180deg);
}

.timeline-controls__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow: hidden;
  max-height: 1800px;
  opacity: 1;
  margin-top: 8px;
  transition: max-height 0.25s ease, opacity 0.2s ease, margin 0.2s ease;
}

.timeline-controls__body.is-collapsed {
  max-height: 0;
  opacity: 0;
  margin-top: 0;
}

.timeline-controls.is-collapsed {
  gap: 0;
}

.timeline-panel {
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e6eaf2;
  padding: 12px;
  box-shadow: 0 6px 24px rgba(18, 24, 40, 0.06);
}

.timeline-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.timeline-panel__title {
  font-size: 13px;
  font-weight: 600;
}

.timeline-panel__toggle {
  border: none;
  background: #f5f7fb;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: #6c7a93;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.timeline-panel__toggle.is-open {
  transform: rotate(180deg);
}

.timeline-panel__body {
  margin-top: 10px;
}

.timeline-panel__caption {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-calendar {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.timeline-calendar__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-calendar__title {
  display: flex;
  align-items: center;
  gap: 6px;
}

.timeline-calendar__nav {
  border: 1px solid #e6eaf2;
  background: #ffffff;
  border-radius: 8px;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  color: #6c7a93;
  cursor: pointer;
}

.timeline-calendar__select {
  width: 90px;
}

.timeline-calendar__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-calendar__date {
  font-size: 14px;
  font-weight: 600;
}

.timeline-calendar__sub {
  font-size: 12px;
  color: #9aa3b2;
}

.timeline-calendar__levels {
  border-radius: 999px;
}

.timeline-calendar__grid {
  display: grid;
  gap: 6px;
}

.timeline-calendar__weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  font-size: 11px;
  color: #9aa3b2;
  text-align: center;
}

.timeline-calendar__grid.is-month,
.timeline-calendar__grid.is-week {
  grid-template-columns: repeat(4, 1fr);
}

.timeline-calendar__grid.is-day {
  grid-template-columns: repeat(7, 1fr);
}

.timeline-calendar__cell {
  border: none;
  background: #f5f7fb;
  border-radius: 10px;
  padding: 8px 6px;
  font-size: 12px;
  color: #6c7a93;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
}

.timeline-calendar__cell-day {
  font-weight: 600;
  color: #1f2a44;
}

.timeline-calendar__cell-week {
  font-size: 11px;
  color: #9aa3b2;
}

.timeline-calendar__cell-meta {
  font-size: 11px;
  color: #9aa3b2;
}

.timeline-calendar__cell.is-active {
  background: #3a5ae0;
  color: #ffffff;
}

.timeline-calendar__cell.is-active .timeline-calendar__cell-day,
.timeline-calendar__cell.is-active .timeline-calendar__cell-week,
.timeline-calendar__cell.is-active .timeline-calendar__cell-meta {
  color: #ffffff;
}

.timeline-calendar__cell.is-today {
  box-shadow: 0 0 0 1px rgba(58, 90, 224, 0.5) inset;
}

.timeline-calendar__cell.is-muted {
  opacity: 0.4;
}

.timeline-calendar__hint {
  font-size: 12px;
  color: #9aa3b2;
}

.timeline-calendar__preview {
  max-width: 200px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.timeline-calendar__preview-title {
  font-weight: 600;
}

.timeline-calendar__preview-text {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-axis-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.timeline-axis-item {
  padding: 10px;
  border-radius: 12px;
  border: 1px solid #eef2f8;
  background: #f8f9fd;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.timeline-axis-item.is-active {
  border-color: #3a5ae0;
  box-shadow: 0 6px 16px rgba(58, 90, 224, 0.15);
}

.timeline-axis-item.is-highlighted {
  border-color: #3a5ae0;
}

.timeline-axis-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-axis-item__name {
  font-size: 13px;
  font-weight: 600;
}

.timeline-axis-item__merged {
  border: 1px dashed #d6dbe7;
  border-radius: 10px;
  padding: 8px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.timeline-axis-item__single {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.timeline-axis-item__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.timeline-axis-item__merge {
  border: 1px solid #d6dbe7;
  background: #ffffff;
  border-radius: 10px;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  color: #6c7a93;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.timeline-axis-item:hover .timeline-axis-item__merge {
  opacity: 1;
  pointer-events: auto;
}

.timeline-axis-merge {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-axis-merge__title {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-axis-merge__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.timeline-axis-merge__item {
  border: 1px solid #eef2f8;
  background: #f8f9fd;
  border-radius: 10px;
  padding: 6px 10px;
  text-align: left;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #1f2a44;
  cursor: pointer;
}

.timeline-axis-merge__type {
  color: #9aa3b2;
}

.timeline-axis-merge__empty {
  font-size: 12px;
  color: #9aa3b2;
  padding: 6px 4px;
}

.timeline-axis-chip {
  padding: 2px 8px 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  background: #eef2ff;
  color: #3a5ae0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.timeline-axis-chip__split {
  border: none;
  background: rgba(58, 90, 224, 0.12);
  border-radius: 999px;
  width: 16px;
  height: 16px;
  display: grid;
  place-items: center;
  color: #3a5ae0;
  cursor: pointer;
}

.timeline-axis-chip.is-audio {
  background: #e6f6f0;
  color: #2dbe87;
}

.timeline-axis-chip.is-photo {
  background: #fff4e0;
  color: #f2b84b;
}

.timeline-axis-chip.is-git {
  background: #f3ecff;
  color: #8b6cd9;
}

.timeline-axis-chip.is-chat {
  background: #e9f3ff;
  color: #3a7bd5;
}

.timeline-axis-chip.is-location {
  background: #eaf6f2;
  color: #2dbfa4;
}

.timeline-axis-chip.is-browser {
  background: #ffeef0;
  color: #e24a4a;
}

.timeline-axis-chip.is-unknown {
  background: #eff1f6;
  color: #6c7a93;
}

:global(.dark) .timeline-panel {
  background: #151a23;
  border-color: #242b3a;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
}

:global(.dark) .timeline-controls__toggle {
  background: #1b2230;
  border-color: #2a3344;
  color: #9aa3b2;
}

:global(.dark) .timeline-panel__title {
  color: #e6eaf2;
}

:global(.dark) .timeline-calendar__nav {
  background: #1b2230;
  border-color: #2a3344;
  color: #9aa3b2;
}

:global(.dark) .timeline-calendar__weekdays {
  color: #9aa3b2;
}

:global(.dark) .timeline-calendar__cell {
  background: #1b2230;
  color: #9aa3b2;
}

:global(.dark) .timeline-calendar__cell-day {
  color: #e6eaf2;
}

:global(.dark) .timeline-calendar__cell.is-active {
  background: #3a5ae0;
  color: #ffffff;
}

:global(.dark) .timeline-axis-item {
  background: #1b2230;
  border-color: #2a3344;
}

:global(.dark) .timeline-axis-item__merged {
  border-color: #2a3344;
}

:global(.dark) .timeline-axis-item__merge {
  background: #151a23;
  border-color: #2a3344;
  color: #9aa3b2;
}

:global(.dark) .timeline-axis-merge__item {
  background: #1b2230;
  border-color: #2a3344;
  color: #e6eaf2;
}
</style>
