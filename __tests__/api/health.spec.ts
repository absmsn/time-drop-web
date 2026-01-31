import axios from 'axios'
import { describe, expect, it } from 'vitest'

describe('api health', () => {
  it('returns ok', async () => {
    const response = await axios.get('/api/health')

    expect(response.data).toEqual({
      status: 'ok'
    })
  })
})
