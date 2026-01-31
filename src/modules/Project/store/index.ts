import { defineStore } from 'pinia'

import {
  createProject,
  deleteProject,
  getProjectDetail,
  getProjectList,
  updateProject
} from '@/modules/Project/api'

export type DataSourceStatus = 'running' | 'paused' | 'error'
export type DataSourceType = 'video' | 'audio' | 'git' | 'plugin'
export type VideoSourceKind = 'stream' | 'local' | 'rtmp' | 'rtsp' | 'webrtc'

export interface DataSourceFlatFields {
  sourceKind?: VideoSourceKind | null
  mediaKind?: 'video' | 'audio' | null
  platform?: string | null
  streamUrl?: string | null
  fileKey?: string | null
  endpoint?: string | null
  authType?: string | null
  apiKey?: string | null
  oauthToken?: string | null
  username?: string | null
  password?: string | null
  token?: string | null
  samplingIntervalSec?: number | null
  repoUrl?: string | null
  branch?: string | null
  sshKey?: string | null
  syncIntervalMin?: number | null
  pluginType?: string | null
  docUrl?: string | null
}

export interface DataSourceSummary extends DataSourceFlatFields {
  id: string
  name: string
  type: DataSourceType | string
  status: DataSourceStatus
  isEnabled: boolean
  dataPointCount?: number | null
  dataSizeBytes?: number | null
  lastErrorMessage?: string | null
  latestUpdatedAt?: string | null
}

export interface DataSourceDetail extends DataSourceSummary {
  dataPointCount: number
  dataSizeBytes?: number | null
  lastErrorMessage?: string | null
  lastErrorAt?: string | null
}

export interface ProjectDetailProps {
  id: string
  name: string
  corpName?: string | null
  notes?: string | null
  isPublished?: boolean
  createTime?: string | null
}

export interface ProjectListItem {
  id: string
  name: string
  description?: string | null
  dataSourceCount: number
  dataSources: DataSourceSummary[]
  latestPreview?: string | null
  latestUpdatedAt: string
  createdAt: string
}

export interface ProjectDetail {
  id: string
  name: string
  description?: string | null
  createdAt: string
  updatedAt: string
  dataSources: DataSourceDetail[]
}

export interface ProjectListPayload {
  items: ProjectListItem[]
  total: number
  page: number
  pageSize: number
}

export interface IProjectModule {
  projectList: ProjectListItem[]
  projectTotal: number
  projectPage: number
  projectPageSize: number
  projectDetail: ProjectDetail | null
  isLoading: boolean
}

export const useProjectStore = defineStore('Project', {
  state: (): IProjectModule => {
    return {
      projectList: [],
      projectTotal: 0,
      projectPage: 1,
      projectPageSize: 12,
      projectDetail: null,
      isLoading: false
    }
  },
  getters: {
    // demoList: (state) => state.demoList
  },
  actions: {
    async getProjectList(params = {}) {
      this.isLoading = true
      try {
        const res = await getProjectList({
          page: this.projectPage,
          pageSize: this.projectPageSize,
          ...params
        })
        await this.filterResponse<ProjectListPayload>(res, () => {
          this.projectList = res.data?.items || []
          this.projectTotal = res.data?.total || 0
          this.projectPage = res.data?.page || this.projectPage
          this.projectPageSize = res.data?.pageSize || this.projectPageSize
        })
        return res
      } finally {
        this.isLoading = false
      }
    },
    async getProjectDetail (projectId: string) {
      const res = await getProjectDetail(projectId)
      return this.filterResponse<ProjectDetail>(res, () => {
        this.projectDetail = res.data || null
      })
    },
    async createProject (params: { name: string
      description?: string | null
      dataSources?: Array<{
        name: string
        type: string
        isEnabled?: boolean
      } & DataSourceFlatFields> }) {
      const res = await createProject(params)
      await this.filterResponse(res)
      return res
    },
    async updateProject (projectId: string, params: { name: string
      description?: string | null
      dataSources?: Array<{
        id?: string
        name: string
        type: string
        isEnabled?: boolean
      } & DataSourceFlatFields> }) {
      const res = await updateProject(projectId, params)
      await this.filterResponse(res)
      return res
    },
    async deleteProject (projectId: string) {
      const res = await deleteProject(projectId)
      await this.filterResponse(res)
      return res
    }
  }
})
