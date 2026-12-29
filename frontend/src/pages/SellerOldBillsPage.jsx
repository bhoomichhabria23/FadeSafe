import { useEffect, useState } from 'react'
import {
  ChevronDown,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { SellerHeader } from '../components/SellerHeader.jsx'
import { getSellerOldBills } from '../services/api.js'
import { useNavigate } from 'react-router-dom'

export function SellerOldBillsPage() {
  const navigate = useNavigate()
  const [oldBills, setOldBills] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let isCurrent = true
    const abortController = new AbortController()

    getSellerOldBills(abortController.signal)
      .then((bills) => {
        if (!Array.isArray(bills)) {
          throw new Error('The old bill response was invalid.')
        }
        if (isCurrent) {
          setOldBills(bills)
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
  }, [])

  const filteredBills = oldBills.filter((bill) =>
    bill.customerEmail
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  ).filter((bill) =>
    statusFilter === 'All statuses' ||
    bill.status === statusFilter,
  )

  const openBill = (billId) => {
    navigate(`/seller/bills/${encodeURIComponent(billId)}`)
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller / old bill approvals
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Old bill approvals
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Search customer uploads and review their old bill approvals.
          </p>
        </div>

        <section className="mt-8 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-5 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search customer..."
                aria-label="Search customer"
                className="h-12 w-full rounded-xl border border-[#D8E1DC] bg-white pl-12 pr-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68786F]"
                aria-hidden="true"
              />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Approval status"
                className="h-12 appearance-none rounded-xl border border-[#D8E1DC] bg-white pl-11 pr-10 text-sm font-semibold text-[#46574F] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
              >
                <option>All statuses</option>
                <option>Pending review</option>
                <option>Approved</option>
                <option>Rejected</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68786F]"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="mt-6">
            {isLoading ? (
              <p role="status" className="py-8 text-center text-sm text-[#68786F]">
                Loading old bill approvals…
              </p>
            ) : loadError ? (
              <p role="alert" className="py-8 text-center text-sm text-[#A33E38]">
                Could not load old bill approvals: {loadError}
              </p>
            ) : filteredBills.length > 0 ? (
              <div className="divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
                {filteredBills.map((bill) => (
                  <button
                    key={bill.id}
                    type="button"
                    onClick={() => openBill(bill.id)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-[#F7FAF7]"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#26352F]">
                        {bill.customerName}
                      </p>
                      <p className="mt-1 text-xs text-[#68786F]">
                        {bill.customerEmail}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#FFF3D9] px-3 py-1.5 text-xs font-bold text-[#8A5A10]">
                        {bill.status}
                      </span>
                      <span className="rounded-xl bg-[#103D32] px-4 py-2 text-sm font-bold text-white">
                        Select
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 py-12 text-center">
                <p className="font-bold text-[#26352F]">
                  No old bill uploads found
                </p>
                <p className="mt-2 text-sm text-[#68786F]">
                  Customer uploads will appear here when they are available.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
