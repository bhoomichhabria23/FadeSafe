import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
<<<<<<< HEAD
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
=======
  completeShopOwnerSignup,
  createReceipt,
  getCurrentUser,
  getReceipt,
  loadCurrentUser,
  logoutMockUser,
  registerUser,
  setAuthTokenProvider,
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
} from './api.js'

const demoUser = {
  id: 'user-1',
  emailAddress: 'customer@example.com',
  fullName: 'Demo Customer',
  role: 'customer',
  status: 'active',
}

const setApiResponse = (payload, ok = true, status = 200) => {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok,
    status,
    json: async () => payload,
  })
}

describe('auth api', () => {
<<<<<<< HEAD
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
=======
  let storedValues
  let originalFetch
  let originalFileReader

  beforeEach(() => {
    setAuthTokenProvider(undefined)
    storedValues = new Map()
    originalFetch = globalThis.fetch
    originalFileReader = globalThis.FileReader
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }
  })

  afterEach(() => {
    setAuthTokenProvider(undefined)
    globalThis.fetch = originalFetch
    globalThis.FileReader = originalFileReader
    globalThis.localStorage = undefined
  })

  it('loads the signed-in user profile with the Clerk access token', async () => {
    setApiResponse({ user: demoUser })

    await expect(loadCurrentUser('clerk-session-token')).resolves.toEqual(demoUser)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/users/me',
      expect.objectContaining({
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer clerk-session-token',
        },
      }),
    )
    expect(getCurrentUser()).toEqual(demoUser)
  })

  it('creates a persistent receipt using the backend', async () => {
    const receipt = {
      receiptId: 'FS-ABC123',
      customerName: 'Kareena',
      productName: 'Washing machine',
    }
    setApiResponse({ receipt })

    await expect(
      createReceipt({
        customerName: 'Kareena',
        customerEmail: 'kareena@example.com',
        productName: 'Washing machine',
      }),
    ).resolves.toEqual({ receipt })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/receipts',
      expect.objectContaining({ method: 'POST' }),
    )
  })

  it('loads a saved receipt by its public ID', async () => {
    const receipt = { receiptId: 'FS-ABC123', productName: 'Washing machine' }
    setApiResponse({ receipt })

    await expect(getReceipt('FS-ABC123')).resolves.toEqual({ receipt })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/receipts/FS-ABC123',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('creates a profile from the backend after Clerk verification', async () => {
    setApiResponse({ user: demoUser })

    await expect(
      registerUser(
        { fullName: demoUser.fullName, role: 'customer' },
        'clerk-session-token',
      ),
    ).resolves.toEqual(demoUser)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/users',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer clerk-session-token',
        }),
        body: JSON.stringify({
          fullName: demoUser.fullName,
          role: 'customer',
        }),
      }),
    )
    expect(getCurrentUser()).toEqual(demoUser)
  })

  it('sends seller profile details and stamp image to the backend', async () => {
    globalThis.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,dGVzdA=='
        this.onload()
      }
    }
    setApiResponse({
      user: {
        ...demoUser,
        role: 'seller',
        status: 'pending',
        shopName: 'Stamp Shop',
      },
    })

    await completeShopOwnerSignup(
      {
        fullName: 'Stamp Seller',
        shopDetails: {
          shopName: 'Stamp Shop',
          ownerName: 'Stamp Seller',
          address: 'Demo address',
          phone: '1234567890',
          stampImage: {},
        },
      },
      'clerk-session-token',
    )

    const requestBody = JSON.parse(globalThis.fetch.mock.calls[0][1].body)
    expect(requestBody).toMatchObject({
      role: 'seller',
      fullName: 'Stamp Seller',
      shopName: 'Stamp Shop',
      ownerName: 'Stamp Seller',
      address: 'Demo address',
      phone: '1234567890',
      stampImageDataUrl: 'data:image/png;base64,dGVzdA==',
    })
    expect(globalThis.fetch.mock.calls[0][1].headers.Authorization).toBe(
      'Bearer clerk-session-token',
    )
  })

  it('shows backend errors instead of reporting a successful registration', async () => {
    setApiResponse(
      { error: 'An account already exists for this email.' },
      false,
      409,
    )

    await expect(
      registerUser({
        fullName: demoUser.fullName,
        role: 'customer',
      }),
    ).rejects.toThrow('An account already exists for this email.')
  })

  it('clears the current user on logout', async () => {
    setApiResponse({ user: demoUser })
    await registerUser({ fullName: demoUser.fullName, role: 'customer' })

    logoutMockUser()

    expect(getCurrentUser()).toBeNull()
  })
})
