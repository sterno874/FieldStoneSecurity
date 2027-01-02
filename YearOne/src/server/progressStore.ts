import type { AppState } from '../state/appState.ts'
import { withAppStateDefaults } from '../state/appState.ts'
import { sql, storageMode } from './db.ts'

export type ProgressDayRow = {
  date: string
  weight_lb: number | null
  waist_in: number | null
  pants_fit: boolean | null
  shirts_fit: boolean | null
  water_oz: number | null
  sleep_hours: number | null
  notes: string | null
  workout_done: boolean | null
  meals: unknown
  checkoffs: unknown
}

function datesInState(state: AppState): string[] {
  const dates = new Set<string>()
  for (const entry of state.weights) dates.add(entry.date)
  for (const key of Object.keys(state.waterOz)) dates.add(key)
  for (const key of Object.keys(state.sleepHours)) dates.add(key)
  for (const key of Object.keys(state.notes)) dates.add(key)
  for (const key of Object.keys(state.chatLog ?? {})) dates.add(key)
  for (const key of Object.keys(state.eatenMeals)) dates.add(key.split(':')[0] ?? key)
  for (const key of Object.keys(state.checkoffs)) dates.add(key.split(':')[0] ?? key)
  for (const key of Object.keys(state.workoutSetting)) dates.add(key)
  for (const key of Object.keys(state.wfhDates)) dates.add(key)
  return [...dates].filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date)).sort()
}

function mealsForDate(state: AppState, date: string): Record<string, string> {
  const meals: Record<string, string> = {}
  for (const [key, source] of Object.entries(state.eatenMeals)) {
    if (key.startsWith(`${date}:`)) meals[key.slice(date.length + 1)] = source
  }
  for (const [key, source] of Object.entries(state.mealSwaps)) {
    if (key.startsWith(`${date}:`) && meals[key.slice(date.length + 1)] == null) {
      meals[key.slice(date.length + 1)] = source
    }
  }
  return meals
}

function checkoffsForDate(state: AppState, date: string): Record<string, boolean> {
  const checkoffs: Record<string, boolean> = {}
  for (const [key, value] of Object.entries(state.checkoffs)) {
    if (key.startsWith(`${date}:`)) checkoffs[key.slice(date.length + 1)] = value
  }
  return checkoffs
}

export async function loadViewerState(owner: string): Promise<AppState | null> {
  const rows = await sql<{ state: AppState }>('select state from viewer_state where owner = $1', [owner])
  const raw = rows[0]?.state
  return raw ? withAppStateDefaults(raw) : null
}

export async function saveViewerState(owner: string, partial: Partial<AppState>): Promise<AppState> {
  const state = withAppStateDefaults(partial)
  await sql(
    `insert into viewer_state (owner, state, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (owner) do update set state = excluded.state, updated_at = now()`,
    [owner, JSON.stringify(state)],
  )

  for (const date of datesInState(state)) {
    const weight = state.weights.find((entry) => entry.date === date)
    await sql(
      `insert into progress_days (
         owner, date, weight_lb, waist_in, pants_fit, shirts_fit, water_oz, sleep_hours,
         notes, workout_done, meals, checkoffs, updated_at
       ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::jsonb, now())
       on conflict (owner, date) do update set
         weight_lb = excluded.weight_lb,
         waist_in = excluded.waist_in,
         pants_fit = excluded.pants_fit,
         shirts_fit = excluded.shirts_fit,
         water_oz = excluded.water_oz,
         sleep_hours = excluded.sleep_hours,
         notes = excluded.notes,
         workout_done = excluded.workout_done,
         meals = excluded.meals,
         checkoffs = excluded.checkoffs,
         updated_at = now()`,
      [
        owner,
        date,
        weight?.weightLb ?? null,
        weight?.waistIn ?? null,
        weight?.pantsFit ?? null,
        weight?.shirtsFit ?? null,
        state.waterOz[date] ?? null,
        state.sleepHours[date] ?? null,
        state.notes[date] ?? null,
        Boolean(state.checkoffs[`${date}:workout`]),
        JSON.stringify(mealsForDate(state, date)),
        JSON.stringify(checkoffsForDate(state, date)),
      ],
    )
  }

  return state
}

export async function loadProgressDays(owner: string): Promise<ProgressDayRow[]> {
  return sql<ProgressDayRow>(
    `select date::text as date, weight_lb, waist_in, pants_fit, shirts_fit, water_oz,
            sleep_hours, notes, workout_done, meals, checkoffs
     from progress_days where owner = $1 order by date asc`,
    [owner],
  )
}

export function progressStorageLabel(): { mode: 'postgres' | 'pglite'; published: boolean } {
  return {
    mode: storageMode(),
    published: (process.env.CURSOR_APP_ID?.trim() ?? '') !== '',
  }
}
