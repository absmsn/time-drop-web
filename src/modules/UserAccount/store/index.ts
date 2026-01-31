import { defineStore } from 'pinia'
import { store } from '@/store'

import { sleep } from '@/utils/request'
import {
  changePassword,
  deactivateAccount,
  forgotPassword,
  getUserProfile,
  login,
  logout,
  register,
  resetPassword,
  updateChangeLanguage,
  updateProfile
} from '@/modules/UserAccount/api'
import { DEFAULT_LANG } from '@/locales/config'
import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponseData,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfile
} from '@/modules/UserAccount/types'
import { clearAuthTokens, setAuthTokens } from '@/utils/auth'

export interface IUserAccountState {
  locale: string
  demoList: any
  userInfo: UserProfile | null
}

export const useUserAccountStore = defineStore('UserAccount', {
  state: (): IUserAccountState => {
    return {
      locale: DEFAULT_LANG,
      demoList: {},
      userInfo: null
    }
  },
  getters: {
    // demoList: state => state.demoList
  },
  actions: {
    async GetModuleTestList (params) {
      // TODO: 模拟响应时间
      await sleep(1000)
      // TODO: 模拟 api
      // const result = await getDemoTestList(params)
      const result = {
        test: 'ok'
      }
      this.demoList = result
      return result
    },
    async updateChangeLanguage (params) {
      const result = await updateChangeLanguage(params)
      return this.filterResponse(result)
    },
    setLanguage (data) {
      this.locale = data.locale
    },
    async login (data: LoginRequest) {
      await sleep(100)
      const rememberMe = Boolean(data.rememberMe)
      const res = await login(data)
      return this.filterResponse<LoginResponseData>(res, ({ data }) => {
        if (data) {
          setAuthTokens(data.tokens, rememberMe)
          this.userInfo = data.user
          if (data.user.language) {
            this.locale = data.user.language
          }
        }
      })
    },
    async register (data: RegisterRequest) {
      const res = await register(data)
      return this.filterResponse(res)
    },
    async forgotPassword (data: ForgotPasswordRequest) {
      const res = await forgotPassword(data)
      return this.filterResponse(res)
    },
    async resetPassword (data: ResetPasswordRequest) {
      const res = await resetPassword(data)
      return this.filterResponse(res)
    },
    async logout () {
      const res = await logout()
      return this.filterResponse(res, () => {
        clearAuthTokens()
        this.userInfo = null
      })
    },
    async getUserInfo () {
      const res = await getUserProfile()
      await sleep(200)
      return this.filterResponse<UserProfile>(res, ({ data }) => {
        this.userInfo = data || null
      })
    },
    async updateProfile (data: UpdateProfileRequest) {
      const res = await updateProfile(data)
      return this.filterResponse(res, () => {
        this.userInfo = {
          ...(this.userInfo || {}),
          ...data
        } as UserProfile
      })
    },
    async changePassword (data: ChangePasswordRequest) {
      const res = await changePassword(data)
      return this.filterResponse(res)
    },
    async deactivateAccount () {
      const res = await deactivateAccount()
      return this.filterResponse(res)
    }
  }
})

// Need to be used outside the setup
export function useUserAccountStoreWithOut() {
  return useUserAccountStore(store)
}
