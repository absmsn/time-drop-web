<template>
  <div class="user-account-setting">
    <div class="setting-card">
      <div class="setting-card__title">
        {{ t('account.profileTitle') }}
      </div>
      <el-form
        ref="profileFormRef"
        :model="profileForm"
        label-position="top"
        hide-required-asterisk
      >
        <el-form-item
          :label="t('account.username')"
          prop="username"
          :rules="[
            getRequiredRules({
              trigger: 'change',
              message: t('account.usernameRequired')
            })
          ]"
        >
          <el-input
            v-model="profileForm.username"
            :placeholder="t('account.usernamePlaceholder')"
          />
        </el-form-item>
        <el-form-item
          :label="t('account.email')"
          prop="email"
          :rules="[
            getRequiredRules({
              trigger: 'change',
              message: t('account.emailRequired')
            }),
            getValidatorRules('', 'blur', {
              type: 'email',
              message: t('account.emailInvalid')
            })
          ]"
        >
          <el-input
            v-model="profileForm.email"
            :placeholder="t('account.emailPlaceholder')"
          />
        </el-form-item>
        <el-form-item
          :label="t('account.avatarUrl')"
          prop="avatarUrl"
        >
          <el-input
            v-model="profileForm.avatarUrl"
            :placeholder="t('account.avatarPlaceholder')"
          />
        </el-form-item>
        <div class="setting-card__actions">
          <el-button
            type="primary"
            :loading="profileLoading"
            @click="handleSaveProfile"
          >
            {{ t('account.saveProfile') }}
          </el-button>
        </div>
      </el-form>
    </div>

    <div class="setting-card">
      <div class="setting-card__title">
        {{ t('account.passwordTitle') }}
      </div>
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        label-position="top"
        hide-required-asterisk
      >
        <el-form-item
          :label="t('account.currentPassword')"
          prop="oldPassword"
          :rules="[
            getRequiredRules({
              trigger: 'change',
              message: t('account.currentPasswordRequired')
            })
          ]"
        >
          <el-input
            v-model="passwordForm.oldPassword"
            type="password"
            :placeholder="t('account.currentPasswordPlaceholder')"
            show-password
          />
        </el-form-item>
        <el-form-item
          :label="t('account.newPassword')"
          prop="newPassword"
          :rules="[
            getRequiredRules({
              trigger: 'change',
              message: t('account.newPasswordRequired')
            }),
            getValidatorRules((rule: any, value: string, callback: any) => {
              const hasLetter = /[A-Za-z]/.test(value)
              const hasNumber = /\d/.test(value)
              if (value.length < 8 || !hasLetter || !hasNumber) {
                callback(new Error(t('account.passwordRule')))
              } else {
                callback()
              }
            }, 'blur')
          ]"
        >
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            :placeholder="t('account.newPasswordPlaceholder')"
            show-password
          />
        </el-form-item>
        <el-form-item
          :label="t('account.confirmPassword')"
          prop="confirmPassword"
          :rules="[
            getRequiredRules({
              trigger: 'change',
              message: t('account.confirmPasswordRequired')
            }),
            getValidatorRules((rule: any, value: string, callback: any) => {
              if (value !== passwordForm.newPassword) {
                callback(new Error(t('account.passwordMismatch')))
              } else {
                callback()
              }
            }, 'blur')
          ]"
        >
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            :placeholder="t('account.confirmPasswordPlaceholder')"
            show-password
          />
        </el-form-item>
        <div class="setting-card__actions">
          <el-button
            type="primary"
            :loading="passwordLoading"
            @click="handleChangePassword"
          >
            {{ t('account.updatePassword') }}
          </el-button>
        </div>
      </el-form>
    </div>

    <div class="setting-card setting-card--danger">
      <div class="setting-card__title">
        {{ t('account.deactivateTitle') }}
      </div>
      <div class="setting-card__desc">
        {{ t('account.deactivateDesc') }}
      </div>
      <div class="setting-card__actions">
        <el-button
          type="danger"
          :loading="deactivateLoading"
          @click="handleDeactivate"
        >
          {{ t('account.deactivateAction') }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { useI18n } from 'vue-i18n'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserAccountStore } from '@/modules/UserAccount/store'

export default defineComponent({
  name: 'UserAccountSetting',
  setup () {
    const { proxy } = useCurrentInstance()
    const { t } = useI18n()
    const userAccountStore = useUserAccountStore()

    const profileFormRef = ref()
    const passwordFormRef = ref()
    const profileLoading = ref(false)
    const passwordLoading = ref(false)
    const deactivateLoading = ref(false)
    const profileLoaded = ref(false)

    const profileForm = reactive({
      username: '',
      email: '',
      avatarUrl: ''
    })

    const passwordForm = reactive({
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    })

    onMounted(async () => {
      if (!userAccountStore.userInfo) {
        await userAccountStore.getUserInfo()
      }
    })

    watch(
      () => userAccountStore.userInfo,
      (info) => {
        if (!info || profileLoaded.value) return
        profileForm.username = info.username || ''
        profileForm.email = info.email || ''
        profileForm.avatarUrl = info.avatarUrl || ''
        profileLoaded.value = true
      },
      {
        immediate: true
      }
    )

    const handleSaveProfile = () => {
      if (profileLoading.value) return
      profileFormRef.value?.validate(async (valid: boolean) => {
        if (!valid) return
        profileLoading.value = true
        const { error } = await userAccountStore.updateProfile({
          username: profileForm.username,
          email: profileForm.email,
          avatarUrl: profileForm.avatarUrl
        })
        profileLoading.value = false
        if (error) return
        ElMessage({
          type: 'success',
          message: t('account.profileSaved')
        })
      })
    }

    const handleChangePassword = () => {
      if (passwordLoading.value) return
      passwordFormRef.value?.validate(async (valid: boolean) => {
        if (!valid) return
        passwordLoading.value = true
        const { error } = await userAccountStore.changePassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        passwordLoading.value = false
        if (error) return
        passwordForm.oldPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''
        ElMessage({
          type: 'success',
          message: t('account.passwordUpdated')
        })
      })
    }

    const handleDeactivate = async () => {
      if (deactivateLoading.value) return
      try {
        await ElMessageBox.confirm(
          t('account.deactivateConfirm'),
          t('account.deactivateTitle'),
          {
            type: 'warning',
            confirmButtonText: t('account.deactivateAction'),
            cancelButtonText: t('account.cancel')
          }
        )
      } catch (error) {
        return
      }

      deactivateLoading.value = true
      const { error } = await userAccountStore.deactivateAccount()
      deactivateLoading.value = false
      if (error) return
      await userAccountStore.logout()
      ElMessage({
        type: 'success',
        message: t('account.deactivateSuccess')
      })
    }

    return {
      t,
      getRequiredRules: proxy.getRequiredRules,
      getValidatorRules: proxy.getValidatorRules,
      profileFormRef,
      passwordFormRef,
      profileForm,
      passwordForm,
      profileLoading,
      passwordLoading,
      deactivateLoading,
      handleSaveProfile,
      handleChangePassword,
      handleDeactivate
    }
  }
})
</script>
<style lang="scss" scoped>
.user-account-setting {
  display: grid;
  gap: 24px;
  padding: 24px;

  .setting-card {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 4px 12px rgb(0 0 0 / 8%);
  }

  .setting-card__title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 16px;
  }

  .setting-card__desc {
    color: #6b7280;
    font-size: 14px;
    margin-bottom: 16px;
  }

  .setting-card__actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .setting-card--danger {
    border: 1px solid #f3d3d3;
    background: #fff7f7;
  }
}
</style>
