import test from 'node:test'
import assert from 'node:assert/strict'
import {
  complaintStatuses,
  normalizeComplaintInput,
  normalizeComplaintReply,
} from './complaintValidation.js'

test('normalizes valid complaint details and limits submitted images', () => {
  const complaint = normalizeComplaintInput({
    receiptId: ' FS-123 ',
    issueType: 'Product not working',
    description: ' The laptop will not turn on. ',
    photos: ['data:image/png;base64,YWJj'],
  })

  assert.deepEqual(complaint, {
    receiptId: 'FS-123',
    issueType: 'Product not working',
    description: 'The laptop will not turn on.',
    photos: ['data:image/png;base64,YWJj'],
  })
  assert.equal(
    normalizeComplaintInput({
      receiptId: 'FS-123',
      issueType: 'Other',
      description: 'Valid description.',
      photos: Array(6).fill('data:image/png;base64,YWJj'),
    }),
    null,
  )
})

test('rejects invalid complaint content and oversized combined image uploads', () => {
  assert.equal(
    normalizeComplaintInput({
      receiptId: 'FS-123',
      issueType: 'Other',
      description: 'short',
      photos: [],
    }),
    null,
  )
  assert.equal(
    normalizeComplaintInput({
      receiptId: 'FS-123',
      issueType: 'Other',
      description: 'A sufficiently long description.',
      photos: [`data:image/png;base64,${'a'.repeat(7 * 1024 * 1024)}`],
    }),
    null,
  )
})

test('validates replies and exposes supported complaint statuses', () => {
  assert.equal(normalizeComplaintReply({ text: '  We can help.  ' }), 'We can help.')
  assert.equal(normalizeComplaintReply({ text: ' ' }), null)
  assert.deepEqual(complaintStatuses, [
    'Awaiting seller',
    'Complaint accepted',
    'Complaint rejected',
  ])
})
