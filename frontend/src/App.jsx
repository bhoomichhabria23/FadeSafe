import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom'
import { RoleGuard } from './components/RoleGuard.jsx'
import { CustomerReceiptPage } from './pages/CustomerReceiptPage.jsx'
import { CustomerWarrantiesPage } from './pages/CustomerWarrantiesPage.jsx'
import { CustomerReceiptDetailPage } from './pages/CustomerReceiptDetailPage.jsx'
import { PublicReceiptPage } from './pages/PublicReceiptPage.jsx'
import { CustomerComplaintPage } from './pages/CustomerComplaintPage.jsx'
import { CustomerUploadOldBillPage } from './pages/CustomerUploadOldBillPage.jsx'
import {
  CustomerDashboard,
  SellerDashboard,
} from './pages/DashboardPages.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { PublicReceiptPage } from './pages/PublicReceiptPage.jsx'
import { ReceiptQrPage } from './pages/ReceiptQrPage.jsx'
import { SellerComplaintPage } from './pages/SellerComplaintPage.jsx'
import { SellerComplaintsPage } from './pages/SellerComplaintsPage.jsx'
import { SellerOldBillsPage } from './pages/SellerOldBillsPage.jsx'
import { SellerOldBillReviewPage } from './pages/SellerOldBillReviewPage.jsx'
import { SellerReceiptPage } from './pages/SellerReceiptPage.jsx'
import { SignupPage } from './pages/SignupPage.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
<<<<<<< HEAD
        <Route path="/r/:token" element={<PublicReceiptPage />} />
=======
        <Route
          path="/receipt/:receiptId"
          element={<PublicReceiptPage />}
        />
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)
        <Route element={<RoleGuard requiredRole="customer" />}>
          <Route
            path="/customer/dashboard"
            element={<CustomerDashboard />}
          />
          <Route
            path="/customer/bills/upload"
            element={<CustomerUploadOldBillPage />}
          />
          <Route
            path="/customer/receipts"
            element={<CustomerReceiptPage />}
          />
          <Route
            path="/customer/warranties"
            element={<CustomerWarrantiesPage />}
          />
          <Route
            path="/customer/receipts/:receiptId"
            element={<CustomerReceiptDetailPage />}
          />
          <Route
            path="/customer/complaints"
            element={<CustomerComplaintPage />}
          />
          <Route
            path="/customer/complaints/:receiptId"
            element={<CustomerComplaintPage />}
          />
        </Route>
        <Route element={<RoleGuard requiredRole="seller" />}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route
            path="/seller/receipts/new"
            element={<SellerReceiptPage />}
          />
          <Route
            path="/seller/receipts/qr/:receiptId"
            element={<ReceiptQrPage />}
          />
          <Route
            path="/seller/complaints"
            element={<SellerComplaintsPage />}
          />
          <Route
            path="/seller/complaints/:customerId"
            element={<SellerComplaintPage />}
          />
          <Route path="/seller/bills" element={<SellerOldBillsPage />} />
          <Route
            path="/seller/bills/:customerId"
            element={<SellerOldBillReviewPage />}
          />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
