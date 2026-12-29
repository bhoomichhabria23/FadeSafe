import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeOldBillInput } from './oldBillValidation.js'

const validInput = {
  billImageDataUrl: 'data:image/png;base64,SGVsbG8=',
  hasConsent: true,
  price: '1250',
  productName: 'Mixer',
  purchaseDate: '2025-03-14',
  serialNumber: '',
  shopName: 'Green Shop',
  warrantyDuration: '12 months',
}

test('normalizes valid old bill details for MongoDB', () => {
  assert.deepEqual(normalizeOldBillInput(validInput), {
    billImageDataUrl: validInput.billImageDataUrl,
    price: 1250,
    productName: 'Mixer',
    purchaseDate: '2025-03-14',
    serialNumber: '',
    shopName: 'Green Shop',
    warrantyDuration: '12 months',
  })
})

test('rejects invalid dates, missing consent, and oversized images', () => {
  assert.equal(
    normalizeOldBillInput({ ...validInput, purchaseDate: '2025-02-30' }),
    null,
  )
  assert.equal(normalizeOldBillInput({ ...validInput, hasConsent: false }), null)
  assert.equal(
    normalizeOldBillInput({
      ...validInput,
      billImageDataUrl: `data:image/png;base64,${'a'.repeat(7 * 1024 * 1024)}`,
    }),
    null,
  )
})
