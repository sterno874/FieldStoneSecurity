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
    expect(itemNames(list)).toContain('cucumber')
    expect(itemNames(list)).toContain('eggs')
    expect(itemNames(list)).toContain('rack of lamb')
    expect(itemNames(list)).toContain('lemon')
    expect(itemNames(list)).toContain('thyme')
    expect(itemNames(list)).toContain('rosemary')
    expect(list?.stores.length).toBeGreaterThan(0)
  })

  it('drops lamb dinner ingredients when dinner is swapped off Cook', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'dinner')]: 'chipotle' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    expect(itemNames(list)).not.toContain('rack of lamb')
    expect(itemNames(list)).toContain('cucumber')
    expect(itemNames(list)).toContain('eggs')
  })

  it('drops cook ingredients when a slot is swapped off Cook', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'lunch')]: 'chipotle' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    expect(itemNames(list)).not.toContain('cucumber')
    expect(itemNames(list)).not.toContain('rice')
    expect(itemNames(list)).toContain('eggs')
  })

  it('drops cook ingredients when a slot is swapped to Dig', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      mealSwaps: { [mealSwapKey('2027-01-02', 'lunch')]: 'dig' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    expect(itemNames(list)).not.toContain('cucumber')
    expect(itemNames(list)).not.toContain('rice')
    expect(itemNames(list)).toContain('eggs')
  })

  it('uses a recorded eat-out choice over a planned Cook swap', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      eatenMeals: { [mealSwapKey('2027-01-02', 'lunch')]: 'sweetgreen' as const },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    expect(itemNames(list)).not.toContain('cucumber')
  })

  it('uses custom egg amounts on the shopping list', () => {
    const state = {
      ...DEFAULT_APP_STATE,
      mealAmounts: { [mealSwapKey('2027-01-02', 'breakfast')]: { eggs: 6 } },
    }
    const list = shoppingListForDay(plan, state, '2027-01-02')
    const eggs = list?.items.find((item) => item.name === 'eggs')
    expect(eggs?.amounts).toContain('6')
    expect(eggs?.amounts).not.toContain('5')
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
