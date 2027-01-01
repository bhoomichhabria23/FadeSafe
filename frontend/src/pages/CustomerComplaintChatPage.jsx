import { useEffect, useState } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import {
  addCustomerComplaintReply,
  getCustomerComplaint,
} from '../services/api.js'
import { formatComplaintSubmittedDate } from '../services/complaintPageUtils.js'

export function CustomerComplaintChatPage() {
  const { complaintId = '' } = useParams()
  const [requestState, setRequestState] = useState({
    complaintId: null,
    status: 'loading',
    complaint: null,
    error: '',
  })
  const complaint =
    requestState.complaintId === complaintId &&
    requestState.status === 'loaded'
      ? requestState.complaint
      : null
  const isLoading =
    requestState.complaintId !== complaintId ||
    requestState.status === 'loading'
  const loadError =
    requestState.complaintId === complaintId &&
    requestState.status === 'error'
      ? requestState.error
      : ''
  const [reply, setReply] = useState('')
  const [isSendingReply, setIsSendingReply] = useState(false)
  const [replyError, setReplyError] = useState('')
  const [replyNotice, setReplyNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getCustomerComplaint(complaintId, controller.signal)
      .then((loadedComplaint) => {
        if (!controller.signal.aborted) {
          setRequestState({
            complaintId,
            status: 'loaded',
            complaint: loadedComplaint,
            error: '',
          })
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted && error.name !== 'AbortError') {
          setRequestState({
            complaintId,
            status: 'error',
            complaint: null,
            error: error.message,
          })
        }
      })

    return () => controller.abort()
  }, [complaintId])

  const handleSendReply = async (event) => {
    event.preventDefault()
    const trimmedReply = reply.trim()
    if (!trimmedReply || !complaint) {
      return
    }

    setReplyError('')
    setReplyNotice('')
    setIsSendingReply(true)
    try {
      const updatedComplaint = await addCustomerComplaintReply(
        complaintId,
        trimmedReply,
      )
      setRequestState({
        complaintId,
        status: 'loaded',
        complaint: updatedComplaint,
        error: '',
      })
      setReply('')
      setReplyNotice('Message sent.')
    } catch (error) {
      setReplyError(`Could not send your message: ${error.message}`)
    } finally {
      setIsSendingReply(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Link
          to="/customer/complaints"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16866A] transition hover:text-[#103D32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to my complaints
        </Link>

        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Warranty support
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Complaint chat
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Follow up with the shop about your complaint.
          </p>
        </div>

        {isLoading ? (
          <p role="status" className="mt-8 text-sm font-semibold text-[#68786F]">
            Loading complaint chat...
          </p>
        ) : loadError ? (
          <p role="alert" className="mt-8 text-sm font-semibold text-[#A33E38]">
            Could not load this complaint: {loadError}
          </p>
        ) : complaint ? (
          <section className="mt-8 overflow-hidden rounded-[1.5rem] border border-[#D8E1DC] bg-white shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <header className="flex flex-col gap-3 border-b border-[#EDF1EE] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-[#103D32]">
                  {complaint.issueType}
                </h2>
                <p className="mt-2 text-sm text-[#68786F]">
                  {complaint.purchaseDetails?.productName || 'Purchase'} ·{' '}
                  {complaint.receiptId} · {complaint.complaintId}
                </p>
              </div>
              <ComplaintStatus status={complaint.status} />
            </header>

            <div
              role="log"
              aria-label="Complaint messages"
              aria-live="polite"
              className="min-h-80 space-y-5 bg-[#F7FAF7] px-4 py-6 sm:px-6"
            >
              {(complaint.messages || []).map((message, index) => (
                <ChatMessage
                  key={`${message.createdAt}-${index}`}
                  message={message}
                />
              ))}
            </div>

            {complaint.photos?.length ? (
              <div className="grid grid-cols-2 gap-3 border-t border-[#EDF1EE] p-4 sm:grid-cols-3 sm:p-6">
                {complaint.photos.map((photo, index) => (
                  <img
                    key={`${complaint.complaintId}-photo-${index}`}
                    src={photo}
                    alt={`Complaint attachment ${index + 1}`}
                    className="h-32 w-full rounded-xl border border-[#D8E1DC] object-cover"
                  />
                ))}
              </div>
            ) : null}

            <form
              onSubmit={handleSendReply}
              className="border-t border-[#EDF1EE] p-4 sm:p-5"
            >
              <label
                htmlFor="customer-complaint-reply"
                className="mb-2 block text-sm font-semibold text-[#26352F]"
              >
                Send a message
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <textarea
                  id="customer-complaint-reply"
                  rows={3}
                  maxLength={2000}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write a message to the shop..."
                  disabled={isSendingReply}
                  className="min-w-0 flex-1 resize-y rounded-xl border border-[#D8E1DC] bg-white px-4 py-3 text-sm leading-6 text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!reply.trim() || isSendingReply}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-50 sm:self-end"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {isSendingReply ? 'Sending...' : 'Send'}
                </button>
              </div>
              {replyError ? (
                <p role="alert" className="mt-3 text-sm text-[#A33E38]">
                  {replyError}
                </p>
              ) : null}
              {replyNotice ? (
                <p role="status" className="mt-3 text-sm text-[#16866A]">
                  {replyNotice}
                </p>
              ) : null}
            </form>
          </section>
        ) : null}
      </main>
    </div>
  )
}

function ChatMessage({ message }) {
  const isCustomer = message.sender === 'customer'

  return (
    <div className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
          isCustomer
            ? 'rounded-br-md bg-[#DDF3E9] text-[#26352F]'
            : 'rounded-bl-md bg-white text-[#26352F] shadow-[0_8px_24px_rgba(16,61,50,0.08)]'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-bold">
            {message.senderName || (isCustomer ? 'You' : 'Shop')}
          </p>
          <p className="text-xs text-[#68786F]">
            {formatComplaintSubmittedDate(message.createdAt)}
          </p>
        </div>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
          {message.text}
        </p>
      </div>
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
