import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { Navigate, Outlet } from 'react-router-dom'
import {
  getCurrentUser,
  loadCurrentUser,
} from '../services/api.js'

export function RoleGuard({ requiredRole }) {
  const { getToken, isLoaded, isSignedIn } = useAuth()
  const [currentUser, setCurrentUser] = useState(getCurrentUser)
  const [profileLoadFailed, setProfileLoadFailed] = useState(false)

  useEffect(() => {
    let isCurrent = true
    if (
      isLoaded &&
      isSignedIn &&
      (!currentUser || currentUser._needsProfileRefresh)
    ) {
      const refreshProfile = async () => {
        try {
          const user = await loadCurrentUser(await getToken())
          if (isCurrent) {
            setCurrentUser(user)
          }
        } catch {
          if (isCurrent) {
            setProfileLoadFailed(true)
          }
        }
      }
      refreshProfile()
    }
    return () => {
      isCurrent = false
    }
  }, [currentUser, getToken, isLoaded, isSignedIn])

  if (
    !isLoaded ||
    (isSignedIn &&
      (!currentUser || currentUser._needsProfileRefresh) &&
      !profileLoadFailed)
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7FAF7] text-sm text-[#68786F]">
        Loading your FadeSafe account...
      </main>
    )
  }

  if (!isSignedIn || !currentUser) {
    return <Navigate to="/login" replace />
  }

  if (currentUser.role !== requiredRole) {
    return (
      <Navigate
        to={
          currentUser.role === 'seller'
            ? '/seller/dashboard'
            : '/customer/dashboard'
        }
        replace
      />
    )
  }

  return <Outlet />
}
