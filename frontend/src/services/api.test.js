import { describe, expect, it } from 'vitest'
import {
  findMockUserByEmail,
  getCustomerMockReceipts,
  getCurrentUser,
  getMockReceiptByToken,
  getMockReceiptById,
  getMockOldBills,
  loginMockUser,
  logoutMockUser,
  sendLoginOtp,
  saveMockReceipt,
  saveMockOldBill,
  verifyLoginOtp,
  verifySignupOtp,
} from './api.js'

describe('auth api', () => {
  it('sends a mock login otp', async () => {
    await expect(
      sendLoginOtp({ emailAddress: 'seller@example.com' }),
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

  it('does not include the seed customer account', () => {
    expect(findMockUserByEmail('customer@example.com')).toBeUndefined()
  })

  it('saves and retrieves a customer receipt', () => {
    const storedValues = new Map()
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }

    saveMockReceipt({
      receiptId: 'FS-123456',
      customerEmail: 'customer@example.com',
      customerName: 'Customer',
      productName: 'Test product',
      pricePaid: '100',
      purchaseDate: '2026-12-27',
      warrantyEndDate: '2027-12-27',
      warrantyCoverage: 'Test warranty',
      shopName: 'Test shop',
    })

    expect(
      getCustomerMockReceipts('customer@example.com'),
    ).toHaveLength(1)
    expect(getMockReceiptById('FS-123456')).toMatchObject({
      productName: 'Test product',
    })
    globalThis.localStorage = undefined
  })

  it('creates and resolves a public receipt token', () => {
    const storedValues = new Map()
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }

    const savedReceipt = saveMockReceipt({
      receiptId: 'FS-TOKEN',
      token: 'public-token-123',
      customerEmail: 'customer@example.com',
      customerName: 'Customer',
      productName: 'Test product',
      pricePaid: '100',
      purchaseDate: '2026-12-27',
      warrantyEndDate: '2027-12-27',
      warrantyCoverage: 'Test warranty',
      shopName: 'Test shop',
    })

    expect(savedReceipt.token).toBe('public-token-123')
    expect(getMockReceiptByToken('public-token-123')).toMatchObject({
      receiptId: 'FS-TOKEN',
    })
    expect(getMockReceiptByToken('invalid-token')).toBeUndefined()
    expect(getMockReceiptByToken('FS-TOKEN')).toMatchObject({
      receiptId: 'FS-TOKEN',
    })
    globalThis.localStorage = undefined
  })

  it('rejects login for an unregistered email', async () => {
    await expect(
      sendLoginOtp({ emailAddress: 'unknown@example.com' }),
    ).rejects.toMatchObject({
      code: 'ACCOUNT_NOT_FOUND',
    })
  })

  it('saves and retrieves an old bill submission', async () => {
      const storedValues = new Map()
      globalThis.localStorage = {
        getItem: (key) => storedValues.get(key) || null,
        setItem: (key, value) => storedValues.set(key, value),
        removeItem: (key) => storedValues.delete(key),
      }
      globalThis.FileReader = class {
        readAsDataURL() {
          this.result = 'data:image/png;base64,b2xk'
          this.onload()
        }
      }

      await saveMockOldBill({
        customerEmail: 'customer@test.com',
        customerName: 'Customer',
        billImage: {},
        shopName: 'Test shop',
        productName: 'Test product',
        purchaseDate: '2026-12-27',
        serialNumber: 'TEST-123',
        price: '2400',
        warrantyDuration: '2 years',
      })

      expect(getMockOldBills()).toHaveLength(1)
      expect(getMockOldBills()[0]).toMatchObject({
        customerEmail: 'customer@test.com',
        status: 'Pending review',
      })
      globalThis.localStorage = undefined
      globalThis.FileReader = undefined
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

  it('stores a shop stamp data url in the mock seller profile', async () => {
    const storedValues = new Map()
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }
    globalThis.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,dGVzdA=='
        this.onload()
      }
    }

    const { completeShopOwnerSignup } = await import('./api.js')
    await completeShopOwnerSignup({
      emailAddress: 'stamp.seller@example.com',
      fullName: 'Stamp Seller',
      shopDetails: {
        shopName: 'Stamp Shop',
        ownerName: 'Stamp Seller',
        address: 'Demo address',
        phone: '1234567890',
        stampImage: {},
      },
    })

    expect(findMockUserByEmail('stamp.seller@example.com')).toMatchObject({
      stampImageDataUrl: 'data:image/png;base64,dGVzdA==',
    })
    globalThis.localStorage = undefined
    globalThis.FileReader = undefined
  })

  it('updates an existing shop profile with a newly uploaded stamp', async () => {
    const storedValues = new Map()
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }
    globalThis.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,bmV3'
        this.onload()
      }
    }

    const { completeShopOwnerSignup, registerMockUser } =
      await import('./api.js')
    registerMockUser({
      emailAddress: 'existing.seller@example.com',
      fullName: 'Existing Seller',
      role: 'seller',
      status: 'pending',
      shopName: 'Existing Shop',
    })
    await completeShopOwnerSignup({
      emailAddress: 'existing.seller@example.com',
      fullName: 'Existing Seller',
      shopDetails: {
        shopName: 'Existing Shop',
        ownerName: 'Existing Seller',
        address: 'Demo address',
        phone: '1234567890',
        stampImage: {},
      },
    })

    expect(findMockUserByEmail('existing.seller@example.com')).toMatchObject({
      shopName: 'Existing Shop',
      stampImageDataUrl: 'data:image/png;base64,bmV3',
    })
    globalThis.localStorage = undefined
    globalThis.FileReader = undefined
  })

  it('uses a saved stamp when the registered mock profile is missing it', () => {
    const storedValues = new Map()
    storedValues.set(
      'fadesafe_current_user',
      JSON.stringify({
        emailAddress: 'saved.stamp@example.com',
        fullName: 'Saved Stamp Owner',
        role: 'seller',
        status: 'active',
        shopName: 'Saved Stamp Shop',
        stampImageDataUrl: 'data:image/png;base64,c2F2ZWQ=',
      }),
    )
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }

    expect(getCurrentUser()).toMatchObject({
      shopName: 'Saved Stamp Shop',
      stampImageDataUrl: 'data:image/png;base64,c2F2ZWQ=',
    })
    globalThis.localStorage = undefined
  })
})
