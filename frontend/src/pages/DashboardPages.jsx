import {
  FileSearch,
  Plus,
  ReceiptText,
  Upload,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '../components/DashboardLayout.jsx'

export function CustomerDashboard() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Customer dashboard
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            My warranties
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Your saved purchase records and warranty proof will appear here.
          </p>
        </div>
        <Link
          to="/customer/bills/upload"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.16)] transition hover:bg-[#0C3128]"
        >
          <Upload className="h-5 w-5" aria-hidden="true" />
          Upload old bill
        </Link>
      </div>

      <section className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="min-h-64 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_40px_rgba(16,61,50,0.07)]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
            <FileSearch className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-lg font-bold text-[#103D32]">
            No warranties saved yet
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#68786F]">
            Upload an old bill to start building your warranty record.
          </p>
        </div>
      </section>
    </DashboardLayout>
  )
}

export function SellerDashboard() {
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller dashboard
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Warranty receipts
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Create QR warranty receipts and keep track of recent records.
          </p>
        </div>
        <Link
          to="/seller/receipts/new"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#16866A] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(22,134,106,0.22)] transition hover:bg-[#103D32]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          New receipt
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-[#103D32]">Recent receipts</h2>
        <div className="mt-4 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_40px_rgba(16,61,50,0.07)]">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
              <ReceiptText className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold text-[#26352F]">No receipts yet</p>
              <p className="mt-1 text-sm leading-6 text-[#68786F]">
                Create your first QR warranty receipt to see it here.
              </p>
            </div>
          </div>
        </div>
      </section>
    </DashboardLayout>
  )
}
