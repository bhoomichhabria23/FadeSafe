import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Link2,
  Printer,
  ReceiptText,
  Smartphone,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useParams } from 'react-router-dom'
import { SellerHeader } from '../components/SellerHeader.jsx'
import { getReceipt } from '../services/api.js'

export function ReceiptQrPage() {
  const { receiptId } = useParams()
  const [receiptDetails, setReceiptDetails] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [copyNotice, setCopyNotice] = useState('')

  useEffect(() => {
    let isCurrent = true
    getReceipt(receiptId)
      .then(({ receipt }) => {
        if (isCurrent) {
          setReceiptDetails(receipt)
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
    }
  }, [receiptId])

  if (!receiptDetails) {
    return (
      <div className="min-h-screen bg-[#F7FAF7]">
        <SellerHeader />
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <h1 className="text-3xl font-bold text-[#103D32]">
            {isLoading ? 'Loading receipt...' : 'Receipt not available'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            {loadError || 'Create a receipt first to generate its QR code.'}
          </p>
          <Link
            to="/seller/receipts/new"
            className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white"
          >
            Create receipt
          </Link>
        </main>
      </div>
    )
  }

<<<<<<< HEAD
  const receiptToken =
    receiptDetails.token ||
    receiptDetails.receiptId
  const receiptLink = `${window.location.origin}/r/${receiptToken}`
=======
  const receiptLink = `${globalThis.location.origin}/receipt/${receiptId}`
>>>>>>> 995fd0f (Implemented backend setup, Clerk authentication, OTP verification, and receipt management)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(receiptLink)
      setCopyNotice('Receipt link copied.')
    } catch {
      setCopyNotice('Copy failed. Select the receipt link manually.')
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />

      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Link
          to="/seller/receipts/new"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16866A] transition hover:text-[#103D32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to receipts
        </Link>

        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller / receipts
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Receipt QR code
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68786F]">
            Print this QR code or let your customer scan it to open their
            digital receipt.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 text-center shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Receipt created
            </div>

            <div className="mx-auto mt-6 w-fit rounded-2xl border border-[#D8E1DC] bg-white p-5 shadow-[0_12px_30px_rgba(16,61,50,0.08)]">
              <QRCodeSVG
                value={receiptLink}
                size={220}
                level="M"
                marginSize={1}
                fgColor="#103D32"
              />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#103D32]">
              Scan to open your receipt
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#68786F]">
              {receiptDetails.receiptId} · {receiptDetails.shopName}
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => globalThis.print()}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
              >
                <Printer className="h-5 w-5" aria-hidden="true" />
                Print QR code
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex h-12 items-center justify-center gap-2 rounded-xl border border-[#D8E1DC] bg-white px-5 text-sm font-bold text-[#16866A] transition hover:border-[#16866A]"
              >
                <Link2 className="h-5 w-5" aria-hidden="true" />
                Copy receipt link
              </button>
            </div>
            {copyNotice ? (
              <p role="status" className="mt-3 text-sm text-[#16866A]">
                {copyNotice}
              </p>
            ) : null}
          </section>

          <aside className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
              <ReceiptText className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#103D32]">
              Receipt summary
            </h2>
            <dl className="mt-5 space-y-5">
              <SummaryDetail
                label="Customer"
                value={receiptDetails.customerName}
              />
              <SummaryDetail
                label="Product"
                value={receiptDetails.productName}
              />
              <div className="grid grid-cols-2 gap-4">
                <SummaryDetail
                  label="Amount paid"
                  value={`₹${receiptDetails.pricePaid}`}
                />
                <SummaryDetail
                  label="Warranty ends"
                  value={formatReceiptDate(
                    receiptDetails.warrantyEndDate,
                  )}
                />
              </div>
            </dl>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#F2FAF6] p-4">
              <Smartphone
                className="mt-0.5 h-5 w-5 shrink-0 text-[#16866A]"
                aria-hidden="true"
              />
              <p className="text-sm leading-6 text-[#46574F]">
                At the counter, ask the customer to open their phone camera and
                point it at the code.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

function SummaryDetail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}

function formatReceiptDate(dateValue) {
  if (!dateValue) {
    return ''
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
