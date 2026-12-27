<<<<<<< HEAD
import { useState } from 'react'
import {
  ArrowRight,
  Check,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Printer,
  ReceiptText,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { useParams } from 'react-router-dom'
import { getMockReceiptByToken } from '../services/api.js'

export function PublicReceiptPage() {
  const { token } = useParams()
  const receipt = getMockReceiptByToken(token)
  const [stage, setStage] = useState('email')
  const [otp, setOtp] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [error, setError] = useState('')

  if (!receipt) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7FAF7] px-5">
        <div className="w-full max-w-md rounded-[1.75rem] border border-[#D8E1DC] bg-white p-8 text-center shadow-[0_20px_50px_rgba(16,61,50,0.10)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE9E7] text-[#A33E38]">
            <ReceiptText className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-[#103D32]">
            Invalid receipt link
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            This QR code is not linked to an available receipt.
          </p>
        </div>
      </main>
    )
  }

  const handleSendOtp = async (event) => {
    event.preventDefault()
    setError('')
    setIsSendingOtp(true)
    await new Promise((resolve) =>
      globalThis.setTimeout(resolve, 650),
    )
    setIsSendingOtp(false)
    setStage('otp')
  }

  const handleOtpChange = (event) => {
    setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
    setError('')
  }

  const handleVerifyOtp = async (event) => {
    event.preventDefault()
    if (otp.length !== 6) {
      setError('Enter the 6-digit verification code.')
      return
    }
    setError('')
    setIsVerifying(true)
    await new Promise((resolve) =>
      globalThis.setTimeout(resolve, 650),
    )
    setIsVerifying(false)
    if (otp !== '123456') {
      setError('Incorrect OTP. Use the demo OTP 123456.')
      return
    }
    setStage('receipt')
  }

  if (stage !== 'receipt') {
    return (
      <main className="min-h-screen bg-[#F7FAF7] lg:grid lg:grid-cols-[55%_45%]">
        <section className="relative hidden overflow-hidden bg-[#103D32] px-[7vw] py-14 text-white lg:flex lg:flex-col lg:justify-center">
          <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#16866A]/25 blur-3xl" />
          <div className="absolute -right-28 bottom-12 h-80 w-80 rounded-full bg-[#DDF3E9]/10 blur-3xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="text-2xl font-bold tracking-tight">FadeSafe</span>
            </div>
            <p className="mt-14 text-sm font-bold uppercase tracking-[0.16em] text-[#A8DCC9]">
              Secure receipt access
            </p>
            <h2 className="mt-4 max-w-xl text-5xl font-bold leading-tight tracking-tight">
              Your warranty proof, protected.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-7 text-[#D7E7E1]">
              Verify the receipt owner before revealing purchase and warranty
              details.
            </p>
          </div>
        </section>

        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-[470px]">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A] shadow-[0_10px_24px_rgba(16,61,50,0.10)]">
              <LockKeyhole className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.16em] text-[#16866A]">
              Private receipt
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#103D32]">
              Verify your email
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#68786F] sm:text-base">
              We send a one-time code to the receipt owner before showing
              purchase details.
            </p>

            {stage === 'email' ? (
              <form onSubmit={handleSendOtp} noValidate>
                <div className="mt-7">
                  <label
                    htmlFor="receipt-email"
                    className="mb-2 block text-sm font-semibold text-[#26352F]"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
                      aria-hidden="true"
                    />
                    <input
                      id="receipt-email"
                      type="email"
                      value={receipt.customerEmail}
                      readOnly
                      className="h-12 w-full rounded-xl border border-[#D8E1DC] bg-[#F7FAF7] pl-12 pr-4 text-sm font-semibold text-[#26352F]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSendingOtp}
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#103D32_0%,#16866A_100%)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(16,61,50,0.20)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSendingOtp ? (
                      <LoaderCircle
                        className="h-5 w-5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    )}
                    {isSendingOtp ? 'Sending code...' : 'Send code'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} noValidate>
                <div className="mt-7">
                  <div className="rounded-2xl border border-[#D7E9E1] bg-[#F2FAF6] px-4 py-3 text-sm text-[#68786F]">
                    Demo OTP:{' '}
                    <span className="font-bold text-[#103D32]">123456</span>
                  </div>
                  <label
                    htmlFor="receipt-otp"
                    className="mb-2 mt-5 block text-sm font-semibold text-[#26352F]"
                  >
                    6-digit verification code
                  </label>
                  <input
                    id="receipt-otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={handleOtpChange}
                    autoFocus
                    className={`h-14 w-full rounded-xl border bg-white px-4 text-center text-xl font-bold tracking-[0.45em] text-[#103D32] transition focus:ring-4 ${
                      error
                        ? 'border-[#C95D57] focus:border-[#C95D57] focus:ring-[#FCE9E7]'
                        : 'border-[#D8E1DC] focus:border-[#16866A] focus:ring-[#DDF3E9]'
                    }`}
                    placeholder="000000"
                  />
                  {error ? (
                    <p
                      role="alert"
                      className="mt-3 text-sm text-[#A33E38]"
                    >
                      {error}
                    </p>
                  ) : null}
                </div>
                <button
                  type="submit"
                  disabled={isVerifying}
                  className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#103D32_0%,#16866A_100%)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(16,61,50,0.20)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isVerifying ? (
                    <LoaderCircle
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  )}
                  {isVerifying ? 'Verifying...' : 'Verify and view receipt'}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F7FAF7]">
      <header className="border-b border-[#D8E1DC] bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center px-5 sm:px-8 lg:px-12">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="ml-3 text-xl font-bold text-[#103D32]">
            FadeSafe
          </span>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16866A]">
          Receipt / {receipt.receiptId}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
          Your digital receipt
        </h1>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                <Store className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#103D32]">
                  {receipt.shopName}
                </h2>
                {receipt.shopAddress ? (
                  <p className="mt-1 text-sm leading-6 text-[#68786F]">
                    {receipt.shopAddress}
                  </p>
                ) : null}
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Seller-verified
                </span>
              </div>
            </div>

            <div className="mt-7 border-t border-[#EDF1EE] pt-7">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#68786F]">
                Purchase details
              </p>
              <h3 className="mt-4 text-2xl font-bold text-[#103D32]">
                {receipt.productName}
              </h3>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <ReceiptDetail
                  label="Amount paid"
                  value={`₹${receipt.pricePaid}`}
                />
                <ReceiptDetail
                  label="Purchased on"
                  value={formatReceiptDate(receipt.purchaseDate)}
                />
                <ReceiptDetail
                  label="Customer"
                  value={receipt.customerName}
                />
                <ReceiptDetail
                  label="Receipt no."
                  value={receipt.receiptId}
                />
              </dl>
            </div>
          </section>

          <aside className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
              <Check className="h-4 w-4" aria-hidden="true" />
              Active
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-[#68786F]">
              Warranty ends
            </p>
            <p className="mt-2 text-3xl font-bold text-[#103D32]">
              {formatReceiptDate(receipt.warrantyEndDate)}
            </p>
            <p className="mt-3 text-sm leading-6 text-[#46574F]">
              {receipt.warrantyCoverage}
            </p>
            <button
              type="button"
              onClick={() => globalThis.print()}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D8E1DC] bg-white px-5 text-sm font-bold text-[#46574F] transition hover:border-[#16866A]"
            >
              <Printer className="h-5 w-5" aria-hidden="true" />
              Print receipt
            </button>
          </aside>
        </div>
=======
import { useEffect, useState } from 'react'
import { CheckCircle2, ReceiptText, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getReceipt } from '../services/api.js'

export function PublicReceiptPage() {
  const { receiptId } = useParams()
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isCurrent = true
    getReceipt(receiptId)
      .then(({ receipt: loadedReceipt }) => {
        if (isCurrent) {
          setReceipt(loadedReceipt)
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false)
        }
      })
    return () => {
      isCurrent = false
    }
  }, [receiptId])

  return (
    <main className="min-h-screen bg-[#F7FAF7] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-lg font-bold text-[#103D32]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          FadeSafe
        </Link>

        <section className="mt-8 rounded-3xl border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-9">
          {isLoading ? (
            <p role="status" className="py-12 text-center text-[#68786F]">
              Loading your receipt...
            </p>
          ) : error ? (
            <div className="py-8 text-center">
              <h1 className="text-2xl font-bold text-[#103D32]">
                Receipt not available
              </h1>
              <p role="alert" className="mt-3 text-sm text-[#68786F]">
                {error}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-2 text-sm font-bold text-[#16866A] sm:w-fit">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Digital receipt
              </div>
              <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#16866A]">
                    {receipt.shopName}
                  </p>
                  <h1 className="mt-2 text-3xl font-bold text-[#103D32]">
                    {receipt.productName}
                  </h1>
                </div>
                <ReceiptText
                  className="mt-1 h-7 w-7 shrink-0 text-[#16866A]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-sm text-[#68786F]">
                Receipt {receipt.receiptId}
              </p>

              <dl className="mt-8 grid gap-5 border-y border-[#EDF1EE] py-6 sm:grid-cols-2">
                <ReceiptDetail label="Customer" value={receipt.customerName} />
                <ReceiptDetail label="Amount paid" value={`₹${receipt.pricePaid}`} />
                <ReceiptDetail
                  label="Purchase date"
                  value={formatDate(receipt.purchaseDate)}
                />
                <ReceiptDetail
                  label="Warranty period"
                  value={receipt.warrantyPeriod}
                />
                <ReceiptDetail
                  label="Warranty ends"
                  value={formatDate(receipt.warrantyEndDate)}
                />
              </dl>

              <div className="mt-7">
                <h2 className="text-lg font-bold text-[#103D32]">
                  Warranty coverage
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#46574F]">
                  {receipt.warrantyCoverage}
                </p>
              </div>
            </>
          )}
        </section>
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
      </div>
    </main>
  )
}

function ReceiptDetail({ label, value }) {
  return (
    <div>
<<<<<<< HEAD
      <dt className="text-sm text-[#68786F]">{label}</dt>
=======
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
        {label}
      </dt>
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}

<<<<<<< HEAD
function formatReceiptDate(dateValue) {
  if (!dateValue) {
    return 'Not available'
=======
function formatDate(dateValue) {
  if (!dateValue) {
    return ''
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
