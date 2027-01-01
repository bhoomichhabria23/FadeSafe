const currentUserStorageKey = 'fadesafe_current_user'
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
let authTokenProvider
let currentUserInMemory = null

const getBrowserStorage = () =>
  typeof globalThis.localStorage === 'undefined'
    ? null
    : globalThis.localStorage

const isStorageQuotaError = (error) =>
  error?.name === 'QuotaExceededError' ||
  error?.code === 22 ||
  error?.code === 1014

const saveCurrentUser = (user) => {
  currentUserInMemory = user
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return
  }

  const cachedUser = { ...user }
  const hasStampImage = Boolean(cachedUser.stampImageDataUrl)
  delete cachedUser.stampImageDataUrl
  if (hasStampImage) {
    cachedUser._needsProfileRefresh = true
  }

  try {
    browserStorage.setItem(
      currentUserStorageKey,
      JSON.stringify(cachedUser),
    )
  } catch (error) {
    if (!isStorageQuotaError(error)) {
      throw error
    }
    browserStorage.removeItem(currentUserStorageKey)
    console.warn(
      'Browser storage is full; the current profile will remain available for this session and reload from the server next time.',
    )
  }
}

export const setAuthTokenProvider = (provider) => {
  authTokenProvider = provider
}

const requestApi = async (path, body, method = 'POST', authToken, signal) => {
  const token = authToken || (authTokenProvider && (await authTokenProvider()))
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${apiBaseUrl}/api${path}`, {
    method,
    headers,
    ...(signal ? { signal } : {}),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const contentType = response.headers?.get?.('content-type') || ''
  if (contentType && !contentType.toLowerCase().includes('json')) {
    if (response.status === 404) {
      throw new Error(
        `The API endpoint ${path} was not found. Restart the backend so its routes reload.`,
      )
    }
    if (response.ok) {
      const responseText = await response.text()
      throw new Error(
        responseText
          ? 'The server returned an invalid response. Please try again.'
          : 'The server returned an empty response. Please try again.',
      )
    }
    throw new Error(
      `The API returned a non-JSON response (${response.status}). Check the backend URL and try again.`,
    )
  }

  const responseText = await response.text()
  let payload
  try {
    payload = JSON.parse(responseText)
  } catch {
    if (response.ok) {
      throw new Error(
        responseText
          ? 'The server returned an invalid response. Please try again.'
          : 'The server returned an empty response. Please try again.',
      )
    }
  }
  if (!response.ok) {
    const error = new Error(
      payload?.error || 'The request could not be completed.',
    )
    error.code = payload?.code
    throw error
  }
  return payload
}

const readImageAsDataUrl = (imageFile) =>
  new Promise((resolve, reject) => {
    const fileReader = new FileReader()
    fileReader.onload = () => resolve(fileReader.result)
    fileReader.onerror = () =>
      reject(new Error('The image could not be read.'))
    fileReader.readAsDataURL(imageFile)
  })

const registeredUsersStorageKey = 'fadesafe_registered_users'
const receiptsStorageKey = 'fadesafe_receipts'

const loadRegisteredUsers = () => {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return []
  }

  const savedUsers = browserStorage.getItem(registeredUsersStorageKey)
  return savedUsers ? JSON.parse(savedUsers) : []
}

const loadMockReceipts = () => {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return []
  }
  const savedReceipts = browserStorage.getItem(receiptsStorageKey)
  return savedReceipts ? JSON.parse(savedReceipts) : []
}

const seedUsers = [
  {
    emailAddress: 'seller@example.com',
    fullName: 'Demo Seller',
    shopName: 'Demo Seller',
    role: 'seller',
    status: 'active',
  },
]

const mockUsers = [...seedUsers, ...loadRegisteredUsers()]

const requireEmailAddress = (emailAddress) => {
  if (!emailAddress) {
    throw new Error('Email address is required.')
  }
}

export async function sendLoginOtp({ emailAddress }) {
  requireEmailAddress(emailAddress)
  const matchingUser = findMockUserByEmail(emailAddress)
  if (!matchingUser) {
    const accountNotFoundError = new Error(
      'No account found for this email.',
    )
    accountNotFoundError.code = 'ACCOUNT_NOT_FOUND'
    throw accountNotFoundError
  }
  await waitForMockResponse(650)
  return {
    success: true,
    message: 'Demo OTP sent.',
  }
}

export async function verifyLoginOtp(otp) {
  await waitForMockResponse(650)
  if (otp !== '123456') {
    throw new Error('Enter the demo OTP 123456.')
  }
  return {
    success: true,
    message: 'Login verified.',
  }
}

export async function sendSignupOtp({ emailAddress, fullName, accountType }) {
  requireEmailAddress(emailAddress)
  if (!fullName || !accountType) {
    throw new Error('Complete your signup details.')
  }
  await waitForMockResponse(650)
  return {
    success: true,
    message: 'Demo OTP sent.',
  }
}

export function findMockUserByEmail(emailAddress) {
  const normalizedEmail = emailAddress.trim().toLowerCase()
  return mockUsers.find(
    (user) => user.emailAddress.toLowerCase() === normalizedEmail,
  )
}

export function getRegisteredCustomers() {
  return mockUsers.filter((user) => user.role === 'customer')
}

export function saveMockReceipt(receiptDetails) {
  const browserStorage = getBrowserStorage()
  const savedReceipts = loadMockReceipts()
  const receiptToken =
    receiptDetails.token ||
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  const nextReceipt = {
    ...receiptDetails,
    customerEmail: receiptDetails.customerEmail.trim().toLowerCase(),
    token: receiptToken,
  }
  const receiptIndex = savedReceipts.findIndex(
    (receipt) => receipt.receiptId === receiptDetails.receiptId,
  )
  if (receiptIndex >= 0) {
    savedReceipts[receiptIndex] = nextReceipt
  } else {
    savedReceipts.push(nextReceipt)
  }
  if (browserStorage) {
    browserStorage.setItem(
      receiptsStorageKey,
      JSON.stringify(savedReceipts),
    )
  }
  return nextReceipt
}

export function getCustomerMockReceipts(customerEmail) {
  const normalizedEmail = customerEmail.trim().toLowerCase()
  return loadMockReceipts().filter(
    (receipt) =>
      receipt.customerEmail.toLowerCase() === normalizedEmail,
  )
}

export function getMockReceiptById(receiptId) {
  return loadMockReceipts().find(
    (receipt) => receipt.receiptId === receiptId,
  )
}

export function getMockReceiptByToken(receiptToken) {
  return loadMockReceipts().find(
    (receipt) =>
      receipt.token === receiptToken ||
      receipt.receiptId === receiptToken,
  )
}

export function registerMockUser({
  emailAddress,
  fullName,
  role,
  status = 'active',
  shopName,
  shopAddress,
  stampImageDataUrl,
}) {
  const existingUser = findMockUserByEmail(emailAddress)
  if (existingUser) {
    Object.assign(existingUser, {
      fullName: fullName.trim(),
      role,
      status,
      shopName,
      shopAddress,
      stampImageDataUrl,
    })
    const browserStorage = getBrowserStorage()
    if (browserStorage) {
      const registeredUsers = mockUsers.filter(
        (user) =>
          !seedUsers.some(
            (seedUser) =>
              seedUser.emailAddress === user.emailAddress,
          ),
      )
      browserStorage.setItem(
        registeredUsersStorageKey,
        JSON.stringify(registeredUsers),
      )
    }
    return existingUser
  }
  const newUser = {
    emailAddress: emailAddress.trim().toLowerCase(),
    fullName: fullName.trim(),
    role,
    status,
    shopName,
    shopAddress,
    stampImageDataUrl,
  }
  mockUsers.push(newUser)
  const browserStorage = getBrowserStorage()
  if (browserStorage) {
    const registeredUsers = mockUsers.filter(
      (user) =>
        !seedUsers.some(
          (seedUser) => seedUser.emailAddress === user.emailAddress,
        ),
    )
    browserStorage.setItem(
      registeredUsersStorageKey,
      JSON.stringify(registeredUsers),
    )
  }
  return newUser
}

export function loginMockUser(emailAddress) {
  const matchingUser = findMockUserByEmail(emailAddress)
  if (!matchingUser) {
    throw new Error('No account found for this email.')
  }
  saveCurrentUser(matchingUser)
  return matchingUser
}

export async function registerUser(userDetails, authToken) {
  const { user } = await requestApi('/users', userDetails, 'POST', authToken)
  saveCurrentUser(user)
  return user
}

export async function completeShopOwnerSignup({
  fullName,
  shopDetails,
}, authToken) {
  if (
    !shopDetails.shopName ||
    !shopDetails.ownerName ||
    !shopDetails.address ||
    !shopDetails.phone ||
    !shopDetails.stampImage
  ) {
    throw new Error('Complete your shop details.')
  }

  const stampImageDataUrl = await readImageAsDataUrl(shopDetails.stampImage)
  return registerUser({
    fullName,
    role: 'seller',
    shopName: shopDetails.shopName,
    ownerName: shopDetails.ownerName,
    address: shopDetails.address,
    phone: shopDetails.phone,
    stampImageDataUrl,
  }, authToken)
}

export async function createReceipt(receiptDetails) {
  return requestApi('/receipts', receiptDetails)
}

export async function createOldBill(oldBillDetails) {
  const { billImage, ...details } = oldBillDetails
  const billImageDataUrl = await readImageAsDataUrl(billImage)
  return requestApi('/old-bills', { ...details, billImageDataUrl })
}

export async function getAvailableSellers(signal) {
  const { sellers } = await requestApi(
    '/sellers',
    undefined,
    'GET',
    undefined,
    signal,
  )
  return sellers
}

export async function getSellerOldBills(signal) {
  const { bills } = await requestApi(
    '/seller/old-bills',
    undefined,
    'GET',
    undefined,
    signal,
  )
  return bills
}

export async function getSellerOldBill(billId, signal) {
  const { bill } = await requestApi(
    `/seller/old-bills/${encodeURIComponent(billId)}`,
    undefined,
    'GET',
    undefined,
    signal,
  )
  return bill
}

export async function updateSellerOldBillStatus(billId, status) {
  const { bill } = await requestApi(
    `/seller/old-bills/${encodeURIComponent(billId)}`,
    { status },
    'PATCH',
  )
  return bill
}

export async function generateComplaintDraft({ productName, issueType }) {
  return requestApi('/complaints/draft', { productName, issueType })
}

export async function createComplaint({ receiptId, issueType, description, photos = [] }) {
  if (!Array.isArray(photos) || photos.length > 5) {
    throw new Error('Choose up to five complaint photos.')
  }
  if (
    photos.some(
      (photo) =>
        !['image/png', 'image/jpeg'].includes(photo.type) ||
        photo.size > 5 * 1024 * 1024,
    ) ||
    photos.reduce((total, photo) => total + photo.size, 0) > 5 * 1024 * 1024
  ) {
    throw new Error('Complaint photos must be PNG or JPG and 5 MB total or smaller.')
  }
  const photosDataUrls = await Promise.all(photos.map(readImageAsDataUrl))
  return requestApi('/complaints', {
    receiptId,
    issueType,
    description,
    photos: photosDataUrls,
  })
}

export async function getCustomerComplaints(signal) {
  const { complaints } = await requestApi(
    '/complaints',
    undefined,
    'GET',
    undefined,
    signal,
  )
  return complaints
}

export async function getCustomerComplaint(complaintId, signal) {
  const { complaint } = await requestApi(
    `/complaints/${encodeURIComponent(complaintId)}`,
    undefined,
    'GET',
    undefined,
    signal,
  )
  return complaint
}

export async function addCustomerComplaintReply(complaintId, text) {
  const { complaint } = await requestApi(
    `/complaints/${encodeURIComponent(complaintId)}/replies`,
    { text },
  )
  return complaint
}

export async function getSellerComplaints(signal) {
  const { complaints } = await requestApi(
    '/seller/complaints',
    undefined,
    'GET',
    undefined,
    signal,
  )
  return complaints
}

export async function getSellerComplaint(complaintId, signal) {
  const { complaint } = await requestApi(
    `/seller/complaints/${encodeURIComponent(complaintId)}`,
    undefined,
    'GET',
    undefined,
    signal,
  )
  return complaint
}

export async function addSellerComplaintReply(complaintId, text) {
  const { complaint } = await requestApi(
    `/seller/complaints/${encodeURIComponent(complaintId)}/replies`,
    { text },
  )
  return complaint
}

export async function updateComplaintStatus(complaintId, status) {
  const { complaint } = await requestApi(
    `/seller/complaints/${encodeURIComponent(complaintId)}/status`,
    { status },
    'PATCH',
  )
  return complaint
}

export async function getReceipt(receiptId) {
  if (!receiptId) {
    throw new Error('Receipt ID is required.')
  }
  return requestApi(
    `/receipts/${encodeURIComponent(receiptId)}`,
    undefined,
    'GET',
  )
}

export async function getCustomerReceipts(authToken, signal) {
  const { receipts } = await requestApi(
    '/receipts',
    undefined,
    'GET',
    authToken,
    signal,
  )
  return receipts
}

export async function getSellerDashboard(authToken, signal) {
  return requestApi('/seller/dashboard', undefined, 'GET', authToken, signal)
}

export async function loadCurrentUser(authToken) {
  const { user } = await requestApi('/users/me', undefined, 'GET', authToken)
  saveCurrentUser(user)
  return user
}

export function logoutMockUser() {
  currentUserInMemory = null
  const browserStorage = getBrowserStorage()
  if (browserStorage) {
    browserStorage.removeItem(currentUserStorageKey)
  }
}

export function getCurrentUser() {
  if (currentUserInMemory) {
    return currentUserInMemory
  }
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return null
  }
  const savedUser = browserStorage.getItem(currentUserStorageKey)
  if (!savedUser) {
    return null
  }
  currentUserInMemory = JSON.parse(savedUser)
  currentUserInMemory._needsProfileRefresh = true
  return currentUserInMemory
}
