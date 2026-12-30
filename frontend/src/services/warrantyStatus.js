export function getWarrantyDaysRemaining(warrantyEndDate, today = new Date()) {
  if (
    typeof warrantyEndDate !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(warrantyEndDate)
  ) {
    return null
  }

  const endDate = new Date(`${warrantyEndDate}T00:00:00Z`)
  if (
    Number.isNaN(endDate.getTime()) ||
    endDate.toISOString().slice(0, 10) !== warrantyEndDate
  ) {
    return null
  }

  const todayDate = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  )
  return Math.round((endDate.getTime() - todayDate) / 86400000)
}

export function getWarrantyStatus(warrantyEndDate, today = new Date()) {
  if (!warrantyEndDate) {
    return 'Active'
  }

  const daysRemaining = getWarrantyDaysRemaining(warrantyEndDate, today)
  if (daysRemaining === null) {
    return 'Active'
  }
  if (daysRemaining < 0) {
    return 'Expired'
  }
  if (daysRemaining <= 30) {
    return 'Expiring'
  }
  return 'Active'
}
