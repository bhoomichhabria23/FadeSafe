import { LogOut, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { logoutMockUser } from '../services/api.js'
import { SellerNavigation } from './SellerNavigation.jsx'

export function SellerHeader() {
  const navigate = useNavigate()

  const handleLogout = () => {
    logoutMockUser()
    navigate('/login', { replace: true })
  }

  return (
    <header className="border-b border-[#D8E1DC] bg-white">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
        <Link
          to="/seller/dashboard"
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <span className="text-xl font-bold tracking-tight text-[#103D32]">
            FadeSafe
          </span>
        </Link>

        <SellerNavigation />

        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#D8E1DC] px-4 text-sm font-bold text-[#46574F] transition hover:border-[#16866A] hover:text-[#103D32]"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </div>
    </header>
  )
}
