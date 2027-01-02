import {
  generateYearPlan,
  groceryListForShoppingDay,
  groceryListsForDays,
  mealAllowed,
  weekdayIndex,
  type DayPlan,
  type GroceryList,
  type Macros,
  type MealSlot,
  type MealSource,
  type YearPlan,
} from '../engine/index.ts'
import { adjustedIngredients, macrosForAmounts } from './mealLog.ts'
import {
  checkoffKey,
  latestWeightLb,
  mealSwapKey,
  type AppState,
  type WorkoutSetting,
} from '../state/appState.ts'

export const MEAL_SOURCE_LABELS: Record<MealSource, string> = {
  cook: 'Cook',
  chipotle: 'Chipotle',
  sweetgreen: 'Sweetgreen',
  dig: 'Dig',
  smoothie: 'Smoothie',
  'easy-out': 'Easy out',
}

export const EAT_OUT_COST: Record<MealSource, number> = {
  cook: 0,
  chipotle: 14,
  sweetgreen: 16,
  dig: 16,
  smoothie: 11,
  'easy-out': 12,
}

export function buildPlan(state: AppState): YearPlan {
  return generateYearPlan(state.profile, latestWeightLb(state))
}

export function dayByDate(plan: YearPlan, date: string): DayPlan | undefined {
  return plan.days.find((day) => day.date === date)
}

export function selectedMealSource(state: AppState, date: string, slot: MealSlot, fallback: MealSource): MealSource {
  return state.mealSwaps[mealSwapKey(date, slot)] ?? fallback
}

export function eatenMealSource(state: AppState, date: string, slot: MealSlot): MealSource | undefined {
  return state.eatenMeals[mealSwapKey(date, slot)]
}

export function loggedMealSource(
  state: AppState,
  date: string,
  slot: MealSlot,
  fallback: MealSource,
): MealSource {
  return eatenMealSource(state, date, slot) ?? selectedMealSource(state, date, slot, fallback)
}

export function mealAmountsFor(state: AppState, date: string, slot: MealSlot): Record<string, number> | undefined {
  return state.mealAmounts[mealSwapKey(date, slot)]
}

export function selectedDayMacros(day: DayPlan, state: AppState): Macros {
  return day.meals.reduce<Macros>(
    (totals, meal) => {
      const source = loggedMealSource(state, day.date, meal.slot, meal.defaultSource)
      const option = meal.options[source]
      const macros = macrosForAmounts(option, mealAmountsFor(state, day.date, meal.slot))
      return {
        calories: totals.calories + macros.calories,
        proteinG: totals.proteinG + macros.proteinG,
        carbsG: totals.carbsG + macros.carbsG,
        fatG: totals.fatG + macros.fatG,
        estimated: true,
      }
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, estimated: true },
  )
}

export function defaultWorkoutSetting(state: AppState, date: string): WorkoutSetting {
  const weekday = weekdayIndex(date)
  if (weekday === 0 || weekday === 6) return 'home'
  if (state.wfhDates[date]) return 'home'
  return 'gym'
}

export function selectedWorkoutSetting(state: AppState, date: string): WorkoutSetting {
  return state.workoutSetting[date] ?? defaultWorkoutSetting(state, date)
}

export function workoutScheduleNote(state: AppState, date: string): string {
  const weekday = weekdayIndex(date)
  if (weekday === 0 || weekday === 6) {
    return 'Weekend: home workout is the default unless you pick gym.'
  }
  if (state.wfhDates[date]) {
    return 'Marked work-from-home: home workout is the default. Home/Gym swap still overrides this.'
  }
  return 'Office weekday: gym by work is the practical default. Home version is for after you are home by 6. Mark this date WFH if you are home that day.'
}

export function clothingGoalCopy(profile: {
  currentWaistMinIn: number
  currentWaistMaxIn: number
  currentShirtSize: string
  goalWaistIn: number
  goalShirtSize: string
  targetWeightLb: number
}): string {
  return `Now ${profile.currentWaistMinIn}–${profile.currentWaistMaxIn} in waist and ${profile.currentShirtSize} shirts. Goal: ${profile.goalWaistIn} in waist pants and ${profile.goalShirtSize} shirts. ${profile.targetWeightLb} lb stays a secondary marker.`
}

export function dayCompletion(state: AppState, day: DayPlan): number {
  const items = [
    ...day.checklist.map((item) => checkoffKey(day.date, `check:${item}`)),
    ...day.meals.map((meal) => checkoffKey(day.date, `meal:${meal.slot}`)),
    checkoffKey(day.date, 'workout'),
    checkoffKey(day.date, 'water'),
    checkoffKey(day.date, 'sleep'),
  ]
  const done = items.filter((key) => state.checkoffs[key]).length
  return items.length === 0 ? 0 : done / items.length
}

export function weekDays(plan: YearPlan, weekIndex: number): DayPlan[] {
  return plan.days.filter((day) => day.weekIndex === weekIndex)
}

export function reactiveGroceryLists(plan: YearPlan, state: AppState): GroceryList[] {
  return groceryListsForDays(plan.days, (day, meal) => {
    const source = loggedMealSource(state, day.date, meal.slot, meal.defaultSource)
    if (source !== 'cook') return { includeCook: false }
    return {
      includeCook: true,
      ingredients: adjustedIngredients(meal.options.cook, mealAmountsFor(state, day.date, meal.slot)),
    }
  })
}

export function groceryListsForWeek(plan: YearPlan, weekIndex: number, state?: AppState) {
  const days = weekDays(plan, weekIndex)
  if (days.length === 0) return []
  const start = days[0].date
  const end = days[days.length - 1].date
  const lists = state ? reactiveGroceryLists(plan, state) : plan.groceryLists
  return lists.filter((list) => list.shoppingDate <= end && list.coversThrough >= start)
}

export function shoppingListForDay(plan: YearPlan, state: AppState, date: string): GroceryList | undefined {
  return groceryListForShoppingDay(reactiveGroceryLists(plan, state), date)
}

export function estimatedEatOutSpend(state: AppState, days: DayPlan[]): number {
  let total = 0
  for (const day of days) {
    for (const meal of day.meals) {
      const source = selectedMealSource(state, day.date, meal.slot, meal.defaultSource)
      total += EAT_OUT_COST[source]
    }
  }
  return total
}

export function allowedSwap(day: DayPlan, slot: MealSlot, source: MealSource): boolean {
  const meal = day.meals.find((item) => item.slot === slot)
  if (!meal) return false
  return mealAllowed(meal.options[source])
}

export function currentStreak(state: AppState, plan: YearPlan, today: string): number {
  const days = [...plan.days].filter((day) => day.date <= today).reverse()
  let streak = 0
  for (const day of days) {
    if (dayCompletion(state, day) >= 0.6) streak += 1
    else break
  }
  return streak
}
