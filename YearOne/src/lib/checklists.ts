import type { WorkoutVersion } from '../engine/index.ts'
import { checkoffKey, type AppState, type WorkoutSetting } from '../state/appState.ts'

export type WorkoutCheckKind = 'warmup' | 'move' | 'cooldown'

export function groceryCheckItem(name: string): string {
  return `grocery:${name.trim().toLowerCase()}`
}

export function exerciseCheckItem(setting: WorkoutSetting, kind: WorkoutCheckKind, name: string): string {
  return `exercise:${setting}:${kind}:${name}`
}

export function workoutChecklistItems(setting: WorkoutSetting, workout: WorkoutVersion): string[] {
  return [
    ...workout.warmup.map((item) => exerciseCheckItem(setting, 'warmup', item)),
    ...workout.moves.map((move) => exerciseCheckItem(setting, 'move', move.name)),
    ...workout.cooldown.map((item) => exerciseCheckItem(setting, 'cooldown', item)),
  ]
}

export function isChecked(state: AppState, date: string, item: string): boolean {
  return Boolean(state.checkoffs[checkoffKey(date, item)])
}

export function setCheckoff(state: AppState, date: string, item: string, value: boolean): AppState {
  return {
    ...state,
    checkoffs: { ...state.checkoffs, [checkoffKey(date, item)]: value },
  }
}

export function toggleCheckoff(state: AppState, date: string, item: string): AppState {
  return setCheckoff(state, date, item, !isChecked(state, date, item))
}

export function setWorkoutExercises(
  state: AppState,
  date: string,
  setting: WorkoutSetting,
  workout: WorkoutVersion,
  value: boolean,
): AppState {
  let next = state
  for (const item of workoutChecklistItems(setting, workout)) {
    next = setCheckoff(next, date, item, value)
  }
  return next
}
