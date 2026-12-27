import { LogOut, ShieldCheck } from 'lucide-react'
<<<<<<< HEAD
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { getCurrentUser, logoutMockUser } from '../services/api.js'
=======
import { useClerk } from '@clerk/react'
import { Link, useNavigate } from 'react-router-dom'
import { logoutMockUser } from '../services/api.js'
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
import { SellerNavigation } from './SellerNavigation.jsx'

export function SellerHeader() {
  const navigate = useNavigate()
<<<<<<< HEAD
  const currentUser = getCurrentUser()
  const sellerName =
    currentUser?.shopName ||
    currentUser?.fullName ||
    ''
  const sellerInitials = sellerName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0])
    .join('')
    .toUpperCase()
=======
  const { signOut } = useClerk()
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)

  const handleLogout = async () => {
    await signOut()
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#0C3128] bg-[#103D32] shadow-[0_8px_24px_rgba(16,61,50,0.16)]">
      <div className="mx-auto flex h-20 w-full items-center gap-10 px-5 sm:px-8 lg:px-12">
        <Link
          to="/seller/dashboard"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            FadeSafe
          </span>
        </Link>

        <SellerNavigation />

        <div className="flex shrink-0 items-center">
          {sellerName ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDF3E9] text-sm font-bold text-[#103D32]">
                {sellerInitials}
              </div>
              <span className="max-w-32 truncate text-base font-semibold text-[#D7E7E1]">
                {sellerName}
              </span>
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="ml-6 flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-base font-bold text-white transition hover:border-[#DDF3E9] hover:bg-white/15"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
      <nav className="border-t border-white/10 bg-[#103D32] lg:hidden">
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-3 py-2 sm:px-6">
          <SellerMobileLink to="/seller/dashboard">
            Overview
          </SellerMobileLink>
          <SellerMobileLink to="/seller/receipts/new">
            Receipts
          </SellerMobileLink>
          <SellerMobileLink to="/seller/complaints">
            Complaints
          </SellerMobileLink>
          <SellerMobileLink to="/seller/bills">
            Old bill approvals
          </SellerMobileLink>
        </div>
      </nav>
    </header>
  )
}

function SellerMobileLink({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
          isActive
            ? 'bg-[#DDF3E9] text-[#103D32]'
            : 'text-[#D7E7E1] hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  )
}
