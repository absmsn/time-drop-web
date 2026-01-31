<template>
  <BaseModal
    v-model="visible"
    title="项目配置"
    width="960px"
    class="project-config-dialog"
  >
    <div class="project-config-dialog__body">
      <el-steps :active="activeStep" align-center class="project-config-dialog__steps">
        <el-step title="基本信息" description="填写项目名称与描述" />
        <el-step title="数据源" description="配置数据源并测试连接" />
        <el-step title="完成" description="确认并完成配置" />
      </el-steps>

      <div v-show="activeStep === 0" class="project-config-dialog__step">
        <el-form
          ref="basicFormRef"
          :model="projectForm"
          :rules="basicRules"
          label-width="110px"
          class="project-config-dialog__form"
        >
          <el-form-item label="项目名称" prop="name">
            <el-input
              v-model="projectForm.name"
              maxlength="30"
              show-word-limit
              placeholder="请输入项目名称"
            />
          </el-form-item>
          <el-form-item label="项目描述" prop="description">
            <el-input
              v-model="projectForm.description"
              type="textarea"
              maxlength="200"
              :autosize="{ minRows: 3 }"
              show-word-limit
              placeholder="请输入项目描述"
            />
          </el-form-item>
          <el-form-item label="创建时间">
            <el-input v-model="projectMeta.createdAt" disabled />
          </el-form-item>
        </el-form>
        <div class="project-config-dialog__footer">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" @click="handleNextFromBasic">
            下一步
          </el-button>
        </div>
      </div>

      <div v-show="activeStep === 1" class="project-config-dialog__step">
        <div class="project-config-dialog__sources">
          <div v-if="!currentProjectId" class="project-config-dialog__draft-tip">
            当前为草稿模式，完成后将统一创建项目与数据源。
          </div>
          <div class="project-config-dialog__toolbar">
            <div class="project-config-dialog__toolbar-title">数据源列表</div>
            <el-button type="primary" @click="handleStartCreate">
              添加数据源
            </el-button>
          </div>
          <el-table
            :data="displayDataSources"
            v-loading="dataSourcesLoading"
            row-key="id"
            class="project-config-dialog__table"
          >
            <el-table-column label="名称" min-width="200">
              <template #default="{ row }">
                <div class="data-source-name">
                  <span>{{ row.name }}</span>
                  <span class="data-source-type">{{ formatDataSourceType(row) }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="140">
              <template #default="{ row }">
                <el-tooltip
                  v-if="row.status === 'error' && row.lastErrorMessage"
                  :content="row.lastErrorMessage"
                  placement="top"
                >
                  <div class="data-source-status">
                    <span :class="['status-dot', `status-dot--${row.status}`]"></span>
                    <span>{{ getStatusLabel(row.status) }}</span>
                  </div>
                </el-tooltip>
                <div v-else class="data-source-status">
                  <span :class="['status-dot', `status-dot--${row.status}`]"></span>
                  <span>{{ getStatusLabel(row.status) }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="已收集" width="160">
              <template #default="{ row }">
                <span>{{ formatDataSize(row.dataPointCount, row.dataSizeBytes) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="启用" width="110" align="center">
              <template #default="{ row }">
                <el-switch
                  v-model="row.isEnabled"
                  @change="(value) => handleToggleDataSource(row, value)"
                />
              </template>
            </el-table-column>
            <el-table-column label="更新时间" width="170">
              <template #default="{ row }">
                {{ formatDate(row.latestUpdatedAt) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="160" align="right">
              <template #default="{ row }">
                <el-button text size="small" @click="handleEditDataSource(row)">编辑</el-button>
                <el-button text size="small" @click="handleDeleteDataSource(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="project-config-dialog__pagination">
            <el-pagination
              v-model:current-page="dataSourcePage"
              v-model:page-size="dataSourcePageSize"
              :total="dataSourceTotal"
              layout="total, prev, pager, next"
              :page-sizes="[5, 10, 20]"
              @current-change="handleDataSourcePageChange"
              @size-change="handleDataSourcePageChange"
            />
          </div>
          <div v-if="editorVisible" class="project-config-dialog__editor">
            <div class="project-config-dialog__editor-head">
              <div>
                <div class="project-config-dialog__editor-title">
                  {{ editorMode === 'create' ? '添加数据源' : '编辑数据源' }}
                </div>
                <div class="project-config-dialog__editor-subtitle">
                  选择数据源类型并配置连接参数。
                </div>
              </div>
              <el-button text @click="handleCloseEditor">收起</el-button>
            </div>
            <el-form
              ref="editorFormRef"
              :model="dataSourceForm"
              :rules="editorRules"
              label-width="120px"
              class="project-config-dialog__editor-form"
            >
              <el-form-item label="数据源名称" prop="name">
                <el-input v-model="dataSourceForm.name" maxlength="30" show-word-limit />
              </el-form-item>
              <el-form-item label="数据源类型">
                <el-select v-model="dataSourceForm.type">
                  <el-option label="视频" value="video" />
                  <el-option label="音频" value="audio" />
                  <el-option label="Git 仓库" value="git" />
                  <el-option label="插件数据源" value="plugin" />
                </el-select>
              </el-form-item>
              <el-form-item label="启用状态">
                <el-switch v-model="dataSourceForm.isEnabled" />
              </el-form-item>
              <div v-if="['video', 'audio'].includes(dataSourceForm.type)" class="project-config-dialog__section">
                <el-form-item label="来源类型">
                  <el-select v-model="dataSourceForm.video.sourceKind" placeholder="选择来源">
                    <el-option label="流媒体" value="stream" />
                    <el-option label="本地媒体" value="local" />
                    <el-option label="RTMP" value="rtmp" />
                    <el-option label="RTSP" value="rtsp" />
                    <el-option label="WebRTC" value="webrtc" />
                  </el-select>
                </el-form-item>
                <template v-if="dataSourceForm.video.sourceKind === 'stream'">
                  <el-form-item label="平台">
                    <el-select v-model="dataSourceForm.video.platform">
                      <el-option label="YouTube" value="YouTube" />
                      <el-option label="Twitch" value="Twitch" />
                      <el-option label="Bilibili" value="Bilibili" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="流媒体地址" prop="videoStreamUrl">
                    <el-input v-model="dataSourceForm.video.streamUrl" placeholder="输入链接或ID" />
                  </el-form-item>
                  <el-form-item label="认证方式">
                    <el-select v-model="dataSourceForm.video.authType">
                      <el-option label="无需认证" value="none" />
                      <el-option label="API Key" value="apiKey" />
                      <el-option label="OAuth Token" value="oauth" />
                      <el-option label="Access Token" value="token" />
                    </el-select>
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'apiKey'" label="API Key">
                    <el-input v-model="dataSourceForm.video.apiKey" />
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'oauth'" label="OAuth Token">
                    <el-input v-model="dataSourceForm.video.oauthToken" />
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'token'" label="Token">
                    <el-input v-model="dataSourceForm.video.token" />
                  </el-form-item>
                </template>
                <template v-else-if="dataSourceForm.video.sourceKind === 'local'">
                  <el-form-item label="上传文件" prop="videoFileKey">
                    <el-upload
                      class="project-config-dialog__upload"
                      drag
                      :show-file-list="false"
                      :http-request="handleUploadRequest"
                      :before-upload="handleBeforeUpload"
                    >
                      <div class="project-config-dialog__upload-drag">
                        <UploadFilled class="project-config-dialog__upload-icon" />
                        <div>拖拽文件或点击上传</div>
                        <span class="project-config-dialog__upload-tip">支持视频/音频文件</span>
                      </div>
                    </el-upload>
                    <div v-if="dataSourceForm.video.fileKey" class="project-config-dialog__upload-result">
                      已上传：{{ dataSourceForm.video.fileKey }}
                    </div>
                  </el-form-item>
                </template>
                <template v-else>
                  <el-form-item label="连接地址" prop="videoEndpoint">
                    <el-input v-model="dataSourceForm.video.endpoint" placeholder="输入协议地址" />
                  </el-form-item>
                  <el-form-item label="认证方式">
                    <el-select v-model="dataSourceForm.video.authType">
                      <el-option label="无需认证" value="none" />
                      <el-option label="账号密码" value="basic" />
                      <el-option label="Token" value="token" />
                    </el-select>
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'basic'" label="用户名">
                    <el-input v-model="dataSourceForm.video.username" />
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'basic'" label="密码">
                    <el-input v-model="dataSourceForm.video.password" type="password" show-password />
                  </el-form-item>
                  <el-form-item v-if="dataSourceForm.video.authType === 'token'" label="Token">
                    <el-input v-model="dataSourceForm.video.token" />
                  </el-form-item>
                </template>
                <el-form-item label="采样频率">
                  <el-input-number
                    v-model="dataSourceForm.video.samplingIntervalSec"
                    :min="5"
                    :step="5"
                  />
                  <span class="project-config-dialog__unit">秒</span>
                </el-form-item>
              </div>

              <div v-else-if="dataSourceForm.type === 'git'" class="project-config-dialog__section">
                <el-form-item label="平台">
                  <el-select v-model="dataSourceForm.git.platform">
                    <el-option label="GitHub" value="GitHub" />
                    <el-option label="GitLab" value="GitLab" />
                    <el-option label="Gitee" value="Gitee" />
                  </el-select>
                </el-form-item>
                <el-form-item label="仓库地址" prop="gitRepoUrl">
                  <el-input v-model="dataSourceForm.git.repoUrl" />
                </el-form-item>
                <el-form-item label="分支">
                  <el-input v-model="dataSourceForm.git.branch" />
                </el-form-item>
                <el-form-item label="认证方式">
                  <el-select v-model="dataSourceForm.git.authType">
                    <el-option label="Token" value="token" />
                    <el-option label="SSH Key" value="ssh" />
                  </el-select>
                </el-form-item>
                <el-form-item v-if="dataSourceForm.git.authType === 'token'" label="Access Token">
                  <el-input v-model="dataSourceForm.git.token" />
                </el-form-item>
                <el-form-item v-if="dataSourceForm.git.authType === 'ssh'" label="SSH Key">
                  <el-input v-model="dataSourceForm.git.sshKey" type="textarea" :autosize="{ minRows: 3 }" />
                </el-form-item>
                <el-form-item label="同步频率">
                  <el-input-number
                    v-model="dataSourceForm.git.syncIntervalMin"
                    :min="5"
                    :step="5"
                  />
                  <span class="project-config-dialog__unit">分钟</span>
                </el-form-item>
              </div>

              <div v-else class="project-config-dialog__section">
                <el-form-item label="插件类型">
                  <el-select v-model="dataSourceForm.plugin.pluginType">
                    <el-option label="照片流" value="photo" />
                    <el-option label="浏览记录" value="browser" />
                    <el-option label="聊天记录" value="chat" />
                    <el-option label="地理轨迹" value="location" />
                    <el-option label="自定义插件" value="custom" />
                  </el-select>
                </el-form-item>
                <el-form-item label="文档链接">
                  <el-input v-model="dataSourceForm.plugin.docUrl" placeholder="https://docs.example.com" />
                </el-form-item>
                <div class="project-config-dialog__token-panel">
                  <div class="project-config-dialog__token-head">
                    <div>
                      <div class="project-config-dialog__token-title">访问 Token</div>
                      <div class="project-config-dialog__token-desc">
                        保存数据源后生成 Token，用于插件绑定。
                      </div>
                    </div>
                    <div class="project-config-dialog__token-action">
                      <el-select v-model="tokenExpireOption" size="small" style="width: 140px;">
                        <el-option label="永久" value="never" />
                        <el-option label="1 天" value="1" />
                        <el-option label="7 天" value="7" />
                        <el-option label="30 天" value="30" />
                        <el-option label="自定义" value="custom" />
                      </el-select>
                      <el-input-number
                        v-if="tokenExpireOption === 'custom'"
                        v-model="tokenExpireDays"
                        size="small"
                        :min="1"
                        :max="365"
                      />
                      <el-button
                        type="primary"
                        size="small"
                        :disabled="!currentProjectId || !dataSourceForm.id || dataSourceForm.id.startsWith('tmp-')"
                        :loading="tokenCreating"
                        @click="handleCreateToken"
                      >
                        生成 Token
                      </el-button>
                    </div>
                  </div>
                  <el-table
                    v-loading="tokenLoading"
                    :data="tokenList"
                    class="project-config-dialog__token-table"
                    row-key="id"
                  >
                    <el-table-column label="Token" min-width="180">
                      <template #default="{ row }">
                        <div class="token-value">
                          {{ row.tokenMasked }}
                          <el-tag v-if="row.token" size="small" effect="plain">新</el-tag>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column label="创建时间" width="160">
                      <template #default="{ row }">
                        {{ formatDate(row.createdAt) }}
                      </template>
                    </el-table-column>
                    <el-table-column label="过期时间" width="160">
                      <template #default="{ row }">
                        {{ formatDate(row.expiresAt) }}
                      </template>
                    </el-table-column>
                    <el-table-column label="最近使用" width="160">
                      <template #default="{ row }">
                        {{ formatDate(row.lastUsedAt) }}
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" width="120" align="right">
                      <template #default="{ row }">
                        <el-button
                          text
                          size="small"
                          :loading="tokenRevokeMap[row.id]"
                          @click="handleRevokeToken(row)"
                        >
                          撤销
                        </el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                  <div class="project-config-dialog__token-pagination">
                    <el-pagination
                      v-model:current-page="tokenPage"
                      v-model:page-size="tokenPageSize"
                      :total="tokenTotal"
                      layout="total, prev, pager, next"
                      :page-sizes="[5, 10, 20]"
                      @current-change="handleTokenPageChange"
                      @size-change="handleTokenPageChange"
                    />
                  </div>
                </div>
              </div>
            </el-form>
            <div class="project-config-dialog__editor-footer">
              <el-button @click="handleCloseEditor">取消</el-button>
              <el-button
                v-if="dataSourceForm.type !== 'plugin'"
                :loading="testingConnection"
                @click="handleTestConnection"
              >
                连接测试
              </el-button>
              <el-button type="primary" :loading="savingDataSource" @click="handleSaveDataSource">
                保存数据源
              </el-button>
            </div>
          </div>
        </div>
        <div class="project-config-dialog__footer">
          <el-button @click="handlePrevStep">上一步</el-button>
          <el-button type="primary" @click="handleNextFromSources">完成</el-button>
        </div>
      </div>

      <div v-show="activeStep === 2" class="project-config-dialog__step">
        <div class="project-config-dialog__summary">
          <div class="project-config-dialog__summary-title">配置完成</div>
          <div class="project-config-dialog__summary-item">
            <span class="summary-label">项目名称</span>
            <span class="summary-value">{{ projectForm.name || '--' }}</span>
          </div>
          <div class="project-config-dialog__summary-item">
            <span class="summary-label">项目描述</span>
            <span class="summary-value">{{ projectForm.description || '--' }}</span>
          </div>
          <div class="project-config-dialog__summary-item">
            <span class="summary-label">数据源数量</span>
            <span class="summary-value">{{ dataSourceTotal }}</span>
          </div>
        </div>
        <div class="project-config-dialog__footer">
          <el-button @click="handlePrevStep">返回数据源</el-button>
          <el-button type="primary" :loading="savingProject" @click="handleFinish">完成并关闭</el-button>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import BaseModal from '@/components/Base/Modal.vue'
import {
  createPluginToken,
  getPluginTokens,
  requestUploadSignature,
  revokePluginToken,
  testDataSourceConnection
} from '@/modules/Project/api'
import { useProjectStore } from '@/modules/Project/store'
import type {
  DataSourceSummary,
  DataSourceType,
  ProjectDetail,
  VideoSourceKind
} from '@/modules/Project/store'

interface PluginTokenItem {
  id: string
  token?: string | null
  tokenMasked: string
  createdAt: string
  expiresAt?: string | null
  lastUsedAt?: string | null
}

interface PendingDataSource {
  id: string
  name: string
  type: DataSourceType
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
  status: string
  isEnabled: boolean
  dataPointCount?: number | null
  dataSizeBytes?: number | null
  latestUpdatedAt?: string | null
  lastErrorMessage?: string | null
}

interface Props {
  modelValue: boolean
  projectId?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  projectId: null
})

const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'saved'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const projectStore = useProjectStore()

const activeStep = ref(0)
const savingProject = ref(false)
const currentProjectId = ref<string | null>(props.projectId || null)
const projectForm = reactive({
  name: '',
  description: ''
})
const projectMeta = reactive({
  createdAt: '--'
})
const basicFormRef = ref()
const basicRules = {
  name: [
    {
      required: true,
      message: '请输入项目名称',
      trigger: 'blur'
    }
  ]
}

const dataSourcesLoading = ref(false)
const dataSourcePage = ref(1)
const dataSourcePageSize = ref(5)
const dataSourceTotal = ref(0)
const pendingDataSources = ref<PendingDataSource[]>([])
const editingPendingId = ref<string | null>(null)

const editorVisible = ref(false)
const editorMode = ref<'create' | 'edit'>('create')
const editorFormRef = ref()
const savingDataSource = ref(false)
const testingConnection = ref(false)

const tokenList = ref<PluginTokenItem[]>([])
const tokenLoading = ref(false)
const tokenCreating = ref(false)
const tokenPage = ref(1)
const tokenPageSize = ref(5)
const tokenTotal = ref(0)
const tokenExpireOption = ref<'never' | '1' | '7' | '30' | 'custom'>('never')
const tokenExpireDays = ref(7)
const tokenRevokeMap = reactive<Record<string, boolean>>({})

const createDefaultDataSourceForm = () => ({
  id: '',
  name: '',
  type: 'video' as DataSourceType,
  isEnabled: true,
  video: {
    sourceKind: 'stream' as VideoSourceKind,
    mediaKind: 'video' as 'video' | 'audio',
    platform: 'YouTube',
    streamUrl: '',
    fileKey: '',
    endpoint: '',
    authType: 'none',
    apiKey: '',
    oauthToken: '',
    username: '',
    password: '',
    token: '',
    samplingIntervalSec: 60
  },
  git: {
    platform: 'GitHub',
    repoUrl: '',
    branch: 'main',
    authType: 'token',
    token: '',
    sshKey: '',
    syncIntervalMin: 60
  },
  plugin: {
    pluginType: 'photo',
    docUrl: ''
  }
})

const dataSourceForm = reactive(createDefaultDataSourceForm())

watch(
  () => dataSourceForm.type,
  (value) => {
    if (value === 'audio') {
      dataSourceForm.video.mediaKind = 'audio'
    }
    if (value === 'video') {
      dataSourceForm.video.mediaKind = 'video'
    }
  }
)

const displayDataSources = computed(() => {
  const start = (dataSourcePage.value - 1) * dataSourcePageSize.value
  return pendingDataSources.value.slice(start, start + dataSourcePageSize.value)
})

const editorRules = {
  name: [
    {
      required: true,
      message: '请输入数据源名称',
      trigger: 'blur'
    }
  ],
  videoStreamUrl: [
    {
      validator: (_rule: any, _value: any, callback: (error?: Error) => void) => {
        if (!['video', 'audio'].includes(dataSourceForm.type) || dataSourceForm.video.sourceKind !== 'stream') {
          callback()
          return
        }
        if (dataSourceForm.video.streamUrl) {
          callback()
          return
        }
        callback(new Error('请输入流媒体地址'))
      },
      message: '请输入流媒体地址',
      trigger: 'blur'
    }
  ],
  videoFileKey: [
    {
      validator: (_rule: any, _value: any, callback: (error?: Error) => void) => {
        if (!['video', 'audio'].includes(dataSourceForm.type) || dataSourceForm.video.sourceKind !== 'local') {
          callback()
          return
        }
        if (dataSourceForm.video.fileKey) {
          callback()
          return
        }
        callback(new Error('请上传媒体文件'))
      },
      message: '请上传媒体文件',
      trigger: 'change'
    }
  ],
  videoEndpoint: [
    {
      validator: (_rule: any, _value: any, callback: (error?: Error) => void) => {
        if (!['video', 'audio'].includes(dataSourceForm.type) || !['rtmp', 'rtsp', 'webrtc'].includes(dataSourceForm.video.sourceKind)) {
          callback()
          return
        }
        if (dataSourceForm.video.endpoint) {
          callback()
          return
        }
        callback(new Error('请输入连接地址'))
      },
      message: '请输入连接地址',
      trigger: 'blur'
    }
  ],
  gitRepoUrl: [
    {
      validator: (_rule: any, _value: any, callback: (error?: Error) => void) => {
        if (dataSourceForm.type !== 'git') {
          callback()
          return
        }
        if (dataSourceForm.git.repoUrl) {
          callback()
          return
        }
        callback(new Error('请输入仓库地址'))
      },
      message: '请输入仓库地址',
      trigger: 'blur'
    }
  ]
}

watch(
  () => props.projectId,
  (value) => {
    currentProjectId.value = value || null
  }
)

watch(visible, (value) => {
  if (!value) return
  initializeDialog()
})


async function initializeDialog() {
  activeStep.value = 0
  editorVisible.value = false
  dataSourcePage.value = 1
  currentProjectId.value = props.projectId || null
  resetProjectForm()
  dataSourceTotal.value = 0
  pendingDataSources.value = []
  editingPendingId.value = null
  if (currentProjectId.value) {
    await loadProjectDetail()
  }
}

function resetProjectForm() {
  projectForm.name = ''
  projectForm.description = ''
  projectMeta.createdAt = '--'
}

const normalizeFlatFields = (type: DataSourceType, sourceKind?: VideoSourceKind | null) => {
  if (type === 'git') {
    return {
      platform: 'GitHub',
      repoUrl: '',
      branch: 'main',
      authType: 'token',
      token: null,
      sshKey: null,
      syncIntervalMin: 60
    }
  }
  if (type === 'plugin') {
    return {
      pluginType: 'photo',
      docUrl: null
    }
  }
  return {
    sourceKind: sourceKind || 'stream',
    mediaKind: type === 'audio' ? 'audio' : 'video',
    platform: 'YouTube',
    streamUrl: null,
    fileKey: null,
    endpoint: null,
    authType: 'none',
    apiKey: null,
    oauthToken: null,
    username: null,
    password: null,
    token: null,
    samplingIntervalSec: 60
  }
}

const applyProjectDetail = (detail?: ProjectDetail | null) => {
  if (!detail) return
  projectForm.name = detail.name || ''
  projectForm.description = detail.description || ''
  projectMeta.createdAt = formatDate(detail.createdAt)
  pendingDataSources.value = (detail.dataSources || []).map((source) => {
    const normalized = normalizeFlatFields(source.type as DataSourceType, source.sourceKind || null)
    return {
      id: source.id,
      name: source.name,
      type: source.type as DataSourceType,
      sourceKind: source.sourceKind || null,
      mediaKind: source.mediaKind ?? normalized.mediaKind ?? null,
      platform: source.platform ?? normalized.platform ?? null,
      streamUrl: source.streamUrl ?? normalized.streamUrl ?? null,
      fileKey: source.fileKey ?? normalized.fileKey ?? null,
      endpoint: source.endpoint ?? normalized.endpoint ?? null,
      authType: source.authType ?? normalized.authType ?? null,
      apiKey: source.apiKey ?? normalized.apiKey ?? null,
      oauthToken: source.oauthToken ?? normalized.oauthToken ?? null,
      username: source.username ?? normalized.username ?? null,
      password: source.password ?? normalized.password ?? null,
      token: source.token ?? normalized.token ?? null,
      samplingIntervalSec: source.samplingIntervalSec ?? normalized.samplingIntervalSec ?? null,
      repoUrl: source.repoUrl ?? normalized.repoUrl ?? null,
      branch: source.branch ?? normalized.branch ?? null,
      sshKey: source.sshKey ?? normalized.sshKey ?? null,
      syncIntervalMin: source.syncIntervalMin ?? normalized.syncIntervalMin ?? null,
      pluginType: source.pluginType ?? normalized.pluginType ?? null,
      docUrl: source.docUrl ?? normalized.docUrl ?? null,
      status: source.status,
      isEnabled: source.isEnabled,
      dataPointCount: source.dataPointCount ?? 0,
      dataSizeBytes: source.dataSizeBytes ?? 0,
      latestUpdatedAt: source.latestUpdatedAt ?? null,
      lastErrorMessage: source.lastErrorMessage ?? null
    }
  })
  dataSourceTotal.value = pendingDataSources.value.length
}

async function loadProjectDetail() {
  if (!currentProjectId.value) return
  dataSourcesLoading.value = true
  try {
    const res = await projectStore.getProjectDetail(currentProjectId.value)
    if (res?.error) return
    applyProjectDetail(projectStore.projectDetail)
  } finally {
    dataSourcesLoading.value = false
  }
}

const handleNextFromBasic = async () => {
  const formRef = basicFormRef.value
  if (!formRef) return
  const valid = await formRef.validate().catch(() => false)
  if (!valid) return
  activeStep.value = 1
}

const handlePrevStep = () => {
  activeStep.value = Math.max(activeStep.value - 1, 0)
}

const handleNextFromSources = () => {
  activeStep.value = 2
}

const flatFieldKeys = [
  'sourceKind',
  'mediaKind',
  'platform',
  'streamUrl',
  'fileKey',
  'endpoint',
  'authType',
  'apiKey',
  'oauthToken',
  'username',
  'password',
  'token',
  'samplingIntervalSec',
  'repoUrl',
  'branch',
  'sshKey',
  'syncIntervalMin',
  'pluginType',
  'docUrl'
] as const

type FlatFieldKey = typeof flatFieldKeys[number]

const applyFlatFields = (target: PendingDataSource, payload: Partial<Record<FlatFieldKey, any>>) => {
  flatFieldKeys.forEach((key) => {
    const value = payload[key]
    target[key] = value ?? null
  })
}

const buildDataSourcePayload = (): Partial<Record<FlatFieldKey, any>> => {
  if (dataSourceForm.type === 'git') {
    return {
      platform: dataSourceForm.git.platform,
      repoUrl: dataSourceForm.git.repoUrl,
      branch: dataSourceForm.git.branch || null,
      authType: dataSourceForm.git.authType,
      token: dataSourceForm.git.authType === 'token' ? dataSourceForm.git.token : null,
      sshKey: dataSourceForm.git.authType === 'ssh' ? dataSourceForm.git.sshKey : null,
      syncIntervalMin: dataSourceForm.git.syncIntervalMin
    }
  }
  if (dataSourceForm.type === 'plugin') {
    return {
      pluginType: dataSourceForm.plugin.pluginType,
      docUrl: dataSourceForm.plugin.docUrl || null
    }
  }
  const authType = dataSourceForm.video.authType
  return {
    sourceKind: dataSourceForm.video.sourceKind,
    mediaKind: dataSourceForm.type === 'audio' ? 'audio' : dataSourceForm.video.mediaKind,
    platform: dataSourceForm.video.sourceKind === 'stream' ? dataSourceForm.video.platform : null,
    streamUrl: dataSourceForm.video.sourceKind === 'stream' ? dataSourceForm.video.streamUrl : null,
    fileKey: dataSourceForm.video.sourceKind === 'local' ? dataSourceForm.video.fileKey : null,
    endpoint: ['rtmp', 'rtsp', 'webrtc'].includes(dataSourceForm.video.sourceKind)
      ? dataSourceForm.video.endpoint
      : null,
    authType,
    apiKey: authType === 'apiKey' ? dataSourceForm.video.apiKey : null,
    oauthToken: authType === 'oauth' ? dataSourceForm.video.oauthToken : null,
    username: authType === 'basic' ? dataSourceForm.video.username : null,
    password: authType === 'basic' ? dataSourceForm.video.password : null,
    token: authType === 'token' ? dataSourceForm.video.token : null,
    samplingIntervalSec: dataSourceForm.video.samplingIntervalSec
  }
}

const buildSubmitDataSources = () => {
  return pendingDataSources.value.map((pending) => ({
    ...(pending.id.startsWith('tmp-') ? {} : {
      id: pending.id
    }),
    name: pending.name,
    type: pending.type,
    isEnabled: pending.isEnabled,
    sourceKind: pending.sourceKind ?? null,
    mediaKind: pending.mediaKind ?? null,
    platform: pending.platform ?? null,
    streamUrl: pending.streamUrl ?? null,
    fileKey: pending.fileKey ?? null,
    endpoint: pending.endpoint ?? null,
    authType: pending.authType ?? null,
    apiKey: pending.apiKey ?? null,
    oauthToken: pending.oauthToken ?? null,
    username: pending.username ?? null,
    password: pending.password ?? null,
    token: pending.token ?? null,
    samplingIntervalSec: pending.samplingIntervalSec ?? null,
    repoUrl: pending.repoUrl ?? null,
    branch: pending.branch ?? null,
    sshKey: pending.sshKey ?? null,
    syncIntervalMin: pending.syncIntervalMin ?? null,
    pluginType: pending.pluginType ?? null,
    docUrl: pending.docUrl ?? null
  }))
}

const handleFinish = async () => {
  const formRef = basicFormRef.value
  if (!formRef) return
  const valid = await formRef.validate().catch(() => false)
  if (!valid) {
    activeStep.value = 0
    return
  }
  if (editorVisible.value) {
    const saved = await handleSaveDataSource()
    if (!saved) {
      activeStep.value = 1
      return
    }
  }
  savingProject.value = true
  try {
    if (!currentProjectId.value) {
      const res = await projectStore.createProject({
        name: projectForm.name,
        description: projectForm.description,
        dataSources: buildSubmitDataSources()
      })
      if (res?.error) return
      currentProjectId.value = res?.data?.id || null
    } else {
      const res = await projectStore.updateProject(currentProjectId.value, {
        name: projectForm.name,
        description: projectForm.description,
        dataSources: buildSubmitDataSources()
      })
      if (res?.error) return
      ElMessage.success('项目已更新')
    }
  } finally {
    savingProject.value = false
  }
  emit('saved')
  handleClose()
}

function handleClose() {
  visible.value = false
}

const handleDataSourcePageChange = () => {
  dataSourceTotal.value = pendingDataSources.value.length
}

const handleStartCreate = () => {
  editorMode.value = 'create'
  editorVisible.value = true
  editingPendingId.value = null
  resetDataSourceForm()
}

function resetDataSourceForm() {
  const defaults = createDefaultDataSourceForm()
  dataSourceForm.id = defaults.id
  dataSourceForm.name = defaults.name
  dataSourceForm.type = defaults.type
  dataSourceForm.isEnabled = defaults.isEnabled
  dataSourceForm.video = defaults.video
  dataSourceForm.git = defaults.git
  dataSourceForm.plugin = defaults.plugin
  tokenList.value = []
  tokenPage.value = 1
  tokenTotal.value = 0
}

const handleEditDataSource = async (row: DataSourceSummary) => {
  editorMode.value = 'edit'
  editorVisible.value = true
  resetDataSourceForm()
  const pending = pendingDataSources.value.find((item) => item.id === row.id)
  if (!pending) return
  editingPendingId.value = pending.id
  dataSourceForm.id = pending.id
  dataSourceForm.name = pending.name
  dataSourceForm.type = pending.type
  dataSourceForm.isEnabled = pending.isEnabled
  if (pending.type === 'git') {
    dataSourceForm.git = {
      ...dataSourceForm.git,
      platform: pending.platform || 'GitHub',
      repoUrl: pending.repoUrl || '',
      branch: pending.branch || 'main',
      authType: pending.authType || 'token',
      token: pending.token || '',
      sshKey: pending.sshKey || '',
      syncIntervalMin: pending.syncIntervalMin ?? 60
    }
  } else if (pending.type === 'plugin') {
    dataSourceForm.plugin = {
      ...dataSourceForm.plugin,
      pluginType: pending.pluginType || 'photo',
      docUrl: pending.docUrl || ''
    }
    if (currentProjectId.value && !pending.id.startsWith('tmp-')) {
      await loadTokens()
    }
  } else {
    dataSourceForm.video = {
      ...dataSourceForm.video,
      sourceKind: pending.sourceKind || 'stream',
      mediaKind: pending.type === 'audio' ? 'audio' : (pending.mediaKind || 'video'),
      platform: pending.platform || 'YouTube',
      streamUrl: pending.streamUrl || '',
      fileKey: pending.fileKey || '',
      endpoint: pending.endpoint || '',
      authType: pending.authType || 'none',
      apiKey: pending.apiKey || '',
      oauthToken: pending.oauthToken || '',
      username: pending.username || '',
      password: pending.password || '',
      token: pending.token || '',
      samplingIntervalSec: pending.samplingIntervalSec ?? 60
    }
  }
}

const handleCloseEditor = () => {
  editorVisible.value = false
  editingPendingId.value = null
}

async function handleSaveDataSource() {
  const formRef = editorFormRef.value
  if (!formRef) return false
  const valid = await formRef.validate().catch(() => false)
  if (!valid) return false
  savingDataSource.value = true
  try {
    const payload = buildDataSourcePayload()
    if (editingPendingId.value) {
      const pending = pendingDataSources.value.find((item) => item.id === editingPendingId.value)
      if (pending) {
        pending.name = dataSourceForm.name
        pending.type = dataSourceForm.type
        pending.isEnabled = dataSourceForm.isEnabled
        pending.status = dataSourceForm.isEnabled ? 'running' : 'paused'
        applyFlatFields(pending, payload)
        pending.latestUpdatedAt = new Date().toISOString()
      }
    } else {
      const next: PendingDataSource = {
        id: `tmp-${ Date.now() }`,
        name: dataSourceForm.name,
        type: dataSourceForm.type,
        status: dataSourceForm.isEnabled ? 'running' : 'paused',
        isEnabled: dataSourceForm.isEnabled,
        dataPointCount: 0,
        dataSizeBytes: 0,
        latestUpdatedAt: new Date().toISOString()
      }
      applyFlatFields(next, payload)
      pendingDataSources.value.unshift(next)
    }
    dataSourceTotal.value = pendingDataSources.value.length
    ElMessage.success('数据源已保存为草稿')
    editorVisible.value = false
    editingPendingId.value = null
    return true
  } finally {
    savingDataSource.value = false
  }
}

const handleDeleteDataSource = async (row: DataSourceSummary) => {
  try {
    await ElMessageBox.confirm(`确认删除数据源「${ row.name }」吗？`, '删除数据源', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning'
    })
    pendingDataSources.value = pendingDataSources.value.filter((item) => item.id !== row.id)
    dataSourceTotal.value = pendingDataSources.value.length
  } catch (error) {

  }
}

const handleToggleDataSource = async (row: DataSourceSummary, value: boolean) => {
  const pending = pendingDataSources.value.find((item) => item.id === row.id)
  if (pending) {
    pending.isEnabled = value
    pending.status = value ? 'running' : 'paused'
  }
}

const handleTestConnection = async () => {
  testingConnection.value = true
  try {
    const res = await testDataSourceConnection({
      type: dataSourceForm.type,
      ...buildDataSourcePayload()
    })
    if (res?.error) return
    const result = res.data
    ElMessage({
      type: result?.status === 'ok' ? 'success' : 'warning',
      message: result?.msg || '连接测试完成'
    })
  } finally {
    testingConnection.value = false
  }
}

const handleBeforeUpload = (file: File) => {
  if (!file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
    ElMessage.warning('请选择视频或音频文件')
    return false
  }
  return true
}

const handleUploadRequest = async (options: any) => {
  const { file, onError, onProgress, onSuccess } = options
  try {
    const res = await requestUploadSignature({
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type
    })
    if (res?.error) {
      onError(new Error(res?.msg || '获取上传签名失败'))
      return
    }
    const { uploadUrl, fileKey, headers } = res.data
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', uploadUrl, true)
    Object.entries(headers || {}).forEach(([key, value]) => {
      xhr.setRequestHeader(key, String(value))
    })
    xhr.upload.onprogress = (event) => {
      if (event.total > 0) {
        onProgress({
          percent: (event.loaded / event.total) * 100
        })
      }
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        dataSourceForm.video.fileKey = fileKey
        onSuccess({
          fileKey
        })
      } else {
        onError(new Error('上传失败'))
      }
    }
    xhr.onerror = () => onError(new Error('上传失败'))
    xhr.send(file)
  } catch (error) {
    onError(error)
  }
}

async function loadTokens() {
  if (!dataSourceForm.id || dataSourceForm.id.startsWith('tmp-')) return
  tokenLoading.value = true
  try {
    const res = await getPluginTokens(dataSourceForm.id, {
      page: tokenPage.value,
      pageSize: tokenPageSize.value
    })
    if (res?.error) return
    tokenList.value = res.data?.items || []
    tokenTotal.value = res.data?.total || 0
  } finally {
    tokenLoading.value = false
  }
}

const handleCreateToken = async () => {
  if (!currentProjectId.value || !dataSourceForm.id || dataSourceForm.id.startsWith('tmp-')) {
    ElMessage.warning('请先保存数据源')
    return
  }
  tokenCreating.value = true
  try {
    const expiresInDays =
      tokenExpireOption.value === 'never'
        ? null
        : tokenExpireOption.value === 'custom'
          ? tokenExpireDays.value
          : Number(tokenExpireOption.value)
    const res = await createPluginToken(dataSourceForm.id, {
      expiresInDays
    })
    if (res?.error) return
    ElMessage.success('Token 已生成')
    await loadTokens()
  } finally {
    tokenCreating.value = false
  }
}

const handleRevokeToken = async (token: PluginTokenItem) => {
  if (!currentProjectId.value) return
  tokenRevokeMap[token.id] = true
  try {
    await revokePluginToken(dataSourceForm.id, token.id)
    await loadTokens()
  } finally {
    tokenRevokeMap[token.id] = false
  }
}

const handleTokenPageChange = async () => {
  await loadTokens()
}

function formatDate(value?: string | null) {
  if (!value) return '--'
  return value.replace('T', ' ').replace('Z', '')
}

const formatDataSize = (count?: number | null, size?: number | null) => {
  const countIsEmpty = count === null || count === undefined
  const sizeIsEmpty = size === null || size === undefined
  if (countIsEmpty && sizeIsEmpty) return '--'
  if (sizeIsEmpty) return `${ count || 0 } 条`
  const sizeInMb = size / 1024 / 1024
  return `${ count || 0 } 条 / ${ sizeInMb.toFixed(1) } MB`
}

const getStatusLabel = (status: string) => {
  if (status === 'running') return '运行中'
  if (status === 'paused') return '已暂停'
  if (status === 'error') return '错误'
  return status
}

const formatDataSourceType = (row: DataSourceSummary) => {
  if (row.type === 'git') return 'Git 仓库'
  if (row.type === 'plugin') return '插件数据源'
  const map: Record<string, string> = {
    stream: '流媒体',
    local: '本地媒体',
    rtmp: 'RTMP',
    rtsp: 'RTSP',
    webrtc: 'WebRTC'
  }
  if (row.type === 'audio' && row.sourceKind) {
    return `音频/${ map[row.sourceKind] || row.sourceKind }`
  }
  if (row.type === 'audio') return '音频源'
  if (row.type === 'video' && row.sourceKind) {
    return `视频/${ map[row.sourceKind] || row.sourceKind }`
  }
  return row.type || '--'
}
</script>

<style lang="scss" scoped>
.project-config-dialog__body {
  padding: 8px 4px 16px;
}

.project-config-dialog__steps {
  margin-bottom: 20px;
}

.project-config-dialog__step {
  padding: 4px 2px 0;
}

.project-config-dialog__form {
  max-width: 680px;
}

.project-config-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 8px 4px;
}

.project-config-dialog__empty {
  padding: 24px;
  color: #6c7a93;
  background: #f5f7fb;
  border-radius: 12px;
}

.project-config-dialog__draft-tip {
  margin-bottom: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f0f3ff;
  color: #3a5ae0;
  font-size: 12px;
}

.project-config-dialog__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.project-config-dialog__toolbar-title {
  font-weight: 600;
  color: #1f2a44;
}

.project-config-dialog__table :deep(.el-table__row) {
  cursor: default;
}

.project-config-dialog__pagination {
  display: flex;
  justify-content: flex-end;
  padding: 12px 0 4px;
}

.project-config-dialog__editor {
  margin-top: 20px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid #e6eaf2;
  background: #f8f9fd;
}

.project-config-dialog__editor-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
}

.project-config-dialog__editor-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2a44;
}

.project-config-dialog__editor-subtitle {
  font-size: 12px;
  color: #6c7a93;
}

.project-config-dialog__editor-form {
  padding-top: 8px;
}

.project-config-dialog__section {
  padding-top: 8px;
}

.project-config-dialog__editor-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 12px;
}

.project-config-dialog__unit {
  margin-left: 8px;
  color: #6c7a93;
}

.data-source-name {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.data-source-type {
  font-size: 12px;
  color: #6c7a93;
}

.data-source-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  display: inline-block;
  background: #9aa3b2;
}

.status-dot--running {
  background: #2dbe87;
}

.status-dot--paused {
  background: #9aa3b2;
}

.status-dot--error {
  background: #e24a4a;
}

.project-config-dialog__upload {
  width: 100%;
}

.project-config-dialog__upload-tip {
  font-size: 12px;
  color: #6c7a93;
}

.project-config-dialog__upload-drag {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #1f2a44;
  padding: 12px 0;
}

.project-config-dialog__upload-icon {
  font-size: 24px;
  color: #3a5ae0;
}

.project-config-dialog__upload-result {
  margin-top: 6px;
  font-size: 12px;
  color: #3a5ae0;
}

.project-config-dialog__token-panel {
  margin-top: 16px;
  border-radius: 12px;
  border: 1px solid #e6eaf2;
  background: #fff;
  padding: 12px;
}

.project-config-dialog__token-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.project-config-dialog__token-title {
  font-weight: 600;
  color: #1f2a44;
}

.project-config-dialog__token-desc {
  font-size: 12px;
  color: #6c7a93;
}

.project-config-dialog__token-action {
  display: flex;
  align-items: center;
  gap: 8px;
}

.project-config-dialog__token-table :deep(.el-table__cell) {
  vertical-align: middle;
}

.project-config-dialog__token-pagination {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

.token-value {
  display: flex;
  align-items: center;
  gap: 6px;
}

.project-config-dialog__summary {
  border-radius: 14px;
  border: 1px solid #e6eaf2;
  background: #f8f9fd;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.project-config-dialog__summary-title {
  font-weight: 600;
  color: #1f2a44;
}

.project-config-dialog__summary-item {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.summary-label {
  color: #6c7a93;
  font-size: 12px;
}

.summary-value {
  color: #1f2a44;
  font-weight: 500;
}
</style>
