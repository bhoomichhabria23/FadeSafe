import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  completeShopOwnerSignup,
  createComplaint,
  createOldBill,
  createReceipt,
  generateComplaintDraft,
  getCustomerComplaint,
  getCustomerComplaints,
  getCustomerReceipts,
  getCurrentUser,
  getAvailableSellers,
  getReceipt,
  getSellerComplaint,
  getSellerComplaints,
  getSellerDashboard,
  getSellerOldBill,
  getSellerOldBills,
  loadCurrentUser,
  logoutMockUser,
  registerUser,
  setAuthTokenProvider,
  addCustomerComplaintReply,
  addSellerComplaintReply,
  updateSellerOldBillStatus,
  updateComplaintStatus,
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
    text: async () => JSON.stringify(payload),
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

  it('reports an empty API response without exposing a JSON parsing error', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '',
    })

    await expect(
      generateComplaintDraft({
        productName: 'Mixer Grinder',
        issueType: 'Product not working',
      }),
    ).rejects.toThrow('The server returned an empty response. Please try again.')
  })

  it('reports a non-JSON API response clearly', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '<html>Unexpected error</html>',
    })

    await expect(
      generateComplaintDraft({
        productName: 'Mixer Grinder',
        issueType: 'Product not working',
      }),
    ).rejects.toThrow(
      'The server returned an invalid response. Please try again.',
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

  it('uses the explicitly resolved token when loading customer receipts', async () => {
    const receipts = [{ receiptId: 'FS-ABC123' }]
    const abortController = new AbortController()
    setApiResponse({ receipts })

    await expect(
      getCustomerReceipts('customer-session-token', abortController.signal),
    ).resolves.toEqual(receipts)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/receipts',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer customer-session-token',
        }),
        signal: abortController.signal,
      }),
    )
  })

  it('loads seller dashboard receipts with the signed-in seller token', async () => {
    const dashboard = { receipts: [{ receiptId: 'FS-ABC123' }] }
    setApiResponse(dashboard)
    setAuthTokenProvider(async () => 'seller-session-token')

    await expect(getSellerDashboard()).resolves.toEqual(dashboard)
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/seller/dashboard',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer seller-session-token',
        }),
      }),
    )
  })

  it('submits old bill details and its image to the backend', async () => {
    globalThis.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,SGVsbG8='
        this.onload()
      }
    }
    setApiResponse({ bill: { id: 'bill-1' } })
    setAuthTokenProvider(async () => 'customer-session-token')

    await expect(
      createOldBill({
        billImage: {},
        hasConsent: true,
        sellerId: 'seller-1',
        shopName: 'Green Shop',
        productName: 'Mixer',
        purchaseDate: '2025-03-14',
        serialNumber: '',
        price: '1250',
        warrantyDuration: '12 months',
      }),
    ).resolves.toEqual({ bill: { id: 'bill-1' } })

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/old-bills',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer customer-session-token',
        }),
        body: JSON.stringify({
          hasConsent: true,
          sellerId: 'seller-1',
          shopName: 'Green Shop',
          productName: 'Mixer',
          purchaseDate: '2025-03-14',
          serialNumber: '',
          price: '1250',
          warrantyDuration: '12 months',
          billImageDataUrl: 'data:image/png;base64,SGVsbG8=',
        }),
      }),
    )
    expect(storedValues.has('fadesafe_old_bills')).toBe(false)
  })

  it('loads the signed-in customer seller choices', async () => {
    setApiResponse({
      sellers: [{ id: 'seller-1', shopName: 'Green Shop' }],
    })
    setAuthTokenProvider(async () => 'customer-session-token')

    await expect(getAvailableSellers()).resolves.toEqual([
      { id: 'seller-1', shopName: 'Green Shop' },
    ])
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/sellers',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer customer-session-token',
        }),
      }),
    )
  })

  it('loads seller old bills and persists review decisions through the API', async () => {
    setAuthTokenProvider(async () => 'seller-session-token')
    const fetchMock = vi.fn()
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({ bills: [{ id: 'bill-1' }] }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () => JSON.stringify({
          bill: { id: 'bill-1', status: 'Pending review' },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        text: async () =>
          JSON.stringify({ bill: { id: 'bill-1', status: 'Approved' } }),
      })
    globalThis.fetch = fetchMock

    await expect(getSellerOldBills()).resolves.toEqual([
      { id: 'bill-1' },
    ])

    await expect(getSellerOldBill('bill-1')).resolves.toEqual({
      id: 'bill-1',
      status: 'Pending review',
    })

    await expect(
      updateSellerOldBillStatus('bill-1', 'Approved'),
    ).resolves.toEqual({ id: 'bill-1', status: 'Approved' })

    expect(globalThis.fetch).toHaveBeenNthCalledWith(
      1,
      '/api/seller/old-bills',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer seller-session-token',
        }),
      }),
    )
    expect(globalThis.fetch).toHaveBeenNthCalledWith(
      3,
      '/api/seller/old-bills/bill-1',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ status: 'Approved' }),
      }),
    )
  })

  it('explains when the backend returns an HTML 404 instead of API JSON', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: {
        get: () => 'text/html',
      },
    })

    await expect(getSellerOldBills()).rejects.toThrow(
      'The API endpoint /seller/old-bills was not found. Restart the backend so its routes reload.',
    )
  })

  it('creates complaints in the backend with the selected receipt and photos', async () => {
    setApiResponse({ complaint: { complaintId: 'C-123' } }, true, 201)

    await expect(
      createComplaint({
        receiptId: 'FS-123',
        issueType: 'Product not working',
        description: 'The laptop will not turn on.',
      }),
    ).resolves.toEqual({ complaint: { complaintId: 'C-123' } })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/complaints',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          receiptId: 'FS-123',
          issueType: 'Product not working',
          description: 'The laptop will not turn on.',
          photos: [],
        }),
      }),
    )
  })

  it('uploads selected complaint photos as data URLs', async () => {
    globalThis.FileReader = class {
      readAsDataURL() {
        this.result = 'data:image/png;base64,YWJj'
        this.onload()
      }
    }
    setApiResponse({ complaint: { complaintId: 'C-123' } }, true, 201)

    await createComplaint({
      receiptId: 'FS-123',
      issueType: 'Other',
      description: 'A sufficiently long complaint.',
      photos: [{ type: 'image/png', size: 3 }],
    })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/complaints',
      expect.objectContaining({
        body: JSON.stringify({
          receiptId: 'FS-123',
          issueType: 'Other',
          description: 'A sufficiently long complaint.',
          photos: ['data:image/png;base64,YWJj'],
        }),
      }),
    )
  })

  it('loads server complaints and persists seller replies and status changes', async () => {
    setApiResponse({ complaints: [{ complaintId: 'C-123' }] })
    await expect(getCustomerComplaints()).resolves.toEqual([
      { complaintId: 'C-123' },
    ])

    setApiResponse({ complaints: [{ complaintId: 'C-123' }] })
    await expect(getSellerComplaints()).resolves.toEqual([
      { complaintId: 'C-123' },
    ])

    setApiResponse({ complaint: { complaintId: 'C-123', messages: [] } })
    await expect(getSellerComplaint('C-123')).resolves.toMatchObject({
      complaintId: 'C-123',
    })

    setApiResponse({ complaint: { complaintId: 'C-123', status: 'Complaint accepted' } })
    await expect(
      updateComplaintStatus('C-123', 'Complaint accepted'),
    ).resolves.toMatchObject({ status: 'Complaint accepted' })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/seller/complaints/C-123/status',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ status: 'Complaint accepted' }),
      }),
    )

    setApiResponse({ complaint: { complaintId: 'C-123', messages: [] } })
    await addSellerComplaintReply('C-123', 'We can help.')
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/seller/complaints/C-123/replies',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ text: 'We can help.' }),
      }),
    )
  })

  it('loads a customer complaint chat and sends a customer reply', async () => {
    setApiResponse({ complaint: { complaintId: 'C-123', messages: [] } })
    await expect(getCustomerComplaint('C-123')).resolves.toMatchObject({
      complaintId: 'C-123',
    })
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/complaints/C-123',
      expect.objectContaining({ method: 'GET' }),
    )

    setApiResponse({ complaint: { complaintId: 'C-123', messages: [] } })
    await addCustomerComplaintReply('C/123', 'I have an update.')
    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/complaints/C%2F123/replies',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ text: 'I have an update.' }),
      }),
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

  it('preserves the missing-profile code for sign-in handling', async () => {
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
