import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  completeShopOwnerSignup,
  createReceipt,
  generateComplaintDraft,
  getCustomerReceipts,
  getCustomerMockComplaints,
  getCurrentUser,
  getReceipt,
  loadCurrentUser,
  logoutMockUser,
  registerUser,
  saveMockComplaint,
  setAuthTokenProvider,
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
  let storedValues
  let originalFetch
  let originalFileReader

  beforeEach(() => {
    setAuthTokenProvider(undefined)
    storedValues = new Map()
    originalFetch = globalThis.fetch
    originalFileReader = globalThis.FileReader
    globalThis.localStorage = {
      getItem: (key) => storedValues.get(key) || null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    }
  })

  afterEach(() => {
    setAuthTokenProvider(undefined)
    logoutMockUser()
    globalThis.fetch = originalFetch
    globalThis.FileReader = originalFileReader
    globalThis.localStorage = undefined
    vi.restoreAllMocks()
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

  it('marks the persisted user cache for refresh from the backend', () => {
    storedValues.set('fadesafe_current_user', JSON.stringify(demoUser))

    expect(getCurrentUser()).toMatchObject({
      ...demoUser,
      _needsProfileRefresh: true,
    })
  })

  it('keeps a shop stamp out of localStorage while retaining it in memory', async () => {
    const seller = {
      ...demoUser,
      role: 'seller',
      shopName: 'Test shop',
      stampImageDataUrl: `data:image/png;base64,${'a'.repeat(100_000)}`,
    }
    setApiResponse({ user: seller })

    await expect(loadCurrentUser('clerk-session-token')).resolves.toEqual(seller)

    const cachedUser = JSON.parse(
      storedValues.get('fadesafe_current_user'),
    )
    expect(cachedUser).not.toHaveProperty('stampImageDataUrl')
    expect(cachedUser._needsProfileRefresh).toBe(true)
    expect(getCurrentUser()).toEqual(seller)
  })

  it('keeps the authenticated session working if the user cache hits quota', async () => {
    const quotaError = Object.assign(
      new Error('Storage quota exceeded.'),
      { name: 'QuotaExceededError' },
    )
    globalThis.localStorage.setItem = (key) => {
      if (key === 'fadesafe_current_user') {
        throw quotaError
      }
    }
    setApiResponse({ user: demoUser })
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(loadCurrentUser('clerk-session-token')).resolves.toEqual(demoUser)
    expect(getCurrentUser()).toEqual(demoUser)
    expect(storedValues.has('fadesafe_current_user')).toBe(false)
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

  it('requests a complaint draft with only the product and issue type', async () => {
    const response = {
      draft: 'My Mixer Grinder is not working as expected. Please advise.',
    }
    setApiResponse(response)
    setAuthTokenProvider(async () => 'clerk-session-token')

    await expect(
      generateComplaintDraft({
        productName: 'Mixer Grinder',
        issueType: 'Product not working',
      }),
    ).resolves.toEqual(response)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/complaints/draft',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer clerk-session-token',
        }),
        body: JSON.stringify({
          productName: 'Mixer Grinder',
          issueType: 'Product not working',
        }),
      }),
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

  it('loads the signed-in customer receipts from the backend', async () => {
    const receipts = [
      { receiptId: 'FS-ABC123', productName: 'Washing machine' },
    ]
    setApiResponse({ receipts })
    setAuthTokenProvider(async () => 'clerk-session-token')

    await expect(getCustomerReceipts()).resolves.toEqual(receipts)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/receipts',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer clerk-session-token',
        }),
      }),
    )
  })

  it('shows only this customer’s saved complaints', () => {
    saveMockComplaint({
      complaintId: 'C-1001',
      customerEmail: 'customer@example.com',
      issueType: 'Damaged product',
      receiptId: 'FS-ABC123',
    })
    saveMockComplaint({
      complaintId: 'C-1002',
      customerEmail: 'other@example.com',
      issueType: 'Missing parts',
      receiptId: 'FS-DEF456',
    })

    expect(getCustomerMockComplaints('CUSTOMER@example.com')).toMatchObject([
      {
        complaintId: 'C-1001',
        customerEmail: 'customer@example.com',
        issueType: 'Damaged product',
      },
    ])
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

  it('preserves the missing-profile code so sign-in can offer profile setup', async () => {
    setApiResponse(
    {
      error: 'No FadeSafe profile is linked to this account.',
      code: 'PROFILE_NOT_FOUND',
    },
    false,
    404,
    )

    await expect(loadCurrentUser('clerk-session-token')).rejects.toMatchObject({
    code: 'PROFILE_NOT_FOUND',
    message: 'No FadeSafe profile is linked to this account.',
    })
  })

  it('clears the current user on logout', async () => {
    setApiResponse({ user: demoUser })
    await registerUser({ fullName: demoUser.fullName, role: 'customer' })

    logoutMockUser()

    expect(getCurrentUser()).toBeNull()
  })
})
