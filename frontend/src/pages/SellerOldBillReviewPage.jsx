import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Download,
  FileImage,
  Info,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { SellerHeader } from '../components/SellerHeader.jsx'
import {
  getSellerOldBill,
  updateSellerOldBillStatus,
} from '../services/api.js'

export function SellerOldBillReviewPage() {
  const { billId } = useParams()
  const [oldBill, setOldBill] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let isCurrent = true
    const abortController = new AbortController()

    getSellerOldBill(billId, abortController.signal)
      .then((bill) => {
        if (isCurrent) {
          setOldBill(bill)
        }
      })
      .catch((error) => {
        if (isCurrent) {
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
      abortController.abort()
    }
  }, [billId])

  const handleDecision = async (nextDecision) => {
    setIsUpdating(true)
    setActionError('')
    try {
      const updatedBill = await updateSellerOldBillStatus(
        billId,
        nextDecision,
      )
      setOldBill(updatedBill)
    } catch (error) {
      setActionError(error.message)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Link
          to="/seller/bills"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16866A] transition hover:text-[#103D32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to old bill approvals
        </Link>

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
              Seller / old bill review
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
              Review customer
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#68786F]">
              Verify the uploaded bill and compare it with the extracted details.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-[#D8E1DC] bg-white px-4 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDF3E9] text-sm font-bold text-[#16866A]">
              CU
            </div>
            <div>
              <p className="text-sm font-bold text-[#26352F]">
                Customer
              </p>
              <p className="mt-1 max-w-[260px] truncate text-xs text-[#68786F]">
                {oldBill?.customerName || 'Loading…'}
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <p role="status" className="mt-6 text-sm text-[#68786F]">
            Loading bill details…
          </p>
        ) : null}
        {loadError ? (
          <p role="alert" className="mt-6 text-sm text-[#A33E38]">
            Could not load this bill: {loadError}
          </p>
        ) : null}

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)]">
          <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-xl font-bold text-[#103D32]">
                Uploaded bill
              </h2>
              <div className="flex items-center gap-2">
                {oldBill?.billImageDataUrl ? (
                  <a
                    href={oldBill.billImageDataUrl}
                    download="old-bill"
                    className="flex h-10 items-center gap-2 rounded-xl border border-[#D8E1DC] px-4 text-sm font-semibold text-[#46574F] transition hover:border-[#16866A]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download bill
                  </a>
                ) : null}
              </div>
            </div>

            <div className="mt-5 flex min-h-[360px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
              {oldBill?.billImageDataUrl ? (
                <img
                  src={oldBill.billImageDataUrl}
                  alt="Uploaded old bill"
                  className="h-[360px] w-full object-contain"
                />
              ) : (
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                    <FileImage className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-bold text-[#26352F]">
                    Bill image not available
                  </p>
                  <p className="mt-2 text-sm text-[#68786F]">
                    {isLoading
                      ? 'Loading the uploaded bill…'
                      : 'The uploaded bill image is unavailable.'}
                  </p>
                </div>
              )}
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-[#103D32]">
                  Extracted information
                </h2>
                <Info
                  className="h-5 w-5 text-[#16866A]"
                  aria-hidden="true"
                />
              </div>
              <dl className="mt-5 space-y-4">
                <DetailRow
                  label="Customer email"
                  value={oldBill?.customerEmail || 'Not available'}
                />
                <DetailRow label="Shop name" value={oldBill?.shopName || 'Not available'} />
                <DetailRow label="Product name" value={oldBill?.productName || 'Not available'} />
                <DetailRow label="Bill / serial number" value={oldBill?.serialNumber || 'Not available'} />
                <DetailRow label="Purchase date" value={oldBill?.purchaseDate || 'Not available'} />
                <DetailRow label="Amount" value={oldBill?.price ? `₹${oldBill.price}` : 'Not available'} />
                <DetailRow label="Warranty duration" value={oldBill?.warrantyDuration || 'Not available'} />
              </dl>
            </section>

            <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#26352F]">
                    Verification status
                  </p>
                  <p className="mt-1 text-sm text-[#68786F]">
                    {oldBill?.status || 'Pending review'}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-xl font-bold text-[#103D32]">
                  Take action
                </h2>
                <div className="mt-4 space-y-3">
                  <button
                    type="button"
                    disabled={isLoading || isUpdating || !oldBill}
                    onClick={() => handleDecision('Approved')}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16866A] px-5 text-sm font-bold text-white transition hover:bg-[#103D32] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Check className="h-5 w-5" aria-hidden="true" />
                    {isUpdating ? 'Saving…' : 'Approve bill'}
                  </button>
                  <button
                    type="button"
                    disabled={isLoading || isUpdating || !oldBill}
                    onClick={() => handleDecision('Rejected')}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#C95D57] bg-white px-5 text-sm font-bold text-[#A33E38] transition hover:bg-[#FFF8F7] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                    Reject bill
                  </button>
                </div>
                {actionError ? (
                  <p role="alert" className="mt-3 text-sm text-[#A33E38]">
                    Could not update this bill: {actionError}
                  </p>
                ) : null}
              </div>
            </section>
          </div>
        </div>

        <section className="mt-6 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
          <div className="flex items-center gap-3">
            <CalendarDays
              className="h-5 w-5 text-[#16866A]"
              aria-hidden="true"
            />
            <h2 className="text-xl font-bold text-[#103D32]">
              Verification history
            </h2>
          </div>
          <div className="mt-5 rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 py-8 text-center">
            {oldBill?.statusHistory?.length ? (
              <ul className="divide-y divide-[#D8E1DC] text-left">
                {oldBill.statusHistory.map((entry, index) => (
                  <li
                    key={`${entry.reviewedAt || entry.status}-${index}`}
                    className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p className="font-bold text-[#26352F]">
                      {entry.status} by {entry.reviewedBy || 'Seller'}
                    </p>
                    <p className="text-sm text-[#68786F]">
                      {formatReviewDate(entry.reviewedAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="font-bold text-[#26352F]">
                  No verification history yet
                </p>
                <p className="mt-2 text-sm text-[#68786F]">
                  Review actions will appear here.
                </p>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

function formatReviewDate(value) {
  if (!value) {
    return 'Date unavailable'
  }
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) {
    return 'Date unavailable'
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#EDF1EE] pb-4 last:border-b-0 last:pb-0">
      <dt className="text-sm text-[#68786F]">{label}</dt>
      <dd className="text-right text-sm font-semibold text-[#26352F]">
        {value}
      </dd>
    </div>
  )
}
