import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  FileText,
  ShieldCheck,
  Upload,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import {
  getCurrentUser,
  getCustomerMockReceipts,
  getCustomerReceipts,
} from '../services/api.js'

export function CustomerWarrantiesPage() {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  const [activeFilter, setActiveFilter] = useState('All')
  const cachedReceipts = useMemo(
    () => getCustomerMockReceipts(currentUser?.emailAddress || ''),
    [currentUser?.emailAddress],
  )
  const [receipts, setReceipts] = useState(cachedReceipts)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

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
          setLoadError('')
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setReceipts(cachedReceipts)
          setLoadError(error.message)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoading(false)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [cachedReceipts])

  const warrantyStatus = (warrantyEndDate) => {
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

  const warranties = useMemo(
    () =>
      receipts.map((receipt) => ({
        ...receipt,
        status: warrantyStatus(receipt.warrantyEndDate),
      })),
    [receipts],
  )

  const filteredWarranties =
    activeFilter === 'All'
      ? warranties
      : warranties.filter(
          (warranty) => warranty.status === activeFilter,
        )

  const counts = {
    All: warranties.length,
    Active: warranties.filter(
      (warranty) => warranty.status === 'Active',
    ).length,
    Expiring: warranties.filter(
      (warranty) => warranty.status === 'Expiring',
    ).length,
    Expired: warranties.filter(
      (warranty) => warranty.status === 'Expired',
    ).length,
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
              My warranties
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#68786F]">
              Find your receipts and see what is still covered.
            </p>
          </div>
          <Link
            to="/customer/bills/upload"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
          >
            <Upload className="h-5 w-5" aria-hidden="true" />
            Upload old bill
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {['All', 'Active', 'Expiring', 'Expired'].map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`flex h-20 items-center justify-between rounded-2xl border px-5 text-left transition ${
                activeFilter === filter
                  ? 'border-[#16866A] bg-[#DDF3E9]'
                  : 'border-[#D8E1DC] bg-white hover:border-[#A7C8BA]'
              }`}
            >
              <span className="text-sm font-semibold text-[#46574F]">
                {filter}
              </span>
              <span className="text-2xl font-bold text-[#103D32]">
                {counts[filter]}
              </span>
            </button>
          ))}
        </div>

        {loadError ? (
          <p role="alert" className="mt-5 text-sm text-[#A33E38]">
            Could not refresh warranties: {loadError}
          </p>
        ) : null}

        <section className="mt-8">
          {isLoading && filteredWarranties.length === 0 ? (
            <div
              role="status"
              className="flex min-h-[360px] items-center justify-center rounded-[1.5rem] border border-dashed border-[#CBD8D1] bg-white px-5 text-center text-sm text-[#68786F]"
            >
              Loading your warranties...
            </div>
          ) : filteredWarranties.length > 0 ? (
            <div className="space-y-8">
              {['Active', 'Expiring', 'Expired'].map((status) => {
                const statusWarranties = filteredWarranties.filter(
                  (warranty) => warranty.status === status,
                )
                if (statusWarranties.length === 0) {
                  return null
                }
                return (
                  <WarrantyGroup
                    key={status}
                    status={status}
                    warranties={statusWarranties}
                    onOpenReceipt={(receiptId) =>
                      navigate(`/customer/receipts/${receiptId}`)
                    }
                  />
                )
              })}
            </div>
          ) : (
            <div className="flex min-h-[360px] items-center justify-center rounded-[1.5rem] border border-dashed border-[#CBD8D1] bg-white px-5 text-center">
              <div>
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                  <FileText className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-[#103D32]">
                  No warranties found
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#68786F]">
                  Saved receipts will appear here with their warranty status.
                </p>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function WarrantyGroup({ status, warranties, onOpenReceipt }) {
  const statusStyles = {
    Active: {
      icon: ShieldCheck,
      iconClass: 'bg-[#DDF3E9] text-[#16866A]',
      badgeClass: 'bg-[#DDF3E9] text-[#16866A]',
    },
    Expiring: {
      icon: Clock3,
      iconClass: 'bg-[#FFF3D9] text-[#9A6B16]',
      badgeClass: 'bg-[#FFF3D9] text-[#8A5A10]',
    },
    Expired: {
      icon: CalendarDays,
      iconClass: 'bg-[#EDF1EE] text-[#68786F]',
      badgeClass: 'bg-[#EDF1EE] text-[#68786F]',
    },
  }
  const currentStyle = statusStyles[status]
  const StatusIcon = currentStyle.icon

  return (
    <section>
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold text-[#103D32]">{status}</h2>
        <span className="rounded-full bg-[#EDF1EE] px-3 py-1 text-xs font-bold text-[#68786F]">
          {warranties.length}
        </span>
      </div>
      <div className="mt-4 space-y-4">
        {warranties.map((warranty) => (
          <article
            key={warranty.receiptId}
            className="flex flex-col gap-5 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-5 shadow-[0_12px_30px_rgba(16,61,50,0.07)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${currentStyle.iconClass}`}
              >
                <StatusIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#103D32]">
                  {warranty.productName}
                </h3>
                <p className="mt-1 text-sm text-[#68786F]">
                  {warranty.shopName} · {warranty.receiptId}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
                  Warranty ends
                </p>
                <p className="mt-1 text-sm font-bold text-[#26352F]">
                  {formatWarrantyDate(warranty.warrantyEndDate)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${currentStyle.badgeClass}`}
                >
                  {status}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenReceipt(warranty.receiptId)}
                  className="flex h-10 items-center gap-2 rounded-xl border border-[#D8E1DC] px-4 text-sm font-bold text-[#16866A] transition hover:border-[#16866A]"
                >
                  View receipt
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function formatWarrantyDate(dateValue) {
  if (!dateValue) {
    return 'Not available'
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
