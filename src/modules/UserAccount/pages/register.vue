<template>
  <div
    class="user-account-register"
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
        v-bind="configRegister"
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
  name: 'UserAccountRegister',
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
    const inputErrorEmail = ref('')
    const inputErrorUsername = ref('')
    const inputErrorPassword = ref('')
    const inputErrorConfirm = ref('')

    const formData = reactive({
      email: '',
      username: '',
      password: '',
      confirmPassword: ''
    })

    const localeInject = useI18n()

    const passwordStrength = computed(() => {
      const value = formData.password || ''
      const hasLetter = /[A-Za-z]/.test(value)
      const hasNumber = /\d/.test(value)
      const longEnough = value.length >= 8
      if (!value) {
        return localeInject.t('login.passwordStrengthEmpty')
      }
      if (longEnough && hasLetter && hasNumber) {
        return localeInject.t('login.passwordStrengthStrong')
      }
      if (value.length >= 6 && (hasLetter || hasNumber)) {
        return localeInject.t('login.passwordStrengthMedium')
      }
      return localeInject.t('login.passwordStrengthWeak')
    })

    const configRegister = computed(() => {
      return {
        title: localeInject.t('login.signupTitle'),
        desc: localeInject.t('login.signupDesc'),
        actionList: [
          {
            attrs: {
              type: 'primary',
              loading: isLoading.value,
              size: 'large'
            },
            text: localeInject.t('login.signup'),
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
              prop: 'email',
              error: inputErrorEmail.value,
              rules () {
                return [
                  proxy.getRequiredRules({
                    trigger: 'change',
                    message: localeInject.t('login.plsemail')
                  }),
                  proxy.getValidatorRules('', 'blur', {
                    type: 'email',
                    message: localeInject.t('login.plscurrentemail')
                  })
                ]
              }
            },
            label: localeInject.t('login.email'),
            prefixIcon: h('span', {
              class: 'text-16px i-ic:baseline-mail-lock'
            }),
            placeholder: localeInject.t('login.plsemail')
          },
          {
            attrs: {
              prop: 'username',
              error: inputErrorUsername.value,
              rules () {
                return proxy.getRequiredRules({
                  trigger: 'change',
                  message: localeInject.t('login.plsusername')
                })
              }
            },
            label: localeInject.t('login.username'),
            prefixIcon: h('span', {
              class: 'text-16px i-ri:user-3-fill'
            }),
            placeholder: localeInject.t('login.plsusername')
          },
          {
            attrs: {
              prop: 'password',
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
            helper: passwordStrength.value,
            type: 'password',
            label: localeInject.t('login.pwd'),
            prefixIcon: h('span', {
              class: 'text-16px i-ri:lock-password-fill'
            }),
            placeholder: localeInject.t('login.plspwd')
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
                    if (value !== formData.password) {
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
        inputErrorEmail.value = ''
        inputErrorUsername.value = ''
        inputErrorPassword.value = ''
        inputErrorConfirm.value = ''

        setLoading(true)
        const { error } = await userAccountStore.register({
          email: formData.email,
          username: formData.username,
          password: formData.password
        })

        if (error) {
          setLoading(false)
          return
        }

        ElMessage({
          type: 'success',
          message: localeInject.t('login.signupSuccess')
        })
        router.push(`/${ route.params.locale || '' }/user/login`)
      })
    }

    return {
      isLoading,
      inputErrorEmail,
      inputErrorUsername,
      inputErrorPassword,
      inputErrorConfirm,
      formData,
      configRegister,
      onSubmit
    }
  }
})
</script>

<style lang="scss" scoped>
.user-account-register {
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
