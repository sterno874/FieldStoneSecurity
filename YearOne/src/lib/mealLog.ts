import type { Ingredient, Macros, MealOption } from '../engine/index.ts'

export const EGG_MACROS: Macros = {
  calories: 70,
  proteinG: 6,
  carbsG: 0,
  fatG: 5,
  estimated: true,
}

export const CHICKEN_OZ_MACROS: Macros = {
  calories: 46,
  proteinG: 8,
  carbsG: 0,
  fatG: 1,
  estimated: true,
}

export type AmountMap = Record<string, number>

export function parseIngredientQuantity(ingredient: Ingredient): { quantity: number; unit: string } | null {
  const amount = ingredient.amount.trim()
  if (/^\d+(\.\d+)?$/.test(amount)) {
    return { quantity: Number(amount), unit: '' }
  }
  const ounces = amount.match(/^(\d+(?:\.\d+)?)\s*oz$/i)
  if (ounces) return { quantity: Number(ounces[1]), unit: 'oz' }
  return null
}

export function isAdjustableIngredient(ingredient: Ingredient): boolean {
  const name = ingredient.name.toLowerCase()
  if (name === 'eggs' || name === 'chicken breast') {
    return parseIngredientQuantity(ingredient) != null
  }
  return false
}

export function plannedQuantity(ingredient: Ingredient): number {
  return parseIngredientQuantity(ingredient)?.quantity ?? 0
}

export function formatAdjustedAmount(ingredient: Ingredient, quantity: number): string {
  const parsed = parseIngredientQuantity(ingredient)
  if (!parsed) return ingredient.amount
  if (parsed.unit === 'oz') return `${quantity} oz`
  return String(quantity)
}

function addScaled(base: Macros, unit: Macros, delta: number): Macros {
  return {
    calories: Math.max(0, Math.round(base.calories + unit.calories * delta)),
    proteinG: Math.max(0, Math.round(base.proteinG + unit.proteinG * delta)),
    carbsG: Math.max(0, Math.round(base.carbsG + unit.carbsG * delta)),
    fatG: Math.max(0, Math.round(base.fatG + unit.fatG * delta)),
    estimated: true,
  }
}

export function macrosForAmounts(meal: MealOption, amounts: AmountMap | undefined): Macros {
  if (meal.source !== 'cook' || !amounts) return meal.macros

  let next = meal.macros
  for (const ingredient of meal.ingredients) {
    if (!isAdjustableIngredient(ingredient)) continue
    const planned = plannedQuantity(ingredient)
    const custom = amounts[ingredient.name]
    if (custom == null || custom === planned) continue
    const delta = custom - planned
    if (ingredient.name.toLowerCase() === 'eggs') {
      next = addScaled(next, EGG_MACROS, delta)
    } else if (ingredient.name.toLowerCase() === 'chicken breast') {
      next = addScaled(next, CHICKEN_OZ_MACROS, delta)
    }
  }
  return next
}

export function adjustedIngredients(meal: MealOption, amounts: AmountMap | undefined): Ingredient[] {
  if (!amounts) return meal.ingredients
  return meal.ingredients.map((ingredient) => {
    if (!isAdjustableIngredient(ingredient)) return ingredient
    const custom = amounts[ingredient.name]
    if (custom == null) return ingredient
    return { ...ingredient, amount: formatAdjustedAmount(ingredient, custom) }
  })
}
