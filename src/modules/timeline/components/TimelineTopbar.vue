<template>
  <header class="timeline-topbar">
    <div class="timeline-topbar__brand" @click="$emit('goProjectList')">
      <img class="timeline-topbar__logo" src="@/assets/images/i18n.svg" alt="Time Drop">
      <div class="timeline-topbar__titles">
        <div class="timeline-topbar__title">Time Drop</div>
        <div class="timeline-topbar__subtitle">时间轴工作台</div>
      </div>
    </div>

    <div ref="searchRef" class="timeline-topbar__search">
      <el-input
        :model-value="searchQuery"
        placeholder="搜索摘要或原始内容"
        size="large"
        clearable
        @update:model-value="$emit('update:searchQuery', $event)"
        @focus="$emit('openSearchPanel')"
        @clear="$emit('searchClear')"
        @keydown.enter="$emit('searchSubmit')"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <button
        class="timeline-search-toggle"
        type="button"
        :class="{ 'is-semantic': searchMode === 'semantic' }"
        @click="$emit('toggleSearchMode')"
      >
        <el-icon class="timeline-search-toggle__icon"><MagicStick /></el-icon>
        <span>{{ searchModeLabel }}</span>
      </button>
      <span v-if="isSearching" class="timeline-search-loading">搜索中...</span>
      <div v-if="showSearchPanel" class="timeline-search-panel" @click.stop>
        <div class="timeline-search-panel__header">
          <span>搜索结果</span>
          <el-button text size="small" @click="$emit('closeSearchPanel')">收起</el-button>
        </div>
        <div v-if="searchResults.length" class="timeline-search-panel__list">
          <button
            v-for="item in searchResults"
            :key="item.eventId"
            class="timeline-search-item"
            @click="$emit('selectSearchResult', item)"
          >
            <div class="timeline-search-item__title">{{ item.snippet }}</div>
            <div class="timeline-search-item__meta">
              <span>{{ item.dataSourceName }}</span>
              <span>{{ formatDateTime(item.timestamp) }}</span>
            </div>
            <div class="timeline-search-item__distance">位于当前范围</div>
          </button>
        </div>
        <div v-else class="timeline-search-panel__empty">
          <div class="timeline-search-panel__block">
            <div class="timeline-search-panel__label">历史搜索</div>
            <div v-if="searchHistory.length" class="timeline-search-panel__chips">
              <el-tag
                v-for="keyword in searchHistory"
                :key="keyword"
                effect="plain"
                @click="$emit('applySearchKeyword', keyword)"
              >
                {{ keyword }}
              </el-tag>
            </div>
            <div v-else class="timeline-search-panel__placeholder">暂无历史搜索</div>
          </div>
          <div class="timeline-search-panel__block">
            <div class="timeline-search-panel__label">热门搜索</div>
            <div v-if="hotKeywords.length" class="timeline-search-panel__chips">
              <el-tag
                v-for="keyword in hotKeywords"
                :key="keyword"
                type="info"
                effect="plain"
                @click="$emit('applySearchKeyword', keyword)"
              >
                {{ keyword }}
              </el-tag>
            </div>
            <div v-else class="timeline-search-panel__placeholder">暂无热门推荐</div>
          </div>
        </div>
      </div>
    </div>

    <div class="timeline-topbar__actions">
      <div v-if="realtimeCount > 0" class="timeline-realtime-pill">新增 {{ realtimeCount }} 条</div>
      <el-popover
        placement="bottom-end"
        width="320"
        trigger="click"
      >
        <template #reference>
          <el-button circle class="timeline-icon-button">
            <el-badge :value="notificationUnread" :hidden="notificationUnread === 0">
              <el-icon><Bell /></el-icon>
            </el-badge>
          </el-button>
        </template>
        <div class="timeline-notice-panel">
          <div class="timeline-notice-panel__header">
            <span>通知</span>
            <el-button text size="small">全部已读</el-button>
          </div>
          <div v-if="notifications.length" class="timeline-notice-panel__list">
            <div
              v-for="notice in notifications"
              :key="notice.id"
              class="timeline-notice-item"
            >
              <div class="timeline-notice-item__title">{{ notice.title }}</div>
              <div class="timeline-notice-item__time">{{ formatDateTime(notice.createdAt) }}</div>
            </div>
          </div>
          <div v-else class="timeline-notice-panel__empty">暂无通知</div>
        </div>
      </el-popover>

      <el-button circle class="timeline-icon-button" @click="$emit('toggleTheme')">
        <el-icon><component :is="themeIcon" /></el-icon>
      </el-button>

      <el-avatar :size="36" class="timeline-user-avatar">{{ userInitial }}</el-avatar>
    </div>
  </header>
</template>

<script lang="ts" setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Bell, MagicStick, Search } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import type { NotificationItem, SearchResultItem } from '@/modules/timeline/types'

const props = defineProps<{
  searchQuery: string
  searchMode: 'simple' | 'semantic'
  showSearchPanel: boolean
  searchResults: SearchResultItem[]
  searchHistory: string[]
  hotKeywords: string[]
  isSearching: boolean
  notifications: NotificationItem[]
  notificationUnread: number
  themeIcon: any
  userInitial: string
  realtimeCount: number
}>()

const emit = defineEmits<{
  (e: 'goProjectList'): void
  (e: 'update:searchQuery', value: string): void
  (e: 'openSearchPanel'): void
  (e: 'closeSearchPanel'): void
  (e: 'toggleSearchMode'): void
  (e: 'searchClear'): void
  (e: 'searchSubmit'): void
  (e: 'selectSearchResult', item: SearchResultItem): void
  (e: 'applySearchKeyword', keyword: string): void
  (e: 'toggleTheme'): void
}>()

const searchModeLabel = computed(() => (props.searchMode === 'semantic' ? '语义' : '简单'))

const searchRef = ref<HTMLElement | null>(null)

const handleDocumentClick = (event: MouseEvent) => {
  if (!props.showSearchPanel) return
  const target = event.target as Node | null
  if (!target) return
  if (searchRef.value && searchRef.value.contains(target)) return
  emit('closeSearchPanel')
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<style lang="scss" scoped>
.timeline-topbar {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr) 280px;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  background: #ffffff;
  border-bottom: 1px solid #e6eaf2;
  box-shadow: 0 6px 24px rgba(18, 24, 40, 0.06);
  position: sticky;
  top: 0;
  z-index: 10;
}

.timeline-topbar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.timeline-topbar__logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: #f0f3ff;
  padding: 6px;
}

.timeline-topbar__titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.timeline-topbar__title {
  font-weight: 700;
  font-size: 16px;
}

.timeline-topbar__subtitle {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-topbar__search {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px;
  align-items: center;
}

:deep(.timeline-topbar__search .el-input__wrapper) {
  border-radius: 14px;
  box-shadow: none;
  background: #ffffff;
  border: 1px solid #e6eaf2;
}

:deep(.timeline-topbar__search .el-input__wrapper.is-focus) {
  border-color: #3a5ae0;
  box-shadow: 0 0 0 2px rgba(58, 90, 224, 0.15);
}

.timeline-search-toggle {
  border: 1px solid #e6eaf2;
  border-radius: 999px;
  padding: 6px 12px;
  background: linear-gradient(135deg, #f0f3ff, #ffffff);
  color: #3a5ae0;
  font-size: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.timeline-search-toggle.is-semantic {
  background: linear-gradient(135deg, #3a5ae0, #5c7bff);
  color: #ffffff;
  border-color: transparent;
}

.timeline-search-toggle__icon {
  font-size: 14px;
}

.timeline-search-loading {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-search-panel {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  right: 0;
  background: #ffffff;
  border: 1px solid #e6eaf2;
  border-radius: 14px;
  box-shadow: 0 10px 30px rgba(18, 24, 40, 0.08);
  padding: 12px;
  z-index: 10;
}

.timeline-search-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  margin-bottom: 8px;
}

.timeline-search-panel__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-search-item {
  text-align: left;
  border: 1px solid #eef2f8;
  border-radius: 12px;
  padding: 10px 12px;
  background: #f8f9fd;
  cursor: pointer;
}

.timeline-search-item__title {
  font-size: 13px;
  font-weight: 600;
}

.timeline-search-item__meta {
  display: flex;
  justify-content: space-between;
  color: #6c7a93;
  font-size: 12px;
  margin-top: 4px;
}

.timeline-search-item__distance {
  font-size: 11px;
  color: #9aa3b2;
  margin-top: 2px;
}

.timeline-search-panel__empty {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #6c7a93;
}

.timeline-search-panel__label {
  font-size: 12px;
  margin-bottom: 6px;
}

.timeline-search-panel__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.timeline-search-panel__placeholder {
  font-size: 12px;
  color: #9aa3b2;
}

.timeline-topbar__actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.timeline-realtime-pill {
  padding: 6px 12px;
  border-radius: 999px;
  background: #eef2ff;
  color: #3a5ae0;
  font-size: 12px;
  font-weight: 600;
}

.timeline-icon-button {
  border: 1px solid #e6eaf2;
  background: #ffffff;
}

.timeline-user-avatar {
  background: #3a5ae0;
  color: #ffffff;
  font-weight: 600;
}

.timeline-notice-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-notice-panel__header {
  display: flex;
  justify-content: space-between;
  font-weight: 600;
}

.timeline-notice-panel__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.timeline-notice-item {
  border-radius: 10px;
  padding: 8px 10px;
  background: #f5f7fb;
}

.timeline-notice-item__title {
  font-size: 13px;
  font-weight: 600;
}

.timeline-notice-item__time {
  font-size: 12px;
  color: #6c7a93;
}

.timeline-notice-panel__empty {
  font-size: 12px;
  color: #9aa3b2;
}

:global(.dark) .timeline-topbar {
  background: #151a23;
  border-bottom-color: #242b3a;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
}

:global(.dark) .timeline-topbar__subtitle {
  color: #9aa3b2;
}

:global(.dark) .timeline-search-panel {
  background: #171d27;
  border-color: #242b3a;
}

:global(.dark) .timeline-search-item {
  background: #1b2230;
  border-color: #2a3344;
  color: #e6eaf2;
}

:global(.dark) .timeline-search-item__meta,
:global(.dark) .timeline-search-item__distance,
:global(.dark) .timeline-search-panel__placeholder,
:global(.dark) .timeline-search-panel__label {
  color: #9aa3b2;
}

:global(.dark) .timeline-icon-button {
  background: #1b2230;
  border-color: #2a3344;
  color: #e6eaf2;
}

:global(.dark) .timeline-user-avatar {
  background: #3a5ae0;
  color: #ffffff;
}

:global(.dark) .timeline-search-toggle {
  border-color: #2a3344;
  background: linear-gradient(135deg, rgba(58, 90, 224, 0.25), rgba(21, 26, 35, 0.9));
  color: #cdd6ff;
}

:global(.dark) :deep(.timeline-topbar__search .el-input__wrapper) {
  background: #1b2230;
  border-color: #2a3344;
  color: #e6eaf2;
}

:global(.dark) :deep(.timeline-topbar__search .el-input__inner) {
  color: #e6eaf2;
}
</style>
