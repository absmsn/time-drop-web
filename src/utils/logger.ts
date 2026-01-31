export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  scope?: string
  extra?: Record<string, unknown>
}

const isDev = import.meta.env.DEV

export function createLogger(scope = 'app') {
  return {
    debug(message: string, context?: LogContext) {
      if (isDev) console.log(`[${ scope }] ${ message }`, context?.extra)
    },
    info(message: string, context?: LogContext) {
      if (isDev) console.log(`[${ scope }] ${ message }`, context?.extra)
    },
    warn(message: string, context?: LogContext) {
      console.warn(`[${ scope }] ${ message }`, context?.extra)
    },
    error(message: string, context?: LogContext) {
      console.error(`[${ scope }] ${ message }`, context?.extra)
    }
  }
}

export function reportError(error: unknown, context?: LogContext) {
  if (isDev) {
    console.error('[reportError]', error, context?.extra)

  }
  // TODO: integrate Sentry or another error tracking service here.
}
