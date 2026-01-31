import 'virtual:uno.css'
import 'element-plus/theme-chalk/dark/css-vars.css'

import { setupRouter } from '@/router'
import { setupStore } from '@/store'
import { setupI18n } from '@/locales'
import { setupErrorHandlers } from '@/utils/error-handler'
import { useAppStoreWithOut } from '@/store/modules/app'
import { applyTheme } from '@/utils/theme'

import App from '@/App.vue'

import '@/assets/fonts'

import Mixin from '@/mixins'
import Widgets from '@/widgets'
import BaseComponents from '@/components/Base'

const app = createApp(App)

function setupPlugins() {
  app
    .use(Widgets)
    .use(BaseComponents)
    .mixin(Mixin)
}

async function setupApp() {
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_MSW !== 'false') {
    const { worker } = await import('@/mocks/browser')
    await worker.start({
      onUnhandledRequest: 'bypass',
      serviceWorker: {
        url: '/mockServiceWorker.js'
      }
    })
  }
  setupStore(app)
  const appStore = useAppStoreWithOut()
  appStore.hydrate()
  applyTheme(appStore.theme)
  watch(
    () => appStore.theme,
    (theme) => applyTheme(theme)
  )
  setupErrorHandlers(app)
  await setupI18n(app)
  await setupRouter(app)
  app.mount('#app')
}

setupPlugins()
setupApp()

export default app
