import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, MessageCircle, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { SellerHeader } from '../components/SellerHeader.jsx'
import { getSellerComplaints } from '../services/api.js'

export function SellerComplaintsPage() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getSellerComplaints(controller.signal)
      .then(setComplaints)
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setLoadError(error.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      })
    return () => controller.abort()
  }, [])

  const filteredComplaints = useMemo(
    () =>
      complaints.filter((complaint) =>
        `${complaint.customerEmail} ${complaint.complaintId}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase()),
      ),
    [complaints, searchQuery],
  )

  const openComplaint = (complaintId) => {
    navigate(`/seller/complaints/${encodeURIComponent(complaintId)}`)
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller / complaints
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Complaints
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Search for a customer ID to open their complaint chat.
          </p>
        </div>

        <section className="mt-8 rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
          <label
            htmlFor="customer-id-search"
            className="block text-sm font-semibold text-[#26352F]"
          >
            Complaint or customer ID
          </label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
              aria-hidden="true"
            />
            <input
              id="customer-id-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search complaints"
              className="h-12 w-full rounded-xl border border-[#D8E1DC] bg-white pl-12 pr-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
            />
          </div>

          <div className="mt-6">
            {filteredComplaints.length > 0 ? (
              <div className="divide-y divide-[#EDF1EE] rounded-xl border border-[#D8E1DC]">
                {filteredComplaints.map((complaint) => (
                  <button
                    key={complaint.complaintId}
                    type="button"
                    onClick={() => openComplaint(complaint.complaintId)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-[#F7FAF7]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                        <MessageCircle
                          className="h-5 w-5"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#26352F]">
                          {complaint.complaintId}
                        </p>
                        <p className="mt-1 text-xs text-[#68786F]">
                          {complaint.customerEmail}
                        </p>
                        <p className="mt-1 text-xs text-[#68786F]">
                          {complaint.issueType} · {complaint.purchaseDetails.productName}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#68786F]">
                      {complaint.status}
                    </span>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-[#16866A]"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#CBD8D1] bg-[#F7FAF7] px-5 py-10 text-center">
                {isLoading ? (
                  <p role="status" className="font-semibold text-[#68786F]">
                    Loading complaints...
                  </p>
                ) : loadError ? (
                  <p role="alert" className="font-semibold text-[#A33E38]">
                    Could not load complaints: {loadError}
                  </p>
                ) : (
                  <>
                    <p className="font-bold text-[#26352F]">
                      No complaints found
                    </p>
                    <p className="mt-2 text-sm text-[#68786F]">
                      Submitted complaints will appear here.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}