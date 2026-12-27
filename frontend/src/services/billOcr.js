const billFields = [
  'shopName',
  'productName',
  'purchaseDate',
  'serialNumber',
  'price',
  'warrantyDuration',
]

const cleanLine = (line) => line.replace(/\s+/g, ' ').trim()
const cleanFieldValue = (value) =>
  cleanLine(value)
    .replace(/['"`“”‘’]/g, ' ')
    .replace(/^[^a-z0-9₹]+/i, '')
    .replace(/[^a-z0-9₹%.)/-]+$/i, '')
    .replace(/\s+/g, ' ')
    .trim()

const valueAfterLabel = (lines, pattern) => {
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const match = pattern.exec(line)
    if (!match) {
      continue
    }

    const value = cleanFieldValue(
      line.slice(match.index + match[0].length).replace(/^[\s:#=-]+/, ''),
    )
    if (value) {
      const tableHeaderTerms =
        value.match(/\b(?:brand|model|qty|quantity|total)\b/gi) || []
      if (
        tableHeaderTerms.length > 1 &&
        /\bproduct\b/i.test(line)
      ) {
        continue
      }
      return value
    }
  }
  return ''
}

const parseDate = (value) => {
  const isoDate = value.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/)
  if (isoDate) {
    const [, year, month, day] = isoDate
    return toValidDate(year, month, day)
  }

  const numericDate = value.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/)
  if (numericDate) {
    const [, day, month, year] = numericDate
    const fullYear = year.length === 2 ? `20${year}` : year
    return toValidDate(fullYear, month, day)
  }

  const textDate = value.match(
    /\b(\d{1,2})[\s-]+([A-Za-z]{3,9})[\s,]+(\d{4})\b|\b([A-Za-z]{3,9})[\s]+(\d{1,2})[,]?[\s]+(\d{4})\b/,
  )
  if (textDate) {
    const [, dayFirstDay, dayFirstMonth, dayFirstYear, monthFirstMonth, monthFirstDay, monthFirstYear] = textDate
    const parsedDate = new Date(
      `${dayFirstDay || monthFirstDay} ${dayFirstMonth || monthFirstMonth} ${dayFirstYear || monthFirstYear}`,
    )
    if (!Number.isNaN(parsedDate.valueOf())) {
      return [
        parsedDate.getFullYear(),
        String(parsedDate.getMonth() + 1).padStart(2, '0'),
        String(parsedDate.getDate()).padStart(2, '0'),
      ].join('-')
    }
  }

  return ''
}

const toValidDate = (yearValue, monthValue, dayValue) => {
  const year = Number(yearValue)
  const month = Number(monthValue)
  const day = Number(dayValue)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return ''
  }
  return `${yearValue}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const parsePrice = (value) => {
  const currencyAmount = value.match(
    /(?:₹|rs\.?|inr)\s*(\d[\d,]*(?:\.\d{1,3})?)/i,
  )
  if (currencyAmount) {
    return normalizeAmount(currencyAmount[1])
  }

  const amounts = value.match(/\d[\d,]*(?:\.\d{1,3})?/g)
  if (!amounts?.length) {
    return ''
  }
  return normalizeAmount(amounts[amounts.length - 1])
}

const normalizeAmount = (amount) => {
  const withoutCommas = amount.replace(/,/g, '')
  return withoutCommas.replace(/^(\d{1,3})\.(\d{3})$/, '$1$2')
}

const normalizeSerialNumber = (value) => {
  const spacedCode = value.match(/^([a-z]{1,6})\s+(\d{2,})\b/i)
  if (spacedCode) {
    return `${spacedCode[1]}-${spacedCode[2]}`
  }
  return value.match(/^[a-z0-9]+(?:[-/][a-z0-9]+)*/i)?.[0] || ''
}

const getShopName = (lines) => {
  const labeledShop = valueAfterLabel(
    lines,
    /\b(?:shop|store|dealer|merchant|vendor)\s*(?:name)?\b/i,
  )
  if (
    labeledShop &&
    /[a-z]{3}/i.test(labeledShop) &&
    !/^(?:name|product|shop|store)$/i.test(labeledShop)
  ) {
    return labeledShop
  }

  const fallbackShop = lines.find(
      (line) =>
        !/^(?:\d+\.?\s*)?(?:(?:tax\s+)?invoice|receipt|bill|gst(?:in)?|(?:purchase|invoice|bill|transaction)?\s*date|phone|mobile|product|item|description|model|serial|s\/n|imei|warranty|guarantee|grand\s+total|total|amount|price|hsn|customer|address|upload|choose|reading|save|check|please)\b/i.test(line) &&
        !/\b(?:shop|product)\s+(?:name|photo)\b/i.test(line) &&
        /[a-z]{3}/i.test(line),
  )
  return fallbackShop ? cleanFieldValue(fallbackShop) : ''
}

const isOcrLabel = (word, label) => {
  const source = word.toLowerCase().replace(/[^a-z]/g, '')
  const target = label.toLowerCase()
  if (source.startsWith(target.slice(0, 4))) {
    return true
  }

  const previousRow = Array.from({ length: source.length + 1 }, (_, index) => index)
  for (let targetIndex = 1; targetIndex <= target.length; targetIndex += 1) {
    let previousDiagonal = previousRow[0]
    previousRow[0] = targetIndex
    for (let sourceIndex = 1; sourceIndex <= source.length; sourceIndex += 1) {
      const previousCell = previousRow[sourceIndex]
      previousRow[sourceIndex] = Math.min(
        previousRow[sourceIndex] + 1,
        previousRow[sourceIndex - 1] + 1,
        previousDiagonal + (target[targetIndex - 1] === source[sourceIndex - 1] ? 0 : 1),
      )
      previousDiagonal = previousCell
    }
  }
  return previousRow[source.length] <= (label === 'product' ? 2 : 1)
}

const getProductTableLayout = (blocks) => {
  const ocrLines = (blocks || []).flatMap((block) =>
    (block.paragraphs || []).flatMap((paragraph) => paragraph.lines || []),
  )
  const getHeaderColumns = (line) => {
    const words = line.words || []
    const brandColumn = words.find((word) =>
      isOcrLabel(word.text, 'brand'),
    )
    if (!brandColumn) {
      return null
    }

    const productColumn = words.find((word) =>
      isOcrLabel(word.text, 'product'),
    )
    const hasOtherTableHeaders = words.some((word) =>
      ['model', 'qty', 'quantity', 'total'].some((label) =>
        isOcrLabel(word.text, label),
      ),
    )
    const inferredProductColumn =
      productColumn ||
      (hasOtherTableHeaders
        ? words
            .filter(
              (word) =>
                word.bbox.x1 <= brandColumn.bbox.x0 &&
                /[a-z]/i.test(word.text),
            )
            .sort((first, second) => first.bbox.x0 - second.bbox.x0)
            .pop()
        : null)

    return inferredProductColumn
      ? { productColumn: inferredProductColumn, brandColumn }
      : null
  }

  const header = ocrLines.find((line) => getHeaderColumns(line))
  if (!header) {
    return null
  }
  const { productColumn, brandColumn } = getHeaderColumns(header)
  return { ocrLines, header, productColumn, brandColumn }
}

export function getProductCellCropRegion(blocks, imageWidth, imageHeight) {
  const table = getProductTableLayout(blocks)
  if (!table) {
    return null
  }
  const { productColumn, brandColumn } = table
  const row = getProductTableRows(table)[0]
  if (!row) {
    return null
  }
  const rowHeight = Math.max(1, row.line.bbox.y1 - row.line.bbox.y0)
  const left = Math.max(0, productColumn.bbox.x0 - 20)
  const right = Math.min(imageWidth, brandColumn.bbox.x0 - 4)
  const verticalPadding = Math.max(2, Math.round(rowHeight * 0.25))
  const top = Math.max(0, row.line.bbox.y0 - verticalPadding)
  const bottom = Math.min(
    imageHeight,
    row.line.bbox.y1 + Math.max(8, verticalPadding),
  )
  if (right <= left || bottom <= top) {
    return null
  }
  if (top >= imageHeight) {
    return null
  }
  return { left, top, width: right - left, height: bottom - top }
}

const getProductTableRows = (table) => {
  const { ocrLines, header, productColumn, brandColumn } = table
  const headerHeight = Math.max(1, header.bbox.y1 - header.bbox.y0)
  const tableDistance = Math.max(120, headerHeight * 6)
  const tableBottom = header.bbox.y1 + tableDistance
  return ocrLines
    .filter(
      (line) =>
        line.bbox.y0 >= header.bbox.y1 &&
        line.bbox.y0 <= tableBottom &&
        !/\b(?:warranty|guarantee|paymen(?:t)?|keep\s+this|claims?|grand\s+total|total\s+amount|amount\s+paid|customer)\b/i.test(
          line.text,
        ),
    )
    .map((line) => {
      const productWords = (line.words || []).filter(
        (word) =>
          word.bbox.x0 >= productColumn.bbox.x0 - 4 &&
          word.bbox.x0 < brandColumn.bbox.x0,
      )
      const hasCurrency = /(?:₹|rs\.?|inr)\s*\d/i.test(line.text)
      const hasAmount = /\d/.test(line.text)
      const distance = line.bbox.y0 - header.bbox.y1
      return {
        line,
        productWords,
        score:
          productWords.length * 2 +
          (hasAmount ? 2 : 0) +
          (hasCurrency ? 3 : 0) +
          (line.confidence || 0) / 100 -
          distance / tableDistance,
      }
    })
    .filter(
      (candidate) =>
        candidate.productWords.length > 0 &&
        !candidate.productWords.some((word) =>
          /\b(?:warranty|guarantee|payment|keep|total|amount)\b/i.test(
            word.text,
          ),
        ),
    )
    .sort(
      (first, second) =>
        second.score - first.score ||
        first.line.bbox.y0 - second.line.bbox.y0,
    )
}

const getTableProductName = (blocks) => {
  const table = getProductTableLayout(blocks)
  if (!table) {
    return ''
  }
  const row = getProductTableRows(table)[0]
  if (!row) {
    return ''
  }

  return row.productWords
    .filter((word) => /[a-z0-9]/i.test(word.text))
    .map((word) => word.text)
    .join(' ')
}

const cleanProductName = (value) => {
  const warrantyIndex = value.search(/\b(?:warranty|guarantee)\b/i)
  if (warrantyIndex === 0) {
    return ''
  }
  const productName = cleanFieldValue(
    warrantyIndex > 0 ? value.slice(0, warrantyIndex) : value,
  )
  const words = productName.match(/[a-z0-9]+/gi) || []
  const hasReadableWord = words.some((word) => /[a-z]{3,}/i.test(word))
  const lastWord = words[words.length - 1] || ''
  const isShortInitialism =
    words.length === 1 && /^[A-Z0-9]{2,5}$/.test(productName)
  const isModelSuffix =
    words.length > 1 &&
    words[words.length - 2].toLowerCase() === 'model' &&
    /^[a-z0-9]$/i.test(lastWord)
  const endsInPartialWord =
    words.length > 1 &&
    lastWord.length < 3 &&
    !/^[A-Z0-9]{2,5}$/.test(lastWord) &&
    !isModelSuffix
  return /^(?:paymen(?:t)?|guarantee|keep\s+this|claims?|grand\s+total|total|amount|customer|date)\b/i.test(productName) ||
    (!hasReadableWord && !isShortInitialism) ||
    endsInPartialWord
    ? ''
    : productName
}

export function enhanceOcrCropPixels(sourcePixels, width, height) {
  let minimum = 255
  let maximum = 0
  for (let index = 0; index < sourcePixels.length; index += 4) {
    minimum = Math.min(minimum, sourcePixels[index])
    maximum = Math.max(maximum, sourcePixels[index])
  }

  const range = Math.max(1, maximum - minimum)
  const grayscale = new Uint8Array(width * height)
  for (let index = 0; index < grayscale.length; index += 1) {
    grayscale[index] = Math.round(
      ((sourcePixels[index * 4] - minimum) * 255) / range,
    )
  }

  const output = new Uint8ClampedArray(sourcePixels.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      let surroundingTotal = 0
      let surroundingCount = 0
      for (let neighborY = Math.max(0, y - 1); neighborY <= Math.min(height - 1, y + 1); neighborY += 1) {
        for (let neighborX = Math.max(0, x - 1); neighborX <= Math.min(width - 1, x + 1); neighborX += 1) {
          surroundingTotal += grayscale[neighborY * width + neighborX]
          surroundingCount += 1
        }
      }
      const sharpened = Math.max(
        0,
        Math.min(
          255,
          Math.round(
            grayscale[index] +
              (grayscale[index] - surroundingTotal / surroundingCount) * 1.5,
          ),
        ),
      )
      const pixelIndex = index * 4
      output[pixelIndex] = sharpened
      output[pixelIndex + 1] = sharpened
      output[pixelIndex + 2] = sharpened
      output[pixelIndex + 3] = sourcePixels[pixelIndex + 3]
    }
  }
  return output
}

export const mergeOcrResults = (results) => {
  const rankedResults = results
    .map((result) => ({
      ...result,
      recognizedFields: Object.values(result.details).filter(Boolean).length,
    }))
    .sort(
      (first, second) =>
        second.recognizedFields - first.recognizedFields ||
        second.confidence - first.confidence,
    )

  return Object.fromEntries(
    billFields.map((field) => {
      const specificProduct =
        field === 'productName'
          ? rankedResults.find(
              (candidate) =>
                candidate.productSpecific &&
                cleanProductName(candidate.details.productName || ''),
            )
          : null
      const result = specificProduct || rankedResults.find((candidate) => {
        const value = candidate.details[field] || ''
        return field === 'productName'
          ? Boolean(cleanProductName(value))
          : Boolean(value)
      })
      const value = result?.details[field] || ''
      return [field, field === 'productName' ? cleanProductName(value) : value]
    }),
  )
}

export function createAdaptiveThresholdPixels(sourcePixels, width, height) {
  const stride = width + 1
  const integral = new Uint32Array(stride * (height + 1))
  const radius = Math.max(8, Math.round(Math.min(width, height) * 0.015))
  const output = new Uint8Array(width * height)

  for (let y = 0; y < height; y += 1) {
    let rowTotal = 0
    for (let x = 0; x < width; x += 1) {
      rowTotal += sourcePixels[(y * width + x) * 4]
      integral[(y + 1) * stride + x + 1] =
        integral[y * stride + x + 1] + rowTotal
    }
  }

  for (let y = 0; y < height; y += 1) {
    const top = Math.max(0, y - radius)
    const bottom = Math.min(height, y + radius + 1)
    for (let x = 0; x < width; x += 1) {
      const left = Math.max(0, x - radius)
      const right = Math.min(width, x + radius + 1)
      const area = (bottom - top) * (right - left)
      const sum =
        integral[bottom * stride + right] -
        integral[top * stride + right] -
        integral[bottom * stride + left] +
        integral[top * stride + left]
      const localThreshold = sum / area - 10
      output[y * width + x] =
        sourcePixels[(y * width + x) * 4] > localThreshold ? 255 : 0
    }
  }
  return output
}

export function parseBillText(text, blocks = []) {
  const lines = text.split(/\r?\n/).map(cleanLine).filter(Boolean)
  const purchaseDate =
    lines
      .filter((line) => /\bdate\b/i.test(line) && !/\bdue\s+date\b/i.test(line))
      .map(parseDate)
      .find(Boolean) || parseDate(text)
  const priceLines = lines.filter(
    (line) =>
      /\b(?:grand\s+total|total\s+amount|amount\s+paid|net\s+amount|bill\s+amount|total|price)\b/i.test(
        line,
      ) && /\d/.test(line),
  )
  const priceLine =
    priceLines.find((line) => /(?:₹|rs\.?|inr)\s*\d/i.test(line)) ||
    priceLines[priceLines.length - 1] ||
    ''
  const labeledProductName = cleanProductName(valueAfterLabel(
    lines,
    /\b(?:product\s+description|description|product|item|model)\s*(?:name)?\b/i,
  ))
  const tableProductName = cleanProductName(getTableProductName(blocks))
  const serialNumberValue =
    valueAfterLabel(
      lines,
      /\b(?:serial\s*(?:no\.?|number)?|s\/n|imei)\b/i,
    ) ||
    valueAfterLabel(
    lines,
    /\b(?:bill|bi|pi|bll)\s*(?:no\.?|number)\b/i,
    )
  const serialNumber = normalizeSerialNumber(serialNumberValue)
  const warrantyDuration = valueAfterLabel(
    lines,
    /\b(?:warranty|guarantee)\s*(?:period|duration)?\b/i,
  )
  const normalizedWarrantyDuration = cleanFieldValue(
    warrantyDuration.match(
      /\b\d+\s*(?:years?|months?|weeks?|days?)\b|\b(?:lifetime|life\s*time)\b/i,
    )?.[0] || '',
  )

  return {
    shopName: getShopName(lines),
    productName: tableProductName || labeledProductName,
    purchaseDate,
    serialNumber,
    price: parsePrice(priceLine),
    warrantyDuration: normalizedWarrantyDuration,
  }
}

export async function extractBillDetails(image, onProgress = () => {}) {
  const { createWorker, PSM } = await import('tesseract.js')
  let progressOffset = 0
  const progressScale = 10
  let progressStep = 0
  const nextProgressOffset = () => {
    const offset = progressStep * progressScale
    progressStep += 1
    return offset
  }
  const worker = await createWorker('eng', 1, {
    logger: (message) => {
      if (message.status === 'recognizing text') {
        onProgress(
          progressOffset + Math.round(message.progress * progressScale),
        )
      }
    },
  })

  try {
    const imageBitmap = await createImageBitmap(image)
    const scale = Math.min(
      5,
      2000 / Math.max(imageBitmap.width, imageBitmap.height),
    )
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(imageBitmap.width * scale)
    canvas.height = Math.round(imageBitmap.height * scale)
    const context = canvas.getContext('2d')
    if (!context) {
      imageBitmap.close()
      throw new Error('Image processing is unavailable in this browser.')
    }
    context.filter = 'grayscale(1) contrast(1.5)'
    context.imageSmoothingQuality = 'high'
    context.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height)
    imageBitmap.close()

    const sourcePixels = context.getImageData(0, 0, canvas.width, canvas.height)
    const thresholdCanvas = document.createElement('canvas')
    thresholdCanvas.width = canvas.width
    thresholdCanvas.height = canvas.height
    const thresholdContext = thresholdCanvas.getContext('2d')
    if (!thresholdContext) {
      throw new Error('Image processing is unavailable in this browser.')
    }
    const thresholdPixels = thresholdContext.createImageData(
      canvas.width,
      canvas.height,
    )
    let minimum = 255
    let maximum = 0
    for (let index = 0; index < sourcePixels.data.length; index += 4) {
      const luminance = Math.round(
        sourcePixels.data[index] * 0.299 +
          sourcePixels.data[index + 1] * 0.587 +
          sourcePixels.data[index + 2] * 0.114,
      )
      sourcePixels.data[index] = luminance
      sourcePixels.data[index + 1] = luminance
      sourcePixels.data[index + 2] = luminance
      minimum = Math.min(minimum, luminance)
      maximum = Math.max(maximum, luminance)
    }
    const luminanceRange = Math.max(1, maximum - minimum)
    const results = []
    const recognize = async (sourceImage, pageSegmentationMode, options = {}) => {
      progressOffset = nextProgressOffset()
      await worker.setParameters({
        tessedit_pageseg_mode: pageSegmentationMode,
      })
      const { data } = await worker.recognize(
        sourceImage,
        options,
        { text: true, blocks: true },
      )
      results.push({
        details: parseBillText(data.text, data.blocks || []),
        confidence: data.confidence || 0,
        blocks: data.blocks || [],
      })
    }
    const saveFocusedProduct = (data) => {
      const productName = cleanProductName(
        data.text.replace(/\s+/g, ' ').trim(),
      )
      if (!productName) {
        return false
      }
      results.push({
        details: Object.fromEntries(
          billFields.map((field) => [
            field,
            field === 'productName' ? productName : '',
          ]),
        ),
        confidence: data.confidence || 0,
        productSpecific: true,
      })
      return true
    }

    await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO })
    for (const threshold of [150, 180, 210]) {
      for (let index = 0; index < sourcePixels.data.length; index += 4) {
        const stretchedLuminance =
          ((sourcePixels.data[index] - minimum) * 255) / luminanceRange
        const pixel = stretchedLuminance > threshold ? 255 : 0
        thresholdPixels.data[index] = pixel
        thresholdPixels.data[index + 1] = pixel
        thresholdPixels.data[index + 2] = pixel
        thresholdPixels.data[index + 3] = 255
      }
      thresholdContext.putImageData(thresholdPixels, 0, 0)
      await recognize(
        thresholdCanvas,
        PSM.AUTO,
      )
    }

    const adaptivePixels = createAdaptiveThresholdPixels(
      sourcePixels.data,
      canvas.width,
      canvas.height,
    )
    for (let index = 0; index < adaptivePixels.length; index += 1) {
      const pixel = adaptivePixels[index]
      const pixelIndex = index * 4
      thresholdPixels.data[pixelIndex] = pixel
      thresholdPixels.data[pixelIndex + 1] = pixel
      thresholdPixels.data[pixelIndex + 2] = pixel
      thresholdPixels.data[pixelIndex + 3] = 255
    }
    thresholdContext.putImageData(thresholdPixels, 0, 0)
    await recognize(
      thresholdCanvas,
      PSM.SPARSE_TEXT,
      { rotateAuto: true },
    )

    let details = mergeOcrResults(results)
    let productRegion = results
      .map((result) =>
        getProductCellCropRegion(
          result.blocks,
          canvas.width,
          canvas.height,
        ),
      )
      .find(Boolean)

    if (!productRegion || !details.productName) {
      await recognize(
        canvas,
        PSM.SINGLE_BLOCK,
        { rotateAuto: true },
      )
      details = mergeOcrResults(results)
      const singleBlockRegion = getProductCellCropRegion(
        results[results.length - 1].blocks,
        canvas.width,
        canvas.height,
      )
      productRegion = singleBlockRegion || productRegion
    }

    if (productRegion) {
      const cropScale = Math.min(
        6,
        1800 / Math.max(productRegion.width, productRegion.height),
      )
      const productCanvas = document.createElement('canvas')
      productCanvas.width = Math.round(productRegion.width * cropScale)
      productCanvas.height = Math.round(productRegion.height * cropScale)
      const productContext = productCanvas.getContext('2d')
      if (!productContext) {
        throw new Error('Image processing is unavailable in this browser.')
      }
      productContext.filter = 'grayscale(1) contrast(1.7)'
      productContext.imageSmoothingQuality = 'high'
      productContext.imageSmoothingEnabled = true
      productContext.drawImage(
        canvas,
        productRegion.left,
        productRegion.top,
        productRegion.width,
        productRegion.height,
        0,
        0,
        productCanvas.width,
        productCanvas.height,
      )
      const productImage = productContext.getImageData(
        0,
        0,
        productCanvas.width,
        productCanvas.height,
      )
      productImage.data.set(
        enhanceOcrCropPixels(
          productImage.data,
          productCanvas.width,
          productCanvas.height,
        ),
      )
      productContext.putImageData(productImage, 0, 0)
      progressOffset = nextProgressOffset()
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.SINGLE_LINE,
      })
      const { data } = await worker.recognize(
        productCanvas,
        {},
        { text: true },
      )
      if (saveFocusedProduct(data)) {
        details = mergeOcrResults(results)
      } else {
        const focusedPixels = productContext.getImageData(
          0,
          0,
          productCanvas.width,
          productCanvas.height,
        )
        const adaptivePixels = createAdaptiveThresholdPixels(
          focusedPixels.data,
          productCanvas.width,
          productCanvas.height,
        )
        for (let index = 0; index < adaptivePixels.length; index += 1) {
          const pixelIndex = index * 4
          const pixel = adaptivePixels[index]
          focusedPixels.data[pixelIndex] = pixel
          focusedPixels.data[pixelIndex + 1] = pixel
          focusedPixels.data[pixelIndex + 2] = pixel
          focusedPixels.data[pixelIndex + 3] = 255
        }
        productContext.putImageData(focusedPixels, 0, 0)
        progressOffset = nextProgressOffset()
        await worker.setParameters({
          tessedit_pageseg_mode: PSM.SINGLE_LINE,
        })
        const { data: adaptiveData } = await worker.recognize(
          productCanvas,
          {},
          { text: true },
        )
        if (saveFocusedProduct(adaptiveData)) {
          details = mergeOcrResults(results)
        }
      }
    }

    const recognizedCount = Object.values(details).filter(Boolean).length
    if (recognizedCount < billFields.length - 1) {
      await recognize(
        canvas,
        PSM.AUTO,
        { rotateAuto: true },
      )
      details = mergeOcrResults(results)
    }
    onProgress(100)
    return Object.fromEntries(
      billFields.map((field) => [field, details[field] || '']),
    )
  } finally {
    await worker.terminate()
  }
}
