import type { App } from 'vue'
import { createLogger, reportError } from '@/utils/logger'

export function setupErrorHandlers(app: App) {
  const logger = createLogger('error')

  app.config.errorHandler = (error, instance, info) => {
    logger.error('vue error', {
      extra: {
        info,
        error
      }
    })
    reportError(error, {
      extra: {
        info
      }
    })
  }

  if (typeof window === 'undefined') return

  window.addEventListener('error', (event) => {
    logger.error('window error', {
      extra: {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      }
    })
    reportError(event.error || event.message, {
      extra: {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      }
    })
  })

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('unhandled rejection', {
      extra: {
        reason: event.reason
      }
    })
    reportError(event.reason)
  })
}
