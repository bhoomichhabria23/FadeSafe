import { useState } from 'react'
import { LockKeyhole, LoaderCircle, Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout.jsx'
import { FormField } from '../components/FormField.jsx'
import { LoginOtpVerification } from '../components/LoginOtpVerification.jsx'
import {
  loginMockUser,
  sendLoginOtp,
  verifyLoginOtp,
} from '../services/api.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function LoginPage() {
  const navigate = useNavigate()
  const [stage, setStage] = useState('email')
  const [emailAddress, setEmailAddress] = useState('')
  const [otp, setOtp] = useState('')
  const [emailError, setEmailError] = useState('')
  const [apiError, setApiError] = useState('')
  const [showSignupLink, setShowSignupLink] = useState(false)
  const [otpNotice, setOtpNotice] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const validateEmailAddress = () => {
    if (!emailAddress.trim()) {
      setEmailError('Enter your email address.')
      return false
    }
    if (!emailPattern.test(emailAddress.trim())) {
      setEmailError('Enter a valid email address.')
      return false
    }
    setEmailError('')
    return true
  }

  const handleSendOtp = async (event) => {
    event.preventDefault()
    setApiError('')
    setShowSignupLink(false)
    if (!validateEmailAddress()) {
      return
    }
    setIsSendingOtp(true)
    try {
      await sendLoginOtp({ emailAddress: emailAddress.trim() })
      setStage('otp')
    } catch (error) {
      setApiError(error.message)
      setShowSignupLink(error.code === 'ACCOUNT_NOT_FOUND')
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerify = async () => {
    setApiError('')
    setIsVerifying(true)
    try {
      await verifyLoginOtp(otp)
      const currentUser = loginMockUser(emailAddress)
      navigate(
        currentUser.role === 'seller'
          ? '/seller/dashboard'
          : '/customer/dashboard',
      )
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
      await sendLoginOtp({ emailAddress: emailAddress.trim() })
      setOtpNotice('A fresh demo OTP is ready.')
    } catch (error) {
      setApiError(error.message)
    } finally {
      setIsResending(false)
    }
  }

  const handleChangeEmail = () => {
    setStage('email')
    setOtp('')
    setApiError('')
    setShowSignupLink(false)
    setOtpNotice('')
  }

  const handleEmailChange = (event) => {
    setEmailAddress(event.target.value)
    setEmailError('')
    setApiError('')
    setShowSignupLink(false)
    setStage('email')
  }

  const handleOtpChange = (nextOtp) => {
    setOtp(nextOtp)
    setApiError('')
  }

  return (
    <AuthLayout headline="Your warranty proof, safe from fading.">
      <div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
          <LockKeyhole className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-7 text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
          Welcome to FadeSafe
        </p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight text-[#103D32]">
          Sign in
        </h2>
        <p className="mt-3 text-base leading-7 text-[#68786F]">
          Use your email to access your receipts, warranties and complaints.
        </p>

        <form onSubmit={handleSendOtp} noValidate>
          <div className="mt-7">
            <FormField
              id="login-email"
              label="Email address"
              type="email"
              value={emailAddress}
              onChange={handleEmailChange}
              onBlur={validateEmailAddress}
              error={emailError}
              placeholder="you@example.com"
              autoComplete="email"
              icon={Mail}
            />

            {apiError && stage === 'email' ? (
              <div role="alert" className="mt-3 text-sm text-[#A33E38]">
                <p>{apiError}</p>
                {showSignupLink ? (
                  <Link
                    to="/signup"
                    className="mt-1 inline-block font-bold text-[#16866A] hover:text-[#103D32]"
                  >
                    Create a FadeSafe account
                  </Link>
                ) : null}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSendingOtp}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl border border-[#AFCFBE] bg-[#DDF3E9] px-5 text-sm font-bold text-[#103D32] transition hover:border-[#16866A] hover:bg-[#CDEADC] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSendingOtp ? (
                <LoaderCircle
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Mail className="h-5 w-5" aria-hidden="true" />
              )}
              {isSendingOtp ? 'Sending code...' : 'Send code'}
            </button>
          </div>
        </form>

        {stage === 'otp' ? (
          <LoginOtpVerification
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
        ) : null}

        <p className="mt-8 text-sm text-[#68786F]">
          New shop owner?{' '}
          <Link
            to="/signup"
            className="font-bold text-[#16866A] transition hover:text-[#103D32]"
          >
            Register your shop
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
