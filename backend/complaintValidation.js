const allowedIssueTypes = new Set([
  'Product not working',
  'Damaged product',
  'Missing parts',
  'Warranty service delay',
  'Other',
])
const photoPattern =
  /^data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/
const maximumPhotoBytes = 5 * 1024 * 1024
const maximumPhotoCount = 5

const getPhotoByteLength = (photo) =>
  Buffer.from(photo.slice(photo.indexOf(',') + 1), 'base64').length

export const complaintStatuses = [
  'Awaiting seller',
  'Complaint accepted',
  'Complaint rejected',
]

export function normalizeComplaintInput(body) {
  const { description, issueType, photos, receiptId } = body || {}
  if (
    typeof receiptId !== 'string' ||
    !receiptId.trim() ||
    !allowedIssueTypes.has(issueType) ||
    typeof description !== 'string' ||
    description.trim().length < 10 ||
    description.trim().length > 5000 ||
    !Array.isArray(photos) ||
    photos.length > maximumPhotoCount ||
    photos.some(
      (photo) =>
        typeof photo !== 'string' ||
        !photoPattern.test(photo) ||
        getPhotoByteLength(photo) > maximumPhotoBytes,
    ) ||
    photos.reduce(
      (total, photo) =>
        total + (typeof photo === 'string' ? getPhotoByteLength(photo) : 0),
      0,
    ) > maximumPhotoBytes
  ) {
    return null
  }

  return {
    description: description.trim(),
    issueType,
    photos,
    receiptId: receiptId.trim(),
  }
}

export function normalizeComplaintReply(body) {
  const { text } = body || {}
  if (typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
    return null
  }
  return text.trim()
}
