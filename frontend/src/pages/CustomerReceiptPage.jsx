import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Search, Store } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import {
  getCurrentUser,
  getCustomerMockReceipts,
  getCustomerReceipts,
} from '../services/api.js'

export function CustomerReceiptPage() {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  const [searchQuery, setSearchQuery] = useState('')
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
  }, [cachedReceipts])

  const filteredReceipts = useMemo(
    () =>
      receipts.filter((receipt) =>
        `${receipt.receiptId} ${receipt.productName}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase()),
      ),
    [receipts, searchQuery],
  )

  const openReceipt = (receiptId) => {
    navigate(`/customer/receipts/${receiptId}`)
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <h1 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
          Your receipts
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#68786F]">
          Keep this receipt handy if you need to make a warranty claim.
        </p>

        <section className="mt-8 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
          <label
            htmlFor="receipt-search"
            className="block text-sm font-semibold text-[#26352F]"
          >
            Search receipts
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
              aria-hidden="true"
            />
            <input
              id="receipt-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by receipt ID or product"
              className="h-12 w-full rounded-xl border border-[#D8E1DC] bg-white pl-12 pr-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
            />
          </div>

          {loadError ? (
            <p role="alert" className="mt-3 text-sm text-[#A33E38]">
              Could not refresh receipts: {loadError}
            </p>
          ) : null}

          <div className="mt-6">
            {isLoading && receipts.length === 0 ? (
              <div
                role="status"
                className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center text-sm text-[#68786F]"
              >
                Loading your receipts...
              </div>
            ) : filteredReceipts.length > 0 ? (
              <div className="divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
                {filteredReceipts.map((receipt) => (
                  <button
                    key={receipt.receiptId}
                    type="button"
                    onClick={() => openReceipt(receipt.receiptId)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-5 text-left transition hover:bg-[#F7FAF7]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#103D32]">
                        {receipt.receiptId}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#26352F]">
                        {receipt.productName}
                      </p>
                      <p className="mt-1 text-xs text-[#68786F]">
                        {receipt.shopName}
                      </p>
                    </div>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-[#16866A]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 text-center">
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                    <Store className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-[#103D32]">
                    No receipts available
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#68786F]">
                    Seller-created receipts will appear here after they are issued.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
