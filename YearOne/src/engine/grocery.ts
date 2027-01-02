import { ingredientAllowed } from './foodFilters.ts'
import { groceryPlace, shoppingStopsFor } from './places.ts'
import { addDays, PLAN_DAY_COUNT, weekdayIndex } from './dates.ts'
import type { DayPlan, GroceryItem, GroceryList, Ingredient, PlannedMeal } from './types.ts'

export type GroceryMealChoice = {
  includeCook: boolean
  ingredients?: Ingredient[]
}

export function isShoppingDay(date: string, dayIndex: number): boolean {
  const remainingDays = PLAN_DAY_COUNT - dayIndex + 1
  if (dayIndex !== 1 && remainingDays < 2) return false
  if (dayIndex === 1) return true
  const weekday = weekdayIndex(date)
  return weekday === 6 || weekday === 3
}

export function daysCoveredByList(list: GroceryList): number {
  let count = 0
  let date = list.shoppingDate
  while (date <= list.coversThrough) {
    count += 1
    date = addDays(date, 1)
  }
  return count
}

function addIngredient(bucket: Map<string, GroceryItem>, ingredient: Ingredient): void {
  if (!ingredientAllowed(ingredient)) return
  const key = ingredient.name.toLowerCase()
  const existing = bucket.get(key)
  if (existing) {
    existing.amounts.push(ingredient.amount)
    return
  }
  bucket.set(key, {
    name: ingredient.name,
    amounts: [ingredient.amount],
    category: ingredient.category,
  })
}

export function groceryListsForDays(
  days: DayPlan[],
  choiceForMeal?: (day: DayPlan, meal: PlannedMeal) => GroceryMealChoice,
): GroceryList[] {
  const lists: GroceryList[] = []
  const shoppingDays = days.filter((day) => day.shoppingDay)

  for (let i = 0; i < shoppingDays.length; i += 1) {
    const shop = shoppingDays[i]
    const nextShop = shoppingDays[i + 1]
    const coversThrough = nextShop ? addDays(nextShop.date, -1) : days[days.length - 1].date
    const bucket = new Map<string, GroceryItem>()

    for (const day of days) {
      if (day.date < shop.date || day.date > coversThrough) continue
      for (const meal of day.meals) {
        const choice = choiceForMeal?.(day, meal) ?? { includeCook: true }
        if (!choice.includeCook) continue
        const ingredients = choice.ingredients ?? meal.options.cook.ingredients
        for (const ingredient of ingredients) addIngredient(bucket, ingredient)
      }
    }

    const stores = shoppingStopsFor(shop.date, shop.dayIndex)
    lists.push({
      weekIndex: shop.weekIndex,
      weekStart: shop.date,
      shoppingDate: shop.date,
      coversThrough,
      placeId: stores[0]?.placeId ?? groceryPlace().id,
      stores,
      items: [...bucket.values()].sort((a, b) => a.name.localeCompare(b.name)),
    })
  }

  return lists
}

export function groceryListForShoppingDay(lists: GroceryList[], date: string): GroceryList | undefined {
  return lists.find((list) => list.shoppingDate === date)
}
