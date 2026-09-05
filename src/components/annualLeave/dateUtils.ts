export const WEEKDAY_LABELS = ["一", "二", "三", "四", "五", "六", "日"] as const

export function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

export function todayKey() {
  const today = new Date()
  return toDateKey(today.getFullYear(), today.getMonth(), today.getDate())
}

export function formatLeaveDate(dateKey: string) {
  const year = Number(dateKey.slice(0, 4))
  const month = Number(dateKey.slice(5, 7))
  const day = Number(dateKey.slice(8, 10))
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(year, month - 1, day, 12))
}

export function monthName(month: number) {
  return `${month + 1} 月`
}

export function monthFromDate(dateKey: string) {
  return Number(dateKey.slice(5, 7))
}
