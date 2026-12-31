import { describe, expect, it } from 'vitest'
import { buildSellerDashboardData } from './sellerDashboard.js'

describe('buildSellerDashboardData', () => {
  it('calculates seller metrics from owned receipts and matching local queues', () => {
    const data = buildSellerDashboardData({
      now: new Date('2026-12-28T12:00:00'),
      dateRange: 'Last 30 days',
      shopName: 'Sara Electronics',
      receipts: [
        {
          receiptId: 'FS-NEW',
          createdAt: '2026-12-20T12:00:00.000Z',
          warrantyEndDate: '2027-12-20',
        },
        {
          receiptId: 'FS-OLD',
          createdAt: '2026-11-01T12:00:00.000Z',
          warrantyEndDate: '2026-12-01',
        },
      ],
      complaints: [
        { receiptId: 'FS-NEW', status: 'Awaiting seller' },
        { receiptId: 'FS-NEW', status: 'Complaint accepted' },
        { receiptId: 'FS-NOT-OWNED', status: 'Awaiting seller' },
      ],
      oldBills: [
        { shopName: 'sara electronics', status: 'Pending review' },
        { shopName: 'Other shop', status: 'Approved' },
        { shopName: 'Sara Electronics', status: 'Approved' },
      ],
    })

    expect(data).toMatchObject({
      totalReceipts: 1,
      activeWarranties: 1,
      pendingVerifications: 1,
      openComplaints: 1,
      activeReceiptCount: 1,
      expiredReceiptCount: 0,
      recentReceipts: [{ receiptId: 'FS-NEW' }],
    })
  })

  it('includes receipts with no creation timestamp for legacy records', () => {
    const data = buildSellerDashboardData({
      now: new Date('2026-12-28T12:00:00'),
      dateRange: 'Last 7 days',
      shopName: 'Shop',
      receipts: [{ receiptId: 'FS-LEGACY', warrantyEndDate: '2027-01-01' }],
      complaints: [],
      oldBills: [],
    })

    expect(data.totalReceipts).toBe(1)
  })

  it('includes pending bills already scoped to the signed-in seller', () => {
    const data = buildSellerDashboardData({
      now: new Date('2026-12-28T12:00:00'),
      dateRange: 'Last 30 days',
      shopName: 'Sara Electronics',
      receipts: [],
      complaints: [],
      oldBills: [
        { shopName: 'A customer-entered name', status: 'Pending review' },
      ],
    })

    expect(data.pendingVerifications).toBe(1)
    expect(data.pendingBills).toHaveLength(1)
  })
})
