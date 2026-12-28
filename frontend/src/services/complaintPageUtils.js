export function resolveComplaintReceipt(loadedReceipt, receiptId, cachedReceipt) {
  return loadedReceipt && loadedReceipt.receiptId === receiptId
    ? loadedReceipt.receipt
    : cachedReceipt
}
