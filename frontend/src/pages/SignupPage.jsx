import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  Clock3,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout.jsx'
import { FormField } from '../components/FormField.jsx'
import { OtpVerification } from '../components/OtpVerification.jsx'
import {
  completeShopOwnerSignup,
  approveShopOwnerDemo,
  loginMockUser,
  registerMockUser,
  sendSignupOtp,
  verifySignupOtp,
} from '../services/api.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function SignupPage() {
  const navigate = useNavigate()
  const [stage, setStage] = useState('details')
  const [fullName, setFullName] = useState('')
  const [emailAddress, setEmailAddress] = useState('')
  const [accountType, setAccountType] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [otp, setOtp] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [apiError, setApiError] = useState('')
  const [otpNotice, setOtpNotice] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [shopDetails, setShopDetails] = useState({
    shopName: '',
    ownerName: '',
    address: '',
    phone: '',
    stampImage: null,
  })
  const [shopErrors, setShopErrors] = useState({})
  const [isCompletingSignup, setIsCompletingSignup] = useState(false)

  const validateDetails = () => {
    const nextErrors = {}
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name.'
    }
    if (!emailAddress.trim()) {
      nextErrors.emailAddress = 'Enter your email address.'
    } else if (!emailPattern.test(emailAddress.trim())) {
      nextErrors.emailAddress = 'Enter a valid email address.'
    }
    if (!accountType) {
      nextErrors.accountType = 'Choose an account type.'
    }
    if (!acceptedTerms) {
      nextErrors.acceptedTerms = 'Accept the terms to continue.'
    }
    setFormErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleDetailsSubmit = async (event) => {
    event.preventDefault()
    setApiError('')
    if (!validateDetails()) {
      return
    }
    setIsSendingOtp(true)
    try {
      await sendSignupOtp({
        emailAddress: emailAddress.trim(),
        fullName: fullName.trim(),
        accountType,
      })
      setStage('otp')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerify = async () => {
    setApiError('')
    setIsVerifying(true)
    try {
      await verifySignupOtp(otp)
      if (accountType === 'shopOwner') {
        setShopDetails((currentDetails) => ({
          ...currentDetails,
          ownerName: fullName,
        }))
        setStage('shopDetails')
      } else {
        registerMockUser({
          emailAddress,
          fullName,
          role: 'customer',
        })
        loginMockUser(emailAddress)
        navigate('/customer/dashboard', { replace: true })
      }
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setApiError('')
    setOtpNotice('')
    setIsResending(true)
    try {
      await sendSignupOtp({
        emailAddress: emailAddress.trim(),
        fullName: fullName.trim(),
        accountType,
      })
      setOtpNotice('A fresh demo OTP is ready.')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsResending(false)
    }
  }

  const handleChangeEmail = () => {
    setStage('details')
    setOtp('')
    setApiError('')
    setOtpNotice('')
  }

  const handleOtpChange = (nextOtp) => {
    setOtp(nextOtp)
    setApiError('')
  }

  const handleShopDetailsSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!shopDetails.shopName.trim()) {
      nextErrors.shopName = 'Enter your shop name.'
    }
    if (!shopDetails.ownerName.trim()) {
      nextErrors.ownerName = 'Enter the owner name.'
    }
    if (!shopDetails.address.trim()) {
      nextErrors.address = 'Enter your shop address.'
    }
    if (!shopDetails.phone.trim()) {
      nextErrors.phone = 'Enter a mobile number.'
    }
    if (!shopDetails.stampImage) {
      nextErrors.stampImage = 'Add a stamp image.'
    }
    setShopErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return
    }
    setApiError('')
    setIsCompletingSignup(true)
    try {
      await completeShopOwnerSignup({
        emailAddress,
        fullName,
        shopDetails,
      })
      setStage('pending')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsCompletingSignup(false)
    }
  }

  const handleApproveDemo = () => {
    approveShopOwnerDemo(emailAddress)
    navigate('/seller/dashboard', { replace: true })
  }

  const updateShopDetails = (field, value) => {
    setShopDetails((currentDetails) => ({
      ...currentDetails,
      [field]: value,
    }))
    setShopErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
    }))
  }

  if (stage === 'shopDetails') {
    return (
      <SignupOnboardingLayout>
        <ShopDetailsForm
          shopDetails={shopDetails}
          shopErrors={shopErrors}
          apiError={apiError}
          isCompletingSignup={isCompletingSignup}
          onShopDetailsChange={updateShopDetails}
          onSubmit={handleShopDetailsSubmit}
        />
      </SignupOnboardingLayout>
    )
  }

  if (stage === 'pending') {
    return (
      <SignupOnboardingLayout>
        <PendingVerification onApproveDemo={handleApproveDemo} />
      </SignupOnboardingLayout>
    )
  }

  return (
    <AuthLayout headline="Save it before it fades.">
      {stage === 'details' ? (
        <>
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
              FadeSafe signup
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32]">
              Create your account
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#68786F]">
              Save purchase proof and warranty history in one place.
            </p>
          </div>

          <form onSubmit={handleDetailsSubmit} noValidate>
            <div className="space-y-5">
              <FormField
                id="signup-name"
                label="Full name"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value)
                  setFormErrors((currentErrors) => ({
                    ...currentErrors,
                    fullName: '',
                  }))
                }}
                error={formErrors.fullName}
                placeholder="Your full name"
                autoComplete="name"
                icon={UserRound}
              />

              <FormField
                id="signup-email"
                label="Email address"
                type="email"
                value={emailAddress}
                onChange={(event) => {
                  setEmailAddress(event.target.value)
                  setFormErrors((currentErrors) => ({
                    ...currentErrors,
                    emailAddress: '',
                  }))
                  setApiError('')
                }}
                error={formErrors.emailAddress}
                placeholder="you@example.com"
                autoComplete="email"
                icon={Mail}
              />

              <fieldset>
                <legend className="mb-3 text-sm font-semibold text-[#26352F]">
                  I am a
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <AccountCard
                    icon={UserRound}
                    title="Customer"
                    description="Save receipts and raise complaints."
                    selected={accountType === 'customer'}
                    onClick={() => {
                      setAccountType('customer')
                      setFormErrors((currentErrors) => ({
                        ...currentErrors,
                        accountType: '',
                      }))
                    }}
                  />
                  <AccountCard
                    icon={Store}
                    title="Shop Owner"
                    description="Create warranty receipts."
                    selected={accountType === 'shopOwner'}
                    onClick={() => {
                      setAccountType('shopOwner')
                      setFormErrors((currentErrors) => ({
                        ...currentErrors,
                        accountType: '',
                      }))
                    }}
                  />
                </div>
                {formErrors.accountType ? (
                  <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                    {formErrors.accountType}
                  </p>
                ) : null}
              </fieldset>

              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#68786F]">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) => {
                      setAcceptedTerms(event.target.checked)
                      setFormErrors((currentErrors) => ({
                        ...currentErrors,
                        acceptedTerms: '',
                      }))
                    }}
                    aria-invalid={Boolean(formErrors.acceptedTerms)}
                    className="mt-1 h-4 w-4 rounded border-[#C8D2CD] accent-[#16866A]"
                  />
                  <span>
                    I agree to the Terms and Privacy Policy for using FadeSafe.
                  </span>
                </label>
                {formErrors.acceptedTerms ? (
                  <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                    {formErrors.acceptedTerms}
                  </p>
                ) : null}
              </div>
            </div>

            {apiError ? (
              <p role="alert" className="mt-4 text-sm text-[#A33E38]">
                {apiError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSendingOtp}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.18)] transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSendingOtp ? (
                <LoaderCircle
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {isSendingOtp ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-[#68786F]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-bold text-[#16866A] transition hover:text-[#103D32]"
            >
              Log in
            </Link>
          </p>
        </>
      ) : null}

      {stage === 'otp' ? (
        <>
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
              Verify your email
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32]">
              Enter your OTP
            </h2>
          </div>
          <OtpVerification
            emailAddress={emailAddress}
            otp={otp}
            onOtpChange={handleOtpChange}
            onVerify={handleVerify}
            onResend={handleResend}
            onChangeEmail={handleChangeEmail}
            isVerifying={isVerifying}
            isResending={isResending}
            error={apiError}
            notice={otpNotice}
          />
        </>
      ) : null}

    </AuthLayout>
  )
}

function SignupOnboardingLayout({ children }) {
  return (
    <main className="min-h-screen bg-[#F7FAF7]">
      <header className="border-b border-[#D8E1DC] bg-white">
        <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#103D32]">
              FadeSafe
            </span>
          </div>
        </div>
      </header>
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1180px] items-center px-5 py-10 sm:px-8 lg:px-12">
        <div className="w-full">
          {children}
        </div>
      </section>
    </main>
  )
}

function AccountCard({ icon: Icon, title, description, selected, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-2xl border p-4 text-left transition ${
        selected
          ? 'border-[#16866A] bg-[#F2FAF6] shadow-[0_8px_24px_rgba(22,134,106,0.10)]'
          : 'border-[#D8E1DC] bg-white hover:border-[#A7C8BA]'
      }`}
    >
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          selected
            ? 'bg-[#16866A] text-white'
            : 'bg-[#EDF4F0] text-[#68786F]'
        }`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-bold text-[#26352F]">{title}</p>
      <p className="mt-1 text-xs leading-5 text-[#68786F]">{description}</p>
    </button>
  )
}

function ShopDetailsForm({
  shopDetails,
  shopErrors,
  apiError,
  isCompletingSignup,
  onShopDetailsChange,
  onSubmit,
}) {
  const stampImageSize = shopDetails.stampImage
    ? `${Math.max(1, Math.round(shopDetails.stampImage.size / 1024))} KB`
    : ''

  const stampPreviewUrl = useMemo(
    () =>
      shopDetails.stampImage
        ? globalThis.URL.createObjectURL(shopDetails.stampImage)
        : '',
    [shopDetails.stampImage],
  )

  useEffect(
    () => () => {
      if (stampPreviewUrl) {
        globalThis.URL.revokeObjectURL(stampPreviewUrl)
      }
    },
    [stampPreviewUrl],
  )

  return (
    <>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
          Register your shop
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#68786F] sm:text-base">
          Set up your shop profile so customers know who issued their receipts.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)]">
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8"
        >
          <h3 className="text-xl font-bold text-[#103D32]">Shop details</h3>
          <p className="mt-2 text-sm leading-6 text-[#68786F]">
            These details appear on receipts you issue.
          </p>

          <div className="mt-6 space-y-5">
            <FormField
              id="shop-name"
              label="Shop name"
              value={shopDetails.shopName}
              onChange={(event) =>
                onShopDetailsChange('shopName', event.target.value)
              }
              error={shopErrors.shopName}
              placeholder="Your shop name"
              autoComplete="organization"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="owner-name"
                label="Owner name"
                value={shopDetails.ownerName}
                onChange={(event) =>
                  onShopDetailsChange('ownerName', event.target.value)
                }
                error={shopErrors.ownerName}
                placeholder="Owner name"
                autoComplete="name"
              />
              <FormField
                id="shop-phone"
                label="Mobile number"
                type="tel"
                value={shopDetails.phone}
                onChange={(event) =>
                  onShopDetailsChange('phone', event.target.value)
                }
                error={shopErrors.phone}
                placeholder="Mobile number"
                autoComplete="tel"
                icon={Phone}
              />
            </div>

            <FormField
              id="shop-address"
              label="Shop address"
              value={shopDetails.address}
              onChange={(event) =>
                onShopDetailsChange('address', event.target.value)
              }
              error={shopErrors.address}
              placeholder="Shop address"
              autoComplete="street-address"
            />

            <div>
              <h4 className="text-lg font-bold text-[#103D32]">Shop stamp</h4>
              <p className="mt-1 text-sm leading-6 text-[#68786F]">
                Upload a clear photo or scan of your stamp.
              </p>

              {shopDetails.stampImage ? (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#D8E1DC] bg-[#F7FAF7] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#26352F]">
                        {shopDetails.stampImage.name}
                      </p>
                      <p className="mt-1 text-xs text-[#68786F]">
                        PNG or JPG · {stampImageSize}
                      </p>
                    </div>
                  </div>
                  <label
                    htmlFor="stamp-image"
                    className="shrink-0 cursor-pointer text-sm font-bold text-[#16866A] hover:text-[#103D32]"
                  >
                    Change
                  </label>
                </div>
              ) : (
                <label
                  htmlFor="stamp-image"
                  className={`mt-4 flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed px-4 py-5 text-center transition ${
                    shopErrors.stampImage
                      ? 'border-[#C95D57] bg-[#FFF8F7]'
                      : 'border-[#BFD1C8] bg-[#F2FAF6] hover:border-[#16866A]'
                  }`}
                >
                  <Upload
                    className="h-5 w-5 text-[#16866A]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-[#46574F]">
                    Choose a stamp image
                  </span>
                </label>
              )}

              <input
                id="stamp-image"
                name="stamp-image"
                type="file"
                accept="image/png,image/jpeg"
                onChange={(event) =>
                  onShopDetailsChange(
                    'stampImage',
                    event.target.files?.[0] || null,
                  )
                }
                aria-invalid={Boolean(shopErrors.stampImage)}
                className="sr-only"
              />
              <p className="mt-2 text-xs text-[#68786F]">
                PNG or JPG up to 5 MB.
              </p>
              {shopErrors.stampImage ? (
                <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                  {shopErrors.stampImage}
                </p>
              ) : null}
            </div>
          </div>

          {apiError ? (
            <p role="alert" className="mt-4 text-sm text-[#A33E38]">
              {apiError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isCompletingSignup}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.18)] transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCompletingSignup ? (
              <LoaderCircle
                className="h-5 w-5 animate-spin"
                aria-hidden="true"
              />
            ) : null}
            {isCompletingSignup ? 'Registering...' : 'Register shop'}
          </button>
        </form>

        <aside className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
            <Store className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-5 text-xl font-bold text-[#103D32]">
            How it appears
          </h3>
          <p className="mt-2 text-sm leading-6 text-[#68786F]">
            Your stamp helps customers recognise official receipts from your shop.
          </p>

          <div className="mt-5 rounded-2xl border border-[#D8E1DC] bg-[#F7FAF7] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16866A]">
              Receipt preview
            </p>
            <p className="mt-4 text-lg font-bold text-[#103D32]">
              {shopDetails.shopName || 'Your shop name'}
            </p>
            <div className="mt-4 flex h-20 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#16866A] bg-white px-4">
              {stampPreviewUrl ? (
                <img
                  src={stampPreviewUrl}
                  alt="Uploaded shop stamp preview"
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-sm font-bold uppercase tracking-[0.08em] text-[#103D32]">
                  Your stamp
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3">
            <Check
              className="mt-0.5 h-5 w-5 shrink-0 text-[#16866A]"
              aria-hidden="true"
            />
            <p className="text-sm leading-6 text-[#46574F]">
              Receipts you issue are marked Seller-verified.
            </p>
          </div>
        </aside>
      </div>
    </>
  )
}

function PendingVerification({ onApproveDemo }) {
  return (
    <div className="text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF3D9] text-[#9A6B16]">
        <Clock3 className="h-8 w-8" aria-hidden="true" />
      </div>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-[#9A6B16]">
        Shop submitted
      </p>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32]">
        Pending verification
      </h2>
      <p className="mt-3 text-sm leading-6 text-[#68786F]">
        Your shop details are pending verification. You can log in after the
        review is complete.
      </p>
      <button
        type="button"
        onClick={onApproveDemo}
        className="mt-7 inline-flex h-12 items-center justify-center rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
      >
        Approve (demo only)
      </button>
    </div>
  )
}
