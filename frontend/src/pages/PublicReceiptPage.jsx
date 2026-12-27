import { useEffect, useState } from 'react'
import { CheckCircle2, ReceiptText, ShieldCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getReceipt } from '../services/api.js'

export function PublicReceiptPage() {
  const { receiptId } = useParams()
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isCurrent = true
    getReceipt(receiptId)
      .then(({ receipt: loadedReceipt }) => {
        if (isCurrent) {
          setReceipt(loadedReceipt)
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(requestError.message)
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
  }, [receiptId])

  return (
    <main className="min-h-screen bg-[#F7FAF7] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-lg font-bold text-[#103D32]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103D32] text-white">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          FadeSafe
        </Link>

        <section className="mt-8 rounded-3xl border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-9">
          {isLoading ? (
            <p role="status" className="py-12 text-center text-[#68786F]">
              Loading your receipt...
            </p>
          ) : error ? (
            <div className="py-8 text-center">
              <h1 className="text-2xl font-bold text-[#103D32]">
                Receipt not available
              </h1>
              <p role="alert" className="mt-3 text-sm text-[#68786F]">
                {error}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-2 text-sm font-bold text-[#16866A] sm:w-fit">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Digital receipt
              </div>
              <div className="mt-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-[#16866A]">
                    {receipt.shopName}
                  </p>
                  <h1 className="mt-2 text-3xl font-bold text-[#103D32]">
                    {receipt.productName}
                  </h1>
                </div>
                <ReceiptText
                  className="mt-1 h-7 w-7 shrink-0 text-[#16866A]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-sm text-[#68786F]">
                Receipt {receipt.receiptId}
              </p>

              <dl className="mt-8 grid gap-5 border-y border-[#EDF1EE] py-6 sm:grid-cols-2">
                <ReceiptDetail label="Customer" value={receipt.customerName} />
                <ReceiptDetail label="Amount paid" value={`₹${receipt.pricePaid}`} />
                <ReceiptDetail
                  label="Purchase date"
                  value={formatDate(receipt.purchaseDate)}
                />
                <ReceiptDetail
                  label="Warranty period"
                  value={receipt.warrantyPeriod}
                />
                <ReceiptDetail
                  label="Warranty ends"
                  value={formatDate(receipt.warrantyEndDate)}
                />
              </dl>

              <div className="mt-7">
                <h2 className="text-lg font-bold text-[#103D32]">
                  Warranty coverage
                </h2>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#46574F]">
                  {receipt.warrantyCoverage}
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

function ReceiptDetail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}

function formatDate(dateValue) {
  if (!dateValue) {
    return ''
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
