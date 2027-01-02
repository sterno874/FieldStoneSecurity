import { describe, expect, it } from 'vitest'
import { generateYearPlan } from './generate.ts'
import { COOK_ASIAN_CUCUMBER_LUNCH, COOK_LAMB_DINNER, FLEXIBLE_COOK_DINNER, MEAL_LIBRARY, MEAL_SLOTS } from './meals.ts'
import type { MealOption } from './types.ts'

const BREAD_TYPE =
  /\b(?:wheat|sourdough|rye|brioche|bagel|white bread|whole[- ]grain|multigrain|pita|english muffin)\b/i

function cookMeals(): MealOption[] {
  return [
    ...MEAL_SLOTS.flatMap((slot) => MEAL_LIBRARY.cook[slot]),
    FLEXIBLE_COOK_DINNER,
    COOK_LAMB_DINNER,
    COOK_ASIAN_CUCUMBER_LUNCH,
  ]
}

describe('cook meal instructions', () => {
  it('gives every cook meal ingredients with amounts, steps, and timing', () => {
    for (const meal of cookMeals()) {
      expect(meal.source).toBe('cook')
      expect(meal.cookMinutes, meal.id).toBeGreaterThan(0)
      expect(meal.ingredients.length, meal.id).toBeGreaterThan(0)
      expect(
        meal.ingredients.every((item) => item.amount.trim().length > 0),
        meal.id,
      ).toBe(true)
      expect(meal.recipeSteps?.length ?? 0, meal.id).toBeGreaterThanOrEqual(3)
      expect(meal.recipeSteps?.every((step) => step.trim().length > 0), meal.id).toBe(true)
    }
  })

  it('shows cookable instructions on every planned cook meal', () => {
    const plan = generateYearPlan()
    for (const day of plan.days) {
      for (const meal of day.meals) {
        const cook = meal.options.cook
        expect(cook.cookMinutes, `${day.date} ${meal.slot}`).toBeGreaterThan(0)
        expect(cook.recipeSteps?.length ?? 0, `${day.date} ${meal.slot}`).toBeGreaterThanOrEqual(3)
        expect(cook.ingredients.every((item) => item.amount.trim().length > 0)).toBe(true)
      }
    }
  })

  it('keeps eat-out meals on order scripts instead of home cooking steps', () => {
    const plan = generateYearPlan()
    for (const day of plan.days) {
      for (const meal of day.meals) {
        expect(meal.options.chipotle.orderScript).toBeTruthy()
        expect(meal.options.sweetgreen.orderScript).toBeTruthy()
        expect(meal.options.dig.orderScript).toBeTruthy()
        expect(meal.options.chipotle.recipeSteps).toBeUndefined()
        expect(meal.options.sweetgreen.recipeSteps).toBeUndefined()
        expect(meal.options.dig.recipeSteps).toBeUndefined()
      }
    }
  })

  it('does not invent a bread type for spinach scramble and toast', () => {
    const breakfast = MEAL_LIBRARY.cook.breakfast.find((meal) => meal.id === 'cook-bf-spinach-scramble')
    expect(breakfast).toBeTruthy()
    const copy = [
      breakfast!.name,
      breakfast!.description,
      ...(breakfast!.recipeSteps ?? []),
      ...breakfast!.ingredients.map((item) => `${item.amount} ${item.name}`),
    ].join(' ')
    expect(copy).toMatch(/\bbread\b/)
    expect(copy).not.toMatch(BREAD_TYPE)
    expect(breakfast!.ingredients.find((item) => item.name === 'bread')?.amount).toBe('1 slice')
  })

  it('includes potatoes and broccoli in the 2027-01-02 lamb dinner instructions', () => {
    const dinner = generateYearPlan().days[0]?.meals.find((meal) => meal.slot === 'dinner')?.options.cook
    expect(dinner?.id).toBe('cook-dn-lamb-rack')
    const steps = dinner?.recipeSteps?.join(' ') ?? ''
    expect(steps).toMatch(/olive oil, lemon, thyme, garlic, and rosemary/)
    expect(steps).toMatch(/potato/)
    expect(steps).toMatch(/broccoli/)
    expect(steps).toMatch(/425°F/)
    expect(dinner?.ingredients.map((item) => item.name)).toEqual(
      expect.arrayContaining(['rack of lamb', 'olive oil', 'lemon', 'thyme', 'garlic', 'rosemary', 'potatoes', 'broccoli']),
    )
  })
})
