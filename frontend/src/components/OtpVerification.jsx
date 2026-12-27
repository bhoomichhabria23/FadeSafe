import { useState } from 'react'
import { LoaderCircle, MailCheck } from 'lucide-react'

export function OtpVerification({
  emailAddress,
  otp,
  onOtpChange,
  onVerify,
  onResend,
  onChangeEmail,
  isVerifying,
  isResending,
  error,
  notice,
}) {
  const [inlineError, setInlineError] = useState('')

  const handleOtpChange = (event) => {
    const nextOtp = event.target.value.replace(/\D/g, '').slice(0, 6)
    onOtpChange(nextOtp)
    setInlineError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (otp.length !== 6) {
      setInlineError('Enter the 6-digit OTP.')
      return
    }
    setInlineError('')
    onVerify()
  }

  const visibleError = inlineError || error

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-6 rounded-2xl border border-[#D7E9E1] bg-[#F2FAF6] p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-[#DDF3E9] p-2 text-[#16866A]">
            <MailCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#26352F]">
              OTP sent to {emailAddress}
            </p>
            <p className="mt-1 text-sm text-[#68786F]">
              Demo OTP: <span className="font-bold text-[#103D32]">123456</span>
            </p>
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor="otp"
          className="mb-2 block text-sm font-semibold text-[#26352F]"
        >
          6-digit OTP
        </label>
        <input
          id="otp"
          name="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={otp}
          onChange={handleOtpChange}
          autoFocus
          aria-invalid={Boolean(visibleError)}
          aria-describedby={visibleError ? 'otp-error' : undefined}
          className={`h-14 w-full rounded-xl border bg-white px-4 text-center text-xl font-bold tracking-[0.45em] text-[#103D32] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] ${
            visibleError
              ? 'border-[#C95D57] focus:border-[#C95D57] focus:ring-[#FCE9E7]'
              : 'border-[#D8E1DC]'
          }`}
          placeholder="000000"
        />
        {visibleError ? (
          <p id="otp-error" role="alert" className="mt-2 text-sm text-[#A33E38]">
            {visibleError}
          </p>
        ) : null}
        {notice && !visibleError ? (
          <p role="status" className="mt-2 text-sm text-[#16866A]">
            {notice}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isVerifying}
        className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.18)] transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isVerifying ? (
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : null}
        {isVerifying ? 'Verifying...' : 'Verify'}
      </button>

      <div className="mt-5 flex items-center justify-between gap-4 text-sm">
        <button
          type="button"
          onClick={onResend}
          disabled={isResending}
          className="font-semibold text-[#16866A] transition hover:text-[#103D32] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isResending ? 'Resending...' : 'Resend OTP'}
        </button>
        <button
          type="button"
          onClick={onChangeEmail}
          className="font-semibold text-[#68786F] transition hover:text-[#103D32]"
        >
          Change email
        </button>
      </div>
    </form>
  )
}
