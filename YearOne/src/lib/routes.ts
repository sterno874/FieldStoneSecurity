export type Route =
  | { name: 'onboarding' }
  | { name: 'today' }
  | { name: 'year' }
  | { name: 'day'; date: string }
  | { name: 'week'; week?: number }
  | { name: 'progress' }
  | { name: 'kit' }

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/today'
  const parts = path.split('/').filter(Boolean)

  if (parts[0] === 'onboarding') return { name: 'onboarding' }
  if (parts[0] === 'year') return { name: 'year' }
  if (parts[0] === 'progress') return { name: 'progress' }
  if (parts[0] === 'kit') return { name: 'kit' }
  if (parts[0] === 'week') {
    const week = parts[1] ? Number(parts[1]) : undefined
    return { name: 'week', week: Number.isFinite(week) ? week : undefined }
  }
  if (parts[0] === 'day' && parts[1]) return { name: 'day', date: parts[1] }
  return { name: 'today' }
}

export function routeHref(route: Route): string {
  if (route.name === 'day') return `#/day/${route.date}`
  if (route.name === 'week' && route.week) return `#/week/${route.week}`
  return `#/${route.name}`
}

export function localIsoDate(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function clampPlanDate(date: string, start: string, end: string): string {
  if (date < start) return start
  if (date > end) return end
  return date
}
