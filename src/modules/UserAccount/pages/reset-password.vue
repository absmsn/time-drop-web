<template>
  <div
    class="user-account-reset-password"
    :class="[
      'bgimage-images-logo-background-jpg',
      'bg-no-repeat bg-cover'
    ]"
  >
    <div class="user-account-nav">
      <div class="nav-left">
        <div
          class="nav-logo"
          :class="[
            'bgimage-images-i18n-svg',
            'bg-no-repeat bg-contain bg-center',
          ]"
        ></div>
        <div class="nav-circle"></div>
        <div class="nav-title">
          {{ _t('base.systemTitle') }}
        </div>
      </div>
      <div class="nav-right">
        <Translations />
      </div>
    </div>
    <div class="user-account-body">
      <UserAccountContainerLayout
        v-bind="configReset"
        :form-data="formData"
        @on-submit="onSubmit"
      >
        <template #titleIcon>
          <img
            src="@/assets/images/pinia.svg"
            alt=""
          >
        </template>
      </UserAccountContainerLayout>
    </div>
    <FooterCustom />
  </div>
</template>

<script lang="ts">
import { useI18n } from 'vue-i18n'

import UserAccountContainerLayout from '@/modules/UserAccount/components/ContainerLayout.vue'
import Translations from '@/locales/Translations.vue'

import { useUserAccountStore } from '@/modules/UserAccount/store'
import { ElMessage } from 'element-plus'

export default defineComponent({
  name: 'UserAccountResetPassword',
  components: {
    UserAccountContainerLayout,
    Translations
  },
  setup () {
    const { proxy } = useCurrentInstance()

    const userAccountStore = useUserAccountStore()
    const route = useRoute()
    const router = useRouter()

    const isLoading = ref(false)
    const inputErrorToken = ref('')
    const inputErrorPassword = ref('')
    const inputErrorConfirm = ref('')

    const formData = reactive({
      token: String(route.query.token || ''),
      newPassword: '',
      confirmPassword: ''
    })

    const localeInject = useI18n()
    const tokenLocked = computed(() => Boolean(route.query.token))

    const configReset = computed(() => {
      return {
        title: localeInject.t('login.resetTitle'),
        desc: localeInject.t('login.resetDesc'),
        actionList: [
          {
            attrs: {
              type: 'primary',
              loading: isLoading.value,
              size: 'large'
            },
            text: localeInject.t('login.resetNow'),
            on: {
              click (refForm: any) {
                onSubmit(refForm)
              }
            }
          },
          {
            attrs: {
              size: 'large'
            },
            text: localeInject.t('login.backToLogin'),
            on: {
              click () {
                router.push(`/${ route.params.locale || '' }/user/login`)
              }
            }
          }
        ],
        formConfig: [
          {
            attrs: {
              prop: 'token',
              error: inputErrorToken.value,
              rules () {
                return proxy.getRequiredRules({
                  trigger: 'change',
                  message: localeInject.t('login.plsToken')
                })
              }
            },
            label: localeInject.t('login.resetToken'),
            inputAttrs: {
              disabled: tokenLocked.value
            },
            placeholder: localeInject.t('login.plsToken')
          },
          {
            attrs: {
              prop: 'newPassword',
              error: inputErrorPassword.value,
              rules () {
                return [
                  proxy.getRequiredRules({
                    trigger: 'change',
                    message: localeInject.t('login.plspwd')
                  }),
                  proxy.getValidatorRules((rule: any, value: string, callback: any) => {
                    const hasLetter = /[A-Za-z]/.test(value)
                    const hasNumber = /\d/.test(value)
                    if (value.length < 8 || !hasLetter || !hasNumber) {
                      callback(new Error(localeInject.t('login.passwordRule')))
                    } else {
                      callback()
                    }
                  }, 'blur')
                ]
              }
            },
            type: 'password',
            label: localeInject.t('login.newPassword'),
            prefixIcon: h('span', {
              class: 'text-16px i-ri:lock-password-fill'
            }),
            placeholder: localeInject.t('login.newPasswordPlaceholder')
          },
          {
            attrs: {
              prop: 'confirmPassword',
              error: inputErrorConfirm.value,
              rules () {
                return [
                  proxy.getRequiredRules({
                    trigger: 'change',
                    message: localeInject.t('login.plsconfirm')
                  }),
                  proxy.getValidatorRules((rule: any, value: string, callback: any) => {
                    if (value !== formData.newPassword) {
                      callback(new Error(localeInject.t('login.passwordMismatch')))
                    } else {
                      callback()
                    }
                  }, 'blur')
                ]
              }
            },
            type: 'password',
            label: localeInject.t('login.confirmPwd'),
            prefixIcon: h('span', {
              class: 'text-16px i-ri:lock-password-fill'
            }),
            placeholder: localeInject.t('login.plsconfirm')
          }
        ]
      }
    })

    function setLoading (loading = false) {
      isLoading.value = loading
    }

    function onSubmit (refForm: any) {
      if (isLoading.value) return
      refForm.validate(async (valid: boolean) => {
        if (!valid) return
        inputErrorToken.value = ''
        inputErrorPassword.value = ''
        inputErrorConfirm.value = ''

        setLoading(true)
        const { error } = await userAccountStore.resetPassword({
          token: formData.token,
          newPassword: formData.newPassword
        })

        if (error) {
          setLoading(false)
          return
        }

        ElMessage({
          type: 'success',
          message: localeInject.t('login.resetSuccess')
        })
        router.push(`/${ route.params.locale || '' }/user/login`)
      })
    }

    return {
      isLoading,
      inputErrorToken,
      inputErrorPassword,
      inputErrorConfirm,
      formData,
      configReset,
      onSubmit
    }
  }
})
</script>

<style lang="scss" scoped>
.user-account-reset-password {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f0f2f5;

  .user-account-nav {
    display: flex;
    justify-content: space-between;
    color: #f0f2f5;
    padding: 0 16px;
    box-shadow: 0 -3px 8px 3px #727272;
    background-color: rgba(#8d8b89, 30%);

    .nav-left,
    .nav-right {
      display: flex;
      height: 48px;
      align-items: center;
    }

    .nav-logo {
      width: 32px;
      height: 32px;
      border-radius: 3px;
    }

    .nav-circle {
      width: 6px;
      height: 6px;
      margin: 0 10px;
      border-radius: 50%;
      background: #f0f2f5;
    }

    .nav-title {
      font-size: 18px;
      font-weight: 500;
      line-height: 25px;
    }
  }

  .user-account-body {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }
}

@media screen and (width <= 600px) {

  .user-account-container-layout {
    justify-content: center;

    .user-account-nav {
      left: 0;
      right: 0;
      margin: auto;
      justify-content: center;
    }
  }
}
</style>
