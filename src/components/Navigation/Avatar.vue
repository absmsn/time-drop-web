<template>
  <el-dropdown
    class="navigation-avatar"
    trigger="hover"
  >
    <div style="outline: none; padding: 0 12px;">
      <img
        src="@/assets/images/navigation-avatar.webp"
      >
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item
          v-for="(cmdItem, index) in commandList"
          :key="index"
          @click="handleCommand(cmdItem)"
        >
          <div class="navigation-avatar__dropdown-command">
            <el-icon>
              <component :is="cmdItem.icon" />
            </el-icon>
            <span>{{ cmdItem.label }}</span>
          </div>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script lang="ts">
import { useI18n } from 'vue-i18n'

import { Setting, SwitchButton } from '@element-plus/icons-vue'
import { useUserAccountStore } from '@/modules/UserAccount/store'

export default defineComponent({
  name: 'NavigationAvatar',
  components: {
    SwitchButton,
    Setting
  },
  setup () {
    const router = useRouter()
    const route = useRoute()
    const localeInject = useI18n()
    const userAccountStore = useUserAccountStore()
    const commandList = computed(() => [
      {
        label: localeInject.t('account.settings'),
        icon: Setting,
        click: async () => {
          await router.push(`/${ route.params.locale || userAccountStore.locale }/user/setting`)
        }
      },
      {
        label: localeInject.t('login.signout'),
        icon: SwitchButton,
        click: async () => {
          await userAccountStore.logout()
          router.push(`/${ route.params.locale || userAccountStore.locale }/user/login`)
        }
      }
    ])

    const handleCommand = async (cmdItem) => {
      console.log('cmdItem', cmdItem)
      await cmdItem?.click()
    }
    return {
      commandList,

      handleCommand
    }
  }
})
</script>
<style lang="scss">
.navigation-avatar {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  outline: none;

  img {
    width: 24px;
    border: 1px solid $color-primary;
    border-radius: 50%;
    outline: none;
  }
}

.navigation-avatar__dropdown-command {
  display: flex;
  align-items: center;
  user-select: none;
  white-space: nowrap;
}
</style>
