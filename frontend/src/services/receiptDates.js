export function calculateWarrantyEndDate(purchaseDate, warrantyPeriod) {
  if (!purchaseDate) {
    return ''
  }

  const [year, month, day] = purchaseDate.split('-').map(Number)
  const monthsToAdd = Number(warrantyPeriod.split(' ')[0])
  const targetMonthIndex = month - 1 + monthsToAdd
  const targetYear = year + Math.floor(targetMonthIndex / 12)
  const targetMonth = targetMonthIndex % 12
  const targetDay = Math.min(
    day,
    new Date(targetYear, targetMonth + 1, 0).getDate(),
  )

  return [
    targetYear,
    String(targetMonth + 1).padStart(2, '0'),
    String(targetDay).padStart(2, '0'),
  ].join('-')
}
