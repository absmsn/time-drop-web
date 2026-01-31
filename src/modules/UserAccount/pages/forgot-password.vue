<template>
  <div
    class="user-account-forgot-password"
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
        v-bind="configForgot"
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
  name: 'UserAccountForgotPassword',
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

    const formData = reactive({
      email: ''
    })

    const localeInject = useI18n()

    const configForgot = computed(() => {
      return {
        title: localeInject.t('login.forgotTitle'),
        desc: localeInject.t('login.forgotDesc'),
        actionList: [
          {
            attrs: {
              type: 'primary',
              loading: isLoading.value,
              size: 'large'
            },
            text: localeInject.t('login.sendReset'),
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
        setLoading(true)

        const { error } = await userAccountStore.forgotPassword({
          email: formData.email
        })

        if (error) {
          setLoading(false)
          return
        }

        ElMessage({
          type: 'success',
          message: localeInject.t('login.resetLinkSent')
        })
        router.push(`/${ route.params.locale || '' }/user/login`)
      })
    }

    return {
      isLoading,
      inputErrorEmail,
      formData,
      configForgot,
      onSubmit
    }
  }
})
</script>

<style lang="scss" scoped>
.user-account-forgot-password {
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
