import { PLAN_DAY_COUNT, PLAN_END, PLAN_START, planDates, weekdayName, weekIndexFor } from './dates.ts'
import { mealAllowed } from './foodFilters.ts'
import { groceryListsForDays, isShoppingDay } from './grocery.ts'
import {
  COOK_ASIAN_CUCUMBER_LUNCH,
  COOK_LAMB_DINNER,
  FLEXIBLE_COOK_DINNER,
  LAMB_USE_DATE,
  MEAL_SLOTS,
  MEAL_SOURCES,
  isRareAsianCucumberDay,
  mealsFor,
} from './meals.ts'
import { computeTargets } from './nutrition.ts'
import { phaseForDay } from './phases.ts'
import { withProfileDefaults } from './profile.ts'
import type {
  DayPlan,
  MealOption,
  MealSlot,
  MealSource,
  NutritionTargets,
  PlannedMeal,
  Profile,
  YearPlan,
} from './types.ts'
import { workoutForDay } from './workouts.ts'

const SLOT_SHARE: Record<MealSlot, number> = {
  breakfast: 0.25,
  lunch: 0.3,
  dinner: 0.3,
  snack: 0.15,
}

const SLOT_PROTEIN_SHARE: Record<MealSlot, number> = {
  breakfast: 0.24,
  lunch: 0.3,
  dinner: 0.3,
  snack: 0.16,
}

function mealScore(option: MealOption, calorieBudget: number, proteinBudget: number): number {
  return (
    Math.abs(option.macros.calories - calorieBudget) +
    6 * Math.abs(option.macros.proteinG - proteinBudget)
  )
}

function pickClosest(
  options: MealOption[],
  calorieBudget: number,
  proteinBudget: number,
  dayIndex: number,
  week1: boolean,
  preferHigherProtein: boolean,
): MealOption {
  const pool = options.filter((option) => mealAllowed(option))
  const preferred = week1 ? pool.filter((option) => option.week1Friendly) : pool
  const usable = preferred.length > 0 ? preferred : pool
  const ranked = [...usable].sort((a, b) => {
    const proteinDelta =
      Number(preferHigherProtein && b.higherProtein) - Number(preferHigherProtein && a.higherProtein)
    if (proteinDelta !== 0) return proteinDelta
    return mealScore(a, calorieBudget, proteinBudget) - mealScore(b, calorieBudget, proteinBudget)
  })
  const bestScore = mealScore(ranked[0], calorieBudget, proteinBudget)
  const close = ranked.filter((option) => mealScore(option, calorieBudget, proteinBudget) <= bestScore + 40)
  return close[dayIndex % close.length]
}

function optionsForSlot(
  slot: MealSlot,
  targets: NutritionTargets,
  dayIndex: number,
  week1: boolean,
  flexibleDinner: boolean,
): Record<MealSource, MealOption> {
  const budget = Math.round(targets.calories * SLOT_SHARE[slot])
  const proteinBudget = Math.round(targets.proteinG * SLOT_PROTEIN_SHARE[slot])
  const preferHigherProtein = targets.proteinG >= 180
  const options = {} as Record<MealSource, MealOption>

  for (const source of MEAL_SOURCES) {
    let library = mealsFor(source, slot)
    if (source === 'chipotle' && preferHigherProtein && slot !== 'snack') {
      library = library.filter((item) => item.higherProtein).concat(library)
    }
    if (source === 'sweetgreen' && preferHigherProtein && slot !== 'snack') {
      library = library.filter((item) => item.higherProtein).concat(library)
    }
    if (source === 'dig' && preferHigherProtein && slot !== 'snack') {
      library = library.filter((item) => item.higherProtein).concat(library)
    }
    options[source] = pickClosest(
      library,
      budget,
      proteinBudget,
      dayIndex + slot.length,
      week1,
      preferHigherProtein,
    )
  }

  if (flexibleDinner && slot === 'dinner') {
    options.cook = FLEXIBLE_COOK_DINNER
  }

  return options
}

function applyDayMealOverrides(date: string, dayIndex: number, meals: PlannedMeal[]): PlannedMeal[] {
  return meals.map((meal) => {
    if (date === LAMB_USE_DATE && meal.slot === 'dinner') {
      return { ...meal, options: { ...meal.options, cook: COOK_LAMB_DINNER } }
    }
    if (isRareAsianCucumberDay(dayIndex) && meal.slot === 'lunch') {
      return { ...meal, options: { ...meal.options, cook: COOK_ASIAN_CUCUMBER_LUNCH } }
    }
    return meal
  })
}

function isFlexibleMealDay(dayIndex: number): boolean {
  if (dayIndex <= 7) return false
  return (dayIndex - 7) % 14 === 0
}

function checklistFor(day: { week1: boolean; workoutTitle: string }): string[] {
  const items = [
    'Protein at breakfast',
    'Hit the water goal, guided by thirst',
    day.workoutTitle,
    'Sleep 7+ hours',
  ]
  if (day.week1) items.unshift('Keep foods you already like')
  return items
}

function notesFor(phaseId: string, dayIndex: number, date: string): string[] {
  const notes = [
    'Get a checkup before hard training if you have not had one recently.',
    'Stop and scale back for joint pain, chest pain, or dizziness.',
  ]
  if (dayIndex <= 7) {
    notes.push('Week 1 is easy wins. No purge and no restriction theater.')
  }
  if (date === LAMB_USE_DATE) {
    notes.push(
      'Use the rack of lamb today. It is already marinated in olive oil, lemon, thyme, garlic, and rosemary.',
    )
  }
  if (phaseId === 'graduation') {
    notes.push('Default challenge is a strong 5K/10K plus strength benchmarks.')
  }
  return notes
}

export function generateDay(profile: Profile, date: string, dayIndex: number, weightLb = profile.weightLb): DayPlan {
  const phase = phaseForDay(dayIndex, date)
  const targets = computeTargets(profile, weightLb)
  const weekday = weekdayName(date)
  const week1 = dayIndex <= 7
  const flexibleMeal = isFlexibleMealDay(dayIndex)
  const workout = workoutForDay(phase.id, dayIndex, weekday)

  const meals: PlannedMeal[] = applyDayMealOverrides(
    date,
    dayIndex,
    MEAL_SLOTS.map((slot) => ({
      slot,
      defaultSource: 'cook',
      flexible: flexibleMeal && slot === 'dinner',
      options: optionsForSlot(slot, targets, dayIndex, week1, flexibleMeal && slot === 'dinner'),
    })),
  )

  return {
    date,
    dayIndex,
    weekIndex: weekIndexFor(dayIndex),
    weekday,
    phase,
    targets,
    sleepHours: 7,
    meals,
    workout,
    checklist: checklistFor({ week1, workoutTitle: workout.home.title }),
    notes: notesFor(phase.id, dayIndex, date),
    shoppingDay: isShoppingDay(date, dayIndex),
    flexibleMeal,
  }
}

export function generateYearPlan(partial: Partial<Profile> = {}, weightLb?: number): YearPlan {
  const profile = withProfileDefaults(partial)
  const dates = planDates(profile.startDate)
  const days = dates.map((date, index) => generateDay(profile, date, index + 1, weightLb ?? profile.weightLb))

  if (days.length !== PLAN_DAY_COUNT) {
    throw new Error(`Expected ${PLAN_DAY_COUNT} days, got ${days.length}`)
  }
  if (days[0]?.date !== PLAN_START || days[days.length - 1]?.date !== PLAN_END) {
    throw new Error('Plan dates must run from 2027-01-02 through 2028-01-01')
  }

  return {
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    profile,
    days,
    groceryLists: groceryListsForDays(days),
  }
}
