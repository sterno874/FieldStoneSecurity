import type { FoodFilters, Ingredient, MealOption } from './types.ts'

export const LOCKED_FOOD_FILTERS: FoodFilters = {
  noTomatoes: true,
  noBeans: true,
  noBeets: true,
  noMayonnaise: true,
  peppersRare: true,
  jalapenoAllowed: true,
}

const FORBIDDEN_PATTERNS: { rule: keyof FoodFilters; pattern: RegExp }[] = [
  {
    rule: 'noTomatoes',
    pattern:
      /\btomato(?:es)?\b|\bmarinara\b|\bpico(?: de gallo)?\b|\bcherry tomato|\btomatillo[- ]?(?:green|red)(?: chili)? salsa\b|\bgreen salsa\b|\bred salsa\b|\bqueso blanco\b/i,
  },
  { rule: 'noBeans', pattern: /\bbe(?:a|á)ns?\b|\bchickpeas?\b|\bgarbanzo|\bhummus\b|\blentils?\b/i },
  { rule: 'noBeets', pattern: /\bbeets?\b/i },
  {
    rule: 'noMayonnaise',
    pattern: /\bmayo(?:nnaise)?\b|\branch\b|\baioli\b|\btuna salad\b|\bcaesar\b|\bcreamy caesar\b/i,
  },
  {
    rule: 'peppersRare',
    pattern: /\bbell peppers?\b|\bfajita(?: vegetables| veggies)?\b|\broasted peppers?\b/i,
  },
]

function stripSkipLanguage(text: string): string {
  return text.replace(/\b(?:no|skip|without|avoid|not)\b[^.|]*/gi, ' ')
}

function allowNamedChickenCaesar(text: string): string {
  return text
    .replace(/\bchicken caesar(?: salad)?\b/gi, 'named salad')
    .replace(/\bkale caesar\b/gi, 'named salad')
    .replace(/\bcaesar dressing\b/gi, 'named dressing')
}

export function textViolations(text: string, filters: FoodFilters = LOCKED_FOOD_FILTERS): string[] {
  const hits: string[] = []
  const checked = stripSkipLanguage(text)
  for (const { rule, pattern } of FORBIDDEN_PATTERNS) {
    if (filters[rule] && pattern.test(checked)) hits.push(rule)
  }
  return hits
}

export function mealTextViolations(
  meal: MealOption,
  filters: FoodFilters = LOCKED_FOOD_FILTERS,
): string[] {
  const blob = [
    meal.name,
    meal.description,
    meal.orderScript ?? '',
    ...(meal.recipeSteps ?? []),
    ...meal.ingredients.map((item) => `${item.name} ${item.amount}`),
    ...(meal.optionalAddOns ?? []).map((item) => item.name),
  ].join(' | ')
  const namedCaesar =
    meal.source === 'sweetgreen' && /chicken caesar/i.test(`${meal.name} ${meal.description} ${meal.orderScript ?? ''}`)
  return textViolations(namedCaesar ? allowNamedChickenCaesar(blob) : blob, filters)
}

export function ingredientAllowed(
  ingredient: Ingredient,
  filters: FoodFilters = LOCKED_FOOD_FILTERS,
): boolean {
  return textViolations(`${ingredient.name} ${ingredient.amount}`, filters).length === 0
}

export function mealAllowed(
  meal: MealOption,
  filters: FoodFilters = LOCKED_FOOD_FILTERS,
): boolean {
  return mealTextViolations(meal, filters).length === 0
}

export function assertMealAllowed(meal: MealOption, filters: FoodFilters = LOCKED_FOOD_FILTERS): void {
  if (!mealAllowed(meal, filters)) {
    throw new Error(`Meal "${meal.id}" violates locked food filters`)
  }
}
