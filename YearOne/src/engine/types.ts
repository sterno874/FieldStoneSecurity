export type Sex = 'male' | 'female'

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export type MealSource = 'cook' | 'chipotle' | 'sweetgreen' | 'dig' | 'smoothie' | 'easy-out'

export type GroceryCategory =
  | 'protein'
  | 'produce'
  | 'dairy'
  | 'pantry'
  | 'frozen'
  | 'other'

export type PhaseId =
  | 'kickstart'
  | 'foundation'
  | 'build'
  | 'strength'
  | 'conditioning'
  | 'peak'
  | 'graduation'

export type WorkoutKind =
  | 'walk'
  | 'mobility'
  | 'strength'
  | 'zone2'
  | 'intervals'
  | 'run'
  | 'rest'
  | 'graduation'

export type FoodFilters = {
  noTomatoes: true
  noBeans: true
  noBeets: true
  noMayonnaise: true
  peppersRare: true
  jalapenoAllowed: true
}

export type Profile = {
  sex: Sex
  age: number
  heightIn: number
  weightLb: number
  targetWeightLb: number
  startDate: string
  activity: 'sedentary'
  foodFilters: FoodFilters
  currentWaistMinIn: number
  currentWaistMaxIn: number
  currentShirtSize: string
  goalWaistIn: number
  goalShirtSize: string
}

export type Macros = {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  estimated: true
}

export type Ingredient = {
  name: string
  amount: string
  category: GroceryCategory
}

export type MealAddOn = {
  name: string
  calories: number
  proteinG: number
}

export type MealOption = {
  id: string
  slot: MealSlot
  source: MealSource
  name: string
  description: string
  cookMinutes?: number
  recipeSteps?: string[]
  orderScript?: string
  ingredients: Ingredient[]
  macros: Macros
  optionalAddOns?: MealAddOn[]
  placeId: string
  week1Friendly: boolean
  higherProtein: boolean
}

export type PlannedMeal = {
  slot: MealSlot
  defaultSource: MealSource
  flexible: boolean
  options: Record<MealSource, MealOption>
}

export type WorkoutMove = {
  name: string
  detail: string
}

export type WorkoutVersion = {
  setting: 'home' | 'gym'
  title: string
  durationMin: number
  intent: string
  warmup: string[]
  moves: WorkoutMove[]
  cooldown: string[]
  notes: string[]
}

export type PlannedWorkout = {
  kind: WorkoutKind
  intensity: 'easy' | 'moderate' | 'hard'
  home: WorkoutVersion
  gym: WorkoutVersion
}

export type Phase = {
  id: PhaseId
  name: string
  summary: string
}

export type NutritionTargets = {
  bmr: number
  tdee: number
  calories: number
  proteinG: number
  waterOz: number
  deficitKcal: number
  targetWeightLb: number
  weightLb: number
}

export type DayPlan = {
  date: string
  dayIndex: number
  weekIndex: number
  weekday: string
  phase: Phase
  targets: NutritionTargets
  sleepHours: number
  meals: PlannedMeal[]
  workout: PlannedWorkout
  checklist: string[]
  notes: string[]
  shoppingDay: boolean
  flexibleMeal: boolean
}

export type GroceryItem = {
  name: string
  amounts: string[]
  category: GroceryCategory
}

export type GroceryStop = {
  placeId: string
  role: string
}

export type GroceryList = {
  weekIndex: number
  weekStart: string
  shoppingDate: string
  coversThrough: string
  placeId: string
  stores: GroceryStop[]
  items: GroceryItem[]
}

export type YearPlan = {
  startDate: string
  endDate: string
  profile: Profile
  days: DayPlan[]
  groceryLists: GroceryList[]
}

export type PlaceKind = 'grocery' | 'eat-out' | 'smoothie'

export type Place = {
  id: string
  name: string
  kind: PlaceKind
  neighborhood: string
  notes: string
  source: 'plan-default' | 'greenpoint'
  address?: string
  hours?: string
}
