import { LogOut, ShieldCheck } from 'lucide-react'
import { useClerk } from '@clerk/react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { getCurrentUser, logoutMockUser } from '../services/api.js'

export function CustomerHeader() {
  const navigate = useNavigate()
  const { signOut } = useClerk()
  const currentUser = getCurrentUser()

  const handleLogout = async () => {
    await signOut({ redirectUrl: '/login' })
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  const customerInitials = (currentUser?.fullName || 'Customer')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((namePart) => namePart[0])
    .join('')
    .toUpperCase()

  return (
    <header className="sticky top-0 z-40 border-b border-[#0C3128] bg-[#103D32] shadow-[0_8px_24px_rgba(16,61,50,0.16)]">
      <div className="mx-auto flex h-20 w-full items-center gap-10 px-5 sm:px-8 lg:px-12">
        <Link
          to="/customer/dashboard"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white">
            FadeSafe
          </span>
        </Link>

        <nav className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          <CustomerNavLink to="/customer/dashboard" end>
            Dashboard
          </CustomerNavLink>
          <CustomerNavLink to="/customer/warranties">
            My warranties
          </CustomerNavLink>
          <CustomerNavLink to="/customer/receipts">
            Receipts
          </CustomerNavLink>
          <CustomerNavLink to="/customer/bills/upload">
            Upload old bill
          </CustomerNavLink>
          <CustomerNavLink to="/customer/complaints">
            My complaints
          </CustomerNavLink>
        </nav>

        <div className="flex shrink-0 items-center">
          <div className="hidden items-center gap-3 md:flex">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DDF3E9] text-sm font-bold text-[#103D32]">
              {customerInitials}
            </div>
            <span className="max-w-32 truncate text-base font-semibold text-[#D7E7E1]">
              {currentUser?.fullName || 'Customer'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="ml-6 flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-base font-bold text-white transition hover:border-[#DDF3E9] hover:bg-white/15"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
      <nav className="border-t border-white/10 bg-[#103D32] lg:hidden">
        <div className="mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-3 py-2 sm:px-6">
          <CustomerNavLink to="/customer/dashboard" end>
            Dashboard
          </CustomerNavLink>
          <CustomerNavLink to="/customer/warranties">
            My warranties
          </CustomerNavLink>
          <CustomerNavLink to="/customer/receipts">
            Receipts
          </CustomerNavLink>
          <CustomerNavLink to="/customer/bills/upload">
            Upload old bill
          </CustomerNavLink>
          <CustomerNavLink to="/customer/complaints">
            My complaints
          </CustomerNavLink>
        </div>
      </nav>
    </header>
  )
}

function CustomerNavLink({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-lg px-3 py-2 text-base font-semibold transition xl:px-4 ${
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
