import { useUserAccountStore } from '@/modules/UserAccount/store'

import { allowlist } from '@/router/auth-list'
import { systemTitle } from '@/locales/data'

import NProgress from 'nprogress'
import type { Router } from 'vue-router'
import { changeLocale } from '@/locales/useLocale'
import { clearAuthTokens, getAccessToken } from '@/utils/auth'

NProgress.configure({
  showSpinner: false
})

export function createRouterGuards(router: Router) {
  router.beforeEach(async (to, from, next) => {
    const userAccountStore = useUserAccountStore()

    NProgress.start()

    document.title = `${ to.meta.title || '' } - ${ systemTitle }`

    console.log('😄😄😄 ', to)

    const currentRouteLocale = to.params.locale

    if (
      allowlist.find(
        name => to.name === name
      )
    ) {
      next()
      return
    }

    if (!getAccessToken()) {
      next(`/${ currentRouteLocale || userAccountStore.locale }/user/login`)
      return
    }

    // 获取用户信息
    if (userAccountStore.userInfo) {
      next()
      return
    }

    const { data, error } = await userAccountStore.getUserInfo()

    if (error) {
      clearAuthTokens()
      const _locale = changeLocale(
        currentRouteLocale || userAccountStore.locale
      )
      next(`/${ _locale }/user/login`)
      return
    }

    changeLocale(currentRouteLocale || data?.language || userAccountStore.locale)
    next()
  })

  router.afterEach((to) => {
    NProgress.done()
  })
}
