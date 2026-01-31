export type DateInput = Date | string | number

const defaultDateOptions: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
}

const defaultTimeOptions: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
}

function toDate(input: DateInput) {
  return input instanceof Date ? input : new Date(input)
}

export function formatDate(
  input: DateInput,
  locales: string | string[] = 'zh-CN',
  options: Intl.DateTimeFormatOptions = {}
) {
  return new Intl.DateTimeFormat(locales, {
    ...defaultDateOptions,
    ...options
  }).format(toDate(input))
}

export function formatTime(
  input: DateInput,
  locales: string | string[] = 'zh-CN',
  options: Intl.DateTimeFormatOptions = {}
) {
  return new Intl.DateTimeFormat(locales, {
    ...defaultTimeOptions,
    ...options
  }).format(toDate(input))
}

export function formatDateTime(
  input: DateInput,
  locales: string | string[] = 'zh-CN',
  options: Intl.DateTimeFormatOptions = {}
) {
  return new Intl.DateTimeFormat(locales, {
    ...defaultDateOptions,
    ...defaultTimeOptions,
    ...options
  }).format(toDate(input))
}

export function formatRelativeTime(
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  locales: string | string[] = 'zh-CN',
  options: Intl.RelativeTimeFormatOptions = {}
) {
  const formatter = new Intl.RelativeTimeFormat(locales, {
    numeric: 'auto',
    ...options
  })
  return formatter.format(value, unit)
}
