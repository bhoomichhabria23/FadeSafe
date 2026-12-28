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
      reject(new Error('The stamp image could not be read.'))
    fileReader.readAsDataURL(imageFile)
  })

const registeredUsersStorageKey = 'fadesafe_registered_users'
const receiptsStorageKey = 'fadesafe_receipts'
const oldBillsStorageKey = 'fadesafe_old_bills'
const complaintsStorageKey = 'fadesafe_complaints'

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

const loadMockOldBills = () => {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return []
  }
  const savedBills = browserStorage.getItem(oldBillsStorageKey)
  return savedBills ? JSON.parse(savedBills) : []
}

const loadMockComplaints = () => {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return []
  }
  const savedComplaints = browserStorage.getItem(complaintsStorageKey)
  return savedComplaints ? JSON.parse(savedComplaints) : []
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

export async function saveMockOldBill(oldBillDetails) {
  const browserStorage = getBrowserStorage()
  const savedBills = loadMockOldBills()
  const billImageDataUrl = await readImageAsDataUrl(
    oldBillDetails.billImage,
  )
  const nextBill = {
    ...oldBillDetails,
    customerEmail: oldBillDetails.customerEmail.trim().toLowerCase(),
    billImageDataUrl,
    status: 'Pending review',
  }
  savedBills.push(nextBill)
  if (browserStorage) {
    browserStorage.setItem(
      oldBillsStorageKey,
      JSON.stringify(savedBills),
    )
  }
  return nextBill
}

export function getMockOldBills() {
  return loadMockOldBills()
}

export function getMockOldBillByCustomerEmail(customerEmail) {
  const normalizedEmail = customerEmail.trim().toLowerCase()
  return loadMockOldBills().find(
    (bill) => bill.customerEmail === normalizedEmail,
  )
}

export function saveMockComplaint(complaintDetails) {
  const browserStorage = getBrowserStorage()
  const savedComplaints = loadMockComplaints()
  const nextComplaint = {
    ...complaintDetails,
    customerEmail: complaintDetails.customerEmail.trim().toLowerCase(),
    status: 'Awaiting seller',
    createdAt: complaintDetails.createdAt || new Date().toISOString(),
  }
  savedComplaints.push(nextComplaint)
  if (browserStorage) {
    browserStorage.setItem(
      complaintsStorageKey,
      JSON.stringify(savedComplaints),
    )
  }
  return nextComplaint
}

export function getMockComplaints() {
  return loadMockComplaints()
}

export function getCustomerMockComplaints(customerEmail) {
  const normalizedEmail = (customerEmail || '').trim().toLowerCase()
  return loadMockComplaints()
    .filter(
      (complaint) =>
        complaint.customerEmail?.trim().toLowerCase() === normalizedEmail,
    )
    .sort(
      (left, right) =>
        new Date(right.createdAt || 0) - new Date(left.createdAt || 0),
    )
}

export function getMockComplaintById(complaintId) {
  return loadMockComplaints().find(
    (complaint) => complaint.complaintId === complaintId,
  )
}

export function updateMockComplaintStatus(complaintId, status) {
  const browserStorage = getBrowserStorage()
  const savedComplaints = loadMockComplaints()
  const complaintIndex = savedComplaints.findIndex(
    (complaint) => complaint.complaintId === complaintId,
  )
  if (complaintIndex < 0) {
    return undefined
  }

  savedComplaints[complaintIndex].status = status
  if (browserStorage) {
    browserStorage.setItem(
      complaintsStorageKey,
      JSON.stringify(savedComplaints),
    )
  }
  return savedComplaints[complaintIndex]
}

export function updateMockOldBillStatus(customerEmail, status) {
  const browserStorage = getBrowserStorage()
  const savedBills = loadMockOldBills()
  const normalizedEmail = customerEmail.trim().toLowerCase()
  const billIndex = savedBills.findIndex(
    (bill) => bill.customerEmail === normalizedEmail,
  )
  if (billIndex >= 0) {
    savedBills[billIndex].status = status
  }
  if (browserStorage) {
    browserStorage.setItem(
      oldBillsStorageKey,
      JSON.stringify(savedBills),
    )
  }
  return savedBills[billIndex]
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

export async function generateComplaintDraft({ productName, issueType }) {
  return requestApi('/complaints/draft', { productName, issueType })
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
