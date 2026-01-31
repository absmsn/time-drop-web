import { HttpResponse, http } from 'msw'

type MockUser = {
  id: string
  email: string
  username: string
  avatarUrl?: string | null
  language?: string | null
  createdAt: string
  lastLoginAt?: string | null
}

type MockDataSource = {
  id: string
  name: string
  type: string
  sourceKind?: string | null
  mediaKind?: string | null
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
  status: 'running' | 'paused' | 'error'
  isEnabled: boolean
  latestUpdatedAt?: string | null
  dataPointCount: number
  dataSizeBytes?: number | null
  lastErrorMessage?: string | null
  lastErrorAt?: string | null
}

type MockProject = {
  id: string
  name: string
  description?: string | null
  dataSources: MockDataSource[]
  latestPreview?: string | null
  latestUpdatedAt: string
  createdAt: string
  updatedAt: string
}

type MockTimelineEvent = {
  id: string
  projectId: string
  dataSourceId: string
  dataSourceName: string
  type: string
  title?: string | null
  summary?: string | null
  startAt: string
  endAt?: string | null
  isContinuous: boolean
  previewUrl?: string | null
  payload?: Record<string, unknown> | null
}

type MockTimelineAxisItem = {
  id: string
  name: string
  dataSourceId: string
  type: string
}

type MockTimelineAxis = {
  id: string
  name: string
  dataSourceIds: string[]
  isMerged: boolean
  items?: MockTimelineAxisItem[]
}

let mockPassword = 'Password123'
let mockUser: MockUser = {
  id: 'user-001',
  email: 'demo@timedrop.app',
  username: 'Demo User',
  avatarUrl: '',
  language: 'zh-hans',
  createdAt: new Date().toISOString(),
  lastLoginAt: null
}
let isDeactivated = false
let mockProjects: MockProject[] = [
  {
    id: 'prj-001',
    name: '城市夜行日志',
    description: '串联夜景视频、街道照片与地理轨迹，生成时间轴叙事。',
    dataSources: [
      {
        id: 'ds-001',
        name: '市区摄像头',
        type: 'video',
        sourceKind: 'rtsp',
        mediaKind: 'video',
        endpoint: 'rtsp://example.com/live',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 1200,
        dataSizeBytes: 128000000,
        samplingIntervalSec: 30
      },
      {
        id: 'ds-007',
        name: '街区拾音器',
        type: 'audio',
        sourceKind: 'stream',
        mediaKind: 'audio',
        endpoint: 'rtsp://example.com/audio',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 860,
        dataSizeBytes: 32000000,
        samplingIntervalSec: 20
      },
      {
        id: 'ds-002',
        name: '夜景照片',
        type: 'plugin',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 430,
        dataSizeBytes: 48000000,
        pluginType: 'photo',
        docUrl: 'https://docs.example.com/photo'
      },
      {
        id: 'ds-003',
        name: '城市轨迹',
        type: 'plugin',
        status: 'paused',
        isEnabled: false,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 90,
        dataSizeBytes: 3200000,
        pluginType: 'location',
        docUrl: 'https://docs.example.com/location'
      },
      {
        id: 'ds-008',
        name: '城市大屏仓库',
        type: 'git',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 180,
        dataSizeBytes: 18000000,
        platform: 'GitHub',
        repoUrl: 'https://github.com/example/city-dashboard',
        branch: 'main',
        authType: 'token',
        syncIntervalMin: 20
      },
      {
        id: 'ds-009',
        name: '执勤群聊',
        type: 'plugin',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 520,
        dataSizeBytes: 6200000,
        pluginType: 'chat',
        docUrl: 'https://docs.example.com/chat'
      },
      {
        id: 'ds-010',
        name: '巡逻浏览日志',
        type: 'plugin',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 64,
        dataSizeBytes: 320000,
        pluginType: 'browser',
        docUrl: 'https://docs.example.com/browser'
      },
      {
        id: 'ds-011',
        name: '未知来源',
        type: 'unknown',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 12,
        dataSizeBytes: 64000
      }
    ],
    latestPreview: 'AI 检测到 19:30 有异常人流聚集，已生成关键帧。',
    latestUpdatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prj-002',
    name: 'AI 研发周报',
    description: '聚合 Git 提交、会议纪要与聊天记录，输出迭代摘要。',
    dataSources: [
      {
        id: 'ds-004',
        name: '核心仓库',
        type: 'git',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 240,
        dataSizeBytes: 24000000,
        platform: 'GitHub',
        repoUrl: 'https://github.com/example/core',
        branch: 'main',
        authType: 'token',
        syncIntervalMin: 30
      },
      {
        id: 'ds-005',
        name: '研发群聊',
        type: 'plugin',
        status: 'running',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 980,
        dataSizeBytes: 5600000,
        pluginType: 'chat',
        docUrl: 'https://docs.example.com/chat'
      }
    ],
    latestPreview: '合并请求 #184 已被标记为高优先级，待确认发布窗口。',
    latestUpdatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'prj-003',
    name: '内容创作者助手',
    description: '跟踪直播与剪辑素材，自动生成素材清单和摘要。',
    dataSources: [
      {
        id: 'ds-006',
        name: '直播平台',
        type: 'video',
        sourceKind: 'stream',
        mediaKind: 'video',
        platform: 'YouTube',
        streamUrl: 'https://youtube.com/live/demo',
        status: 'error',
        isEnabled: true,
        latestUpdatedAt: new Date().toISOString(),
        dataPointCount: 320,
        dataSizeBytes: 86000000,
        lastErrorMessage: '无法连接直播源',
        lastErrorAt: new Date().toISOString(),
        samplingIntervalSec: 60
      }
    ],
    latestPreview: '最近一次直播的片段已生成 6 条可用亮点。',
    latestUpdatedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60 * 1000).toISOString()

const mockTimelineEvents: Record<string, MockTimelineEvent[]> = {
  'prj-001': [
    {
      id: 'evt-001',
      projectId: 'prj-001',
      dataSourceId: 'ds-001',
      dataSourceName: '市区摄像头',
      type: 'video',
      title: '夜间街区巡航',
      summary: '19:30 - 20:10 出现人群聚集，已标注为高峰片段。',
      startAt: minutesAgo(600),
      endAt: minutesAgo(540),
      isContinuous: true
    },
    {
      id: 'evt-001a',
      projectId: 'prj-001',
      dataSourceId: 'ds-007',
      dataSourceName: '街区拾音器',
      type: 'audio',
      title: '夜间环境声聚集',
      summary: '检测到 3 段高噪音片段，持续 8-12 分钟。',
      startAt: minutesAgo(560),
      endAt: minutesAgo(520),
      isContinuous: true
    },
    {
      id: 'evt-002',
      projectId: 'prj-001',
      dataSourceId: 'ds-002',
      dataSourceName: '夜景照片',
      type: 'photo',
      title: '灯光装置记录',
      summary: '自动抓拍 6 张街区灯光变换照片。',
      startAt: minutesAgo(520),
      isContinuous: false
    },
    {
      id: 'evt-003',
      projectId: 'prj-001',
      dataSourceId: 'ds-003',
      dataSourceName: '城市轨迹',
      type: 'location',
      title: '巡逻路径更新',
      summary: '轨迹点集中在城北广场，预计 15 分钟完成。',
      startAt: minutesAgo(480),
      endAt: minutesAgo(450),
      isContinuous: true
    },
    {
      id: 'evt-004',
      projectId: 'prj-001',
      dataSourceId: 'ds-008',
      dataSourceName: '城市大屏仓库',
      type: 'git',
      title: 'fix: 调整异常拥挤告警阈值',
      summary: '提交包含 3 个配置文件更新，降低误报率。',
      startAt: minutesAgo(430),
      isContinuous: false
    },
    {
      id: 'evt-005',
      projectId: 'prj-001',
      dataSourceId: 'ds-009',
      dataSourceName: '执勤群聊',
      type: 'chat',
      title: '夜巡调度讨论',
      summary: '确认 21:30 增派巡逻车 2 台。',
      startAt: minutesAgo(410),
      isContinuous: false
    },
    {
      id: 'evt-006',
      projectId: 'prj-001',
      dataSourceId: 'ds-010',
      dataSourceName: '巡逻浏览日志',
      type: 'browser',
      title: '城市应急预案查询',
      summary: '访问 3 个应急预案页面，停留 12 分钟。',
      startAt: minutesAgo(380),
      isContinuous: false
    },
    {
      id: 'evt-007',
      projectId: 'prj-001',
      dataSourceId: 'ds-011',
      dataSourceName: '未知来源',
      type: 'unknown',
      title: '未识别事件',
      summary: '来源未识别，等待进一步解析。',
      startAt: minutesAgo(350),
      isContinuous: false
    }
  ],
  'prj-002': [
    {
      id: 'evt-101',
      projectId: 'prj-002',
      dataSourceId: 'ds-004',
      dataSourceName: '核心仓库',
      type: 'git',
      title: 'feat: 新增模型评估指标',
      summary: '提交包含 5 个文件更新，涉及评估指标与报告模板。',
      startAt: minutesAgo(420),
      isContinuous: false
    },
    {
      id: 'evt-102',
      projectId: 'prj-002',
      dataSourceId: 'ds-005',
      dataSourceName: '研发群聊',
      type: 'chat',
      title: '发布窗口讨论',
      summary: '讨论 12:00 - 14:00 的发布窗口可行性与风险。',
      startAt: minutesAgo(390),
      isContinuous: false
    }
  ],
  'prj-003': [
    {
      id: 'evt-201',
      projectId: 'prj-003',
      dataSourceId: 'ds-006',
      dataSourceName: '直播平台',
      type: 'video',
      title: '直播高光剪辑',
      summary: '系统检测到 3 段高光片段，最长 6 分钟。',
      startAt: minutesAgo(360),
      endAt: minutesAgo(320),
      isContinuous: true
    }
  ]
}

const buildAxisItems = (project: MockProject, dataSourceIds: string[]) => {
  return dataSourceIds
    .map((id) => project.dataSources.find((source) => source.id === id))
    .filter((source): source is MockDataSource => Boolean(source))
    .map((source) => ({
      id: `axis-item-${ source.id }`,
      name: source.name,
      dataSourceId: source.id,
      type: source.type === 'plugin' ? (source.pluginType || 'unknown') : source.type
    }))
}

const mockTimelineAxes: Record<string, MockTimelineAxis[]> = {
  'prj-001': [
    {
      id: 'axis-merged-001',
      name: '街区态势',
      dataSourceIds: ['ds-001', 'ds-007', 'ds-003'],
      isMerged: true
    },
    {
      id: 'axis-single-002',
      name: '夜景照片',
      dataSourceIds: ['ds-002'],
      isMerged: false
    },
    {
      id: 'axis-merged-003',
      name: '调度记录',
      dataSourceIds: ['ds-008', 'ds-009', 'ds-010'],
      isMerged: true
    },
    {
      id: 'axis-single-004',
      name: '未知来源',
      dataSourceIds: ['ds-011'],
      isMerged: false
    }
  ]
}

type MockPluginToken = {
  id: string
  token?: string | null
  tokenMasked: string
  createdAt: string
  expiresAt?: string | null
  lastUsedAt?: string | null
}

const mockPluginTokens: Record<string, MockPluginToken[]> = {
  'ds-002': [
    {
      id: 'token-001',
      tokenMasked: 'tdp_****_photo',
      createdAt: new Date().toISOString(),
      expiresAt: null,
      lastUsedAt: null
    }
  ],
  'ds-003': [],
  'ds-005': []
}

function toSnakeCase(value: string) {
  return value.replace(/[A-Z]/g, (letter) => `_${ letter.toLowerCase() }`)
}

function readField(body: Record<string, any>, key: string) {
  if (!body) return undefined
  if (key in body) return body[key]
  const snakeKey = toSnakeCase(key)
  return body[snakeKey]
}

function readNestedField(body: Record<string, any> | undefined, key: string) {
  if (!body) return undefined
  if (key in body) return body[key]
  const snakeKey = toSnakeCase(key)
  return body[snakeKey]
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

function pickFlatFields(source: MockDataSource) {
  return flatFieldKeys.reduce<Record<string, any>>((acc, key) => {
    acc[key] = source[key] ?? null
    return acc
  }, {})
}

function normalizeIncomingDataSource(source: Record<string, any>, existing?: MockDataSource | null) {
  const type = readField(source, 'type') ?? existing?.type ?? 'video'
  const legacyConfig = readField(source, 'config') || source.config || null
  const legacyVideo = readField(source, 'video') || source.video || legacyConfig?.video || null
  const legacyGit = readField(source, 'git') || source.git || legacyConfig?.git || null
  const legacyPlugin = readField(source, 'plugin') || source.plugin || legacyConfig?.plugin || null
  const base = flatFieldKeys.reduce<Record<string, any>>((acc, key) => {
    acc[key] = null
    return acc
  }, {})

  if (type === 'git') {
    return {
      ...base,
      platform: readField(source, 'platform') ?? readNestedField(legacyGit, 'platform') ?? existing?.platform ?? null,
      repoUrl: readField(source, 'repoUrl') ?? readNestedField(legacyGit, 'repoUrl') ?? existing?.repoUrl ?? null,
      branch: readField(source, 'branch') ?? readNestedField(legacyGit, 'branch') ?? existing?.branch ?? null,
      authType: readField(source, 'authType') ?? readNestedField(legacyGit, 'authType') ?? existing?.authType ?? null,
      token: readField(source, 'token') ?? readNestedField(legacyGit, 'token') ?? existing?.token ?? null,
      sshKey: readField(source, 'sshKey') ?? readNestedField(legacyGit, 'sshKey') ?? existing?.sshKey ?? null,
      syncIntervalMin: readField(source, 'syncIntervalMin') ?? readNestedField(legacyGit, 'syncIntervalMin') ?? existing?.syncIntervalMin ?? null
    }
  }
  if (type === 'plugin') {
    return {
      ...base,
      pluginType: readField(source, 'pluginType') ?? readNestedField(legacyPlugin, 'pluginType') ?? existing?.pluginType ?? null,
      docUrl: readField(source, 'docUrl') ?? readNestedField(legacyPlugin, 'docUrl') ?? existing?.docUrl ?? null
    }
  }
  const auth = legacyVideo?.auth || legacyVideo || null
  return {
    ...base,
    sourceKind: readField(source, 'sourceKind') ?? readNestedField(legacyVideo, 'sourceKind') ?? existing?.sourceKind ?? null,
    mediaKind: readField(source, 'mediaKind') ?? readNestedField(legacyVideo, 'mediaKind') ?? existing?.mediaKind ?? (type === 'audio' ? 'audio' : 'video'),
    platform: readField(source, 'platform') ?? readNestedField(legacyVideo, 'platform') ?? existing?.platform ?? null,
    streamUrl: readField(source, 'streamUrl') ?? readNestedField(legacyVideo, 'streamUrl') ?? existing?.streamUrl ?? null,
    fileKey: readField(source, 'fileKey') ?? readNestedField(legacyVideo, 'fileKey') ?? existing?.fileKey ?? null,
    endpoint: readField(source, 'endpoint') ?? readNestedField(legacyVideo, 'endpoint') ?? existing?.endpoint ?? null,
    authType: readField(source, 'authType') ?? readNestedField(auth, 'authType') ?? existing?.authType ?? null,
    apiKey: readField(source, 'apiKey') ?? readNestedField(auth, 'apiKey') ?? existing?.apiKey ?? null,
    oauthToken: readField(source, 'oauthToken') ?? readNestedField(auth, 'oauthToken') ?? existing?.oauthToken ?? null,
    username: readField(source, 'username') ?? readNestedField(auth, 'username') ?? existing?.username ?? null,
    password: readField(source, 'password') ?? readNestedField(auth, 'password') ?? existing?.password ?? null,
    token: readField(source, 'token') ?? readNestedField(auth, 'token') ?? existing?.token ?? null,
    samplingIntervalSec: readField(source, 'samplingIntervalSec') ?? readNestedField(legacyVideo, 'samplingIntervalSec') ?? existing?.samplingIntervalSec ?? null
  }
}

function ok<T>(data: T, msg = 'OK') {
  return HttpResponse.json({
    error: 0,
    msg,
    data
  }, {
    status: 200
  })
}

function fail(msg: string, error = 1001, status = 200) {
  return HttpResponse.json({
    error,
    msg,
    data: null
  }, {
    status
  })
}

function getProjectIdFromUrl(url: string) {
  const pathname = new URL(url).pathname
  const segments = pathname.split('/').filter(Boolean)
  const index = segments.indexOf('projects')
  if (index === -1 || index >= segments.length - 1) {
    return ''
  }
  return segments[index + 1]
}

function findDataSourceById(dataSourceId: string) {
  for (const project of mockProjects) {
    const dataSource = project.dataSources.find((item) => item.id === dataSourceId)
    if (dataSource) {
      return {
        project,
        dataSource
      }
    }
  }
  return null
}

function toProjectSummary(project: MockProject) {
  return {
    id: project.id,
    name: project.name,
    description: project.description ?? null,
    dataSourceCount: project.dataSources.length,
    dataSources: project.dataSources.map((source) => ({
      id: source.id,
      name: source.name,
      type: source.type,
      sourceKind: source.sourceKind ?? null,
      status: source.status,
      isEnabled: source.isEnabled,
      latestUpdatedAt: source.latestUpdatedAt ?? null,
      dataPointCount: source.dataPointCount ?? null,
      dataSizeBytes: source.dataSizeBytes ?? null,
      lastErrorMessage: source.lastErrorMessage ?? null
    })),
    latestPreview: project.latestPreview ?? null,
    latestUpdatedAt: project.latestUpdatedAt,
    createdAt: project.createdAt
  }
}

function toProjectDetail(project: MockProject) {
  return {
    id: project.id,
    name: project.name,
    description: project.description ?? null,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    dataSources: project.dataSources.map((source) => ({
      id: source.id,
      name: source.name,
      type: source.type,
      ...pickFlatFields(source),
      status: source.status,
      isEnabled: source.isEnabled,
      latestUpdatedAt: source.latestUpdatedAt ?? null,
      dataPointCount: source.dataPointCount,
      dataSizeBytes: source.dataSizeBytes ?? null,
      lastErrorMessage: source.lastErrorMessage ?? null,
      lastErrorAt: source.lastErrorAt ?? null
    }))
  }
}

function toDataSourceSummary(source: MockDataSource) {
  return {
    id: source.id,
    name: source.name,
    type: source.type,
    sourceKind: source.sourceKind ?? null,
    status: source.status,
    isEnabled: source.isEnabled,
    latestUpdatedAt: source.latestUpdatedAt ?? null,
    dataPointCount: source.dataPointCount ?? null,
    dataSizeBytes: source.dataSizeBytes ?? null,
    lastErrorMessage: source.lastErrorMessage ?? null
  }
}

function toDataSourceDetail(source: MockDataSource) {
  return {
    ...toDataSourceSummary(source),
    lastErrorAt: source.lastErrorAt ?? null
  }
}

export const handlers = [
  http.get('/api/health', () => {
    return HttpResponse.json({
      status: 'ok'
    }, {
      status: 200
    })
  }),
  http.post(/\/auth\/login$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (isDeactivated) {
      return fail('Account deactivated.')
    }
    if (!readField(body, 'email') || !readField(body, 'password')) {
      return fail('Email and password required.')
    }
    if (readField(body, 'password') !== mockPassword) {
      return fail('Invalid password.')
    }
    mockUser = {
      ...mockUser,
      email: readField(body, 'email'),
      lastLoginAt: new Date().toISOString()
    }
    return ok({
      tokens: {
        accessToken: `access-${ Date.now() }`,
        refreshToken: `refresh-${ Date.now() }`,
        expiresIn: 3600
      },
      user: mockUser
    })
  }),
  http.post(/\/auth\/register$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!readField(body, 'email') || !readField(body, 'username') || !readField(body, 'password')) {
      return fail('Missing registration fields.')
    }
    mockUser = {
      ...mockUser,
      email: readField(body, 'email'),
      username: readField(body, 'username')
    }
    mockPassword = readField(body, 'password')
    return ok(null, 'Registered. Please verify email.')
  }),
  http.post(/\/auth\/verify-email$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!body?.token) {
      return fail('Token required.')
    }
    return ok(null, 'Email verified.')
  }),
  http.post(/\/auth\/forgot-password$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!readField(body, 'email')) {
      return fail('Email required.')
    }
    return ok(null, 'Reset link sent.')
  }),
  http.post(/\/auth\/reset-password$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!readField(body, 'token') || !readField(body, 'newPassword')) {
      return fail('Token and new password required.')
    }
    mockPassword = readField(body, 'newPassword')
    return ok(null, 'Password reset.')
  }),
  http.post(/\/auth\/refresh$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!readField(body, 'refreshToken')) {
      return fail('Refresh token required.')
    }
    return ok({
      accessToken: `access-${ Date.now() }`,
      refreshToken: `refresh-${ Date.now() }`,
      expiresIn: 3600
    })
  }),
  http.post(/\/auth\/logout$/, () => {
    return ok(null, 'Logged out.')
  }),
  http.get(/\/user\/profile$/, () => {
    if (isDeactivated) {
      return fail('Account deactivated.', 401)
    }
    return ok(mockUser)
  }),
  http.put(/\/user\/profile$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    mockUser = {
      ...mockUser,
      ...body,
      username: readField(body, 'username') ?? mockUser.username,
      email: readField(body, 'email') ?? mockUser.email,
      avatarUrl: readField(body, 'avatarUrl') ?? mockUser.avatarUrl
    }
    return ok(null, 'Profile updated.')
  }),
  http.put(/\/user\/password$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (!readField(body, 'oldPassword') || !readField(body, 'newPassword')) {
      return fail('Old and new password required.')
    }
    if (readField(body, 'oldPassword') !== mockPassword) {
      return fail('Old password incorrect.')
    }
    mockPassword = readField(body, 'newPassword')
    return ok(null, 'Password updated.')
  }),
  http.post(/\/user\/deactivate$/, () => {
    isDeactivated = true
    return ok(null, 'Account deactivated.')
  }),
  http.post(/\/acl\/changelanguage$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    if (body?.language) {
      mockUser = {
        ...mockUser,
        language: body.language
      }
    }
    return ok(null, 'Language updated.')
  }),
  http.get(/\/projects(\?.*)?$/, ({ request }) => {
    const url = new URL(request.url)
    const kw = (url.searchParams.get('kw') || '').toLowerCase()
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = Number(url.searchParams.get('page_size') || url.searchParams.get('pageSize') || 12)
    const filtered = mockProjects.filter((project) => {
      if (!kw) return true
      return project.name.toLowerCase().includes(kw) || (project.description || '').toLowerCase().includes(kw)
    })
    const total = filtered.length
    const start = (page - 1) * pageSize
    const items = filtered.slice(start, start + pageSize).map(toProjectSummary)
    return ok({
      items,
      total,
      page,
      pageSize
    })
  }),
  http.post(/\/projects$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    const name = readField(body, 'name')
    if (!name) {
      return fail('Project name required.')
    }
    const incomingSources = readField(body, 'dataSources') || []
    const now = new Date().toISOString()
    const project: MockProject = {
      id: `prj-${ Date.now() }`,
      name,
      description: readField(body, 'description') ?? null,
      dataSources: Array.isArray(incomingSources)
        ? incomingSources.map((source: any) => {
          const normalized = normalizeIncomingDataSource(source)
          return {
            id: `ds-${ Date.now() }-${ Math.random().toString(36).slice(2, 6) }`,
            name: readField(source, 'name') || '未命名数据源',
            type: readField(source, 'type') || 'video',
            ...normalized,
            status: readField(source, 'isEnabled') === false ? 'paused' : 'running',
            isEnabled: readField(source, 'isEnabled') !== false,
            latestUpdatedAt: now,
            dataPointCount: 0,
            dataSizeBytes: 0
          }
        })
        : [],
      latestPreview: null,
      latestUpdatedAt: now,
      createdAt: now,
      updatedAt: now
    }
    mockProjects = [project, ...mockProjects]
    return ok(toProjectDetail(project))
  }),
  http.get(/\/projects\/[^/]+$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    return ok(toProjectDetail(project))
  }),
  http.put(/\/projects\/[^/]+$/, async ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const body = await request.json().catch(() => ({}))
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    project.name = readField(body, 'name') ?? project.name
    project.description = readField(body, 'description') ?? project.description
    const incomingSources = readField(body, 'dataSources')
    if (Array.isArray(incomingSources)) {
      const now = new Date().toISOString()
      const nextSources = incomingSources.map((source) => {
        const sourceId = readField(source, 'id')
        const existing = sourceId
          ? project.dataSources.find((item) => item.id === sourceId)
          : null
        const normalized = normalizeIncomingDataSource(source, existing)
        const isEnabled = readField(source, 'isEnabled')
        const resolvedEnabled = typeof isEnabled === 'boolean' ? isEnabled : existing?.isEnabled ?? true
        return {
          id: existing?.id || sourceId || `ds-${ Date.now() }-${ Math.random().toString(36).slice(2, 6) }`,
          name: readField(source, 'name') ?? existing?.name ?? '未命名数据源',
          type: readField(source, 'type') ?? existing?.type ?? 'video',
          ...normalized,
          status: resolvedEnabled ? 'running' : 'paused',
          isEnabled: resolvedEnabled,
          latestUpdatedAt: now,
          dataPointCount: existing?.dataPointCount ?? 0,
          dataSizeBytes: existing?.dataSizeBytes ?? 0
        }
      })
      project.dataSources = nextSources
    }
    project.updatedAt = new Date().toISOString()
    return ok(null, 'Project updated.')
  }),
  http.delete(/\/projects\/[^/]+$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    mockProjects = mockProjects.filter((item) => item.id !== projectId)
    return ok(null, 'Project deleted.')
  }),
  http.get(/\/projects\/[^/]+\/data-sources(\?.*)?$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = Number(url.searchParams.get('page_size') || url.searchParams.get('pageSize') || 5)
    const total = project.dataSources.length
    const start = (page - 1) * pageSize
    const items = project.dataSources.slice(start, start + pageSize).map(toDataSourceSummary)
    return ok({
      items,
      total,
      page,
      pageSize
    })
  }),
  http.post(/\/projects\/[^/]+\/data-sources$/, async ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const body = await request.json().catch(() => ({}))
    const type = readField(body, 'type') || 'video'
    const normalized = normalizeIncomingDataSource(body)
    const resolvedEnabled = Boolean(readField(body, 'isEnabled') ?? true)
    const dataSource: MockDataSource = {
      id: `ds-${ Date.now() }`,
      name: readField(body, 'name') || '未命名数据源',
      type,
      ...normalized,
      status: resolvedEnabled ? 'running' : 'paused',
      isEnabled: resolvedEnabled,
      latestUpdatedAt: new Date().toISOString(),
      dataPointCount: 0,
      dataSizeBytes: 0
    }
    project.dataSources.unshift(dataSource)
    return ok(toDataSourceDetail(dataSource))
  }),
  http.get(/\/data-sources\/[^/]+$/, ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 1]
    const entry = findDataSourceById(dataSourceId)
    if (!entry) {
      return fail('Data source not found.', 404)
    }
    return ok(toDataSourceDetail(entry.dataSource))
  }),
  http.put(/\/data-sources\/[^/]+$/, async ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 1]
    const entry = findDataSourceById(dataSourceId)
    if (!entry) {
      return fail('Data source not found.', 404)
    }
    const body = await request.json().catch(() => ({}))
    entry.dataSource.name = readField(body, 'name') ?? entry.dataSource.name
    const enabledValue = readField(body, 'isEnabled')
    if (typeof enabledValue === 'boolean') {
      entry.dataSource.isEnabled = enabledValue
      entry.dataSource.status = enabledValue ? 'running' : 'paused'
    }
    const normalized = normalizeIncomingDataSource(body, entry.dataSource)
    flatFieldKeys.forEach((key) => {
      entry.dataSource[key] = normalized[key]
    })
    entry.dataSource.latestUpdatedAt = new Date().toISOString()
    return ok(toDataSourceDetail(entry.dataSource))
  }),
  http.delete(/\/data-sources\/[^/]+$/, ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 1]
    const entry = findDataSourceById(dataSourceId)
    if (!entry) {
      return fail('Data source not found.', 404)
    }
    entry.project.dataSources = entry.project.dataSources.filter((item) => item.id !== dataSourceId)
    return ok(null, 'Data source deleted.')
  }),
  http.patch(/\/data-sources\/[^/]+\/enable$/, async ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 2]
    const entry = findDataSourceById(dataSourceId)
    if (!entry) {
      return fail('Data source not found.', 404)
    }
    const body = await request.json().catch(() => ({}))
    entry.dataSource.isEnabled = Boolean(readField(body, 'isEnabled'))
    entry.dataSource.status = entry.dataSource.isEnabled ? 'running' : 'paused'
    entry.dataSource.latestUpdatedAt = new Date().toISOString()
    return ok(toDataSourceDetail(entry.dataSource))
  }),
  http.post(/\/data-sources\/test-connection$/, async () => {
    return ok({
      status: 'ok',
      msg: '连接成功'
    })
  }),
  http.get(/\/data-sources\/[^/]+\/tokens(\?.*)?$/, ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 2]
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') || 1)
    const pageSize = Number(url.searchParams.get('page_size') || url.searchParams.get('pageSize') || 5)
    const tokens = mockPluginTokens[dataSourceId] || []
    const total = tokens.length
    const start = (page - 1) * pageSize
    const items = tokens.slice(start, start + pageSize)
    return ok({
      items,
      total,
      page,
      pageSize
    })
  }),
  http.post(/\/data-sources\/[^/]+\/tokens$/, async ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 2]
    const body = await request.json().catch(() => ({}))
    const expiresInDays = readField(body, 'expiresInDays')
    const now = new Date()
    const expiresAt = expiresInDays ? new Date(now.getTime() + Number(expiresInDays) * 24 * 60 * 60 * 1000) : null
    const tokenValue = `tdp_${ Date.now() }`
    const token: MockPluginToken = {
      id: `token-${ Date.now() }`,
      token: tokenValue,
      tokenMasked: `${ tokenValue.slice(0, 6) }****`,
      createdAt: now.toISOString(),
      expiresAt: expiresAt ? expiresAt.toISOString() : null,
      lastUsedAt: null
    }
    if (!mockPluginTokens[dataSourceId]) {
      mockPluginTokens[dataSourceId] = []
    }
    mockPluginTokens[dataSourceId].unshift(token)
    return ok(token)
  }),
  http.delete(/\/data-sources\/[^/]+\/tokens\/[^/]+$/, ({ request }) => {
    const segments = new URL(request.url).pathname.split('/').filter(Boolean)
    const dataSourceId = segments[segments.length - 3]
    const tokenId = segments[segments.length - 1]
    if (!mockPluginTokens[dataSourceId]) {
      return ok(null)
    }
    mockPluginTokens[dataSourceId] = mockPluginTokens[dataSourceId].filter((item) => item.id !== tokenId)
    return ok(null)
  }),
  http.get(/\/projects\/[^/]+\/timeline\/axes$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const baseAxes = mockTimelineAxes[projectId] || project.dataSources.map((source) => ({
      id: `axis-${ source.id }`,
      name: source.name,
      dataSourceIds: [source.id],
      isMerged: false
    }))
    const axes = baseAxes.map((axis) => ({
      ...axis,
      items: buildAxisItems(project, axis.dataSourceIds)
    }))
    return ok({
      axes
    })
  }),
  http.put(/\/projects\/[^/]+\/timeline\/axes$/, async ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const body = await request.json().catch(() => ({}))
    const axes = Array.isArray(readField(body, 'axes')) ? readField(body, 'axes') : []
    mockTimelineAxes[projectId] = axes.map((axis, index) => ({
      id: String(readField(axis, 'id') || `axis-${ projectId }-${ index }`),
      name: String(readField(axis, 'name') || '未命名轴'),
      dataSourceIds: Array.isArray(readField(axis, 'dataSourceIds')) ? readField(axis, 'dataSourceIds') : [],
      isMerged: Boolean(readField(axis, 'isMerged'))
    }))
    const nextAxes = mockTimelineAxes[projectId].map((axis) => ({
      ...axis,
      items: buildAxisItems(project, axis.dataSourceIds)
    }))
    return ok({
      axes: nextAxes
    })
  }),
  http.get(/\/projects\/[^/]+\/timeline\/events(\?.*)?$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const url = new URL(request.url)
    const startAt = url.searchParams.get('startAt')
    const endAt = url.searchParams.get('endAt')
    const axisMode = url.searchParams.get('axisMode') || 'split'
    const now = new Date()
    const defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime()
    const defaultEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime()
    const rangeStart = startAt ? new Date(startAt).getTime() : defaultStart
    const rangeEnd = endAt ? new Date(endAt).getTime() : defaultEnd
    const events = (mockTimelineEvents[projectId] || []).filter((event) => {
      const eventStart = new Date(event.startAt).getTime()
      const eventEnd = event.endAt ? new Date(event.endAt).getTime() : eventStart
      return eventEnd >= rangeStart && eventStart <= rangeEnd
    })
    const baseAxes = mockTimelineAxes[projectId] || (axisMode === 'merged'
      ? [{
        id: `axis-${ projectId }`,
        name: '合并轴',
        dataSourceIds: project.dataSources.map((source) => source.id),
        isMerged: true
      }]
      : project.dataSources.map((source) => ({
        id: `axis-${ source.id }`,
        name: source.name,
        dataSourceIds: [source.id],
        isMerged: false
      })))
    const axes = baseAxes.map((axis) => ({
      ...axis,
      items: buildAxisItems(project, axis.dataSourceIds)
    }))
    return ok({
      range: {
        startAt: new Date(rangeStart).toISOString(),
        endAt: new Date(rangeEnd).toISOString()
      },
      axes,
      events
    })
  }),
  http.post(/\/projects\/[^/]+\/timeline\/search$/, async ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const body = await request.json().catch(() => ({}))
    const query = String(readField(body, 'query') || '').toLowerCase()
    const limit = Number(readField(body, 'limit') || 20)
    const events = mockTimelineEvents[projectId] || []
    const matched = query
      ? events.filter((event) => {
        const text = `${ event.title || '' } ${ event.summary || '' } ${ event.dataSourceName || '' }`.toLowerCase()
        return text.includes(query)
      })
      : []
    return ok({
      total: matched.length,
      items: matched.slice(0, limit).map((event) => ({
        eventId: event.id,
        dataSourceId: event.dataSourceId,
        dataSourceName: event.dataSourceName,
        type: event.type,
        snippet: event.summary || event.title || event.dataSourceName,
        timestamp: event.startAt
      }))
    })
  }),
  http.get(/\/projects\/[^/]+\/notifications(\?.*)?$/, ({ request }) => {
    const projectId = getProjectIdFromUrl(request.url)
    const project = mockProjects.find((item) => item.id === projectId)
    if (!project) {
      return fail('Project not found.', 404)
    }
    const items = [
      {
        id: `notice-${ projectId }-001`,
        title: '摘要生成完成：夜间街区巡航',
        createdAt: minutesAgo(180),
        isRead: false
      },
      {
        id: `notice-${ projectId }-002`,
        title: '数据源连接异常：直播平台',
        createdAt: minutesAgo(320),
        isRead: true
      }
    ]
    return ok({
      unreadCount: items.filter((item) => !item.isRead).length,
      items
    })
  }),
  http.post(/\/uploads\/sign$/, async ({ request }) => {
    const body = await request.json().catch(() => ({}))
    const fileName = readField(body, 'fileName') || 'file.dat'
    const fileKey = `file-${ Date.now() }-${ fileName }`
    return ok({
      uploadUrl: `/uploads/mock/${ fileKey }`,
      fileKey,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      headers: {
        'x-mock-upload': 'true'
      }
    })
  }),
  http.put(/\/uploads\/mock\/.+$/, () => {
    return HttpResponse.json({}, {
      status: 200
    })
  })
]
