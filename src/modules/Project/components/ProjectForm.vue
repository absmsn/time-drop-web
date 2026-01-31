<template>
  <div class="project-form-container">
    <el-form
      ref="refForm"
      :model="modelValue"
      label-position="right"
      label-width="145px"
    >
      <el-form-item
        prop="name"
        :label="_t('project.name')"
        :rules="getRequiredRules({
          trigger: 'change',
          message: _t('base.pleaseInput')
        })"
      >
        <el-input
          v-model="modelValue.name"
          maxlength="30"
          show-word-limit
          :placeholder="_t('project.name')"
        />
      </el-form-item>
      <el-form-item
        prop="description"
        :label="_t('project.description')"
      >
        <el-input
          v-model="modelValue.description"
          type="textarea"
          :placeholder="_t('project.description')"
          maxlength="200"
          :autosize="{ minRows: 2 }"
          show-word-limit
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<script lang="ts">
export default defineComponent({
  name: 'ProjectForm',
  props: {
    modelValue: {
      type: Object,
      default () {
        return {}
      }
    }
  },
  setup (props) {
    const { proxy } = useCurrentInstance()

    const refForm = ref()

    const validateRules = async () => {
      return new Promise((resolve) => {
        refForm.value.validate((valid: boolean) => {
          if (valid) {
            resolve(true)
          } else {
            resolve(false)
          }
        })
      })
    }

    return {
      refForm,
      validateRules
    }
  }
})
</script>

<style lang="scss" scoped>
.project-form-container {

  .footer-button-list {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
