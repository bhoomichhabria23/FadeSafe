import { describe, expect, it } from 'vitest'
import {
  createAdaptiveThresholdPixels,
  enhanceOcrCropPixels,
  getProductCellCropRegion,
  mergeOcrResults,
  parseBillText,
} from './billOcr.js'

describe('bill OCR parsing', () => {
  it('extracts labeled bill details and formats an Indian numeric date', () => {
    expect(
      parseBillText(`SHOP NAME: Acme Electronics
TAX INVOICE
Product Description: Smart TV Model X
Invoice Date: 15/03/2025
Serial No: SN-12345
Grand Total: ₹45,990.00
Warranty: 2 years`),
    ).toEqual({
      shopName: 'Acme Electronics',
      productName: 'Smart TV Model X',
      purchaseDate: '2025-03-15',
      serialNumber: 'SN-12345',
      price: '45990.00',
      warrantyDuration: '2 years',
    })
  })

  it('extracts common details from a differently formatted invoice', () => {
    expect(
      parseBillText(`SRI LAKSHMI HOME APPLIANCES
TAX INVOICE
Date: 14 August 2024
Item: WHIRLPOOL WASHER 7KG
S/N: WPL-7788
Amount Paid: INR 32,499.00
Warranty Period: 3 Years`),
    ).toEqual({
      shopName: 'SRI LAKSHMI HOME APPLIANCES',
      productName: 'WHIRLPOOL WASHER 7KG',
      purchaseDate: '2024-08-14',
      serialNumber: 'WPL-7788',
      price: '32499.00',
      warrantyDuration: '3 Years',
    })
  })

  it('adapts its threshold to uneven lighting across the photo', () => {
    const width = 41
    const height = 41
    const pixels = new Uint8ClampedArray(width * height * 4)
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const luminance = x < 20 ? 80 : 200
        const index = (y * width + x) * 4
        pixels[index] = luminance
        pixels[index + 1] = luminance
        pixels[index + 2] = luminance
        pixels[index + 3] = 255
      }
    }
    pixels[(20 * width + 8) * 4] = 40
    pixels[(20 * width + 32) * 4] = 140

    const thresholded = createAdaptiveThresholdPixels(pixels, width, height)

    expect(thresholded[20 * width + 8]).toBe(0)
    expect(thresholded[20 * width + 7]).toBe(255)
    expect(thresholded[20 * width + 32]).toBe(0)
    expect(thresholded[20 * width + 33]).toBe(255)
  })

  it('enhances faint text in a focused OCR crop', () => {
    const width = 5
    const height = 5
    const pixels = new Uint8ClampedArray(width * height * 4)
    for (let index = 0; index < width * height; index += 1) {
      pixels[index * 4] = 180
      pixels[index * 4 + 1] = 180
      pixels[index * 4 + 2] = 180
      pixels[index * 4 + 3] = 255
    }
    pixels[(2 * width + 2) * 4] = 150

    const enhanced = enhanceOcrCropPixels(pixels, width, height)

    expect(enhanced[(2 * width + 2) * 4]).toBe(0)
    expect(enhanced[(2 * width + 1) * 4]).toBe(255)
  })

  it('extracts the product cell from a table using OCR word positions', () => {
    const makeWord = (text, x0, x1) => ({
      text,
      bbox: { x0, x1 },
    })
    const makeLine = (text, y0, y1, words) => ({
      text,
      bbox: { y0, y1 },
      words,
    })
    const blocks = [
      {
        paragraphs: [
          {
            lines: [
              makeLine('Product Brand Model Qty Total', 10, 20, [
                makeWord('Product', 10, 40),
                makeWord('Brand', 60, 80),
                makeWord('Model', 90, 110),
              ]),
              makeLine('Wrong Entry Brand Model', 21, 30, [
                makeWord('Wrong', 11, 35),
                makeWord('Entry', 36, 58),
                makeWord('Brand', 61, 79),
                makeWord('Model', 91, 108),
              ]),
              makeLine('Mixer Grinder Bajaj Rex 500W 1 Rs. 2,499', 21, 30, [
                makeWord('Mixer', 11, 35),
                makeWord('Grinder', 36, 58),
                makeWord('Bajaj', 61, 79),
                makeWord('Rex', 91, 108),
              ]),
            ],
          },
        ],
      },
    ]

    expect(
      parseBillText(
        `SARA ELECTRONICS
Date: 27/11/26
Product Brand Model Qty Total
Mixer Grinder Bajaj Rex 500W 1 Rs. 2,499
Total: Rs. 2,499
Warranty: 1 Year from purchase date`,
        blocks,
      ),
    ).toMatchObject({
      shopName: 'SARA ELECTRONICS',
      productName: 'Mixer Grinder',
      purchaseDate: '2026-11-27',
      price: '2499',
      warrantyDuration: '1 Year',
    })
  })

  it('finds a zoom crop for a product column with a noisy header', () => {
    const blocks = [
      {
        paragraphs: [
          {
            lines: [
              {
                text: 'PIOGLC Brand Moog! Oty ota',
                bbox: { x0: 10, y0: 10, x1: 110, y1: 20 },
                words: [
                  { text: 'PIOGLC', bbox: { x0: 10, x1: 45 } },
                  { text: 'Brand', bbox: { x0: 60, x1: 80 } },
                  { text: 'Moog!', bbox: { x0: 90, x1: 110 } },
                  { text: 'Oty', bbox: { x0: 120, x1: 140 } },
                  { text: 'ota', bbox: { x0: 150, x1: 170 } },
                ],
              },
              {
                text: 'Mixer Grinder',
                bbox: { x0: 10, y0: 28, x1: 58, y1: 38 },
                words: [
                  { text: 'Mixer', bbox: { x0: 11, x1: 35 } },
                  { text: 'Grinder', bbox: { x0: 36, x1: 58 } },
                ],
              },
              {
                text: 'Mixer Grinder Bajaj',
                bbox: { x0: 10, y0: 28, x1: 85, y1: 38 },
                words: [
                  { text: 'Mixer', bbox: { x0: 11, x1: 35 } },
                  { text: 'Grinder', bbox: { x0: 36, x1: 58 } },
                  { text: 'Bajaj', bbox: { x0: 61, x1: 80 } },
                ],
              },
              {
                text: 'Payment: UPI',
                bbox: { x0: 10, y0: 180, x1: 65, y1: 190 },
                words: [{ text: 'Payment', bbox: { x0: 11, x1: 48 } }],
              },
              {
                text: 'Keep this bill for warranty claims',
                bbox: { x0: 10, y0: 250, x1: 100, y1: 260 },
                words: [{ text: 'Keep', bbox: { x0: 11, x1: 35 } }],
              },
            ],
          },
        ],
      },
    ]

    expect(getProductCellCropRegion(blocks, 200, 400)).toEqual({
      left: 0,
      top: 25,
      width: 56,
      height: 21,
    })
  })

  it('uses the product table cell instead of a nearby warranty label', () => {
    const makeWord = (text, x0, x1) => ({
      text,
      bbox: { x0, x1 },
    })
    const makeLine = (text, y0, y1, words) => ({
      text,
      bbox: { y0, y1 },
      words,
    })
    const blocks = [
      {
        paragraphs: [
          {
            lines: [
              makeLine('Product Brand Model Qty Total', 10, 20, [
                makeWord('Product', 10, 40),
                makeWord('Brand', 60, 80),
                makeWord('Model', 90, 110),
              ]),
              makeLine('Warranty 1 Year', 21, 30, [
                makeWord('Warranty', 11, 50),
                makeWord('1', 60, 65),
                makeWord('Year', 66, 88),
              ]),
              makeLine(
                'Mixer Grinder Bajaj Rex 500W 1 Rs. 2,499',
                31,
                40,
                [
                  makeWord('Mixer', 11, 35),
                  makeWord('Grinder', 36, 58),
                  makeWord('Bajaj', 61, 79),
                  makeWord('Rex', 91, 108),
                  makeWord('500W', 110, 135),
                  makeWord('1', 140, 145),
                  makeWord('Rs. 2,499', 150, 190),
                ],
              ),
              makeLine('Keep this bill for warranty claims', 120, 130, [
                makeWord('Keep', 11, 35),
                makeWord('this', 36, 55),
              ]),
            ],
          },
        ],
      },
    ]

    expect(
      parseBillText(
        `Product Warranty: 1 Year
Product Brand Model Qty Total
Warranty 1 Year
Mixer Grinder Bajaj Rex 500W 1 Rs. 2,499`,
        blocks,
      ).productName,
    ).toBe('Mixer Grinder')
    expect(
      parseBillText('Product: Keep this bill for warranty claims').productName,
    ).toBe('')
  })

  it('rejects single-character product noise and keeps a valid OCR pass', () => {
    expect(parseBillText('Product: a').productName).toBe('')
    expect(parseBillText('Product: es nd -- ES | es et oo').productName).toBe('')
    expect(parseBillText('Product: Wexer Gr').productName).toBe('')
    expect(parseBillText('Product: LED TV').productName).toBe('LED TV')
    expect(parseBillText('Product: Payment: U').productName).toBe('')
    expect(
      mergeOcrResults([
        {
          details: {
            shopName: 'SARA ELECTRONICS',
            productName: 'a',
            purchaseDate: '2026-12-27',
            serialNumber: 'SE-2076',
            price: '2499',
            warrantyDuration: '1 Year',
          },
          confidence: 80,
        },
        {
          details: {
            shopName: '',
            productName: 'Mixer Grinder',
            purchaseDate: '',
            serialNumber: '',
            price: '',
            warrantyDuration: '',
          },
          confidence: 40,
        },
      ]).productName,
    ).toBe('Mixer Grinder')
  })

  it('prefers the focused product-cell OCR result', () => {
    expect(
      mergeOcrResults([
        {
          details: {
            shopName: 'SARA ELECTRONICS',
            productName: 'Mier Grinder',
            purchaseDate: '2026-12-27',
            serialNumber: 'SE-2076',
            price: '2499',
            warrantyDuration: '1 Year',
          },
          confidence: 85,
        },
        {
          details: {
            shopName: '',
            productName: 'Mixer Grinder',
            purchaseDate: '',
            serialNumber: '',
            price: '',
            warrantyDuration: '',
          },
          confidence: 65,
          productSpecific: true,
        },
      ]).productName,
    ).toBe('Mixer Grinder')
  })

  it('leaves unrecognized fields blank instead of guessing', () => {
    expect(parseBillText(`Receipt
Purchase date: 2025-04-02`)).toEqual({
      shopName: '',
      productName: '',
      purchaseDate: '2025-04-02',
      serialNumber: '',
      price: '',
      warrantyDuration: '',
    })
  })

  it('does not return invalid dates', () => {
    expect(parseBillText('Purchase date: 31/02/2025').purchaseDate).toBe('')
  })

  it('handles a thousands separator misread as a decimal point', () => {
    expect(parseBillText('Total: Rs. 2.499').price).toBe('2499')
  })

  it('uses the bill number as the serial number when present', () => {
    expect(parseBillText('Bill No: SE-2076 he').serialNumber).toBe('SE-2076')
  })

  it('recognizes a bill-number label with common OCR character errors', () => {
    expect(parseBillText('pi No: SE-2076 =').serialNumber).toBe('SE-2076')
  })

  it('prefers an explicit serial number over the bill number', () => {
    expect(
      parseBillText(`Bill No: SE-2076
Serial No: MIX-8831`).serialNumber,
    ).toBe('MIX-8831')
  })

  it('removes OCR noise around shop, product, and warranty values', () => {
    expect(
      parseBillText(`» SARA'ELECTRONICS
Product: “ Mixer Grinder
Date: 27/12/26
Warranty: 1 Year from purchase date Y`),
    ).toMatchObject({
      shopName: 'SARA ELECTRONICS',
      productName: 'Mixer Grinder',
      purchaseDate: '2026-12-27',
      warrantyDuration: '1 Year',
    })
  })

  it('prefers the most complete OCR pass over a noisy high-confidence fragment', () => {
    expect(
      mergeOcrResults([
        {
          details: {
            shopName: 'INE EE x wa EN gi',
            productName: '',
            purchaseDate: '',
            serialNumber: '',
            price: '',
            warrantyDuration: '',
          },
          confidence: 95,
        },
        {
          details: {
            shopName: 'SARA ELECTRONICS',
            productName: 'Mixer Grinder',
            purchaseDate: '2026-12-27',
            serialNumber: 'SE-2076',
            price: '2499',
            warrantyDuration: '1 Year',
          },
          confidence: 60,
        },
      ]),
    ).toMatchObject({
      shopName: 'SARA ELECTRONICS',
      serialNumber: 'SE-2076',
    })
  })
})
