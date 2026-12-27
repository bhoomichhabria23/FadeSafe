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
        <h3 className="text-base font-bold text-[#26352F]">
          6-digit verification code
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#68786F]">
          Enter the code sent to your email.
        </p>
        <p className="mt-1 text-xs font-semibold text-[#16866A]">
          Demo OTP: 123456
        </p>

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
              className={`h-14 min-w-0 rounded-xl border bg-white text-center text-xl font-bold text-[#103D32] transition focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] sm:h-[58px] ${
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
          className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.18)] transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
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

        <div className="mt-5 flex items-center justify-between gap-4 text-sm">
          <button
            type="button"
            onClick={onChangeEmail}
            className="font-semibold text-[#68786F] transition hover:text-[#103D32]"
          >
            Change email
          </button>
          <button
            type="button"
            onClick={onResend}
            disabled={isResending}
            className="font-semibold text-[#16866A] transition hover:text-[#103D32] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? 'Resending...' : 'Resend code'}
          </button>
        </div>
      </div>
    </form>
  )
}
