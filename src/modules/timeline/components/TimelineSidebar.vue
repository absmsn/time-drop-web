<template>
  <aside class="timeline-sidebar" :class="{ 'is-collapsed': collapsed }">
    <button class="timeline-sidebar__toggle" type="button" @click="$emit('toggleCollapse')">
      <el-icon :class="['timeline-sidebar__toggle-icon', { 'is-collapsed': collapsed }]">
        <ArrowLeft />
      </el-icon>
    </button>
    <div v-show="!collapsed" class="timeline-sidebar__rail">
      <button
        v-for="project in projectList"
        :key="project.id"
        :class="['timeline-rail-item', { 'is-active': project.id === activeProjectId }]"
        @click="$emit('projectSwitch', project.id)"
      >
        <span>{{ project.name.slice(0, 1).toUpperCase() }}</span>
      </button>
    </div>
    <button v-show="!collapsed" class="timeline-rail-more" type="button" @click="$emit('goProjectList')">
      <span>•••</span>
    </button>
  </aside>
</template>

<script lang="ts" setup>
import { ArrowLeft } from '@element-plus/icons-vue'
import type { ProjectListItem } from '@/modules/Project/store'

defineProps<{
  projectList: ProjectListItem[]
  activeProjectId: string
  collapsed: boolean
}>()

defineEmits<{
  (e: 'projectSwitch', projectId: string): void
  (e: 'goProjectList'): void
  (e: 'toggleCollapse'): void
}>()
</script>

<style lang="scss" scoped>
.timeline-sidebar {
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #e6eaf2;
  box-shadow: 0 6px 24px rgba(18, 24, 40, 0.06);
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.timeline-sidebar__toggle {
  width: 32px;
  height: 32px;
  border-radius: 14px;
  border: 1px solid #e6eaf2;
  background: #f5f7fb;
  display: grid;
  place-items: center;
  color: #6c7a93;
  cursor: pointer;
}

.timeline-sidebar__toggle-icon {
  transition: transform 0.2s ease;
}

.timeline-sidebar__toggle-icon.is-collapsed {
  transform: rotate(180deg);
}

.timeline-sidebar.is-collapsed {
  width: 48px;
  padding: 12px 8px;
  gap: 0;
}

.timeline-sidebar__rail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  flex: 1;
  width: 100%;
  align-items: center;
}

.timeline-rail-item {
  width: 32px;
  height: 32px;
  border-radius: 14px;
  border: 1px solid transparent;
  background: #f5f7fb;
  color: #6c7a93;
  font-weight: 600;
  cursor: pointer;
}

.timeline-rail-item.is-active {
  border-color: #3a5ae0;
  background: #eef2ff;
  color: #3a5ae0;
}

.timeline-rail-more {
  width: 32px;
  height: 32px;
  border-radius: 14px;
  border: 1px dashed #d6dbe7;
  background: #f8f9fd;
  color: #6c7a93;
  font-weight: 700;
  cursor: pointer;
}

:global(.dark) .timeline-sidebar {
  background: #151a23;
  border-color: #242b3a;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35);
}

:global(.dark) .timeline-sidebar__toggle {
  background: #1b2230;
  border-color: #2a3344;
  color: #9aa3b2;
}

:global(.dark) .timeline-rail-item {
  background: #1b2230;
  color: #9aa3b2;
}

:global(.dark) .timeline-rail-item.is-active {
  background: #253149;
  color: #cdd6ff;
}

:global(.dark) .timeline-rail-more {
  background: #1b2230;
  border-color: #2a3344;
  color: #9aa3b2;
}

@media (max-width: 1200px) {
  .timeline-sidebar {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
  }

  .timeline-sidebar__rail {
    flex-direction: row;
    justify-content: flex-start;
  }
}
</style>
