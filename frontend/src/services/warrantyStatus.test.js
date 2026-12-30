import { describe, expect, it } from 'vitest'
import {
  getWarrantyDaysRemaining,
  getWarrantyStatus,
} from './warrantyStatus.js'

describe('warranty status', () => {
  const today = new Date('2027-11-28T12:00:00Z')

  it('calculates days remaining using calendar dates', () => {
    expect(getWarrantyDaysRemaining('2027-12-28', today)).toBe(30)
    expect(getWarrantyDaysRemaining('2027-12-05', today)).toBe(7)
    expect(getWarrantyDaysRemaining('2027-11-29', today)).toBe(1)
    expect(getWarrantyDaysRemaining('2027-11-28', today)).toBe(0)
    expect(getWarrantyDaysRemaining('2027-11-27', today)).toBe(-1)
  })

  it('classifies warranties as expiring in the 30-day window', () => {
    expect(getWarrantyStatus('2027-12-28', today)).toBe('Expiring')
    expect(getWarrantyStatus('2027-12-29', today)).toBe('Active')
    expect(getWarrantyStatus('2027-11-27', today)).toBe('Expired')
    expect(getWarrantyStatus('invalid', today)).toBe('Active')
  })
})
