import { useRef, useState } from 'react'
import { ArrowRight, LoaderCircle } from 'lucide-react'

export function LoginOtpVerification({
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
  const inputReferences = useRef([])
  const [inlineError, setInlineError] = useState('')

  const updateOtp = (nextOtp) => {
    onOtpChange(nextOtp)
    setInlineError('')
  }

  const handleDigitChange = (index, value) => {
    const digit = value.replace(/\D/g, '').slice(-1)
    const nextDigits = otp.padEnd(6, ' ').split('')
    nextDigits[index] = digit
    const nextOtp = nextDigits.join('').replace(/\s/g, '')
    updateOtp(nextOtp)
    if (digit && index < 5) {
      inputReferences.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      inputReferences.current[index - 1]?.focus()
    }
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const pastedOtp = event.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6)
    updateOtp(pastedOtp)
    inputReferences.current[Math.min(pastedOtp.length, 5)]?.focus()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (otp.length !== 6) {
      setInlineError('Enter the 6-digit verification code.')
      return
    }
    setInlineError('')
    onVerify()
  }

  const visibleError = inlineError || error

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mt-7">
<<<<<<< HEAD
        <div className="relative overflow-hidden rounded-2xl border border-[#D7E9E1] bg-[linear-gradient(135deg,#F7FAF7_0%,#EDF8F3_100%)] px-5 py-4 shadow-[0_10px_24px_rgba(16,61,50,0.06)]">
          <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#DDF3E9]/80" />
          <div className="relative">
            <h3 className="text-base font-bold text-[#26352F]">
              6-digit verification code
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#68786F]">
              Enter the code sent to your email.
            </p>
            <p className="mt-2 inline-flex rounded-full bg-[#DDF3E9] px-3 py-1 text-xs font-bold text-[#16866A]">
              Demo OTP: 123456
            </p>
          </div>
        </div>
=======
        <h3 className="text-base font-bold text-[#26352F]">
          6-digit verification code
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#68786F]">
          Enter the code sent to your email.
        </p>
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)

        <div
          className="mt-4 grid grid-cols-6 gap-2 sm:gap-3"
          onPaste={handlePaste}
        >
          {Array.from({ length: 6 }, (_, index) => (
            <input
              key={index}
              ref={(element) => {
                inputReferences.current[index] = element
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={otp[index] || ''}
              onChange={(event) =>
                handleDigitChange(index, event.target.value)
              }
              onKeyDown={(event) => handleKeyDown(index, event)}
              aria-label={`Verification code digit ${index + 1}`}
              aria-invalid={Boolean(visibleError)}
              className={`h-14 min-w-0 rounded-xl border-2 bg-white text-center text-xl font-bold text-[#103D32] shadow-[0_8px_18px_rgba(16,61,50,0.07)] transition focus:-translate-y-0.5 focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] sm:h-[58px] ${
                visibleError
                  ? 'border-[#C95D57] focus:border-[#C95D57] focus:ring-[#FCE9E7]'
                  : 'border-[#D8E1DC]'
              }`}
            />
          ))}
        </div>

        {visibleError ? (
          <p role="alert" className="mt-3 text-sm text-[#A33E38]">
            {visibleError}
          </p>
        ) : null}
        {notice && !visibleError ? (
          <p role="status" className="mt-3 text-sm text-[#16866A]">
            {notice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isVerifying}
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#103D32_0%,#16866A_100%)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(16,61,50,0.20)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(16,61,50,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isVerifying ? (
            <LoaderCircle
              className="h-5 w-5 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          )}
          {isVerifying ? 'Verifying...' : 'Verify and sign in'}
        </button>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onChangeEmail}
            className="h-11 rounded-xl border border-[#D8E1DC] bg-white text-sm font-semibold text-[#68786F] transition hover:border-[#16866A] hover:text-[#103D32]"
          >
            Change email
          </button>
          <button
            type="button"
            onClick={onResend}
            disabled={isResending}
            className="h-11 rounded-xl border border-[#D8E1DC] bg-[#F7FAF7] text-sm font-semibold text-[#16866A] transition hover:border-[#16866A] hover:text-[#103D32] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? 'Resending...' : 'Resend code'}
          </button>
        </div>
      </div>
    </form>
  )
}
