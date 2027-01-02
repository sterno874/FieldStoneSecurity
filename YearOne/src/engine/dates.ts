export const PLAN_START = '2027-01-02'
export const PLAN_END = '2028-01-01'
export const PLAN_DAY_COUNT = 365

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function addDays(iso: string, days: number): string {
  const date = parseIsoDate(iso)
  date.setUTCDate(date.getUTCDate() + days)
  return formatIsoDate(date)
}

export function weekdayName(iso: string): string {
  return WEEKDAYS[parseIsoDate(iso).getUTCDay()]
}

export function weekdayIndex(iso: string): number {
  return parseIsoDate(iso).getUTCDay()
}

export function planDates(startDate = PLAN_START): string[] {
  return Array.from({ length: PLAN_DAY_COUNT }, (_, index) => addDays(startDate, index))
}

export function dayIndexFor(date: string, startDate = PLAN_START): number {
  const start = parseIsoDate(startDate).getTime()
  const current = parseIsoDate(date).getTime()
  return Math.round((current - start) / 86_400_000) + 1
}

export function weekIndexFor(dayIndex: number): number {
  return Math.ceil(dayIndex / 7)
}
