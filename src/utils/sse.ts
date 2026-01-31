import { getAccessToken } from '@/utils/auth'

export type SseMessageHandler<T = unknown> = (data: T, event: MessageEvent) => void

export interface SseClientOptions<T = unknown> {
  withCredentials?: boolean
  maxRetryDelayMs?: number
  initialRetryDelayMs?: number
  pollIntervalMs?: number
  poller?: () => Promise<void> | void
  parser?: (raw: string) => T
}

const defaultParser = <T>(raw: string): T => {
  try {
    return JSON.parse(raw) as T
  } catch (error) {
    return raw as T
  }
}

export class SseClient<T = unknown> {
  private url: string
  private options: SseClientOptions<T>
  private source: EventSource | null = null
  private reconnectTimer: number | null = null
  private pollTimer: number | null = null
  private retryAttempt = 0
  private closedByUser = false
  private handlers = new Map<string, Set<SseMessageHandler<T>>>()

  constructor(url: string, options: SseClientOptions<T> = {}) {
    this.url = url
    this.options = options
  }

  connect() {
    if (this.source) return
    this.closedByUser = false
    this.createSource()
  }

  disconnect() {
    this.closedByUser = true
    this.clearReconnect()
    this.stopPolling()
    this.closeSource()
  }

  subscribe(eventName: string, handler: SseMessageHandler<T>) {
    if (!this.handlers.has(eventName)) {
      this.handlers.set(eventName, new Set())
      if (this.source) {
        this.source.addEventListener(eventName, (event) => {
          this.emit(eventName, event as MessageEvent)
        })
      }
    }
    this.handlers.get(eventName)!.add(handler)

    return () => this.unsubscribe(eventName, handler)
  }

  unsubscribe(eventName: string, handler: SseMessageHandler<T>) {
    const set = this.handlers.get(eventName)
    if (!set) return
    set.delete(handler)
  }

  private createSource() {
    const { withCredentials } = this.options
    const token = getAccessToken()
    const urlObj = new URL(this.url, window.location.origin)
    if (token) {
      urlObj.searchParams.set('token', token)
    }

    this.source = new EventSource(urlObj.toString(), {
      withCredentials
    })

    this.source.onopen = () => {
      this.retryAttempt = 0
      this.stopPolling()
    }

    this.source.onmessage = (event) => {
      this.emit('message', event)
    }

    this.source.onerror = () => {
      if (this.closedByUser) return
      this.closeSource()
      this.scheduleReconnect()
      this.startPolling()
    }

    for (const eventName of this.handlers.keys()) {
      this.source.addEventListener(eventName, (event) => {
        this.emit(eventName, event as MessageEvent)
      })
    }
  }

  private emit(eventName: string, event: MessageEvent) {
    const parser = this.options.parser || defaultParser
    const payload = parser(event.data)
    const handlers = this.handlers.get(eventName)
    if (!handlers) return
    handlers.forEach((handler) => handler(payload, event))
  }

  private scheduleReconnect() {
    this.clearReconnect()
    const base = this.options.initialRetryDelayMs ?? 1000
    const max = this.options.maxRetryDelayMs ?? 30000
    const delay = Math.min(base * 2 ** this.retryAttempt, max)
    this.retryAttempt += 1
    this.reconnectTimer = window.setTimeout(() => {
      if (!this.closedByUser) {
        this.createSource()
      }
    }, delay)
  }

  private clearReconnect() {
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
  }

  private closeSource() {
    if (this.source) {
      this.source.close()
      this.source = null
    }
  }

  private startPolling() {
    const { poller, pollIntervalMs } = this.options
    if (!poller || this.pollTimer) return
    const interval = pollIntervalMs ?? 5000
    this.pollTimer = window.setInterval(() => {
      poller()
    }, interval)
  }

  private stopPolling() {
    if (this.pollTimer) {
      window.clearInterval(this.pollTimer)
      this.pollTimer = null
    }
  }
}
