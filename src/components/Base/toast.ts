import { ElMessage } from 'element-plus'
import type { MessageParams } from 'element-plus'

type ToastOptions = MessageParams

export function showToast(options: ToastOptions) {
  return ElMessage(options)
}

export const toast = {
  success(message: ToastOptions['message'], options: ToastOptions = {}) {
    return ElMessage({
      ...options,
      message,
      type: 'success'
    })
  },
  warning(message: ToastOptions['message'], options: ToastOptions = {}) {
    return ElMessage({
      ...options,
      message,
      type: 'warning'
    })
  },
  error(message: ToastOptions['message'], options: ToastOptions = {}) {
    return ElMessage({
      ...options,
      message,
      type: 'error'
    })
  },
  info(message: ToastOptions['message'], options: ToastOptions = {}) {
    return ElMessage({
      ...options,
      message,
      type: 'info'
    })
  }
}
