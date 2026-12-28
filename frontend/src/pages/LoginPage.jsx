import { useEffect, useState } from 'react'
import { useAuth, useClerk, useSignIn } from '@clerk/react'
import { LockKeyhole, LoaderCircle, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout.jsx'
import { FormField } from '../components/FormField.jsx'
import { LoginOtpVerification } from '../components/LoginOtpVerification.jsx'
import { loadCurrentUser } from '../services/api.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const missingProfileMessage =
  'This sign-in has no FadeSafe profile. Restore the profile before signing in again.'

const throwClerkError = (error, fallbackMessage) => {
  if (error) {
    throw new Error(error.longMessage || error.message || fallbackMessage)
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { signOut } = useClerk()
  const { signIn } = useSignIn()
  const { getToken, isLoaded, isSignedIn } = useAuth()
  const [stage, setStage] = useState('email')
  const [emailAddress, setEmailAddress] = useState('')
  const [otp, setOtp] = useState('')
  const [emailError, setEmailError] = useState('')
  const [apiError, setApiError] = useState(location.state?.authNotice || '')
  const [showSignupLink, setShowSignupLink] = useState(false)
  const [otpNotice, setOtpNotice] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isResending, setIsResending] = useState(false)

  useEffect(() => {
    if (!isLoaded) {
      return
    }
    if (!isSignedIn) {
      return
    }

    let isCurrent = true
    getToken()
      .then((token) => loadCurrentUser(token))
      .then((currentUser) => {
        if (isCurrent) {
          navigate(
            currentUser.role === 'seller'
              ? '/seller/dashboard'
              : '/customer/dashboard',
            { replace: true },
          )
        }
      })
      .catch((error) => {
        if (isCurrent) {
          if (error.code === 'PROFILE_NOT_FOUND') {
            signOut()
              .then(() => {
                if (isCurrent) {
                  setStage('email')
                  setApiError(missingProfileMessage)
                }
              })
              .catch((signOutError) => {
                if (isCurrent) {
                  setApiError(
                    `Your FadeSafe profile is missing, and sign-out failed: ${signOutError.message}`,
                  )
                }
              })
          } else {
            setApiError(error.message)
          }
        }
      })

    return () => {
      isCurrent = false
    }
  }, [getToken, isLoaded, isSignedIn, navigate, signOut])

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
      const { error } = await signIn.create({
        identifier: emailAddress.trim(),
      })
      throwClerkError(error, 'Could not start sign-in.')
      const sendResult = await signIn.emailCode.sendCode()
      throwClerkError(sendResult.error, 'Could not send the email code.')
      setStage('otp')
    } catch (error) {
      setApiError(error.message)
      setShowSignupLink(
        error.code === 'PROFILE_NOT_FOUND' ||
          /not found|does not exist/i.test(error.message),
      )
    } finally {
      setIsSendingOtp(false)
    }
  }

  const handleVerify = async () => {
    setApiError('')
    setIsVerifying(true)
    try {
      const verifyResult = await signIn.emailCode.verifyCode({ code: otp })
      throwClerkError(verifyResult.error, 'The code could not be verified.')
      if (signIn.status !== 'complete') {
        throw new Error('Sign-in could not be completed. Request a new code.')
      }
      const finalizeResult = await signIn.finalize()
      throwClerkError(finalizeResult?.error, 'Sign-in could not be completed.')
      const currentUser = await loadCurrentUser(await getToken())
      navigate(
        currentUser.role === 'seller'
          ? '/seller/dashboard'
          : '/customer/dashboard',
      )
    } catch (error) {
      if (error.code === 'PROFILE_NOT_FOUND') {
        try {
          await signOut()
          setStage('email')
          setApiError(missingProfileMessage)
        } catch (signOutError) {
          setApiError(
            `Your FadeSafe profile is missing, and sign-out failed: ${signOutError.message}`,
          )
        }
      } else {
        setApiError(error.message)
      }
    } finally {
      setIsVerifying(false)
    }
  }

  const handleResend = async () => {
    setApiError('')
    setOtpNotice('')
    setIsResending(true)
    try {
      const sendResult = await signIn.emailCode.sendCode()
      throwClerkError(sendResult.error, 'Could not resend the email code.')
      setOtpNotice('A fresh code has been sent to your email.')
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
      <div className="relative overflow-hidden rounded-[1.75rem] border border-[#E2ECE6] bg-[linear-gradient(145deg,#FFFFFF_0%,#F7FAF7_100%)] px-5 py-7 shadow-[0_24px_60px_rgba(16,61,50,0.14)] backdrop-blur-xl sm:px-8">
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#DDF3E9]/70 blur-2xl" />
        <div className="relative">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(145deg,#DDF3E9_0%,#C4E8D8_100%)] text-[#16866A] shadow-[0_12px_28px_rgba(22,134,106,0.16)]">
          <LockKeyhole className="h-7 w-7" aria-hidden="true" />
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

        {isLoaded && isSignedIn && !apiError ? (
          <p role="status" className="mt-7 text-sm text-[#68786F]">
            Checking your FadeSafe profile...
          </p>
        ) : stage === 'email' ? (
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

              {apiError ? (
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
                className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#103D32_0%,#16866A_100%)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(16,61,50,0.20)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(16,61,50,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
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
        ) : null}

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

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2 text-center text-base text-[#68786F]">
          <span>New to FadeSafe?</span>
          <Link
            to="/signup"
            className="font-semibold text-[#16866A] transition hover:text-[#103D32]"
          >
            Create an account
          </Link>
        </div>
        </div>
      </div>
    </AuthLayout>
  )
}
