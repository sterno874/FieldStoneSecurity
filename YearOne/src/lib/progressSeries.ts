import type { YearPlan } from '../engine/index.ts'
import { currentStreak, dayCompletion, weekDays } from './planView.ts'
import type { AppState } from '../state/appState.ts'

export type SeriesPoint = {
  date: string
  value: number
}

export function weightSeries(state: AppState): SeriesPoint[] {
  return [...state.weights]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({ date: entry.date, value: entry.weightLb }))
}

export function waistSeries(state: AppState): SeriesPoint[] {
  const logged = [...state.weights]
    .filter((entry) => entry.waistIn != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({ date: entry.date, value: entry.waistIn as number }))
  if (logged.length > 0) return logged
  const midpoint = (state.profile.currentWaistMinIn + state.profile.currentWaistMaxIn) / 2
  return [{ date: state.profile.startDate, value: midpoint }]
}

export function weeklyCompletionSeries(plan: YearPlan, state: AppState, today: string): SeriesPoint[] {
  const weeks = new Map<number, { date: string; total: number; count: number }>()
  for (const day of plan.days) {
    if (day.date > today) break
    const current = weeks.get(day.weekIndex) ?? { date: day.date, total: 0, count: 0 }
    current.total += dayCompletion(state, day)
    current.count += 1
    weeks.set(day.weekIndex, current)
  }
  return [...weeks.entries()].map(([weekIndex, item]) => ({
    date: `W${weekIndex}`,
    value: Math.round((item.total / Math.max(item.count, 1)) * 100),
  }))
}

export function streakSeries(plan: YearPlan, state: AppState, today: string): SeriesPoint[] {
  return plan.days
    .filter((day) => day.date <= today)
    .slice(-14)
    .map((day) => ({
      date: day.date.slice(5),
      value: Math.round(dayCompletion(state, day) * 100),
    }))
}

export function currentStreakDays(plan: YearPlan, state: AppState, today: string): number {
  return currentStreak(state, plan, today)
}

export function weekCompletionNow(plan: YearPlan, state: AppState, today: string): number {
  const weekIndex = plan.days.find((day) => day.date === today)?.weekIndex ?? 1
  const days = weekDays(plan, weekIndex)
  return days.reduce((sum, day) => sum + dayCompletion(state, day), 0) / Math.max(days.length, 1)
}
