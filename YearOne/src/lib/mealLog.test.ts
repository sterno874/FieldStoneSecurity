import { describe, expect, it } from 'vitest'
import { generateYearPlan } from '../engine/generate.ts'
import { macrosForAmounts } from './mealLog.ts'

describe('custom cook amounts', () => {
  it('recalculates egg macros from a changed egg count', () => {
    const breakfast = generateYearPlan().days[0]?.meals[0]?.options.cook
    expect(breakfast).toBeTruthy()
    const eggs = breakfast!.ingredients.find((item) => item.name === 'eggs')
    expect(eggs?.amount).toBe('5')

    const adjusted = macrosForAmounts(breakfast!, { eggs: 6 })
    expect(adjusted.calories).toBe(breakfast!.macros.calories + 70)
    expect(adjusted.proteinG).toBe(breakfast!.macros.proteinG + 6)
    expect(adjusted.fatG).toBe(breakfast!.macros.fatG + 5)
    expect(adjusted.estimated).toBe(true)
  })
})
