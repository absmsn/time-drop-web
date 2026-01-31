import { describe, expect, test } from 'vitest'
import { formatDate, formatRelativeTime, formatTime } from '@/utils'

describe('format utilities', () => {
  test('formatDate uses locale and timezone', () => {
    const date = new Date(Date.UTC(2024, 0, 2, 3, 4, 5))
    const result = formatDate(date, 'en-CA', {
      timeZone: 'UTC'
    })
    expect(result).toBe('2024-01-02')
  })

  test('formatTime returns stable output in UTC', () => {
    const date = new Date(Date.UTC(2024, 0, 2, 3, 4, 5))
    const result = formatTime(date, 'en-GB', {
      timeZone: 'UTC',
      hour12: false
    })
    expect(result).toBe('03:04:05')
  })

  test('formatRelativeTime supports auto numeric output', () => {
    const result = formatRelativeTime(-1, 'day', 'en')
    expect(result).toBe('yesterday')
  })
})
