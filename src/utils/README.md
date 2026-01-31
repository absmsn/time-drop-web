# Utility Library

Prefer mature utilities when possible and keep wrappers small.

## Date/time formatters
```ts
import { formatDateTime } from '@/utils'

formatDateTime(new Date(), 'zh-CN')
```

## Debounce/throttle
```ts
import { debounce, throttle } from '@/utils'

const onSearch = debounce(() => {}, 300)
const onScroll = throttle(() => {}, 100)
```
