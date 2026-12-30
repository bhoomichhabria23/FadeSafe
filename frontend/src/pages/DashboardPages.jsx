import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '@clerk/react'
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
  getCustomerComplaints,
  getSellerDashboard,
} from '../services/api.js'
import { buildSellerDashboardData } from '../services/sellerDashboard.js'
import { useCustomerReceipts } from '../hooks/useCustomerReceipts.js'
import {
  getWarrantyDaysRemaining,
  getWarrantyStatus,
} from '../services/warrantyStatus.js'

export function CustomerDashboard() {
  const currentUser = getCurrentUser()
  const [complaints, setComplaints] = useState(null)
  const [complaintError, setComplaintError] = useState('')
  const {
    receipts: savedReceipts,
    error: receiptError,
    isLoading: isLoadingReceipts,
    retry: retryReceipts,
  } = useCustomerReceipts()
  const firstName =
    currentUser?.fullName?.trim().split(' ')[0] || 'Customer'
  const receipts = savedReceipts || []
  const recentComplaints = useMemo(
    () => (complaints || []).slice(0, 3),
    [complaints],
  )

  useEffect(() => {
    const controller = new AbortController()
    getCustomerComplaints(controller.signal)
      .then(setComplaints)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setComplaintError(error.message)
        }
      })
    return () => controller.abort()
  }, [])
  const warranties = receipts.map((receipt) => ({
    ...receipt,
    daysRemaining: getWarrantyDaysRemaining(receipt.warrantyEndDate),
    status: getWarrantyStatus(receipt.warrantyEndDate),
  }))
  const expiringWarranties = warranties
    .filter((warranty) => warranty.status === 'Expiring')
    .sort((first, second) => first.daysRemaining - second.daysRemaining)
  const activeCount = warranties.filter(
    (warranty) => warranty.status === 'Active',
  ).length
  const expiringCount = warranties.filter(
    (warranty) => warranty.status === 'Expiring',
  ).length
  const expiredCount = warranties.filter(
    (warranty) => warranty.status === 'Expired',
  ).length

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
          value={savedReceipts ? activeCount : '—'}
          label="Active"
          color="emerald"
        />
        <CustomerMetric
          icon={Clock3}
          value={savedReceipts ? expiringCount : '—'}
          label="Expiring soon"
          color="amber"
        />
        <CustomerMetric
          icon={CalendarDays}
          value={savedReceipts ? expiredCount : '—'}
          label="Expired"
          color="gray"
        />
      </section>
      {receiptError ? (
        <div
          role="alert"
          className="mt-5 flex flex-col gap-3 rounded-xl border border-[#F0C9C6] bg-[#FFF8F7] px-4 py-3 text-sm font-semibold text-[#A33E38] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Could not load your warranty data: {receiptError}</span>
          <button
            type="button"
            onClick={retryReceipts}
            className="w-fit rounded-lg border border-[#C95D57] px-3 py-1.5 text-sm font-bold text-[#A33E38] hover:bg-white"
          >
            Retry
          </button>
        </div>
      ) : null}
      {isLoadingReceipts ? (
        <p role="status" className="mt-5 text-sm font-semibold text-[#68786F]">
          Loading your warranty data…
        </p>
      ) : null}

      {expiringWarranties.length > 0 ? (
        <section
          aria-labelledby="warranty-reminders-heading"
          className="mt-6 rounded-[1.5rem] border border-[#F2D9A5] bg-[#FFF9E9] p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="warranty-reminders-heading"
                className="text-xl font-bold text-[#103D32]"
              >
                Warranty reminders
              </h2>
              <p className="mt-1 text-sm text-[#68786F]">
                Raise a complaint before your coverage ends.
              </p>
            </div>
            <Link
              to="/customer/warranties"
              className="text-sm font-bold text-[#16866A] hover:text-[#103D32]"
            >
              View all warranties
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {expiringWarranties.map((warranty) => {
              const reminderStyle =
                warranty.daysRemaining <= 1
                  ? 'border-[#F0C9C6] bg-[#FFF8F7]'
                  : warranty.daysRemaining <= 7
                    ? 'border-[#F2D9A5] bg-white'
                    : 'border-[#D8E1DC] bg-white'

              return (
                <article
                  key={warranty.receiptId}
                  className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${reminderStyle}`}
                >
                  <div>
                    <h3 className="font-bold text-[#103D32]">
                      {warranty.productName}
                    </h3>
                    <p className="mt-1 text-sm text-[#46574F]">
                      {getWarrantyReminderMessage(warranty.daysRemaining)} ·
                      Warranty ends{' '}
                      {formatDashboardDate(warranty.warrantyEndDate)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={`/customer/receipts/${encodeURIComponent(warranty.receiptId)}`}
                      className="text-sm font-bold text-[#16866A] hover:text-[#103D32]"
                    >
                      View receipt
                    </Link>
                    <Link
                      to={`/customer/complaints/${encodeURIComponent(warranty.receiptId)}`}
                      className="text-sm font-bold text-[#103D32] underline underline-offset-2"
                    >
                      Raise complaint
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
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

        {savedReceipts === null ? (
          <div className="mt-5 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
            <p className="text-sm font-semibold text-[#68786F]">
              {isLoadingReceipts
                ? 'Loading receipts…'
                : 'Warranty data is unavailable. Use Retry to try again.'}
            </p>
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
        {complaintError ? (
          <p role="alert" className="mt-5 text-sm font-semibold text-[#A33E38]">
            Could not load recent complaints: {complaintError}
          </p>
        ) : complaints === null ? (
          <p role="status" className="mt-5 text-sm font-semibold text-[#68786F]">
            Loading complaints...
          </p>
        ) : recentComplaints.length > 0 ? (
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
                <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${
                  complaint.status === 'Complaint accepted'
                    ? 'bg-[#DDF3E9] text-[#16866A]'
                    : complaint.status === 'Complaint rejected'
                      ? 'bg-[#FCE9E7] text-[#A33E38]'
                      : 'bg-[#FFF3D9] text-[#8A5A10]'
                }`}>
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
          to={`/customer/complaints/${encodeURIComponent(warranty.receiptId)}`}
          className="flex h-10 flex-1 items-center justify-center rounded-xl bg-[#103D32] text-sm font-bold text-white transition hover:bg-[#0C3128]"
        >
          Raise complaint
        </Link>
      </div>
    </article>
  )
}

function getWarrantyReminderMessage(daysRemaining) {
  if (daysRemaining === 0) {
    return 'Warranty expires today'
  }
  if (daysRemaining === 1) {
    return 'Warranty expires tomorrow'
  }
  return `Warranty expires in ${daysRemaining} days`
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
  const { getToken, isLoaded, isSignedIn } = useAuth()
  const currentUser = getCurrentUser()
  const shopName = currentUser?.shopName || currentUser?.fullName || 'Your shop'
  const [dateRange, setDateRange] = useState('Last 30 days')
  const [dashboardRecords, setDashboardRecords] = useState(null)
  const [dashboardError, setDashboardError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return undefined
    }

    let isCurrent = true
    const abortController = new AbortController()
    let timeoutId

    const loadDashboard = async () => {
      const timeout = new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          abortController.abort()
          reject(new Error('Dashboard request timed out. Please retry.'))
        }, 15000)
      })

      try {
        const request = (async () => {
          const token = await getToken()
          if (!token) {
            throw new Error('Your sign-in session is unavailable. Please sign in again.')
          }
          return getSellerDashboard(token, abortController.signal)
        })()
        const { receipts, oldBills, complaints } = await Promise.race([
          request,
          timeout,
        ])
        if (
          !Array.isArray(receipts) ||
          !Array.isArray(oldBills) ||
          !Array.isArray(complaints)
        ) {
          throw new Error('The seller dashboard response was invalid.')
        }
        if (isCurrent) {
          setDashboardRecords({
            receipts,
            complaints,
            oldBills,
          })
        }
      } catch (error) {
        if (isCurrent) {
          setDashboardError(
            abortController.signal.aborted
              ? 'Dashboard request timed out. Please retry.'
              : error.message,
          )
        }
      } finally {
        clearTimeout(timeoutId)
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadDashboard()

    return () => {
      isCurrent = false
      clearTimeout(timeoutId)
      abortController.abort()
    }
  }, [getToken, isLoaded, isSignedIn, refreshKey])

  const dashboardData = useMemo(
    () =>
      dashboardRecords
        ? buildSellerDashboardData({
            ...dashboardRecords,
            shopName,
            dateRange,
          })
        : null,
    [dashboardRecords, dateRange, shopName],
  )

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

      {isLoading ? (
        <p role="status" className="mt-5 text-sm font-semibold text-[#68786F]">
          Loading your seller dashboard…
        </p>
      ) : null}
      {dashboardError ? (
        <div
          role="alert"
          className="mt-5 flex flex-col gap-3 rounded-xl border border-[#F0C9C6] bg-[#FFF8F7] px-4 py-3 text-sm font-semibold text-[#A33E38] sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Could not load dashboard data: {dashboardError}</span>
          <button
            type="button"
            onClick={() => {
              setDashboardRecords(null)
              setDashboardError('')
              setIsLoading(true)
              setRefreshKey((current) => current + 1)
            }}
            className="w-fit rounded-lg border border-[#C95D57] px-3 py-1.5 text-sm font-bold text-[#A33E38] hover:bg-white"
          >
            Retry
          </button>
        </div>
      ) : null}

      <section className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardMetric
          icon={ReceiptText}
          value={dashboardData?.totalReceipts ?? '—'}
          label="Total receipts"
          color="emerald"
        />
        <DashboardMetric
          icon={ShieldCheck}
          value={dashboardData?.activeWarranties ?? '—'}
          label="Active warranties"
          color="green"
        />
        <DashboardMetric
          icon={Hourglass}
          value={dashboardData?.pendingVerifications ?? '—'}
          label="Pending verifications"
          color="amber"
        />
        <DashboardMetric
          icon={MessageCircle}
          value={dashboardData?.openComplaints ?? '—'}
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
          {dashboardData ? (
            <div className="mt-6 space-y-5 rounded-xl border border-[#D8E1DC] bg-[#F7FAF7] p-5">
              <p className="text-sm text-[#68786F]">
                {dashboardData.totalReceipts} receipts in {dateRange.toLowerCase()}
              </p>
              <WarrantyAnalyticsRow
                label="Active warranties"
                value={dashboardData.activeReceiptCount}
                total={
                  dashboardData.activeReceiptCount +
                  dashboardData.expiredReceiptCount
                }
                color="bg-[#16866A]"
              />
              <WarrantyAnalyticsRow
                label="Expired warranties"
                value={dashboardData.expiredReceiptCount}
                total={
                  dashboardData.activeReceiptCount +
                  dashboardData.expiredReceiptCount
                }
                color="bg-[#9AA69F]"
              />
            </div>
          ) : (
            <DashboardPanelMessage
              isLoading={isLoading}
              error={dashboardError}
              loadingText="Loading warranty activity…"
              emptyText="Create a warranty receipt to see activity here."
            />
          )}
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
          {dashboardData?.pendingBills.length ? (
            <ul className="mt-6 divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
              {dashboardData.pendingBills.slice(0, 4).map((bill, index) => (
                <li
                  key={`${bill.customerEmail}-${index}`}
                  className="px-4 py-3"
                >
                  <p className="text-sm font-bold text-[#26352F]">
                    {bill.customerName || bill.customerEmail}
                  </p>
                  <p className="mt-1 text-xs text-[#68786F]">
                    {bill.productName || 'Warranty proof awaiting review'}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <DashboardPanelMessage
              isLoading={isLoading}
              error={dashboardError}
              loadingText="Loading verification requests…"
              emptyText="No pending verifications"
            />
          )}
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
          {dashboardData?.recentReceipts.length ? (
            <ul className="mt-5 divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
              {dashboardData.recentReceipts.map((receipt) => (
                <li
                  key={receipt.receiptId}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-[#26352F]">
                      {receipt.productName}
                    </p>
                    <p className="mt-1 text-xs text-[#68786F]">
                      {receipt.customerName} · {receipt.receiptId}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-[#68786F]">
                    {formatReceiptCreatedAt(receipt.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <DashboardPanelMessage
              isLoading={isLoading}
              error={dashboardError}
              loadingText="Loading recent receipts…"
              emptyText="No warranty receipts in this date range."
            />
          )}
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

function DashboardPanelMessage({
  isLoading,
  error,
  loadingText,
  emptyText,
}) {
  const message = isLoading
    ? loadingText
    : error
      ? 'Dashboard data is unavailable.'
      : emptyText

  return (
    <div className="mt-6 flex min-h-44 items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
      <p className="text-sm font-semibold text-[#68786F]">{message}</p>
    </div>
  )
}

function WarrantyAnalyticsRow({ label, value, total, color }) {
  const percentage = total > 0 ? (value / total) * 100 : 0

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
        <span className="font-semibold text-[#46574F]">{label}</span>
        <span className="font-bold text-[#26352F]">{value}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-[#E8EEEA]"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={value}
      >
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function formatReceiptCreatedAt(value) {
  if (!value) {
    return 'Date unavailable'
  }
  const createdAt = new Date(value)
  if (Number.isNaN(createdAt.valueOf())) {
    return 'Date unavailable'
  }
  return createdAt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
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
