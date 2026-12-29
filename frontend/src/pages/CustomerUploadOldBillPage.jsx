import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  FileText,
  LoaderCircle,
  Upload,
} from 'lucide-react'
import { CustomerHeader } from '../components/CustomerHeader.jsx'
import { extractBillDetails } from '../services/billOcr.js'
import { createOldBill, getAvailableSellers } from '../services/api.js'

export function CustomerUploadOldBillPage() {
  const [billImage, setBillImage] = useState(null)
  const [billDetails, setBillDetails] = useState({
    shopName: '',
    productName: '',
    purchaseDate: '',
    serialNumber: '',
    price: '',
    warrantyDuration: '',
  })
  const [hasConsent, setHasConsent] = useState(false)
  const [availableSellers, setAvailableSellers] = useState([])
  const [selectedSellerId, setSelectedSellerId] = useState('')
  const [isLoadingSellers, setIsLoadingSellers] = useState(true)
  const [sellerLoadError, setSellerLoadError] = useState('')
  const [formErrors, setFormErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [isReadingBill, setIsReadingBill] = useState(false)
  const [ocrProgress, setOcrProgress] = useState(0)
  const [ocrError, setOcrError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [saved, setSaved] = useState(false)
  const ocrRequestId = useRef(0)

  useEffect(() => {
    let isCurrent = true
    const abortController = new AbortController()

    getAvailableSellers(abortController.signal)
      .then((sellers) => {
        if (!Array.isArray(sellers)) {
          throw new Error('The seller list response was invalid.')
        }
        if (isCurrent) {
          setAvailableSellers(sellers)
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setSellerLoadError(error.message)
        }
      })
      .finally(() => {
        if (isCurrent) {
          setIsLoadingSellers(false)
        }
      })

    return () => {
      isCurrent = false
      abortController.abort()
    }
  }, [])

  const billPreviewUrl = useMemo(
    () =>
      billImage
        ? globalThis.URL.createObjectURL(billImage)
        : '',
    [billImage],
  )
  const hasRecognizedDetails = Object.values(billDetails).some(Boolean)

  const updateBillDetail = (field, value) => {
    setBillDetails((currentDetails) => ({
      ...currentDetails,
      [field]: value,
    }))
    setFormErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
    }))
    setSaveError('')
    setSaved(false)
  }

  const handleBillImageChange = async (event) => {
    const selectedImage = event.target.files?.[0] || null
    const requestId = ocrRequestId.current + 1
    ocrRequestId.current = requestId
    setBillImage(selectedImage)
    setBillDetails({
      shopName: '',
      productName: '',
      purchaseDate: '',
      serialNumber: '',
      price: '',
      warrantyDuration: '',
    })
    setOcrError('')
    setOcrProgress(0)
    setSaveError('')
    setFormErrors((currentErrors) => ({
      ...currentErrors,
      billImage: '',
    }))
    setSaved(false)
    if (!selectedImage) {
      setIsReadingBill(false)
      return
    }

    setIsReadingBill(true)
    try {
      const detectedDetails = await extractBillDetails(
        selectedImage,
        (progress) => {
          if (ocrRequestId.current === requestId) {
            setOcrProgress(progress)
          }
        },
      )
      if (ocrRequestId.current === requestId) {
        setBillDetails((currentDetails) => ({
          ...currentDetails,
          ...detectedDetails,
        }))
      }
    } catch (error) {
      if (ocrRequestId.current === requestId) {
        setOcrError(
          `Could not read this bill image: ${error.message}. You can enter the details manually.`,
        )
      }
    } finally {
      if (ocrRequestId.current === requestId) {
        setIsReadingBill(false)
      }
    }
  }

  const validateBill = () => {
    const nextErrors = {}
    if (!billImage) {
      nextErrors.billImage = 'Choose a photo of the old bill.'
    }
    if (!billDetails.shopName.trim()) {
      nextErrors.shopName = 'Enter the shop name.'
    }
    if (!billDetails.productName.trim()) {
      nextErrors.productName = 'Enter the product name.'
    }
    if (!billDetails.purchaseDate) {
      nextErrors.purchaseDate = 'Enter the purchase date.'
    }
    if (!billDetails.price) {
      nextErrors.price = 'Enter the bill amount.'
    }
    if (!billDetails.warrantyDuration.trim()) {
      nextErrors.warrantyDuration = 'Enter the warranty duration.'
    }
    if (!selectedSellerId) {
      nextErrors.sellerId = 'Choose a seller to send this bill to.'
    }
    if (!hasConsent) {
      nextErrors.consent =
        'Confirm that the details are correct before saving.'
    }
    setFormErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSaveBill = async (event) => {
    event.preventDefault()
    if (!validateBill()) {
      return
    }
    setIsSaving(true)
    setSaveError('')
    setSaved(false)
    try {
      await createOldBill({
        billImage,
        hasConsent,
        sellerId: selectedSellerId,
        ...billDetails,
      })
      setSaved(true)
    } catch (error) {
      setSaveError(
        `Could not save your bill: ${
          error instanceof Error ? error.message : 'Unexpected server error.'
        }`,
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <CustomerHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            Rescue your old bill
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68786F]">
            Upload a photo, check the details, then save and send it to the
            seller you select below.
          </p>
        </div>

        <form
          onSubmit={handleSaveBill}
          noValidate
          className="mt-8 grid gap-6 xl:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.22fr)]"
        >
          <section className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)]">
            <h2 className="text-lg font-bold text-[#103D32]">
              1. Your bill photo
            </h2>

            {billPreviewUrl ? (
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#D8E1DC] bg-[#F7FAF7]">
                <img
                  src={billPreviewUrl}
                  alt="Uploaded old bill preview"
                  className="h-[360px] w-full object-contain"
                />
              </div>
            ) : (
              <label
                htmlFor="old-bill-image"
                className={`mt-5 flex h-[360px] cursor-pointer items-center justify-center rounded-2xl border border-dashed px-5 text-center transition ${
                  formErrors.billImage
                    ? 'border-[#C95D57] bg-[#FFF8F7]'
                    : 'border-[#CBD8D1] bg-[#F7FAF7] hover:border-[#16866A]'
                }`}
              >
                <div>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3E9] text-[#16866A]">
                    <Upload className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#26352F]">
                    Choose a bill photo
                  </p>
                  <p className="mt-2 text-xs text-[#68786F]">
                    JPG, PNG, WebP, or another supported image
                  </p>
                </div>
              </label>
            )}

            <input
              id="old-bill-image"
              name="old-bill-image"
              type="file"
              accept="image/*"
              onChange={handleBillImageChange}
              className="sr-only"
            />

            {billPreviewUrl ? (
              <label
                htmlFor="old-bill-image"
                className="mt-4 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D8E1DC] bg-white text-sm font-bold text-[#46574F] transition hover:border-[#16866A]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Choose another photo
              </label>
            ) : null}
            {formErrors.billImage ? (
              <p role="alert" className="mt-3 text-sm text-[#A33E38]">
                {formErrors.billImage}
              </p>
            ) : null}
            {isReadingBill ? (
              <p role="status" className="mt-3 text-sm text-[#68786F]">
                Reading bill details in your browser... {ocrProgress}%
              </p>
            ) : billImage && !ocrError && hasRecognizedDetails ? (
              <p role="status" className="mt-3 text-sm text-[#16866A]">
                We filled in the details we could recognize. Please check and
                complete them before saving.
              </p>
            ) : billImage && !ocrError ? (
              <p role="status" className="mt-3 text-sm text-[#68786F]">
                We couldn't confidently recognize any details. Enter them
                manually or try a clearer photo.
              </p>
            ) : null}
            {ocrError ? (
              <p role="alert" className="mt-3 text-sm text-[#A33E38]">
                {ocrError}
              </p>
            ) : null}
          </section>

          <section className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8">
            <h2 className="text-lg font-bold text-[#103D32]">
              2. Check the details
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <BillField
                id="bill-shop-name"
                label="Shop"
                value={billDetails.shopName}
                onChange={(value) =>
                  updateBillDetail('shopName', value)
                }
                error={formErrors.shopName}
                placeholder="Shop name"
              />
              <BillField
                id="bill-product-name"
                label="Product"
                value={billDetails.productName}
                onChange={(value) =>
                  updateBillDetail('productName', value)
                }
                error={formErrors.productName}
                placeholder="Product name"
              />
              <BillField
                id="bill-purchase-date"
                label="Purchase date"
                type="date"
                value={billDetails.purchaseDate}
                onChange={(value) =>
                  updateBillDetail('purchaseDate', value)
                }
                error={formErrors.purchaseDate}
              />
              <BillField
                id="bill-serial-number"
                label="Bill / serial number"
                value={billDetails.serialNumber}
                onChange={(value) =>
                  updateBillDetail('serialNumber', value)
                }
                error={formErrors.serialNumber}
                placeholder="Bill or serial number"
              />
              <BillField
                id="bill-price"
                label="Price"
                type="number"
                value={billDetails.price}
                onChange={(value) =>
                  updateBillDetail('price', value)
                }
                error={formErrors.price}
                placeholder="0"
              />
              <BillField
                id="bill-warranty-duration"
                label="Warranty"
                value={billDetails.warrantyDuration}
                onChange={(value) =>
                  updateBillDetail('warrantyDuration', value)
                }
                error={formErrors.warrantyDuration}
                placeholder="Warranty duration"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="bill-seller"
                className="mb-2 block text-sm font-semibold text-[#26352F]"
              >
                Send to seller
              </label>
              <select
                id="bill-seller"
                value={selectedSellerId}
                onChange={(event) => {
                  setSelectedSellerId(event.target.value)
                  setFormErrors((currentErrors) => ({
                    ...currentErrors,
                    sellerId: '',
                  }))
                  setSaveError('')
                }}
                disabled={isLoadingSellers || availableSellers.length === 0}
                aria-invalid={Boolean(formErrors.sellerId)}
                className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#26352F] disabled:cursor-not-allowed disabled:bg-[#F7FAF7] ${
                  formErrors.sellerId
                    ? 'border-[#C95D57]'
                    : 'border-[#D8E1DC]'
                }`}
              >
                <option value="">
                  {isLoadingSellers
                    ? 'Loading sellers…'
                    : availableSellers.length === 0
                      ? 'No active sellers available'
                      : 'Choose a seller'}
                </option>
                {availableSellers.map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.shopName}
                  </option>
                ))}
              </select>
              {sellerLoadError ? (
                <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                  Could not load sellers: {sellerLoadError}
                </p>
              ) : null}
              {formErrors.sellerId ? (
                <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                  {formErrors.sellerId}
                </p>
              ) : null}
            </div>

            <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm leading-6 text-[#46574F]">
              <input
                type="checkbox"
                checked={hasConsent}
                onChange={(event) => {
                  setHasConsent(event.target.checked)
                  setFormErrors((currentErrors) => ({
                    ...currentErrors,
                    consent: '',
                  }))
                }}
                className="mt-1 h-4 w-4 accent-[#16866A]"
              />
              <span>
                I have checked these details and agree to share this bill
                with the shop.
              </span>
            </label>
            {formErrors.consent ? (
              <p role="alert" className="mt-2 text-sm text-[#A33E38]">
                {formErrors.consent}
              </p>
            ) : null}

            {saveError ? (
              <p role="alert" className="mt-4 text-sm text-[#A33E38]">
                {saveError}
              </p>
            ) : null}

            {saved ? (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-[#BFE1D3] bg-[#F2FAF6] p-4 text-sm text-[#26352F]"
              >
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[#16866A]"
                  aria-hidden="true"
                />
                Saved and sent to the shop for review.
              </div>
            ) : null}

            <button
              type="submit"
              disabled={
                isSaving ||
                isReadingBill ||
                isLoadingSellers ||
                availableSellers.length === 0
              }
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <LoaderCircle
                  className="h-5 w-5 animate-spin"
                  aria-hidden="true"
                />
              ) : null}
              {isSaving
                ? 'Saving...'
                : 'Save and send to seller'}
            </button>
          </section>
        </form>
      </main>
    </div>
  )
}

function BillField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-[#26352F]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        placeholder={placeholder}
        className={`h-12 w-full rounded-xl border bg-white px-4 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] ${
          error
            ? 'border-[#C95D57] focus:border-[#C95D57]'
            : 'border-[#D8E1DC]'
        }`}
      />
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[#A33E38]">
          {error}
        </p>
      ) : null}
    </div>
  )
}
