import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  MessageCircle,
  Printer,
  ShieldCheck,
  Store,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import { getMockReceiptById, getReceipt } from '../services/api.js'

export function CustomerReceiptDetailPage() {
  const { receiptId } = useParams()
  const cachedReceipt = useMemo(
    () => getMockReceiptById(receiptId) || null,
    [receiptId],
  )
  const [loadedReceipt, setLoadedReceipt] = useState(null)
  const [receiptRequest, setReceiptRequest] = useState({
    receiptId: null,
    isLoading: true,
    error: '',
  })
  const receiptDetails =
    loadedReceipt?.receiptId === receiptId
      ? loadedReceipt.receipt
      : cachedReceipt
  const isLoading =
    Boolean(receiptId) &&
    (receiptRequest.receiptId !== receiptId || receiptRequest.isLoading)
  const loadError =
    receiptRequest.receiptId === receiptId ? receiptRequest.error : ''

  useEffect(() => {
    let isCurrent = true
    getReceipt(receiptId)
      .then(({ receipt }) => {
        if (isCurrent) {
          setLoadedReceipt({ receiptId, receipt })
          setReceiptRequest({
            receiptId,
            isLoading: false,
            error: '',
          })
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setReceiptRequest({
            receiptId,
            isLoading: false,
            error: cachedReceipt ? '' : error.message,
          })
        }
      })
    return () => {
      isCurrent = false
    }
  }, [receiptId, cachedReceipt])

  if (!receiptDetails) {
    return (
      <div className="min-h-screen bg-[#F7FAF7]">
        <CustomerHeader />
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <h1 className="text-3xl font-bold text-[#103D32]">
            {isLoading ? 'Loading receipt...' : 'Receipt unavailable'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            {isLoading
              ? 'Please wait while we load this receipt.'
              : loadError || 'This receipt could not be found.'}
          </p>
          {!isLoading ? (
            <Link
              to="/customer/receipts"
              className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white"
            >
              Back to receipts
            </Link>
          ) : null}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
          Receipt / {receiptDetails.receiptId}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
          Your digital receipt
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#68786F]">
          Keep this receipt handy if you need to make a warranty claim.
        </p>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                <Store className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#103D32]">
                  {receiptDetails.shopName}
                </h2>
                {receiptDetails.shopAddress ? (
                  <p className="mt-1 text-sm leading-6 text-[#68786F]">
                    {receiptDetails.shopAddress}
                  </p>
                ) : null}
                <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Seller-verified
                </span>
              </div>
            </div>

            <div className="mt-7 border-t border-[#EDF1EE] pt-7">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#68786F]">
                Purchase details
              </p>
              <h3 className="mt-4 text-2xl font-bold text-[#103D32]">
                {receiptDetails.productName}
              </h3>

              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <ReceiptDetail
                  label="Amount paid"
                  value={`₹${receiptDetails.pricePaid}`}
                />
                <ReceiptDetail
                  label="Purchased on"
                  value={formatReceiptDate(receiptDetails.purchaseDate)}
                />
                <ReceiptDetail
                  label="Customer"
                  value={receiptDetails.customerName}
                />
                <ReceiptDetail
                  label="Receipt no."
                  value={receiptDetails.receiptId}
                />
              </dl>

              <div className="mt-7 flex items-center justify-between gap-4 border-t border-[#EDF1EE] pt-6">
                <p className="text-sm font-semibold text-[#68786F]">
                  Official shop stamp
                </p>
                {receiptDetails.stampImageDataUrl ? (
                  <img
                    src={receiptDetails.stampImageDataUrl}
                    alt={`${receiptDetails.shopName} shop stamp`}
                    className="h-16 w-28 object-contain"
                  />
                ) : (
                  <div className="flex h-16 w-28 items-center justify-center rounded-xl border border-dashed border-[#16866A] text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#103D32]">
                      Shop stamp
                    </span>
                  </div>
                )}
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
              <Check className="h-4 w-4" aria-hidden="true" />
              Active
            </span>
            <p className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-[#68786F]">
              Warranty ends
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#103D32]">
              {formatReceiptDate(receiptDetails.warrantyEndDate)}
            </p>
            <p className="mt-3 text-sm leading-6 text-[#46574F]">
              {receiptDetails.warrantyCoverage}
            </p>

            <div className="mt-6 space-y-3">
              <Link
                to={`/customer/complaints/${encodeURIComponent(receiptDetails.receiptId)}`}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Raise a complaint
              </Link>
              <button
                type="button"
                onClick={() => globalThis.print()}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#D8E1DC] bg-white px-5 text-sm font-bold text-[#46574F] transition hover:border-[#16866A] hover:text-[#103D32]"
              >
                <Printer className="h-5 w-5" aria-hidden="true" />
                Print receipt
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

function ReceiptDetail({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-[#68786F]">{label}</dt>
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}

function formatReceiptDate(dateValue) {
  if (!dateValue) {
    return 'Not available'
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
