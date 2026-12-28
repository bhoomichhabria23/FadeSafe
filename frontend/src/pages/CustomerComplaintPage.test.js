import { describe, expect, it } from 'vitest'
import { resolveComplaintReceipt } from '../services/complaintPageUtils.js'

describe('resolveComplaintReceipt', () => {
  it('handles the complaint route when no receipt ID is selected', () => {
    expect(resolveComplaintReceipt(null, undefined, null)).toBeNull()
  })

  it('uses the loaded receipt only when it matches the route ID', () => {
    const loadedReceipt = {
      receiptId: 'FS-123',
      receipt: { receiptId: 'FS-123', productName: 'Mixer' },
    }
    const cachedReceipt = { receiptId: 'FS-456', productName: 'Fan' }

    expect(
      resolveComplaintReceipt(loadedReceipt, 'FS-123', cachedReceipt),
    ).toEqual(loadedReceipt.receipt)
    expect(
      resolveComplaintReceipt(loadedReceipt, 'FS-456', cachedReceipt),
    ).toEqual(cachedReceipt)
  })
})
