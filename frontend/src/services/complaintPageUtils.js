export function resolveComplaintReceipt(loadedReceipt, receiptId, cachedReceipt) {
  return loadedReceipt && loadedReceipt.receiptId === receiptId
    ? loadedReceipt.receipt
    : cachedReceipt
}

export function formatComplaintSubmittedDate(value) {
  if (!value) {
    return 'Recently submitted'
  }
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) {
    return 'Recently submitted'
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
