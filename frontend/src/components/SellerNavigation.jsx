import {
  FileText,
  Mail,
  ReceiptText,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

export function SellerNavigation() {
  return (
    <nav className="min-w-0 flex-1">
      <div className="flex items-center justify-center gap-1 overflow-x-auto">
        <SellerNavLink
          to="/seller/dashboard"
          icon={ReceiptText}
          end
        >
          Overview
        </SellerNavLink>
        <SellerNavLink to="/seller/receipts/new" icon={FileText}>
          Receipts
        </SellerNavLink>
        <SellerNavLink to="/seller/complaints" icon={Mail}>
          Complaints
        </SellerNavLink>
        <SellerNavLink to="/seller/bills" icon={FileText}>
          Old bill approvals
        </SellerNavLink>
      </div>
    </nav>
  )
}

function SellerNavLink({ to, icon: Icon, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex h-12 shrink-0 items-center gap-2 border-b-2 px-3 text-sm font-semibold transition xl:px-4 ${
          isActive
            ? 'border-[#16866A] text-[#103D32]'
            : 'border-transparent text-[#68786F] hover:text-[#103D32]'
        }`
      }
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {children}
    </NavLink>
  )
}
