import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  FileSearch,
  Hourglass,
  MessageCircle,
  Clock3,
  Plus,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { DashboardLayout } from '../components/DashboardLayout.jsx'
import {
  getCurrentUser,
  getCustomerMockComplaints,
  getCustomerMockReceipts,
  getCustomerReceipts,
} from '../services/api.js'

export function CustomerDashboard() {
  const currentUser = getCurrentUser()
  const cachedReceipts = useMemo(
    () => getCustomerMockReceipts(currentUser?.emailAddress || ''),
    [currentUser?.emailAddress],
  )
  const recentComplaints = useMemo(
    () =>
      getCustomerMockComplaints(currentUser?.emailAddress || '')
        .slice()
        .reverse()
        .slice(0, 3),
    [currentUser?.emailAddress],
  )
  const [receipts, setReceipts] = useState(cachedReceipts)
  const [isLoadingReceipts, setIsLoadingReceipts] = useState(true)
  const [receiptsError, setReceiptsError] = useState('')
  const firstName =
    currentUser?.fullName?.trim().split(' ')[0] || 'Customer'
  const warranties = receipts.map((receipt) => ({
    ...receipt,
    status: getWarrantyStatus(receipt.warrantyEndDate),
  }))
  const activeCount = warranties.filter(
    (warranty) => warranty.status === 'Active',
  ).length
  const expiringCount = warranties.filter(
    (warranty) => warranty.status === 'Expiring',
  ).length
  const expiredCount = warranties.filter(
    (warranty) => warranty.status === 'Expired',
  ).length

  useEffect(() => {
    let isCurrent = true
    getCustomerReceipts()
      .then((serverReceipts) => {
        if (isCurrent) {
          const serverReceiptIds = new Set(
            serverReceipts.map((receipt) => receipt.receiptId),
          )
          setReceipts([
            ...serverReceipts,
            ...cachedReceipts.filter(
              (receipt) => !serverReceiptIds.has(receipt.receiptId),
            ),
          ])
          setReceiptsError('')
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setReceipts(cachedReceipts)
          setReceiptsError(error.message)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingReceipts(false)
        }
      })
    return () => {
      isCurrent = false
    }
  }, [cachedReceipts])

  return (
    <DashboardLayout showCustomerNavigation>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Hello, {firstName}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#68786F]">
            Here's your warranty overview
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

      <section className="mt-7 grid gap-5 sm:grid-cols-3">
        <CustomerMetric
          icon={ShieldCheck}
          value={activeCount}
          label="Active"
          color="emerald"
        />
        <CustomerMetric
          icon={Clock3}
          value={expiringCount}
          label="Expiring soon"
          color="amber"
        />
        <CustomerMetric
          icon={CalendarDays}
          value={expiredCount}
          label="Expired"
          color="gray"
        />
      </section>
      {receiptsError ? (
        <p role="alert" className="mt-5 text-sm text-[#A33E38]">
          Could not refresh your warranty overview: {receiptsError}
        </p>
      ) : null}

      <section className="mt-6 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#103D32]">
              My warranties
            </h2>
          </div>
          <Link
            to="/customer/warranties"
            className="text-sm font-bold text-[#16866A] hover:text-[#103D32]"
          >
            View all
          </Link>
        </div>

        {isLoadingReceipts && warranties.length === 0 ? (
          <div
            role="status"
            className="mt-5 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center text-sm text-[#68786F]"
          >
            Loading your warranties...
          </div>
        ) : warranties.length > 0 ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {warranties.slice(0, 3).map((warranty) => (
              <WarrantyCard
                key={warranty.receiptId}
                warranty={warranty}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
            <div>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                <FileSearch className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-bold text-[#26352F]">
                No warranties saved yet
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#68786F]">
                Upload an old bill to start building your warranty record.
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-bold text-[#103D32]">
              Recent complaints
            </h2>
          </div>
          <Link
            to="/customer/complaints"
            className="text-sm font-bold text-[#16866A] hover:text-[#103D32]"
          >
            Raise complaint
          </Link>
        </div>
        {recentComplaints.length > 0 ? (
          <div className="mt-5 divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
            {recentComplaints.map((complaint) => (
              <article
                key={complaint.complaintId}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#103D32]">
                    {complaint.issueType}
                  </p>
                  <p className="mt-1 text-xs text-[#68786F]">
                    {complaint.complaintId}
                    {complaint.receiptId ? ` · ${complaint.receiptId}` : ''}
                  </p>
                </div>
                <span className="w-fit rounded-full bg-[#FFF3D9] px-3 py-1.5 text-xs font-bold text-[#8A5A10]">
                  {complaint.status}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-5 flex min-h-24 items-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 py-4">
            <p className="text-sm font-semibold text-[#68786F]">
              No complaints yet
            </p>
          </div>
        )}
      </section>
    </DashboardLayout>
  )
}

function WarrantyCard({ warranty }) {
  const statusStyles = {
    Active: 'bg-[#DDF3E9] text-[#16866A]',
    Expiring: 'bg-[#FFF3D9] text-[#8A5A10]',
    Expired: 'bg-[#EDF1EE] text-[#68786F]',
  }

  return (
    <article className="rounded-2xl border border-[#D8E1DC] bg-[#F7FAF7] p-5">
      <span
        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[warranty.status]}`}
      >
        {warranty.status}
      </span>
      <h3 className="mt-4 text-lg font-bold text-[#103D32]">
        {warranty.productName}
      </h3>
      <p className="mt-1 text-sm text-[#68786F]">{warranty.shopName}</p>
      <dl className="mt-5 space-y-3">
        <div>
          <dt className="text-xs text-[#68786F]">Warranty ends</dt>
          <dd className="mt-1 text-sm font-bold text-[#26352F]">
            {formatDashboardDate(warranty.warrantyEndDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#68786F]">Amount paid</dt>
          <dd className="mt-1 text-sm font-bold text-[#26352F]">
            ₹{warranty.pricePaid}
          </dd>
        </div>
      </dl>
      <div className="mt-5 flex gap-2">
        <Link
          to={`/customer/receipts/${warranty.receiptId}`}
          className="flex h-10 flex-1 items-center justify-center rounded-xl border border-[#D8E1DC] bg-white text-sm font-bold text-[#16866A] transition hover:border-[#16866A]"
        >
          View receipt
        </Link>
        <Link
          to="/customer/complaints"
          className="flex h-10 flex-1 items-center justify-center rounded-xl bg-[#103D32] text-sm font-bold text-white transition hover:bg-[#0C3128]"
        >
          Raise complaint
        </Link>
      </div>
    </article>
  )
}

function getWarrantyStatus(warrantyEndDate) {
  if (!warrantyEndDate) {
    return 'Active'
  }
  const endDate = new Date(`${warrantyEndDate}T00:00:00`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const daysRemaining = Math.ceil(
    (endDate.getTime() - today.getTime()) / 86400000,
  )
  if (daysRemaining < 0) {
    return 'Expired'
  }
  if (daysRemaining <= 30) {
    return 'Expiring'
  }
  return 'Active'
}

function formatDashboardDate(dateValue) {
  if (!dateValue) {
    return 'Not available'
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function CustomerMetric({ icon: Icon, value, label, color }) {
  const colorClasses = {
    emerald: 'bg-[#DDF3E9] text-[#16866A]',
    amber: 'bg-[#FFF3D9] text-[#9A6B16]',
    gray: 'bg-[#EDF1EE] text-[#68786F]',
  }

  return (
    <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[color]}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-5 text-3xl font-bold text-[#103D32]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[#68786F]">{label}</p>
    </div>
  )
}

export function SellerDashboard() {
  const currentUser = getCurrentUser()
  const shopName = currentUser?.shopName || currentUser?.fullName || 'Your shop'
  const [dateRange, setDateRange] = useState('Last 30 days')

  return (
    <DashboardLayout showSellerNavigation>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Welcome back, {shopName}
          </h1>
        </div>
        <label className="relative flex h-11 items-center gap-2 rounded-xl border border-[#D8E1DC] bg-white px-4 text-sm font-semibold text-[#46574F]">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <select
            aria-label="Dashboard date range"
            value={dateRange}
            onChange={(event) => setDateRange(event.target.value)}
            className="appearance-none bg-transparent pr-6 text-sm font-semibold text-[#46574F] focus:outline-none"
          >
            <option>Last 30 days</option>
            <option>Last 7 days</option>
            <option>Last 90 days</option>
            <option>This year</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-4 h-4 w-4 text-[#68786F]"
            aria-hidden="true"
          />
        </label>
      </div>

      <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          icon={ReceiptText}
          value="0"
          label="Total receipts"
          color="emerald"
        />
        <DashboardMetric
          icon={ShieldCheck}
          value="0"
          label="Active warranties"
          color="green"
        />
        <DashboardMetric
          icon={Hourglass}
          value="0"
          label="Pending verifications"
          color="amber"
        />
        <DashboardMetric
          icon={MessageCircle}
          value="0"
          label="Open complaints"
          color="rose"
        />
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
        <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#103D32]">
                Warranty analytics
              </h2>
              <p className="mt-1 text-sm text-[#68786F]">
                Receipt and warranty activity
              </p>
            </div>
            <BarChart3
              className="h-5 w-5 text-[#16866A]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-6 flex min-h-52 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
            <div>
              <p className="font-bold text-[#26352F]">
                No analytics data yet
              </p>
              <p className="mt-2 text-sm text-[#68786F]">
                Warranty activity will appear after receipts are created.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#103D32]">
                Pending verifications
              </h2>
              <p className="mt-1 text-sm text-[#68786F]">
                Warranty proofs awaiting review
              </p>
            </div>
            <Hourglass
              className="h-5 w-5 text-[#9A6B16]"
              aria-hidden="true"
            />
          </div>
          <div className="mt-6 flex min-h-52 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
            <p className="text-sm font-semibold text-[#68786F]">
              No pending verifications
            </p>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
        <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#103D32]">
              Recent warranty receipts
            </h2>
            <Link
              to="/seller/receipts/new"
              className="text-sm font-bold text-[#16866A] hover:text-[#103D32]"
            >
              View all
            </Link>
          </div>
          <div className="mt-5 flex min-h-44 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
            <div>
              <p className="font-bold text-[#26352F]">
                No warranty receipts yet
              </p>
              <p className="mt-2 text-sm text-[#68786F]">
                Create a receipt to start your warranty history.
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[1.5rem] bg-[#103D32] p-6 text-white shadow-[0_18px_44px_rgba(16,61,50,0.18)]">
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#16866A]/30" />
          <div className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#103D32]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-bold">
              Create a new warranty receipt
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#D7E7E1]">
              Generate a QR warranty receipt for your customer.
            </p>
            <Link
              to="/seller/receipts/new"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-[#DDF3E9] px-5 text-sm font-bold text-[#103D32] transition hover:bg-white"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              Create receipt
            </Link>
          </div>
        </div>
      </section>
    </DashboardLayout>
  )
}

function DashboardMetric({ icon: Icon, value, label, color }) {
  const colorClasses = {
    emerald: 'bg-[#DDF3E9] text-[#16866A]',
    amber: 'bg-[#FFF3D9] text-[#9A6B16]',
    green: 'bg-[#EDF7F2] text-[#16866A]',
    rose: 'bg-[#FCE9E7] text-[#A33E38]',
  }

  return (
    <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${colorClasses[color]}`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-5 text-3xl font-bold text-[#103D32]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[#68786F]">{label}</p>
    </div>
  )
}
