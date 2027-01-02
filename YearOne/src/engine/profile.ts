import { PLAN_START } from './dates.ts'
import { LOCKED_FOOD_FILTERS } from './foodFilters.ts'
import type { Profile } from './types.ts'

export const DEFAULT_PROFILE: Profile = {
  sex: 'male',
  age: 30,
  heightIn: 70,
  weightLb: 235,
  targetWeightLb: 185,
  startDate: PLAN_START,
  activity: 'sedentary',
  foodFilters: LOCKED_FOOD_FILTERS,
  currentWaistMinIn: 38,
  currentWaistMaxIn: 40,
  currentShirtSize: 'L/XL',
  goalWaistIn: 34,
  goalShirtSize: 'M/L',
}

export function withProfileDefaults(partial: Partial<Profile> = {}): Profile {
  return {
    ...DEFAULT_PROFILE,
    ...partial,
    foodFilters: LOCKED_FOOD_FILTERS,
    startDate: partial.startDate ?? DEFAULT_PROFILE.startDate,
    targetWeightLb: partial.targetWeightLb ?? DEFAULT_PROFILE.targetWeightLb,
    age: partial.age ?? DEFAULT_PROFILE.age,
    currentWaistMinIn: partial.currentWaistMinIn ?? DEFAULT_PROFILE.currentWaistMinIn,
    currentWaistMaxIn: partial.currentWaistMaxIn ?? DEFAULT_PROFILE.currentWaistMaxIn,
    currentShirtSize: partial.currentShirtSize ?? DEFAULT_PROFILE.currentShirtSize,
    goalWaistIn: partial.goalWaistIn ?? DEFAULT_PROFILE.goalWaistIn,
    goalShirtSize: partial.goalShirtSize ?? DEFAULT_PROFILE.goalShirtSize,
  }
}
