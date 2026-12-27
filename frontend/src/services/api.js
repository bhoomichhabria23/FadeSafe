const waitForMockResponse = (milliseconds) =>
  new Promise((resolve) => globalThis.setTimeout(resolve, milliseconds))

const readImageAsDataUrl = (imageFile) =>
  new Promise((resolve, reject) => {
    const fileReader = new FileReader()
    fileReader.onload = () => resolve(fileReader.result)
    fileReader.onerror = () =>
      reject(new Error('The stamp image could not be read.'))
    fileReader.readAsDataURL(imageFile)
  })

const registeredUsersStorageKey = 'fadesafe_registered_users'
const currentUserStorageKey = 'fadesafe_current_user'

const getBrowserStorage = () =>
  typeof globalThis.localStorage === 'undefined'
    ? null
    : globalThis.localStorage

const loadRegisteredUsers = () => {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return []
  }
  const savedUsers = browserStorage.getItem(registeredUsersStorageKey)
  return savedUsers ? JSON.parse(savedUsers) : []
}

const seedUsers = [
  {
    emailAddress: 'customer@example.com',
    fullName: 'Demo Customer',
    role: 'customer',
    status: 'active',
  },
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

export function registerMockUser({
  emailAddress,
  fullName,
  role,
  status = 'active',
  shopName,
  stampImageDataUrl,
}) {
  const existingUser = findMockUserByEmail(emailAddress)
  if (existingUser) {
    Object.assign(existingUser, {
      fullName: fullName.trim(),
      role,
      status,
      shopName,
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
  const browserStorage = getBrowserStorage()
  if (browserStorage) {
    browserStorage.setItem(
      currentUserStorageKey,
      JSON.stringify(matchingUser),
    )
  }
  return matchingUser
}

export function getCurrentUser() {
  const browserStorage = getBrowserStorage()
  if (!browserStorage) {
    return null
  }
  const savedUser = browserStorage.getItem(currentUserStorageKey)
  if (!savedUser) {
    return null
  }
  const savedCurrentUser = JSON.parse(savedUser)
  const matchingUser = findMockUserByEmail(savedCurrentUser.emailAddress)
  return matchingUser
    ? { ...matchingUser, ...savedCurrentUser }
    : savedCurrentUser
}

export function logoutMockUser() {
  const browserStorage = getBrowserStorage()
  if (browserStorage) {
    browserStorage.removeItem(currentUserStorageKey)
  }
}

export async function verifySignupOtp(otp) {
  await waitForMockResponse(650)
  if (otp !== '123456') {
    throw new Error('Enter the demo OTP 123456.')
  }
  return {
    success: true,
    message: 'Signup verified.',
  }
}

export async function completeShopOwnerSignup({
  emailAddress,
  fullName,
  shopDetails,
}) {
  if (
    !shopDetails.shopName ||
    !shopDetails.ownerName ||
    !shopDetails.address ||
    !shopDetails.phone ||
    !shopDetails.stampImage
  ) {
    throw new Error('Complete your shop details.')
  }
  await waitForMockResponse(750)
  const stampImageDataUrl = await readImageAsDataUrl(
    shopDetails.stampImage,
  )
  registerMockUser({
    emailAddress,
    fullName,
    role: 'seller',
    status: 'pending',
    shopName: shopDetails.shopName,
    stampImageDataUrl,
  })
  return {
    success: true,
    status: 'pending_verification',
  }
}

export function approveShopOwnerDemo(emailAddress) {
  const matchingUser = findMockUserByEmail(emailAddress)
  if (!matchingUser) {
    throw new Error('Shop account was not found.')
  }
  matchingUser.status = 'active'
  const browserStorage = getBrowserStorage()
  if (browserStorage) {
    const registeredUsers = mockUsers.filter(
      (user) => !seedUsers.some((seedUser) => seedUser.emailAddress === user.emailAddress),
    )
    browserStorage.setItem(
      registeredUsersStorageKey,
      JSON.stringify(registeredUsers),
    )
  }
  return loginMockUser(emailAddress)
}
