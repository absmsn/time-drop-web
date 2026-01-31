import { defineStore } from 'pinia'
import { store } from '@/store'
import { readJson, writeJson } from '@/store/utils/storage'

export type ThemeMode = 'light' | 'dark'
export type DrawerMode = 'fixed' | 'floating'
export type TimelineDirection = 'horizontal' | 'vertical'
export type CalendarLevel = 'day' | 'week' | 'month'

const STORAGE_KEY = 'app:settings'

export interface AppSettings {
  theme: ThemeMode
  drawerMode: DrawerMode
  timelineDirection: TimelineDirection
  calendarLevel: CalendarLevel
}

const defaultSettings: AppSettings = {
  theme: 'light',
  drawerMode: 'fixed',
  timelineDirection: 'horizontal',
  calendarLevel: 'day'
}

export const useAppStore = defineStore('App', {
  state: (): AppSettings => ({
    ...defaultSettings
  }),
  actions: {
    hydrate() {
      const cached = readJson<AppSettings>(STORAGE_KEY, defaultSettings)
      Object.assign(this, cached)
    },
    persist() {
      writeJson(STORAGE_KEY, {
        theme: this.theme,
        drawerMode: this.drawerMode,
        timelineDirection: this.timelineDirection,
        calendarLevel: this.calendarLevel
      })
    },
    setTheme(theme: ThemeMode) {
      this.theme = theme
      this.persist()
    },
    setDrawerMode(mode: DrawerMode) {
      this.drawerMode = mode
      this.persist()
    },
    setTimelineDirection(direction: TimelineDirection) {
      this.timelineDirection = direction
      this.persist()
    },
    setCalendarLevel(level: CalendarLevel) {
      this.calendarLevel = level
      this.persist()
    }
  }
})

export function useAppStoreWithOut() {
  return useAppStore(store)
}
