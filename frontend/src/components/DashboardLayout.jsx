import { LogOut, ShieldCheck } from 'lucide-react'
import { useClerk } from '@clerk/react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser, logoutMockUser } from '../services/api.js'
import { SellerHeader } from './SellerHeader.jsx'
import { CustomerHeader } from './CustomerHeader.jsx'

export function DashboardLayout({
  children,
  showSellerNavigation = false,
  showCustomerNavigation = false,
}) {
  const navigate = useNavigate()
  const { signOut } = useClerk()
  const currentUser = getCurrentUser()

  const handleLogout = async () => {
    await signOut({ redirectUrl: '/login' })
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      {showSellerNavigation ? (
        <SellerHeader />
      ) : showCustomerNavigation ? (
        <CustomerHeader />
      ) : (
        <header className="border-b border-[#D8E1DC] bg-white">
        <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9]">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#103D32]">
              FadeSafe
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm font-semibold text-[#46574F] sm:block">
              {currentUser?.fullName || 'FadeSafe user'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-10 items-center gap-2 rounded-xl border border-[#D8E1DC] px-4 text-sm font-bold text-[#46574F] transition hover:border-[#16866A] hover:text-[#103D32]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </button>
          </div>
        </div>
        </header>
      )}
      <main className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        {children}
      </main>
    </div>
  )
}
