import { describe, expect, it, vi } from 'vitest'
import { isJwtExpired } from '../src/utils/jwt'

function token(exp: number) {
  return `e30.${Buffer.from(JSON.stringify({ exp })).toString('base64url')}.test`
}

describe('isJwtExpired', () => {
  it('rejects missing or unreadable tokens', () => {
    expect(isJwtExpired(null)).toBe(true)
    expect(isJwtExpired('invalid')).toBe(true)
  })

  it('uses the expiry timestamp in seconds with a 30-second safety margin', () => {
    const now = 1_800_000_000
    vi.useFakeTimers({ now: now * 1000 })
    try {
      expect(isJwtExpired(token(now + 31))).toBe(false)
      expect(isJwtExpired(token(now + 30))).toBe(true)
      expect(isJwtExpired(token(now + 30), 0)).toBe(false)
      expect(isJwtExpired(token(now), 0)).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })
})
