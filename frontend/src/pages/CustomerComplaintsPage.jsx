import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, ReceiptText } from 'lucide-react'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import {
  getCurrentUser,
  getCustomerMockComplaints,
} from '../services/api.js'

export function CustomerComplaintsPage() {
  const currentUser = getCurrentUser()
  const emailAddress = currentUser?.emailAddress || ''
  const [complaints, setComplaints] = useState(() =>
    getCustomerMockComplaints(emailAddress),
  )

  useEffect(() => {
    const refreshComplaints = (event) => {
      if (
        event?.type === 'focus' ||
        !event ||
        event.key === 'fadesafe_complaints' ||
        event.key === null
      ) {
        setComplaints(getCustomerMockComplaints(emailAddress))
      }
    }

    globalThis.addEventListener('storage', refreshComplaints)
    globalThis.addEventListener('focus', refreshComplaints)
    return () => {
      globalThis.removeEventListener('storage', refreshComplaints)
      globalThis.removeEventListener('focus', refreshComplaints)
    }
  }, [emailAddress])

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
              Warranty support
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
              My complaints
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#68786F]">
              Track the complaints you have submitted and the shop's decision.
            </p>
          </div>
          <Link
            to="/customer/receipts"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
          >
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
            Choose a receipt
          </Link>
        </div>

        <section className="mt-8 space-y-4">
          {complaints.length > 0 ? (
            complaints.map((complaint) => (
              <article
                key={complaint.complaintId}
                className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.07)]"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-[#103D32]">
                        {complaint.issueType || 'Warranty complaint'}
                      </h2>
                      <p className="mt-1 text-sm text-[#68786F]">
                        {complaint.receiptId} · {complaint.complaintId}
                      </p>
                    </div>
                  </div>
                  <ComplaintStatus status={complaint.status} />
                </div>

                <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-[#46574F]">
                  {complaint.description}
                </p>
                <p className="mt-4 text-xs font-semibold text-[#68786F]">
                  Submitted {formatComplaintDate(complaint.createdAt)}
                </p>
              </article>
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-[#CBD8D1] bg-white px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                <MessageCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-bold text-[#26352F]">
                No complaints submitted yet
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#68786F]">
                Choose one of your receipts to raise a warranty complaint.
              </p>
              <Link
                to="/customer/receipts"
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128]"
              >
                View my receipts
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function ComplaintStatus({ status }) {
  const currentStatus = status || 'Awaiting seller'
  const statusClass =
    currentStatus === 'Complaint accepted'
      ? 'bg-[#DDF3E9] text-[#16866A]'
      : currentStatus === 'Complaint rejected'
        ? 'bg-[#FCE9E7] text-[#A33E38]'
        : 'bg-[#FFF3D9] text-[#8A5A10]'

  return (
    <span
      className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-bold ${statusClass}`}
    >
      {currentStatus}
    </span>
  )
}

function formatComplaintDate(value) {
  if (!value) {
    return 'date unavailable'
  }
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) {
    return 'date unavailable'
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
