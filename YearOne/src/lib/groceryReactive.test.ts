import { describe, expect, it } from 'vitest'
import { generateYearPlan } from '../engine/generate.ts'
import { DEFAULT_APP_STATE } from '../state/appState.ts'
import { mealSwapKey } from '../state/appState.ts'
import { reactiveGroceryLists, shoppingListForDay } from './planView.ts'

function itemNames(list: { items: { name: string }[] } | undefined): string[] {
  return list?.items.map((item) => item.name.toLowerCase()) ?? []
}

describe('reactive grocery lists', () => {
  const plan = generateYearPlan()

  it('builds day-1 shopping from cook meals by default', () => {
    const list = shoppingListForDay(plan, DEFAULT_APP_STATE, '2027-01-02')
    expect(plan.days[0]?.shoppingDay).toBe(true)
    expect(itemNames(list)).toContain('spinach')
    expect(itemNames(list)).toContain('eggs')
    expect(itemNames(list)).toContain('rack of lamb')
    expect(itemNames(list)).not.toContain('cucumber')
    expect(itemNames(list)).not.toContain('milk')
    expect(itemNames(list)).toContain('lemon')
    expect(itemNames(list)).toContain('thyme')
    expect(itemNames(list)).toContain('rosemary')
    expect(list?.coversThrough).toBe('2027-01-05')
    expect(list?.stores.length).toBeGreaterThan(0)
  })

  it('drops lamb dinner ingredients when dinner is swapped off Cook', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'dinner')]: 'chipotle' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    expect(itemNames(list)).not.toContain('rack of lamb')
    expect(itemNames(list)).toContain('spinach')
    expect(itemNames(list)).toContain('eggs')
  })

  it('drops cook ingredients when a slot is swapped off Cook', () => {
    const lunch = plan.days[0]?.meals.find((meal) => meal.slot === 'lunch')
    const spinachAmounts = lunch?.options.cook.ingredients.find((item) => item.name === 'spinach')?.amount
    const before = shoppingListForDay(plan, DEFAULT_APP_STATE, '2027-01-02')
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'lunch')]: 'chipotle' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    const spinachBefore = before?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    const spinachAfter = list?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    expect(spinachAmounts).toBeTruthy()
    expect(spinachAfter.length).toBe(spinachBefore.length - 1)
    expect(itemNames(list)).toContain('eggs')
    expect(itemNames(list)).toContain('rack of lamb')
  })

  it('drops cook ingredients when a slot is swapped to Dig', () => {
    const before = shoppingListForDay(plan, DEFAULT_APP_STATE, '2027-01-02')
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'lunch')]: 'dig' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    const spinachBefore = before?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    const spinachAfter = list?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    expect(spinachAfter.length).toBe(spinachBefore.length - 1)
    expect(itemNames(list)).toContain('eggs')
  })

  it('uses a recorded eat-out choice over a planned Cook swap', () => {
    const before = shoppingListForDay(plan, DEFAULT_APP_STATE, '2027-01-02')
    const state = {
      ...DEFAULT_APP_STATE,
      eatenMeals: { [mealSwapKey('2027-01-02', 'lunch')]: 'sweetgreen' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    const spinachBefore = before?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    const spinachAfter = list?.items.find((item) => item.name === 'spinach')?.amounts ?? []
    expect(spinachAfter.length).toBe(spinachBefore.length - 1)
  })

  it('uses custom egg amounts on the shopping list', () => {
    const breakfast = plan.days[0]?.meals.find((meal) => meal.slot === 'breakfast')
    const defaultEggs = breakfast?.options.cook.ingredients.find((item) => item.name === 'eggs')?.amount
    const before = shoppingListForDay(plan, DEFAULT_APP_STATE, '2027-01-02')
    const state = {
      ...DEFAULT_APP_STATE,
      mealAmounts: { [mealSwapKey('2027-01-02', 'breakfast')]: { eggs: 6 } },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    const eggsBefore = before?.items.find((item) => item.name === 'eggs')?.amounts ?? []
    const eggs = list?.items.find((item) => item.name === 'eggs')
    expect(eggs?.amounts).toContain('6')
    expect(eggsBefore).toContain(defaultEggs)
    expect(eggs?.amounts.filter((amount) => amount === defaultEggs).length).toBe(
      eggsBefore.filter((amount) => amount === defaultEggs).length - 1,
    )
  })

  it('keeps week lists aligned with the same reactive rules', () => {
    const swapped = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'lunch')]: 'chipotle' as const },
    }
    const dayList = shoppingListForDay(plan, swapped, '2027-01-02')
    const weekList = reactiveGroceryLists(plan, swapped).find((list) => list.shoppingDate === '2027-01-02')
    expect(weekList?.items).toEqual(dayList?.items)
  })
})
