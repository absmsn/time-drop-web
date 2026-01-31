export type TimelineDirection = 'horizontal' | 'vertical'
export type CalendarLevel = 'day' | 'week' | 'month'

export type TimelineAxisItem = {
  id: string
  name: string
  dataSourceId: string
  type: string
}

export type TimelineAxis = {
  id: string
  name: string
  dataSourceIds: string[]
  isMerged: boolean
  items?: TimelineAxisItem[]
}

export type TimelineEvent = {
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

export type TimelineRange = {
  startAt: string
  endAt: string
}

export type SearchResultItem = {
  eventId: string
  dataSourceId: string
  dataSourceName: string
  type: string
  snippet: string
  timestamp: string
}

export type NotificationItem = {
  id: string
  title: string
  createdAt: string
  isRead: boolean
}

export type PreviewCard = {
  id: string
  title: string
  time: string
  summary: string
  typeLabel: string
  isPinned: boolean
}
