import { useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  MessageCircle,
  ReceiptText,
  Sparkles,
  Upload,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import {
  getMockReceiptById,
  getCurrentUser,
  getCustomerMockReceipts,
  getCustomerReceipts,
  generateComplaintDraft,
  getReceipt,
  saveMockComplaint,
} from '../services/api.js'
import { resolveComplaintReceipt } from '../services/complaintPageUtils.js'

export function CustomerComplaintPage() {
  const { receiptId } = useParams()
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  const cachedReceipts = useMemo(
    () => getCustomerMockReceipts(currentUser?.emailAddress || ''),
    [currentUser?.emailAddress],
  )
  const cachedReceipt = useMemo(
    () => (receiptId ? getMockReceiptById(receiptId) || null : null),
    [receiptId],
  )
  const [receipts, setReceipts] = useState(cachedReceipts)
  const [isLoadingReceipts, setIsLoadingReceipts] = useState(true)
  const [receiptsError, setReceiptsError] = useState('')
  const [loadedReceipt, setLoadedReceipt] = useState(null)
  const [receiptRequest, setReceiptRequest] = useState({
    receiptId: null,
    isLoading: true,
    error: '',
  })
  const receipt = resolveComplaintReceipt(
    loadedReceipt,
    receiptId,
    cachedReceipt,
  )
  const isLoadingReceipt =
    Boolean(receiptId) &&
    (receiptRequest.receiptId !== receiptId || receiptRequest.isLoading)
  const receiptLoadError =
    receiptRequest.receiptId === receiptId ? receiptRequest.error : ''
  const [issueTypeSelection, setIssueTypeSelection] = useState({
    receiptId,
    value: cachedReceipt ? 'Product not working' : '',
  })
  const issueType =
    issueTypeSelection.receiptId === receiptId
      ? issueTypeSelection.value
      : receipt
        ? 'Product not working'
        : ''
  const setIssueType = (nextValue) => {
    setIssueTypeSelection((selection) => {
      const currentValue =
        selection.receiptId === receiptId
          ? selection.value
          : receipt
            ? 'Product not working'
            : ''
      return {
        receiptId,
        value:
          typeof nextValue === 'function'
            ? nextValue(currentValue)
            : nextValue,
      }
    })
  }
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState([])
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    let isCurrent = true
    getCustomerReceipts()
      .then((serverReceipts) => {
        if (isCurrent) {
          const serverReceiptIds = new Set(
            serverReceipts.map((savedReceipt) => savedReceipt.receiptId),
          )
          setReceipts([
            ...serverReceipts,
            ...cachedReceipts.filter(
              (savedReceipt) => !serverReceiptIds.has(savedReceipt.receiptId),
            ),
          ])
          setReceiptsError('')
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setReceipts(cachedReceipts)
          setReceiptsError(error.message)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingReceipts(false)
        }
      })
    return () => {
      isCurrent = false
    }
  }, [cachedReceipts])

  useEffect(() => {
    let isCurrent = true
    if (!receiptId) {
      return () => {
        isCurrent = false
      }
    }

    getReceipt(receiptId)
      .then(({ receipt: loadedReceipt }) => {
        if (isCurrent) {
          setLoadedReceipt({ receiptId, receipt: loadedReceipt })
          setIssueTypeSelection((selection) => ({
            receiptId,
            value:
              selection.receiptId === receiptId && selection.value
                ? selection.value
                : 'Product not working',
          }))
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

  const photoPreviewUrls = useMemo(
    () =>
      photos.map((photo) =>
        globalThis.URL.createObjectURL(photo),
      ),
    [photos],
  )

  const handlePhotoChange = (event) => {
    const selectedPhotos = Array.from(event.target.files || []).slice(
      0,
      5,
    )
    setPhotos(selectedPhotos)
  }

  const handleReceiptChange = (event) => {
    const selectedReceiptId = event.target.value
    navigate(
      selectedReceiptId
        ? `/customer/complaints/${encodeURIComponent(selectedReceiptId)}`
        : '/customer/complaints',
    )
  }

  const handleGenerateDraft = async () => {
    if (!receipt) {
      setFormError('Select a saved receipt before generating a draft.')
      return
    }
    if (!issueType) {
      setFormError('Choose an issue type before generating a draft.')
      return
    }
    if (
      description.trim() &&
      !globalThis.confirm(
        'Replace your current description with an AI-generated draft?',
      )
    ) {
      return
    }

    setFormError('')
    setIsGeneratingDraft(true)
    try {
      const { draft } = await generateComplaintDraft({
        productName: receipt.productName,
        issueType,
      })
      setDescription(draft)
    } catch (error) {
      setFormError(error.message)
    } finally {
      setIsGeneratingDraft(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!receiptId || !receipt) {
      setFormError(
        'Select a receipt before submitting a warranty complaint.',
      )
      return
    }
    if (!issueType) {
      setFormError('Choose an issue type.')
      return
    }
    if (description.trim().length < 10) {
      setFormError(
        'Describe what happened in at least 10 characters.',
      )
      return
    }
    setFormError('')
    setIsSubmitting(true)
    setSubmitted(false)
    const complaintId = `C-${Date.now().toString().slice(-4)}`
    await saveMockComplaint({
      complaintId,
      customerEmail: currentUser?.emailAddress || '',
      customerName: currentUser?.fullName || 'Customer',
      receiptId,
      issueType,
      description,
      photos,
    })
    setIsSubmitting(false)
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-[#D8E1DC] bg-white px-6 py-7 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:px-8 sm:py-8">
          <div className="absolute right-0 top-0 h-36 w-36 rounded-bl-full bg-[linear-gradient(135deg,rgba(221,243,233,0.9),rgba(221,243,233,0))]" />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16866A]">
              Warranty support
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-5xl">
              Raise a complaint
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68786F] sm:text-base">
              Share what happened clearly so the shop can respond quickly and
              accurately.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]"
        >
          <section className="overflow-hidden rounded-[1.75rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_20px_50px_rgba(16,61,50,0.10)] sm:p-8">
            <div className="mb-6">
              <label
                htmlFor="complaint-receipt"
                className="mb-2 block text-sm font-semibold text-[#26352F]"
              >
                Receipt
              </label>
              <select
                id="complaint-receipt"
                value={receiptId || ''}
                onChange={handleReceiptChange}
                className="h-12 w-full rounded-xl border border-[#D8E1DC] bg-white px-4 text-sm font-semibold text-[#26352F] shadow-[0_4px_14px_rgba(16,61,50,0.04)] transition focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
              >
                <option value="">
                  {isLoadingReceipts
                    ? 'Loading your receipts...'
                    : 'Choose a saved receipt'}
                </option>
                {receipts.map((savedReceipt) => (
                  <option
                    key={savedReceipt.receiptId}
                    value={savedReceipt.receiptId}
                  >
                    {savedReceipt.receiptId} · {savedReceipt.productName}
                  </option>
                ))}
              </select>
              {receiptsError ? (
                <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                  Could not refresh receipts: {receiptsError}
                </p>
              ) : null}
            </div>

            {receipt ? (
              <div className="flex items-start gap-4 rounded-2xl border border-[#D8E1DC] bg-[#F7FAF7] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9] shadow-[0_8px_20px_rgba(16,61,50,0.16)]">
                  <ReceiptText
                    className="h-6 w-6"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-lg font-bold text-[#103D32]">
                    {receipt.productName}
                  </p>
                  <p className="mt-1 text-sm text-[#68786F]">
                    {receipt.receiptId} · {receipt.shopName}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#F1C8C4] bg-[#FFF8F7] px-4 py-3 text-sm text-[#A33E38]">
                {isLoadingReceipt
                  ? 'Loading the selected receipt...'
                  : receiptLoadError ||
                    'Select a saved receipt before submitting a complaint.'}
              </div>
            )}

            <div className="mt-6">
              <label
                htmlFor="issue-type"
                className="mb-2 block text-sm font-semibold text-[#26352F]"
              >
                Issue type
              </label>
              <div className="relative">
                <select
                  id="issue-type"
                  value={issueType}
                  onChange={(event) => {
                    setIssueType(event.target.value)
                    setFormError('')
                  }}
                  className="h-12 w-full appearance-none rounded-xl border border-[#D8E1DC] bg-white px-4 pr-11 text-sm font-semibold text-[#26352F] shadow-[0_4px_14px_rgba(16,61,50,0.04)] transition focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
                >
                  <option value="">Choose an issue type</option>
                  <option>Product not working</option>
                  <option>Damaged product</option>
                  <option>Missing parts</option>
                  <option>Warranty service delay</option>
                  <option>Other</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between gap-4">
                <label
                  htmlFor="complaint-description"
                  className="text-sm font-semibold text-[#26352F]"
                >
                  What happened?
                </label>
                <button
                  type="button"
                  onClick={handleGenerateDraft}
                  disabled={isGeneratingDraft}
                  className="flex items-center gap-2 rounded-xl border border-[#BFD1C8] bg-[#F7FAF7] px-3 py-2 text-xs font-bold text-[#16866A] shadow-[0_4px_12px_rgba(16,61,50,0.05)] transition hover:border-[#16866A] hover:bg-[#DDF3E9] disabled:cursor-wait disabled:opacity-60"
                >
                  {isGeneratingDraft ? (
                    <LoaderCircle
                      className="h-4 w-4 animate-spin text-[#16866A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles
                      className="h-4 w-4 text-[#16866A]"
                      aria-hidden="true"
                    />
                  )}
                  {isGeneratingDraft ? 'Drafting...' : 'Draft with AI'}
                </button>
              </div>
              <textarea
                id="complaint-description"
                rows={6}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value)
                  setFormError('')
                }}
                placeholder="Describe what happened..."
                className="w-full resize-none rounded-xl border border-[#D8E1DC] bg-white px-4 py-4 text-sm leading-7 text-[#26352F] shadow-[inset_0_1px_2px_rgba(16,61,50,0.03)] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
              />
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold text-[#103D32]">
                Add photos
              </h2>
              <p className="mt-1 text-sm text-[#68786F]">
                Optional. Add photos of the product or error.
              </p>

              <label
                htmlFor="complaint-photos"
                className="mt-4 flex min-h-28 cursor-pointer items-center justify-center gap-4 rounded-2xl border border-dashed border-[#BFD1C8] bg-[linear-gradient(135deg,#F7FAF7_0%,#F2FAF6_100%)] px-5 py-6 text-center shadow-[0_8px_22px_rgba(16,61,50,0.04)] transition hover:border-[#16866A] hover:shadow-[0_12px_28px_rgba(16,61,50,0.08)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DDF3E9] text-[#16866A]">
                  <Upload
                    className="h-5 w-5"
                    aria-hidden="true"
                  />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-[#26352F]">
                    Upload photos
                  </p>
                  <p className="mt-1 text-xs text-[#68786F]">
                    JPG or PNG, up to 5 MB each
                  </p>
                </div>
              </label>
              <input
                id="complaint-photos"
                type="file"
                accept="image/png,image/jpeg"
                multiple
                onChange={handlePhotoChange}
                className="sr-only"
              />

              {photoPreviewUrls.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photoPreviewUrls.map((photoUrl, index) => (
                    <img
                      key={photoUrl}
                      src={photoUrl}
                      alt={`Complaint photo ${index + 1}`}
                      className="h-28 w-full rounded-xl border border-[#D8E1DC] object-cover"
                    />
                  ))}
                </div>
              ) : null}
            </div>

            {formError ? (
              <p role="alert" className="mt-5 text-sm text-[#A33E38]">
                {formError}
              </p>
            ) : null}
            {submitted ? (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-[#BFE1D3] bg-[#F2FAF6] p-4 text-sm text-[#26352F]"
              >
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[#16866A]"
                  aria-hidden="true"
                />
                Complaint submitted.
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || isGeneratingDraft}
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#103D32_0%,#16866A_100%)] px-5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(16,61,50,0.20)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_34px_rgba(16,61,50,0.24)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <LoaderCircle
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <MessageCircle
                  className="h-5 w-5"
                  aria-hidden="true"
                />
              )}
              {isSubmitting
                ? 'Submitting...'
                : 'Submit complaint'}
            </button>
          </section>

          <aside className="relative h-fit overflow-hidden rounded-[1.75rem] border border-[#D8E1DC] bg-[linear-gradient(145deg,#FFFFFF_0%,#F2FAF6_100%)] p-6 shadow-[0_20px_50px_rgba(16,61,50,0.10)]">
            <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#DDF3E9]/70" />
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#103D32] text-[#DDF3E9] shadow-[0_8px_20px_rgba(16,61,50,0.16)]">
              <MessageCircle
                className="h-5 w-5"
                aria-hidden="true"
              />
            </div>
            <h2 className="relative mt-5 text-xl font-bold text-[#103D32]">
              What happens next
            </h2>
            <ol className="mt-5 space-y-5">
              <ComplaintStep
                number="1"
                text="The shop receives your complaint."
              />
              <ComplaintStep
                number="2"
                text="You can reply and share more details in the complaint chat."
              />
              <ComplaintStep
                number="3"
                text="The shop decision appears in the chat."
              />
            </ol>

            {receipt ? (
              <p className="mt-5 rounded-xl bg-[#F2FAF6] p-4 text-sm leading-6 text-[#46574F]">
                <span className="font-bold text-[#103D32]">
                  Warranty ends {formatWarrantyDate(receipt.warrantyEndDate)}.
                </span>
              </p>
            ) : null}
          </aside>
        </form>
      </main>
    </div>
  )
}

function ComplaintStep({ number, text }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EDF1EE] text-xs font-bold text-[#46574F]">
        {number}
      </span>
      <p className="text-sm leading-6 text-[#46574F]">{text}</p>
    </li>
  )
}

function formatWarrantyDate(dateValue) {
  if (!dateValue) {
    return 'on a later date'
  }
  return new Date(`${dateValue}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
