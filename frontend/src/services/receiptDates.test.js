import { describe, expect, it } from 'vitest'
import { calculateWarrantyEndDate } from './receiptDates.js'

describe('calculateWarrantyEndDate', () => {
  it('keeps the calendar day when adding a warranty period', () => {
    expect(calculateWarrantyEndDate('2026-12-27', '12 months')).toBe(
      '2027-12-27',
    )
  })

  it('clamps month-end dates to the last day of the target month', () => {
    expect(calculateWarrantyEndDate('2023-11-30', '3 months')).toBe(
      '2024-02-29',
    )
  })
})
