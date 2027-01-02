import { DEFAULT_PROFILE, withProfileDefaults, type MealSlot, type MealSource, type Profile } from '../engine/index.ts'

export type WorkoutSetting = 'home' | 'gym'

export type WeightEntry = {
  date: string
  weightLb: number
  waistIn?: number
  pantsFit?: boolean
  shirtsFit?: boolean
}

export type ChatEntry = {
  at: string
  text: string
  reply: string
}

export type AppState = {
  onboarded: boolean
  profile: Profile
  mealSwaps: Record<string, MealSource>
  eatenMeals: Record<string, MealSource>
  mealAmounts: Record<string, Record<string, number>>
  workoutSetting: Record<string, WorkoutSetting>
  wfhDates: Record<string, boolean>
  checkoffs: Record<string, boolean>
  waterOz: Record<string, number>
  sleepHours: Record<string, number>
  notes: Record<string, string>
  chatLog: Record<string, ChatEntry[]>
  weights: WeightEntry[]
  kitChecked: Record<string, boolean>
}

export const APP_STORAGE_KEY = 'app'

export const DEFAULT_APP_STATE: AppState = {
  onboarded: false,
  profile: DEFAULT_PROFILE,
  mealSwaps: {},
  eatenMeals: {},
  mealAmounts: {},
  workoutSetting: {},
  wfhDates: {},
  checkoffs: {},
  waterOz: {},
  sleepHours: {},
  notes: {},
  chatLog: {},
  weights: [],
  kitChecked: {},
}

export function withAppStateDefaults(partial: Partial<AppState> | AppState): AppState {
  const { wfhDays: _legacyWfhDays, ...rest } = partial as Partial<AppState> & { wfhDays?: unknown }
  return {
    ...DEFAULT_APP_STATE,
    ...rest,
    profile: withProfileDefaults(partial.profile ?? DEFAULT_APP_STATE.profile),
    mealSwaps: partial.mealSwaps ?? {},
    eatenMeals: partial.eatenMeals ?? {},
    mealAmounts: partial.mealAmounts ?? {},
    workoutSetting: partial.workoutSetting ?? {},
    wfhDates: partial.wfhDates ?? {},
    checkoffs: partial.checkoffs ?? {},
    waterOz: partial.waterOz ?? {},
    sleepHours: partial.sleepHours ?? {},
    notes: partial.notes ?? {},
    chatLog: partial.chatLog ?? {},
    weights: partial.weights ?? [],
    kitChecked: partial.kitChecked ?? {},
  }
}

export function mealSwapKey(date: string, slot: MealSlot): string {
  return `${date}:${slot}`
}

export function checkoffKey(date: string, item: string): string {
  return `${date}:${item}`
}

export function latestWeightLb(state: AppState): number {
  const last = state.weights[state.weights.length - 1]
  return last?.weightLb ?? state.profile.weightLb
}
