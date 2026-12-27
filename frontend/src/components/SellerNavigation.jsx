import { NavLink } from 'react-router-dom'

export function SellerNavigation() {
  return (
    <nav className="hidden flex-1 items-center justify-center lg:flex">
      <div className="flex items-center justify-center gap-1 overflow-x-auto">
        <SellerNavLink
          to="/seller/dashboard"
          end
        >
          Overview
        </SellerNavLink>
        <SellerNavLink to="/seller/receipts/new">
          Receipts
        </SellerNavLink>
        <SellerNavLink to="/seller/complaints">
          Complaints
        </SellerNavLink>
        <SellerNavLink to="/seller/bills">
          Old bill approvals
        </SellerNavLink>
      </div>
    </nav>
  )
}

function SellerNavLink({ to, end, children }) {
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
