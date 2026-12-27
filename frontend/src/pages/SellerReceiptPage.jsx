import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  LoaderCircle,
  Mail,
  QrCode,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { FormField } from '../components/FormField.jsx'
import { SellerHeader } from '../components/SellerHeader.jsx'
import {
  getCurrentUser,
  saveMockReceipt,
} from '../services/api.js'

const initialReceiptDetails = {
  customerName: '',
  customerEmail: '',
  productName: '',
  pricePaid: '',
  purchaseDate: '',
  warrantyPeriod: '12 months',
  warrantyEndDate: '',
  warrantyCoverage: '',
}

export function SellerReceiptPage() {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()
  const [receiptDetails, setReceiptDetails] = useState(
    initialReceiptDetails,
  )
  const [formErrors, setFormErrors] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  const [receiptSaved, setReceiptSaved] = useState(false)

  const previewDetails = useMemo(
    () => ({
      productName: receiptDetails.productName || 'Product name',
      pricePaid: receiptDetails.pricePaid
        ? `₹${receiptDetails.pricePaid}`
        : '₹0',
      warrantyEndDate:
        receiptDetails.warrantyEndDate || 'Warranty end date',
    }),
    [receiptDetails],
  )

  const updateReceiptDetails = (field, value) => {
    setReceiptDetails((currentDetails) => {
      const nextDetails = {
        ...currentDetails,
        [field]: value,
      }
      if (field === 'purchaseDate' || field === 'warrantyPeriod') {
        nextDetails.warrantyEndDate = calculateWarrantyEndDate(
          nextDetails.purchaseDate,
          nextDetails.warrantyPeriod,
        )
      }
      return nextDetails
    })
    setFormErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
    }))
    setReceiptSaved(false)
  }

  const validateReceiptDetails = () => {
    const nextErrors = {}
    if (!receiptDetails.customerName.trim()) {
      nextErrors.customerName = 'Enter the customer name.'
    }
    if (!receiptDetails.customerEmail.trim()) {
      nextErrors.customerEmail = 'Enter the customer email.'
    }
    if (!receiptDetails.productName.trim()) {
      nextErrors.productName = 'Enter the product name.'
    }
    if (!receiptDetails.pricePaid) {
      nextErrors.pricePaid = 'Enter the amount paid.'
    }
    if (!receiptDetails.purchaseDate) {
      nextErrors.purchaseDate = 'Choose a purchase date.'
    }
    if (!receiptDetails.warrantyCoverage.trim()) {
      nextErrors.warrantyCoverage = 'Describe what the warranty covers.'
    }
    setFormErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSaveReceipt = async (event) => {
    event.preventDefault()
    if (!validateReceiptDetails()) {
      return
    }
    setIsSaving(true)
    setReceiptSaved(false)
    await new Promise((resolve) =>
      globalThis.setTimeout(resolve, 750),
    )
    setIsSaving(false)
    setReceiptSaved(true)
    const receiptId = `FS-${Date.now().toString().slice(-6)}`
    const savedReceipt = saveMockReceipt({
      ...receiptDetails,
      receiptId,
      shopName:
        currentUser?.shopName ||
        currentUser?.fullName ||
        'Seller workspace',
      shopAddress: currentUser?.shopAddress || '',
      stampImageDataUrl: currentUser?.stampImageDataUrl || '',
    })
    navigate('/seller/receipts/qr', {
      replace: true,
      state: {
        receiptDetails: {
          ...savedReceipt,
        },
      },
    })
  }

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <SellerHeader />

      <main className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Link
          to="/seller/dashboard"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#16866A] transition hover:text-[#103D32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>

        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
            Seller / receipts
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#103D32] sm:text-4xl">
            New receipt
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#68786F]">
            Add the purchase and warranty details. You will get a QR code to
            share with the customer.
          </p>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <form
            onSubmit={handleSaveReceipt}
            noValidate
            className="rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] sm:p-8"
          >
            <ReceiptFormSection
              title="Customer details"
              description="Who should receive this warranty proof?"
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  id="customer-name"
                  label="Customer name"
                  value={receiptDetails.customerName}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'customerName',
                      event.target.value,
                    )
                  }
                  error={formErrors.customerName}
                  placeholder="Customer name"
                  autoComplete="name"
                  icon={UserRound}
                />
                <FormField
                  id="customer-email"
                  label="Email address"
                  type="email"
                  value={receiptDetails.customerEmail}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'customerEmail',
                      event.target.value,
                    )
                  }
                  error={formErrors.customerEmail}
                  placeholder="customer@example.com"
                  autoComplete="email"
                  icon={Mail}
                />
              </div>
            </ReceiptFormSection>

            <ReceiptFormSection
              title="Purchase details"
              description="Add the product and purchase information."
            >
              <div className="space-y-5">
                <FormField
                  id="product-name"
                  label="Product name"
                  value={receiptDetails.productName}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'productName',
                      event.target.value,
                    )
                  }
                  error={formErrors.productName}
                  placeholder="Product name"
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    id="price-paid"
                    label="Price paid"
                    type="number"
                    value={receiptDetails.pricePaid}
                    onChange={(event) =>
                      updateReceiptDetails(
                        'pricePaid',
                        event.target.value,
                      )
                    }
                    error={formErrors.pricePaid}
                    placeholder="0"
                  />
                  <FormField
                    id="purchase-date"
                    label="Purchase date"
                    type="date"
                    value={receiptDetails.purchaseDate}
                    onChange={(event) =>
                      updateReceiptDetails(
                        'purchaseDate',
                        event.target.value,
                      )
                    }
                    error={formErrors.purchaseDate}
                  />
                </div>
              </div>
            </ReceiptFormSection>

            <ReceiptFormSection
              title="Warranty terms"
              description="Define the coverage shown to the customer."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  id="warranty-period"
                  label="Warranty period"
                  value={receiptDetails.warrantyPeriod}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'warrantyPeriod',
                      event.target.value,
                    )
                  }
                  options={[
                    '3 months',
                    '6 months',
                    '12 months',
                    '24 months',
                  ]}
                />
                <FormField
                  id="warranty-end-date"
                  label="Warranty end date"
                  type="date"
                  value={receiptDetails.warrantyEndDate}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'warrantyEndDate',
                      event.target.value,
                    )
                  }
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="warranty-coverage"
                  className="mb-2 block text-sm font-semibold text-[#26352F]"
                >
                  What's covered
                </label>
                <textarea
                  id="warranty-coverage"
                  name="warranty-coverage"
                  rows={4}
                  value={receiptDetails.warrantyCoverage}
                  onChange={(event) =>
                    updateReceiptDetails(
                      'warrantyCoverage',
                      event.target.value,
                    )
                  }
                  aria-invalid={Boolean(formErrors.warrantyCoverage)}
                  placeholder="Describe the warranty coverage..."
                  className={`w-full resize-none rounded-xl border bg-white px-4 py-3 text-sm text-[#26352F] transition placeholder:text-[#97A39D] focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9] ${
                    formErrors.warrantyCoverage
                      ? 'border-[#C95D57]'
                      : 'border-[#D8E1DC]'
                  }`}
                />
                {formErrors.warrantyCoverage ? (
                  <p
                    role="alert"
                    className="mt-2 text-sm text-[#A33E38]"
                  >
                    {formErrors.warrantyCoverage}
                  </p>
                ) : null}
              </div>
            </ReceiptFormSection>

            {receiptSaved ? (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-xl border border-[#BFE1D3] bg-[#F2FAF6] p-4 text-sm text-[#26352F]"
              >
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-[#16866A]"
                  aria-hidden="true"
                />
                Receipt saved. A QR code is ready to share.
              </div>
            ) : null}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={isSaving}
                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#103D32] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,61,50,0.18)] transition hover:bg-[#0C3128] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <LoaderCircle
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <QrCode className="h-5 w-5" aria-hidden="true" />
                )}
                {isSaving ? 'Saving...' : 'Save and get QR code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReceiptDetails(initialReceiptDetails)
                  setFormErrors({})
                  setReceiptSaved(false)
                }}
                className="h-12 rounded-xl border border-[#D8E1DC] bg-white px-5 text-sm font-bold text-[#46574F] transition hover:border-[#16866A] hover:text-[#103D32]"
              >
                Cancel
              </button>
            </div>
          </form>

          <ReceiptPreview
            details={previewDetails}
            shopName={
              currentUser?.shopName ||
              currentUser?.fullName ||
              'Seller workspace'
            }
            stampImageDataUrl={currentUser?.stampImageDataUrl}
          />
        </div>
      </main>
    </div>
  )
}

function ReceiptFormSection({ title, description, children }) {
  return (
    <section className="border-b border-[#EDF1EE] py-7 first:pt-0 last:border-b-0 last:pb-0">
      <h2 className="text-xl font-bold text-[#103D32]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#68786F]">
        {description}
      </p>
      <div className="mt-5">{children}</div>
    </section>
  )
}

function SelectField({ id, label, value, onChange, options }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-[#26352F]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={id}
          value={value}
          onChange={onChange}
          className="h-12 w-full appearance-none rounded-xl border border-[#D8E1DC] bg-white px-4 pr-11 text-sm text-[#26352F] transition focus:border-[#16866A] focus:ring-4 focus:ring-[#DDF3E9]"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#68786F]"
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

function ReceiptPreview({ details, shopName, stampImageDataUrl }) {
  return (
    <aside className="h-fit rounded-[1.5rem] border border-[#D8E1DC] bg-white p-6 shadow-[0_16px_42px_rgba(16,61,50,0.08)] xl:sticky xl:top-6">
      <p className="text-sm font-bold uppercase tracking-[0.14em] text-[#16866A]">
        Customer view
      </p>
      <h2 className="mt-3 text-xl font-bold text-[#103D32]">
        Receipt preview
      </h2>
      <p className="mt-2 text-sm leading-6 text-[#68786F]">
        This is what your customer will see.
      </p>

      <div className="mt-5 rounded-2xl border border-[#D8E1DC] bg-[#F7FAF7] p-5">
        <div className="flex items-center gap-2 rounded-full bg-[#DDF3E9] px-3 py-1.5 text-xs font-bold text-[#16866A]">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Seller-verified
        </div>
        <h3 className="mt-5 text-lg font-bold text-[#103D32]">
          {details.productName}
        </h3>
        <dl className="mt-5 space-y-4 border-t border-[#D8E1DC] pt-5">
          <PreviewDetail label="Amount paid" value={details.pricePaid} />
          <PreviewDetail
            label="Warranty ends"
            value={formatPreviewDate(details.warrantyEndDate)}
          />
        </dl>

        <div className="mt-5 flex h-20 items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#16866A] bg-white px-4">
          {stampImageDataUrl ? (
            <img
              src={stampImageDataUrl}
              alt={`${shopName} shop stamp`}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="text-center text-[#103D32]">
              <p className="text-sm font-bold uppercase tracking-[0.08em]">
                {shopName}
              </p>
              <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]">
                Shop stamp
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

function PreviewDetail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-[0.1em] text-[#68786F]">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-bold text-[#26352F]">{value}</dd>
    </div>
  )
}

function calculateWarrantyEndDate(purchaseDate, warrantyPeriod) {
  if (!purchaseDate) {
    return ''
  }
  const endDate = new Date(`${purchaseDate}T00:00:00`)
  const months = Number(warrantyPeriod.split(' ')[0])
  endDate.setMonth(endDate.getMonth() + months)
  return endDate.toISOString().slice(0, 10)
}

function formatPreviewDate(dateValue) {
  if (
    !dateValue ||
    dateValue === 'Purchase date' ||
    dateValue === 'Warranty end date'
  ) {
    return dateValue
  }
  const date = new Date(`${dateValue}T00:00:00`)
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
