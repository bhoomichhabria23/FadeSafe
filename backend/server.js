import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { randomBytes } from 'node:crypto'
import { clerkClient, clerkMiddleware, getAuth } from '@clerk/express'
import {
  ComplaintDraftError,
  generateComplaintDraft,
  validateComplaintDraftInput,
} from './complaintDraft.js'
import { activatePendingSeller } from './sellerAccounts.js'

const port = Number(process.env.PORT || 5000)
const mongoUri = process.env.MONGODB_URI
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const autoActivateSellersForDevelopment =
  process.env.NODE_ENV !== 'production'
const app = express()

const userSchema = new mongoose.Schema(
  {
    clerkUserId: { type: String, unique: true, sparse: true },
    emailAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    fullName: { type: String, required: true, trim: true },
    role: { type: String, required: true, enum: ['customer', 'seller'] },
    status: {
      type: String,
      required: true,
      enum: ['active', 'pending'],
      default: 'active',
    },
    shopName: { type: String, trim: true },
    ownerName: { type: String, trim: true },
    address: { type: String, trim: true },
    phone: { type: String, trim: true },
    stampImageDataUrl: String,
  },
  { timestamps: true },
)

const User = mongoose.model('User', userSchema)
const receiptSchema = new mongoose.Schema(
  {
    receiptId: { type: String, required: true, unique: true },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    shopName: { type: String, required: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    productName: { type: String, required: true, trim: true },
    pricePaid: { type: Number, required: true, min: 0 },
    purchaseDate: { type: String, required: true },
    warrantyPeriod: {
      type: String,
      required: true,
      enum: ['3 months', '6 months', '12 months', '24 months'],
    },
    warrantyEndDate: { type: String, required: true },
    warrantyCoverage: { type: String, required: true, trim: true },
  },
  { timestamps: true },
)

const Receipt = mongoose.model('Receipt', receiptSchema)

const allowedOrigins = process.env.FRONTEND_ORIGINS
  ? process.env.FRONTEND_ORIGINS.split(',').map((origin) => origin.trim())
  : ['http://localhost:5173', 'http://127.0.0.1:5173']

app.use(clerkMiddleware())
app.use(
  cors({
    origin: allowedOrigins,
  }),
)
app.use(express.json({ limit: '8mb' }))

const normalizeEmail = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : ''

const isValidEmail = (value) => emailPattern.test(value)

const serializeUser = (user) => {
  const { _id, __v, clerkUserId, ...fields } = user.toObject()
  return { ...fields, id: _id.toString() }
}

const serializeReceipt = (receipt, stampImageDataUrl) => ({
  receiptId: receipt.receiptId,
  shopName: receipt.shopName,
  customerName: receipt.customerName,
  productName: receipt.productName,
  pricePaid: receipt.pricePaid,
  purchaseDate: receipt.purchaseDate,
  warrantyPeriod: receipt.warrantyPeriod,
  warrantyEndDate: receipt.warrantyEndDate,
  warrantyCoverage: receipt.warrantyCoverage,
  createdAt: receipt.createdAt?.toISOString(),
  ...(stampImageDataUrl ? { stampImageDataUrl } : {}),
})

const invalidRequest = (response, message, status = 400, code) =>
  response.status(status).json({
    error: message,
    ...(code ? { code } : {}),
  })

const isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.post('/api/complaints/draft', async (request, response) => {
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Sign in to generate a complaint draft.', 401)
  }

  const customer = await User.exists({
    clerkUserId: userId,
    role: 'customer',
    status: 'active',
  })
  if (!customer) {
    return invalidRequest(
      response,
      'An active customer account is required to generate a complaint draft.',
      403,
    )
  }

  const draftInput = validateComplaintDraftInput(request.body)
  if (!draftInput) {
    return invalidRequest(
      response,
      'Choose a valid issue type and provide a product name.',
    )
  }

  try {
    const draft = await generateComplaintDraft(draftInput)
    return response.json({ draft })
  } catch (error) {
    if (error instanceof ComplaintDraftError) {
      return invalidRequest(response, error.message, error.statusCode)
    }
    throw error
  }
})

app.get('/api/users/me', async (request, response) => {
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Sign in to continue.', 401)
  }

  const clerkUser = await clerkClient.users.getUser(userId)
  const emailAddress = normalizeEmail(
    clerkUser.primaryEmailAddress?.emailAddress,
  )
  if (!isValidEmail(emailAddress)) {
    return invalidRequest(response, 'Your verified email address is unavailable.', 400)
  }

  let user = await User.findOne({ clerkUserId: userId })
  if (!user) {
    user = await User.findOne({ emailAddress })
    if (user && !user.clerkUserId) {
      user.clerkUserId = userId
      await user.save()
    } else if (user?.clerkUserId !== userId) {
      user = null
    }
  }
  if (!user) {
    return invalidRequest(
      response,
      'No FadeSafe profile is linked to this account. Create your profile to continue.',
      404,
      'PROFILE_NOT_FOUND',
    )
  }

  await activatePendingSeller(user, autoActivateSellersForDevelopment)
  return response.json({ user: serializeUser(user) })
})

app.get('/api/seller/dashboard', async (request, response) => {
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Sign in to view your seller dashboard.', 401)
  }

  let seller = await User.findOne({
    clerkUserId: userId,
    role: 'seller',
  })
  if (!seller) {
    return invalidRequest(
      response,
      'No seller profile is linked to this account.',
      404,
    )
  }
  seller = await activatePendingSeller(
    seller,
    autoActivateSellersForDevelopment,
  )
  if (seller.status !== 'active') {
    return invalidRequest(
      response,
      'The seller account is awaiting verification.',
      403,
    )
  }

  const receipts = await Receipt.find({ sellerId: seller._id }).sort({
    createdAt: -1,
  })
  return response.json({
    receipts: receipts.map((receipt) => serializeReceipt(receipt)),
  })
})

app.post('/api/receipts', async (request, response) => {
  const {
    customerName,
    customerEmail,
    productName,
    pricePaid,
    purchaseDate,
    warrantyPeriod,
    warrantyEndDate,
    warrantyCoverage,
  } = request.body || {}
  const normalizedEmail = normalizeEmail(customerEmail)
  const parsedPrice = Number(pricePaid)

  if (
    typeof customerName !== 'string' ||
    !customerName.trim() ||
    !isValidEmail(normalizedEmail) ||
    typeof productName !== 'string' ||
    !productName.trim() ||
    !Number.isFinite(parsedPrice) ||
    parsedPrice < 0 ||
    !isValidDate(purchaseDate) ||
    !['3 months', '6 months', '12 months', '24 months'].includes(
      warrantyPeriod,
    ) ||
    !isValidDate(warrantyEndDate) ||
    typeof warrantyCoverage !== 'string' ||
    !warrantyCoverage.trim()
  ) {
    return invalidRequest(response, 'Complete all receipt details with valid values.')
  }
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Sign in to create a receipt.', 401)
  }

  let seller = await User.findOne({
    clerkUserId: userId,
    role: 'seller',
  })
  if (!seller) {
    return invalidRequest(
      response,
      'No seller profile is linked to this account.',
      404,
    )
  }
  seller = await activatePendingSeller(
    seller,
    autoActivateSellersForDevelopment,
  )
  if (seller.status !== 'active') {
    return invalidRequest(
      response,
      'The seller account is awaiting verification.',
      403,
    )
  }

  const receipt = await Receipt.create({
    receiptId: `FS-${randomBytes(6).toString('hex').toUpperCase()}`,
    sellerId: seller._id,
    shopName: seller.shopName || seller.fullName,
    customerName: customerName.trim(),
    customerEmail: normalizedEmail,
    productName: productName.trim(),
    pricePaid: parsedPrice,
    purchaseDate,
    warrantyPeriod,
    warrantyEndDate,
    warrantyCoverage: warrantyCoverage.trim(),
  })

  return response.status(201).json({ receipt: serializeReceipt(receipt) })
})

app.get('/api/receipts', async (request, response) => {
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Sign in to view your receipts.', 401)
  }

  const customer = await User.findOne({
    clerkUserId: userId,
    role: 'customer',
    status: 'active',
  })
  if (!customer) {
    return invalidRequest(
      response,
      'An active customer account is required to view receipts.',
      403,
    )
  }

  const receipts = await Receipt.find({
    customerEmail: customer.emailAddress,
  }).sort({ createdAt: -1 })

  return response.json({
    receipts: receipts.map((receipt) => serializeReceipt(receipt)),
  })
})

app.get('/api/receipts/:receiptId', async (request, response) => {
  const receipt = await Receipt.findOne({
    receiptId: request.params.receiptId,
  })
  if (!receipt) {
    return invalidRequest(response, 'This receipt could not be found.', 404)
  }

  const seller = await User.findById(receipt.sellerId).select(
    'stampImageDataUrl',
  )
  return response.json({
    receipt: serializeReceipt(receipt, seller?.stampImageDataUrl),
  })
})

app.post('/api/users', async (request, response) => {
  const {
    address,
    fullName,
    ownerName,
    phone,
    role,
    shopName,
    stampImageDataUrl,
  } = request.body || {}
  const { userId } = getAuth(request)
  if (!userId) {
    return invalidRequest(response, 'Verify your email to create a profile.', 401)
  }
  if (typeof fullName !== 'string' || !fullName.trim()) {
    return invalidRequest(response, 'Enter your full name.')
  }
  if (!['customer', 'seller'].includes(role)) {
    return invalidRequest(response, 'Choose a valid account type.')
  }
  const clerkUser = await clerkClient.users.getUser(userId)
  const emailAddress = normalizeEmail(
    clerkUser.primaryEmailAddress?.emailAddress,
  )
  if (!isValidEmail(emailAddress)) {
    return invalidRequest(response, 'Your verified email address is unavailable.', 400)
  }

  let existingUser = await User.findOne({ clerkUserId: userId })
  if (existingUser) {
    await activatePendingSeller(
      existingUser,
      autoActivateSellersForDevelopment,
    )
    return response.json({ user: serializeUser(existingUser) })
  }
  existingUser = await User.findOne({ emailAddress })
  if (existingUser) {
    if (existingUser.clerkUserId && existingUser.clerkUserId !== userId) {
      return invalidRequest(
        response,
        'An account already exists for this email.',
        409,
      )
    }
    existingUser.clerkUserId = userId
    await existingUser.save()
    await activatePendingSeller(
      existingUser,
      autoActivateSellersForDevelopment,
    )
    return response.json({ user: serializeUser(existingUser) })
  }

  const userDetails = {
    clerkUserId: userId,
    emailAddress,
    fullName: fullName.trim(),
    role,
    status:
      role === 'seller' && !autoActivateSellersForDevelopment
        ? 'pending'
        : 'active',
  }

  if (role === 'seller') {
    if (
      typeof shopName !== 'string' ||
      !shopName.trim() ||
      typeof ownerName !== 'string' ||
      !ownerName.trim() ||
      typeof address !== 'string' ||
      !address.trim() ||
      typeof phone !== 'string' ||
      !phone.trim() ||
      typeof stampImageDataUrl !== 'string' ||
      !/^data:image\/(png|jpeg);base64,/.test(stampImageDataUrl)
    ) {
      return invalidRequest(response, 'Complete all shop details and add a PNG or JPG stamp.')
    }
    if (Buffer.byteLength(stampImageDataUrl, 'utf8') > 7 * 1024 * 1024) {
      return invalidRequest(response, 'The stamp image must be 5 MB or smaller.', 413)
    }
    Object.assign(userDetails, {
      shopName: shopName.trim(),
      ownerName: ownerName.trim(),
      address: address.trim(),
      phone: phone.trim(),
      stampImageDataUrl,
    })
  }

  try {
    const user = await User.create(userDetails)
    return response.status(201).json({ user: serializeUser(user) })
  } catch (error) {
    if (error?.code === 11000) {
      return invalidRequest(response, 'An account already exists for this email.', 409)
    }
    throw error
  }
})

app.use((error, _request, response, _next) => {
  if (error?.type === 'entity.too.large') {
    return invalidRequest(response, 'The uploaded data is too large.', 413)
  }
  console.error('FadeSafe API request failed:', error?.stack || error?.message || 'Unknown error')
  return response.status(500).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'The request could not be completed.'
        : error?.message || 'The request could not be completed.',
  })
})

const seedDemoUsers = async () => {
  await User.updateOne(
    { emailAddress: 'customer@example.com' },
    {
      $setOnInsert: {
        fullName: 'Demo Customer',
        role: 'customer',
        status: 'active',
      },
    },
    { upsert: true },
  )
  await User.updateOne(
    { emailAddress: 'seller@example.com' },
    {
      $setOnInsert: {
        fullName: 'Demo Seller',
        role: 'seller',
        status: 'active',
        shopName: 'Demo Seller',
      },
    },
    { upsert: true },
  )
}

const start = async () => {
  if (!process.env.CLERK_SECRET_KEY || !process.env.CLERK_PUBLISHABLE_KEY) {
    throw new Error(
      'CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY are required in backend/.env.',
    )
  }
  if (!mongoUri) {
    throw new Error('MONGODB_URI is missing.')
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 })
  await seedDemoUsers()
  app.listen(port, '0.0.0.0', () => {
    console.log(`FadeSafe API listening on http://127.0.0.1:${port}`)
  })
}

start().catch((error) => {
  if (error?.message?.startsWith('CLERK_')) {
    console.error('FadeSafe API startup failed:', error.message)
  } else {
    console.error(
      'FadeSafe API could not connect to MongoDB. Check backend/.env and the Atlas Network Access allowlist. Credentials were not logged.',
    )
  }
  process.exit(1)
})
