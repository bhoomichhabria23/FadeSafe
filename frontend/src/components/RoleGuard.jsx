import { Navigate, Outlet } from 'react-router-dom'
import { getCurrentUser } from '../services/api.js'

export function RoleGuard({ requiredRole }) {
  const currentUser = getCurrentUser()

  if (!currentUser) {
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
