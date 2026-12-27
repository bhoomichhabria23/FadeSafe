import { describe, expect, it } from 'vitest'
import {
  findMockUserByEmail,
  getCurrentUser,
  loginMockUser,
  logoutMockUser,
  sendLoginOtp,
  verifyLoginOtp,
  verifySignupOtp,
} from './api.js'

describe('auth api', () => {
  it('sends a mock login otp', async () => {
    await expect(
      sendLoginOtp({ emailAddress: 'customer@example.com' }),
    ).resolves.toMatchObject({ success: true })
  })

  it('accepts the demo login otp', async () => {
    await expect(verifyLoginOtp('123456')).resolves.toMatchObject({
      success: true,
    })
  })

  it('rejects an incorrect signup otp', async () => {
    await expect(verifySignupOtp('111111')).rejects.toThrow(
      'Enter the demo OTP 123456.',
    )
  })

  it('returns the saved role for a registered mock user', () => {
    expect(findMockUserByEmail('seller@example.com')).toMatchObject({
      role: 'seller',
    })
  })

  it('rejects login for an unregistered email', async () => {
    await expect(
      sendLoginOtp({ emailAddress: 'unknown@example.com' }),
    ).rejects.toMatchObject({
      code: 'ACCOUNT_NOT_FOUND',
    })
  })

  it('keeps the logged-in role in browser storage', () => {
    const storedValues = new Map()
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }

    loginMockUser('seller@example.com')
    expect(getCurrentUser()).toMatchObject({ role: 'seller' })

    logoutMockUser()
    expect(getCurrentUser()).toBeNull()
    globalThis.localStorage = undefined
  })
})
