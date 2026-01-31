import { expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseButton from '@/components/Base/Button.vue'

test('base button renders slot content', () => {
  const wrapper = mount(BaseButton, {
    slots: {
      default: 'Create'
    },
    global: {
      stubs: {
        ElButton: {
          template: '<button><slot /></button>'
        }
      }
    }
  })

  expect(wrapper.text()).toContain('Create')
})
