import { useState } from 'react'
import {
  ArrowLeft,
  Check,
  Clock3,
  FileImage,
  Send,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { SellerHeader } from '../components/SellerHeader.jsx'
import {
  getCurrentUser,
  getMockComplaintById,
  updateMockComplaintStatus,
} from '../services/api.js'

export function SellerComplaintPage() {
  const { customerId: complaintId } = useParams()
  const resolvedComplaintId = decodeURIComponent(complaintId || '')
  const currentUser = getCurrentUser()
  const complaint = getMockComplaintById(resolvedComplaintId)
  const customerIdentifier =
    complaint?.customerEmail || resolvedComplaintId
  const [messages, setMessages] = useState(
    complaint
      ? [
          {
            sender: 'customer',
            name: complaint.customerName,
            time: 'Submitted',
            text: complaint.description,
          },
        ]
      : [],
  )
  const [reply, setReply] = useState('')
  const [decision, setDecision] = useState(
    complaint?.status || 'Awaiting seller',
  )
  const [decisionError, setDecisionError] = useState('')
  const [decisionNotice, setDecisionNotice] = useState('')

  const handleSendReply = (event) => {
    event.preventDefault()
    const trimmedReply = reply.trim()
    if (!trimmedReply) {
      return
    }
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        sender: 'seller',
        name: currentUser?.shopName || currentUser?.fullName || 'Seller',
        time: 'Now',
        text: trimmedReply,
      },
    ])
    setReply('')
  }

  const handleDecision = (nextDecision) => {
    setDecisionError('')
    setDecisionNotice('')
    if (!resolvedComplaintId) {
      setDecisionError('This complaint has no ID and cannot be updated.')
      return
    }

    try {
      const updatedComplaint = updateMockComplaintStatus(
        resolvedComplaintId,
        nextDecision,
      )
      if (!updatedComplaint) {
        setDecisionError(
          'This complaint is not saved in this browser. Reopen it from the complaints list.',
        )
        return
      }
      setDecision(updatedComplaint.status)
      setDecisionNotice(`Status saved: ${updatedComplaint.status}.`)
    } catch (error) {
      setDecisionError(`Could not save the decision: ${error.message}`)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Link
          to="/seller/complaints"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16866A] transition hover:text-[#103D32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to complaints
        </Link>

        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller / complaint
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Complaint chat
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Discuss the issue and let the customer know your decision.
          </p>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
          <section className="overflow-hidden rounded-[1.5rem] border border-[#D8E1DC] bg-white shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <div className="flex flex-col gap-4 border-b border-[#EDF1EE] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-[#103D32]">
                  Customer complaint
                </h2>
                <p className="mt-2 text-sm text-[#68786F]">
                  Customer ID: {customerIdentifier}
                </p>
              </div>
              <span
                className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${
                  decision === 'Awaiting seller'
                    ? 'bg-[#FFF3D9] text-[#8A5A10]'
                    : decision === 'Complaint accepted'
                      ? 'bg-[#DDF3E9] text-[#16866A]'
                      : 'bg-[#FCE9E7] text-[#A33E38]'
                }`}
              >
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                {decision}
              </span>
            </div>

            <div className="min-h-[390px] bg-[#F7FAF7] px-4 py-6 sm:px-6">
              {messages.length > 0 ? (
                <div className="space-y-5">
                  {messages.map((message, index) => (
                    <ChatMessage
                      key={`${message.time}-${index}`}
                      message={message}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[280px] items-center justify-center text-center">
                  <div>
                    <p className="font-bold text-[#26352F]">
                      No messages yet
                    </p>
                    <p className="mt-2 text-sm text-[#68786F]">
                      Send a reply to start this complaint chat.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={handleSendReply}
              className="border-t border-[#EDF1EE] p-4 sm:p-5"
            >
              <div className="flex gap-3">
                <input
                  type="text"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write a reply..."
                  aria-label="Complaint reply"
                  className="h-12 min-w-0 flex-1 rounded-xl border border-[#D8E1DC] bg-white px-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
                />
                <button
                  type="submit"
                  disabled={!reply.trim()}
                  className="flex h-12 items-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </button>
              </div>
            </form>
          </section>

          <aside className="space-y-6">
            <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
                Case details
              </p>
              <dl className="mt-5 space-y-5">
                <CaseDetail label="Status" value={decision} />
                <CaseDetail
                  label="Customer ID"
                  value={customerIdentifier}
                />
                {complaint ? (
                  <>
                    <CaseDetail
                      label="Receipt"
                      value={complaint.receiptId}
                    />
                    <CaseDetail
                      label="Issue"
                      value={complaint.issueType}
                    />
                  </>
                ) : null}
              </dl>
            </div>

            <div className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
                Seller only
              </p>
              <h2 className="mt-3 text-xl font-bold text-[#103D32]">
                Make a decision
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#68786F]">
                Your decision will be visible to the customer in this chat.
              </p>

              <button
                type="button"
                onClick={() => handleDecision('Complaint accepted')}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#16866A] px-5 text-sm font-bold text-white transition hover:bg-[#103D32]"
              >
                <Check className="h-5 w-5" aria-hidden="true" />
                Accept complaint
              </button>
              <button
                type="button"
                onClick={() => handleDecision('Complaint rejected')}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#C95D57] bg-white px-5 text-sm font-bold text-[#A33E38] transition hover:bg-[#FFF8F7]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
                Reject complaint
              </button>
              {decisionError ? (
                <p role="alert" className="mt-3 text-sm text-[#A33E38]">
                  {decisionError}
                </p>
              ) : null}
              {decisionNotice ? (
                <p role="status" className="mt-3 text-sm text-[#16866A]">
                  {decisionNotice}
                </p>
              ) : null}
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}

function ChatMessage({ message }) {
  const isSeller = message.sender === 'seller'

  return (
    <div className={`flex ${isSeller ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
          isSeller
            ? 'rounded-br-md bg-[#DDF3E9] text-[#26352F]'
            : 'rounded-bl-md bg-white text-[#26352F] shadow-[0_8px_24px_rgba(16,61,50,0.08)]'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-bold">{message.name}</p>
          <p className="text-xs text-[#68786F]">{message.time}</p>
        </div>
        <p className="mt-2 text-sm leading-6">{message.text}</p>
        {message.attachment ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#BFE1D3] bg-white px-3 py-2 text-sm font-semibold text-[#16866A]">
            <FileImage className="h-4 w-4" aria-hidden="true" />
            {message.attachment}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function CaseDetail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}
