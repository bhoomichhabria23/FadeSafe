import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import { RoleGuard } from './components/RoleGuard.jsx'
import {
  CustomerDashboard,
  SellerDashboard,
} from './pages/DashboardPages.jsx'
import { InProgressPage } from './pages/InProgressPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { SignupPage } from './pages/SignupPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route element={<RoleGuard requiredRole="customer" />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
          <Route
            path="/customer/bills/upload"
            element={<InProgressPage />}
          />
        </Route>
        <Route element={<RoleGuard requiredRole="seller" />}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route
            path="/seller/receipts/new"
            element={<InProgressPage />}
          />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
