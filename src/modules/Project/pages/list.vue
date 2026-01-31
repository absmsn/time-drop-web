<template>
  <LayoutArea>
    <template #top>
      <NavigationNavBar :fixed="false">
        <NavigationSideLogo />
      </NavigationNavBar>
    </template>

    <template #content>
      <div class="project-list-page">
        <el-card class="project-list-card">
          <div class="project-list-card__head">
            <div>
              <h2 class="project-list-card__title">{{ _t('project.manageTitle') }}</h2>
              <p class="project-list-card__desc">
                管理项目与数据源，快速进入对应的时间轴。
              </p>
            </div>
            <el-button
              type="primary"
              :icon="Plus"
              @click="handleCreateProject"
            >
              {{ _t('project.create') }}
            </el-button>
          </div>
          <div class="project-list-card__toolbar">
            <el-input
              v-model="searchQuery"
              clearable
              placeholder="搜索项目名称或描述"
              :prefix-icon="Search"
              @clear="handleSearch"
              @input="handleSearch"
            />
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="card">卡片</el-radio-button>
              <el-radio-button label="table">列表</el-radio-button>
            </el-radio-group>
          </div>
        </el-card>

        <el-card class="project-list-card project-list-card--body" v-loading="isLoading">
          <div v-if="!projectList.length && !isLoading" class="project-empty">
            <el-empty description="暂无项目">
              <el-button type="primary" @click="handleCreateProject">
                {{ _t('project.create') }}
              </el-button>
            </el-empty>
          </div>
          <template v-else>
            <el-row v-if="viewMode === 'card'" :gutter="16">
              <el-col
                v-for="project in projectList"
                :key="project.id"
                :lg="8"
                :md="12"
                :sm="24"
                :xs="24"
              >
                <el-card class="project-item-card" shadow="hover">
                  <div class="project-item-card__body" @click="handleGoDetail(project.id)">
                    <div class="project-item-card__title">
                      {{ project.name }}
                    </div>
                    <div class="project-item-card__desc">
                      {{ project.description || '暂无项目描述' }}
                    </div>
                    <div class="project-item-card__sources">
                      <el-tag
                        v-for="source in getDisplaySources(project.dataSources)"
                        :key="source.id"
                        size="small"
                        effect="plain"
                      >
                        {{ source.name }} · {{ source.type }}
                      </el-tag>
                      <el-tag
                        v-if="project.dataSources.length > 3"
                        size="small"
                        effect="plain"
                      >
                        +{{ project.dataSources.length - 3 }}
                      </el-tag>
                    </div>
                    <div class="project-item-card__preview">
                      {{ project.latestPreview || '暂无最新数据预览' }}
                    </div>
                    <div class="project-item-card__footer">
                      <span>更新于 {{ formatDate(project.latestUpdatedAt) }}</span>
                      <span>{{ project.dataSourceCount }} 个数据源</span>
                    </div>
                  </div>
                  <div class="project-item-card__actions">
                    <el-button
                      size="small"
                      text
                      :icon="Edit"
                      @click.stop="handleEditProject(project)"
                    >
                      编辑
                    </el-button>
                    <el-button
                      size="small"
                      text
                      :icon="Delete"
                      @click.stop="handleDeleteProject(project)"
                    >
                      删除
                    </el-button>
                  </div>
                </el-card>
              </el-col>
            </el-row>
            <el-table
              v-else
              :data="projectList"
              v-loading="isLoading"
              class="project-table"
              @row-click="handleGoDetail"
            >
              <el-table-column label="项目" min-width="220">
                <template #default="{ row }">
                  <div class="project-table__title">{{ row.name }}</div>
                  <div class="project-table__desc">{{ row.description || '暂无项目描述' }}</div>
                </template>
              </el-table-column>
              <el-table-column label="数据源" min-width="240">
                <template #default="{ row }">
                  <div class="project-table__sources">
                    <span class="project-table__sources-count">
                      {{ row.dataSourceCount }} 个
                    </span>
                    <el-tag
                      v-for="source in getDisplaySources(row.dataSources)"
                      :key="source.id"
                      size="small"
                      effect="plain"
                    >
                      {{ source.name }} · {{ source.type }}
                    </el-tag>
                    <el-tag
                      v-if="row.dataSources.length > 3"
                      size="small"
                      effect="plain"
                    >
                      +{{ row.dataSources.length - 3 }}
                    </el-tag>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="最近更新" min-width="160">
                <template #default="{ row }">
                  {{ formatDate(row.latestUpdatedAt) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="160" align="right">
                <template #default="{ row }">
                  <el-button
                    size="small"
                    text
                    :icon="Edit"
                    @click.stop="handleEditProject(row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    size="small"
                    text
                    :icon="Delete"
                    @click.stop="handleDeleteProject(row)"
                  >
                    删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </template>
        </el-card>

        <div class="project-pagination">
          <el-pagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :total="projectTotal"
            layout="total, sizes, prev, pager, next"
            :page-sizes="[12, 24, 48]"
            @current-change="handlePageChange"
            @size-change="handlePageChange"
          />
        </div>
      </div>
      <ProjectConfigDialog
        v-model="showConfigDialog"
        :project-id="activeProjectId"
        @saved="handleConfigSaved"
      />
    </template>
  </LayoutArea>
</template>

<script lang="ts" setup>
import { Delete, Edit, Plus, Search } from '@element-plus/icons-vue'
import { storeToRefs } from 'pinia'
import { debounce } from '@/utils/perf'
import { ElMessageBox } from 'element-plus'

import NavigationNavBar from '@/components/Navigation/NavBar.vue'
import NavigationSideLogo from '@/components/Navigation/Side/SideLogo.vue'
import ProjectConfigDialog from '@/modules/Project/components/ProjectConfigDialog.vue'
import { useProjectStore } from '@/modules/Project/store'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import type { ProjectListItem } from '@/modules/Project/store'

const { t: _t } = useI18n()
const projectStore = useProjectStore()
const { projectList, projectTotal, isLoading } = storeToRefs(projectStore)
const route = useRoute()
const router = useRouter()

const viewMode = ref<'card' | 'table'>('card')
const searchQuery = ref('')
const showConfigDialog = ref(false)
const activeProjectId = ref<string | null>(null)

const page = computed({
  get: () => projectStore.projectPage,
  set: (value) => {
    projectStore.projectPage = value
  }
})

const pageSize = computed({
  get: () => projectStore.projectPageSize,
  set: (value) => {
    projectStore.projectPageSize = value
  }
})

const handleSearch = debounce(() => {
  projectStore.projectPage = 1
  projectStore.getProjectList({
    kw: searchQuery.value
  })
}, 300)

const handlePageChange = () => {
  projectStore.getProjectList({
    kw: searchQuery.value
  })
}

const formatDate = (value?: string | null) => {
  if (!value) return '--'
  return value.replace('T', ' ').replace('Z', '')
}

const getDisplaySources = (sources: ProjectListItem['dataSources']) => {
  return sources.slice(0, 3)
}

const handleCreateProject = () => {
  activeProjectId.value = null
  showConfigDialog.value = true
}

const handleEditProject = (project: ProjectListItem) => {
  activeProjectId.value = project.id
  showConfigDialog.value = true
}

const handleDeleteProject = async (project: ProjectListItem) => {
  try {
    await ElMessageBox.confirm(
      `确认删除项目「${ project.name }」吗？删除后将无法恢复。`,
      '删除项目',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await projectStore.deleteProject(project.id)
    await projectStore.getProjectList({
      kw: searchQuery.value
    })
  } catch (error) {

  }
}

const handleGoDetail = (project: ProjectListItem | string) => {
  const projectId = typeof project === 'string' ? project : project.id
  const localePrefix = route.params.locale ? `/${ route.params.locale }` : ''
  router.push(`${ localePrefix }/timeline/${ projectId }`)
}

const handleConfigSaved = async () => {
  await projectStore.getProjectList({
    kw: searchQuery.value
  })
}

onMounted(() => {
  projectStore.getProjectList()
})
</script>

<style lang="scss" scoped>
.project-list-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.project-list-page :deep(.el-card) {
  border: 1px solid #e6eaf2;
  box-shadow: 0 8px 24px rgba(18, 24, 40, 0.06);
  border-radius: 14px;
}

.project-list-page :deep(.el-card__body) {
  padding: 16px 18px;
}

.project-list-page :deep(.el-input__wrapper) {
  border-radius: 10px;
}

.project-list-page :deep(.el-radio-group) {
  background: #f5f7fb;
  padding: 4px;
  border-radius: 999px;
}

.project-list-page :deep(.el-radio-button__inner) {
  border-radius: 999px;
  border: none;
}

.project-list-page :deep(.el-tag) {
  border-radius: 999px;
  border-color: #e6eaf2;
  color: #3a4a5f;
  background: #f8f9fd;
}

.project-list-card {
  flex: none;
}

.project-list-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.project-list-card__title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 6px;
  color: #1f2a44;
}

.project-list-card__desc {
  color: #6c7a93;
  font-size: 13px;
}

.project-list-card__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.project-list-card__toolbar :deep(.el-input) {
  max-width: 360px;
}

.project-list-card--body {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.project-list-card--body :deep(.el-card__body) {
  height: 100%;
  min-height: 0;
}

.project-list-card--body :deep(.el-row) {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.project-empty {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.project-item-card {
  margin-bottom: 12px;
}

.project-item-card__body {
  cursor: pointer;
}

.project-item-card__title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 6px;
  color: #1f2a44;
}

.project-item-card__desc {
  font-size: 12px;
  color: #6c7a93;
  margin-bottom: 12px;
}

.project-item-card__sources {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}

.project-item-card__preview {
  font-size: 13px;
  color: #4b5668;
  background: #f5f7fb;
  padding: 8px 10px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.project-item-card__footer {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #6c7a93;
}

.project-item-card__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 8px;
}

.project-table__title {
  font-weight: 600;
  color: #1f2a44;
}

.project-table__desc {
  font-size: 12px;
  color: #6c7a93;
  margin-top: 4px;
}

.project-table__sources {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.project-table__sources-count {
  color: #6c7a93;
  font-size: 12px;
}

.project-table :deep(.el-table__row) {
  cursor: pointer;
}

.project-table :deep(.el-table__body-wrapper) {
  overflow: hidden;
}

.project-pagination {
  display: flex;
  justify-content: flex-end;
  flex: none;
}

@media (max-width: 768px) {
  .project-list-card__head,
  .project-list-card__toolbar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
