import { LogOut, ShieldCheck } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { getCurrentUser, logoutMockUser } from '../services/api.js'

export function CustomerHeader() {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()

  const handleLogout = () => {
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  return (
    <header className="border-b border-[#D8E1DC] bg-white">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
        <Link
          to="/customer/dashboard"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#103D32]">
            FadeSafe
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-2 lg:flex">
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

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm font-semibold text-[#46574F] sm:block">
            {currentUser?.fullName || 'Customer'}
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
  )
}

function CustomerNavLink({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `rounded-xl px-4 py-2 text-sm font-semibold transition ${
          isActive
            ? 'bg-[#DDF3E9] text-[#103D32]'
            : 'text-[#68786F] hover:bg-[#F2FAF6] hover:text-[#103D32]'
        }`
      }
    >
      {children}
    </NavLink>
  )
}
