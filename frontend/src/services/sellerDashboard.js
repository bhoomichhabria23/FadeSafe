const dayMilliseconds = 24 * 60 * 60 * 1000

const normalize = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : ''

const getRangeStart = (dateRange, now) => {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (dateRange === 'This year') {
    return new Date(now.getFullYear(), 0, 1)
  }

  const days = {
    'Last 7 days': 7,
    'Last 90 days': 90,
  }[dateRange] || 30
  return new Date(today.getTime() - (days - 1) * dayMilliseconds)
}

export function buildSellerDashboardData({
  receipts,
  complaints,
  oldBills,
  shopName,
  dateRange,
  now = new Date(),
}) {
  const rangeStart = getRangeStart(dateRange, now)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')

  const rangeReceipts = receipts.filter((receipt) => {
    if (!receipt.createdAt) {
      return true
    }
    const createdAt = new Date(receipt.createdAt)
    return Number.isNaN(createdAt.valueOf()) || createdAt >= rangeStart
  })
  const activeReceipts = rangeReceipts.filter(
    (receipt) => receipt.warrantyEndDate >= todayDate,
  )
  const expiredReceipts = rangeReceipts.filter(
    (receipt) => receipt.warrantyEndDate < todayDate,
  )
  const sellerReceiptIds = new Set(
    receipts.map((receipt) => receipt.receiptId),
  )
  const openComplaints = complaints.filter(
    (complaint) =>
      sellerReceiptIds.has(complaint.receiptId) &&
      !['complaint accepted', 'complaint rejected', 'resolved', 'closed'].includes(
        normalize(complaint.status),
      ),
  )
  const pendingBills = oldBills.filter(
    (bill) =>
      bill.status === 'Pending review' &&
      normalize(bill.shopName) === normalize(shopName),
  )

  return {
    totalReceipts: rangeReceipts.length,
    activeWarranties: activeReceipts.length,
    pendingVerifications: pendingBills.length,
    openComplaints: openComplaints.length,
    activeReceiptCount: activeReceipts.length,
    expiredReceiptCount: expiredReceipts.length,
    pendingBills,
    recentReceipts: rangeReceipts.slice(0, 3),
  }
}
