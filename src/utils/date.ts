/**
 * Calculates the difference between two dates in years, months, and days.
 * Returns the exact difference as an object, and indicates if the target date is in the future.
 *
 * @param targetDateStr Target date in YYYY-MM-DD format
 * @param referenceDateStr Reference date in YYYY-MM-DD format (defaults to current local date)
 */
export function calculateDateDifference(
  targetDateStr: string,
  referenceDateStr?: string
): { years: number; months: number; days: number; isFuture: boolean } {
  const target = new Date(targetDateStr + "T00:00:00")

  let ref: Date
  if (referenceDateStr) {
    ref = new Date(referenceDateStr + "T00:00:00")
  } else {
    // Use current local date (ignoring time)
    const now = new Date()
    ref = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }

  // Determine if it's a future date
  const isFuture = target.getTime() > ref.getTime()

  const start = isFuture ? ref : target
  const end = isFuture ? target : ref

  const y1 = start.getFullYear()
  const m1 = start.getMonth() // 0-indexed
  const d1 = start.getDate()

  const y2 = end.getFullYear()
  const m2 = end.getMonth()
  const d2 = end.getDate()

  let years = y2 - y1
  let months = m2 - m1
  let days = d2 - d1

  if (days < 0) {
    // Borrow days from the previous month of the end date
    const prevMonth = new Date(y2, m2, 0) // 0th day of m2 is the last day of m2-1
    days += prevMonth.getDate()
    months -= 1
  }

  if (months < 0) {
    // Borrow months from the year
    months += 12
    years -= 1
  }

  return { years, months, days, isFuture }
}

export function calculateTotalDaysDifference(targetDateStr: string, referenceDateStr?: string): number {
  const [targetYear, targetMonth, targetDay] = targetDateStr.split("-").map((part) => parseInt(part, 10))
  const now = new Date()
  const [referenceYear, referenceMonth, referenceDay] = referenceDateStr
    ? referenceDateStr.split("-").map((part) => parseInt(part, 10))
    : [now.getFullYear(), now.getMonth() + 1, now.getDate()]

  if (!targetYear || !targetMonth || !targetDay || !referenceYear || !referenceMonth || !referenceDay) {
    return 0
  }

  const targetTime = Date.UTC(targetYear, targetMonth - 1, targetDay)
  const referenceTime = Date.UTC(referenceYear, referenceMonth - 1, referenceDay)

  return Math.abs(Math.round((referenceTime - targetTime) / (1000 * 60 * 60 * 24)))
}

/**
 * Formats a date string (YYYY-MM-DD) into a friendly Chinese display format:
 * e.g., "2021年6月15日"
 */
export function formatChineseDate(dateStr: string): string {
  if (!dateStr) return ""
  const [yearPart, monthPart, dayPart] = dateStr.split("-")
  if (!yearPart || !monthPart || !dayPart) return dateStr
  const year = parseInt(yearPart, 10)
  const month = parseInt(monthPart, 10)
  const day = parseInt(dayPart, 10)
  return `${year}年${month}月${day}日`
}

/**
 * Gets the current date in YYYY-MM-DD format based on local time
 */
export function getLocalTodayStr(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}
