const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const billImagePattern =
  /^data:image\/(?:png|jpe?g|webp|gif|bmp);base64,[A-Za-z0-9+/]+={0,2}$/
const maximumBillImageSize = 7 * 1024 * 1024

const isValidDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

export function normalizeOldBillInput(body) {
  const {
    billImageDataUrl,
    hasConsent,
    price,
    productName,
    purchaseDate,
    serialNumber,
    shopName,
    warrantyDuration,
  } = body || {}
  const normalizedPrice =
    typeof price === 'number' || typeof price === 'string'
      ? Number(price)
      : Number.NaN

  if (
    typeof shopName !== 'string' ||
    !shopName.trim() ||
    typeof productName !== 'string' ||
    !productName.trim() ||
    !isValidDate(purchaseDate) ||
    (serialNumber !== undefined && typeof serialNumber !== 'string') ||
    typeof warrantyDuration !== 'string' ||
    !warrantyDuration.trim() ||
    (typeof price === 'string' && !price.trim()) ||
    !Number.isFinite(normalizedPrice) ||
    normalizedPrice < 0 ||
    hasConsent !== true ||
    typeof billImageDataUrl !== 'string' ||
    !billImagePattern.test(billImageDataUrl) ||
    Buffer.byteLength(billImageDataUrl, 'utf8') > maximumBillImageSize
  ) {
    return null
  }

  return {
    billImageDataUrl,
    price: normalizedPrice,
    productName: productName.trim(),
    purchaseDate,
    serialNumber: serialNumber?.trim() || '',
    shopName: shopName.trim(),
    warrantyDuration: warrantyDuration.trim(),
  }
}

export const isValidEmail = (value) => emailPattern.test(value)
