# Base UI Components

These wrappers keep Element Plus usage consistent and theme-aware.

## Components

### Button
```vue
<BaseButton type="primary">Create</BaseButton>
```

### Input
```vue
<BaseInput v-model="query" placeholder="Search" />
```

### Modal
```vue
<BaseModal v-model="open" title="Edit project">
  <div>Content</div>
  <template #footer>
    <BaseButton>Save</BaseButton>
  </template>
</BaseModal>
```

### Drawer
```vue
<BaseDrawer v-model="open" title="Details" size="30%">
  <div>Content</div>
</BaseDrawer>
```

### Loading
```vue
<BaseLoading :active="loading" text="Loading...">
  <div>Body</div>
</BaseLoading>
```

## Toast
```ts
import { toast } from '@/components/Base/toast'

toast.success('Saved')
```
