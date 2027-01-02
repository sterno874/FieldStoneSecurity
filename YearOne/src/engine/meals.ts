import { assertMealAllowed } from './foodFilters.ts'
import {
  chipotlePlace,
  digPlace,
  easyOutPlace,
  groceryPlace,
  smoothiePlace,
  sweetgreenPlace,
} from './places.ts'
import type {
  Ingredient,
  Macros,
  MealOption,
  MealSlot,
  MealSource,
} from './types.ts'

function macros(calories: number, proteinG: number, carbsG: number, fatG: number): Macros {
  return { calories, proteinG, carbsG, fatG, estimated: true }
}

function ing(name: string, amount: string, category: Ingredient['category']): Ingredient {
  return { name, amount, category }
}

function meal(option: MealOption): MealOption {
  assertMealAllowed(option)
  return option
}

const CHIPOTLE_SCRIPT =
  'Chipotle, 885 Manhattan Ave. Chicken, brown rice, cheese, lettuce, and some Tabasco Chipotle sauce. Skip beans, corn salsa, jalapeños, fajita vegetables, and every salsa that lists tomato, including green and red tomatillo salsas.'

const CHIPOTLE_DOUBLE_SCRIPT =
  'Chipotle, 885 Manhattan Ave. Double chicken, brown rice, cheese, lettuce, and some Tabasco Chipotle sauce. Skip beans, corn salsa, jalapeños, fajita vegetables, and every salsa that lists tomato, including green and red tomatillo salsas.'

const CHICKEN_CAESAR_SCRIPT =
  'Sweetgreen, 723 Manhattan Ave. Chicken Caesar salad. Current Greenpoint menu lists this salad as Kale Caesar: romaine, kale, roasted chicken, parmesan, breadcrumbs, Caesar dressing, and lemon. Caesar dressing is the named exception for this order. Current Kale Caesar does not list tomatoes, chickpeas, or beets.'

const CHICKEN_CAESAR_EXTRA_SCRIPT =
  'Sweetgreen, 723 Manhattan Ave. Chicken Caesar salad with extra roasted chicken. Current Greenpoint menu lists this salad as Kale Caesar: romaine, kale, roasted chicken, parmesan, breadcrumbs, Caesar dressing, and lemon. Caesar dressing is the named exception for this order. Current Kale Caesar does not list tomatoes, chickpeas, or beets.'

const DIG_SCRIPT =
  'Dig, 166 N 4th St, Williamsburg. Build-your-own bowl: herb roasted chicken, brown rice, charred broccoli, sheet-tray carrots. Skip garlic aioli, chickpea salad, beets, Caesar, tomato, and beans.'

const DIG_EXTRA_SCRIPT =
  'Dig, 166 N 4th St, Williamsburg. Build-your-own bowl: extra herb roasted chicken, brown rice, charred broccoli, sheet-tray carrots. Skip garlic aioli, chickpea salad, beets, Caesar, tomato, and beans.'

function cookPlaceId(): string {
  return groceryPlace().id
}

const COOK: Record<MealSlot, MealOption[]> = {
  breakfast: [
    meal({
      id: 'cook-bf-eggs-oats',
      slot: 'breakfast',
      source: 'cook',
      name: 'Eggs and oats',
      description: 'Four eggs, oats cooked in water, and chicken. Protein breakfast, familiar food.',
      cookMinutes: 15,
      recipeSteps: [
        'Cook 1/2 cup rolled oats with 1 cup water until thick, about 5 minutes.',
        'Heat 1 tsp olive oil in a skillet and scramble or fry 4 eggs until the whites are set.',
        'Cook or reheat 1 oz chicken breast, then serve the eggs and chicken with the oats.',
      ],
      ingredients: [
        ing('eggs', '4', 'protein'),
        ing('rolled oats', '1/2 cup', 'pantry'),
        ing('chicken breast', '1 oz', 'protein'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(530, 40, 30, 22),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-bf-overnight-oats',
      slot: 'breakfast',
      source: 'cook',
      name: 'Overnight oats with eggs',
      description: 'Oats, water, and berries, with eggs and chicken on the side. Make the oats the night before.',
      cookMinutes: 15,
      recipeSteps: [
        'The night before, stir 1/2 cup rolled oats, 1.5 cups water, and 1/2 cup berries.',
        'Cover and refrigerate overnight.',
        'In the morning, boil or scramble 3 eggs until the whites are set.',
        'Cook or reheat 4 oz chicken breast, then eat the eggs and chicken with the oats.',
      ],
      ingredients: [
        ing('rolled oats', '1/2 cup', 'pantry'),
        ing('berries', '1/2 cup', 'produce'),
        ing('eggs', '3', 'protein'),
        ing('chicken breast', '4 oz', 'protein'),
      ],
      macros: macros(600, 52, 38, 20),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-bf-spinach-scramble',
      slot: 'breakfast',
      source: 'cook',
      name: 'Spinach scramble and toast',
      description: 'Eggs, spinach, toast, and chicken. Simple skillet breakfast.',
      cookMinutes: 15,
      recipeSteps: [
        'Heat 1 tsp olive oil in a skillet and wilt 2 cups spinach.',
        'Beat 5 eggs, add them to the skillet, and scramble until set.',
        'Toast 1 slice of bread.',
        'Cook or reheat 1 oz chicken breast, then serve the scramble with the toast and chicken.',
      ],
      ingredients: [
        ing('eggs', '5', 'protein'),
        ing('spinach', '2 cups', 'produce'),
        ing('bread', '1 slice', 'pantry'),
        ing('chicken breast', '1 oz', 'protein'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(530, 42, 18, 24),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-bf-egg-berry-bowl',
      slot: 'breakfast',
      source: 'cook',
      name: 'Eggs, berries, and oats',
      description: 'Hard-boiled eggs with berries and oats. No cooking beyond the eggs.',
      cookMinutes: 15,
      recipeSteps: [
        'Boil 5 eggs for 10–12 minutes.',
        'Cool the eggs in cold water and peel them.',
        'Serve with 3/4 cup berries and 1/4 cup rolled oats. No other cooking is needed.',
      ],
      ingredients: [
        ing('eggs', '5', 'protein'),
        ing('berries', '3/4 cup', 'produce'),
        ing('rolled oats', '1/4 cup', 'pantry'),
      ],
      macros: macros(480, 36, 28, 26),
      placeId: cookPlaceId(),
      week1Friendly: false,
      higherProtein: true,
    }),
    meal({
      id: 'cook-bf-potato-eggs',
      slot: 'breakfast',
      source: 'cook',
      name: 'Potato and egg hash',
      description: 'Diced potatoes, eggs, chicken, and spinach. Week-1 friendly skillet meal.',
      cookMinutes: 25,
      recipeSteps: [
        'Dice 1 medium potato and pan-cook it in 1 tsp olive oil until tender, about 12–15 minutes.',
        'Add 3 oz chicken breast and 1 cup spinach and cook until the chicken is done.',
        'Add 4 beaten eggs and cook until the eggs are set.',
      ],
      ingredients: [
        ing('potatoes', '1 medium', 'produce'),
        ing('eggs', '4', 'protein'),
        ing('chicken breast', '3 oz', 'protein'),
        ing('spinach', '1 cup', 'produce'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(620, 52, 38, 28),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
  ],
  lunch: [
    meal({
      id: 'cook-ln-chicken-rice-broccoli',
      slot: 'lunch',
      source: 'cook',
      name: 'Chicken, rice, and broccoli',
      description: 'Classic plate: chicken breast, rice, and broccoli.',
      cookMinutes: 25,
      recipeSteps: [
        'Cook rice until you have 3/4 cup cooked, following the package timing.',
        'Season 8 oz chicken breast and pan-cook it in 1 tsp olive oil until cooked through.',
        'Steam 2 cups broccoli until tender, about 4–6 minutes.',
        'Plate the chicken, rice, and broccoli together.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('rice', '3/4 cup cooked', 'pantry'),
        ing('broccoli', '2 cups', 'produce'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(680, 66, 58, 16),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-ln-chicken-potato-spinach',
      slot: 'lunch',
      source: 'cook',
      name: 'Chicken, potatoes, and spinach',
      description: 'Roasted chicken and potatoes with a spinach side.',
      cookMinutes: 30,
      recipeSteps: [
        'Heat the oven to 425°F.',
        'Cut 1 large potato into wedges. Toss 8 oz chicken breast and the potato wedges with 2 tsp olive oil.',
        'Roast the chicken and potatoes at 425°F for 25 minutes, until the chicken is cooked through.',
        'Wilt 2 cups spinach in a skillet.',
        'Plate the chicken, potatoes, and spinach together.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('potatoes', '1 large', 'produce'),
        ing('spinach', '2 cups', 'produce'),
        ing('olive oil', '2 tsp', 'pantry'),
      ],
      macros: macros(700, 64, 48, 20),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-ln-chicken-spinach',
      slot: 'lunch',
      source: 'cook',
      name: 'Chicken rice bowl with spinach',
      description: 'Chicken, rice, spinach, and carrots.',
      cookMinutes: 20,
      recipeSteps: [
        'Cook or reheat rice until you have 3/4 cup cooked.',
        'Cook 8 oz chicken breast until done, then slice it. If the chicken is already cooked, reheat and slice it.',
        'Slice 1 cup carrots.',
        'Build the bowl with the chicken, rice, carrots, and 1 cup spinach.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('rice', '3/4 cup cooked', 'pantry'),
        ing('carrots', '1 cup', 'produce'),
        ing('spinach', '1 cup', 'produce'),
      ],
      macros: macros(640, 66, 52, 14),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-ln-chicken-broccoli-carrots',
      slot: 'lunch',
      source: 'cook',
      name: 'Chicken broccoli rice skillet',
      description: 'Chicken, broccoli, carrots, and rice in one pan.',
      cookMinutes: 25,
      recipeSteps: [
        'Cook rice until you have 2/3 cup cooked, following the package timing.',
        'Heat 1 tsp olive oil and saute 8 oz chicken breast, 1.5 cups broccoli, and 1 cup carrots until the chicken is cooked and the vegetables are tender.',
        'Serve the skillet over the rice.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('broccoli', '1.5 cups', 'produce'),
        ing('carrots', '1 cup', 'produce'),
        ing('rice', '2/3 cup cooked', 'pantry'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(650, 64, 54, 16),
      placeId: cookPlaceId(),
      week1Friendly: false,
      higherProtein: true,
    }),
  ],
  dinner: [
    meal({
      id: 'cook-dn-sheet-pan-chicken',
      slot: 'dinner',
      source: 'cook',
      name: 'Sheet-pan chicken, potatoes, broccoli',
      description: 'One-pan dinner with chicken, potatoes, and broccoli.',
      cookMinutes: 30,
      recipeSteps: [
        'Heat the oven to 425°F.',
        'Cut 1 large potato. Toss 8 oz chicken breast, the potatoes, and 2 cups broccoli with 2 tsp olive oil, salt, and 2 cloves garlic.',
        'Roast 25–30 minutes, until the chicken is cooked through and the potatoes are tender.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('potatoes', '1 large', 'produce'),
        ing('broccoli', '2 cups', 'produce'),
        ing('olive oil', '2 tsp', 'pantry'),
        ing('garlic', '2 cloves', 'produce'),
      ],
      macros: macros(690, 66, 50, 18),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-dn-chicken-rice-carrots',
      slot: 'dinner',
      source: 'cook',
      name: 'Chicken rice bowl with carrots',
      description: 'Chicken, rice, carrots, and broccoli.',
      cookMinutes: 25,
      recipeSteps: [
        'Cook rice until you have 3/4 cup cooked, following the package timing.',
        'Pan-cook 8 oz chicken breast in 1 tsp olive oil until cooked through, then slice it.',
        'Saute 1 cup carrots and 1.5 cups broccoli until tender.',
        'Build the bowl with the chicken, rice, carrots, and broccoli.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('rice', '3/4 cup cooked', 'pantry'),
        ing('carrots', '1 cup', 'produce'),
        ing('broccoli', '1.5 cups', 'produce'),
        ing('olive oil', '1 tsp', 'pantry'),
      ],
      macros: macros(670, 66, 56, 16),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-dn-sheet-pan-eggs-potato',
      slot: 'dinner',
      source: 'cook',
      name: 'Sheet-pan eggs, chicken, potatoes, spinach',
      description: 'Eggs, chicken, potatoes, and spinach. Easy weeknight tray.',
      cookMinutes: 30,
      recipeSteps: [
        'Heat the oven to 425°F.',
        'Cut 1 large potato into wedges. Toss 4 oz chicken breast and the potato wedges with 2 tsp olive oil.',
        'Roast the chicken and potatoes for 20 minutes.',
        'Add 2 cups spinach and crack 4 eggs onto the tray.',
        'Bake until the egg whites are set.',
      ],
      ingredients: [
        ing('eggs', '4', 'protein'),
        ing('chicken breast', '4 oz', 'protein'),
        ing('potatoes', '1 large', 'produce'),
        ing('spinach', '2 cups', 'produce'),
        ing('olive oil', '2 tsp', 'pantry'),
      ],
      macros: macros(640, 58, 46, 28),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-dn-chicken-broccoli-potato',
      slot: 'dinner',
      source: 'cook',
      name: 'Chicken, broccoli, and potatoes',
      description: 'Skillet chicken with broccoli and potatoes.',
      cookMinutes: 30,
      recipeSteps: [
        'Dice 1 medium potato.',
        'Brown 8 oz chicken breast in 2 tsp olive oil.',
        'Add the potatoes and 2 cups broccoli, cover, and cook until the potatoes are tender.',
      ],
      ingredients: [
        ing('chicken breast', '8 oz', 'protein'),
        ing('broccoli', '2 cups', 'produce'),
        ing('potatoes', '1 medium', 'produce'),
        ing('olive oil', '2 tsp', 'pantry'),
      ],
      macros: macros(650, 66, 42, 18),
      placeId: cookPlaceId(),
      week1Friendly: false,
      higherProtein: true,
    }),
  ],
  snack: [
    meal({
      id: 'cook-sn-eggs-berries',
      slot: 'snack',
      source: 'cook',
      name: 'Hard-boiled eggs, chicken, and berries',
      description: 'Hard-boiled eggs and leftover chicken with berries.',
      cookMinutes: 15,
      recipeSteps: [
        'Boil 3 eggs for 10–12 minutes.',
        'Cool the eggs in cold water and peel them.',
        'Slice 3 oz leftover chicken breast.',
        'Serve the eggs and chicken with 1/2 cup berries.',
      ],
      ingredients: [
        ing('eggs', '3', 'protein'),
        ing('chicken breast', '3 oz', 'protein'),
        ing('berries', '1/2 cup', 'produce'),
      ],
      macros: macros(320, 36, 12, 16),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-sn-eggs',
      slot: 'snack',
      source: 'cook',
      name: 'Eggs and chicken',
      description: 'Hard-boiled eggs with leftover chicken.',
      cookMinutes: 15,
      recipeSteps: [
        'Boil 3 eggs for 10–12 minutes.',
        'Cool the eggs in cold water and peel them.',
        'Slice 3 oz leftover chicken breast and serve with the eggs.',
      ],
      ingredients: [
        ing('eggs', '3', 'protein'),
        ing('chicken breast', '3 oz', 'protein'),
      ],
      macros: macros(300, 38, 2, 16),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-sn-oats-eggs',
      slot: 'snack',
      source: 'cook',
      name: 'Small oats and chicken',
      description: 'Half portion of oats cooked in water, with leftover chicken and an egg.',
      cookMinutes: 15,
      recipeSteps: [
        'Cook 1/4 cup rolled oats with 3/4 cup water until thick, about 5 minutes.',
        'Boil 1 egg for 10–12 minutes, then cool and peel it.',
        'Slice 3 oz leftover chicken breast.',
        'Eat the oats, egg, and chicken together.',
      ],
      ingredients: [
        ing('rolled oats', '1/4 cup', 'pantry'),
        ing('eggs', '1', 'protein'),
        ing('chicken breast', '3 oz', 'protein'),
      ],
      macros: macros(310, 34, 16, 12),
      placeId: cookPlaceId(),
      week1Friendly: true,
      higherProtein: true,
    }),
    meal({
      id: 'cook-sn-chicken-spinach',
      slot: 'snack',
      source: 'cook',
      name: 'Chicken and spinach',
      description: 'Leftover chicken with spinach. High protein, low cook time.',
      cookMinutes: 5,
      recipeSteps: [
        'Slice 5 oz leftover chicken breast.',
        'Wash 1 cup spinach.',
        'Serve the chicken and spinach together. No cooking is needed if the chicken is already cooked.',
      ],
      ingredients: [
        ing('chicken breast', '5 oz', 'protein'),
        ing('spinach', '1 cup', 'produce'),
      ],
      macros: macros(250, 43, 4, 6),
      placeId: cookPlaceId(),
      week1Friendly: false,
      higherProtein: true,
    }),
  ],
}

function chipotleMeal(
  slot: MealSlot,
  id: string,
  name: string,
  doubleChicken: boolean,
): MealOption {
  const place = chipotlePlace()
  return meal({
    id,
    slot,
    source: 'chipotle',
    name,
    description: doubleChicken
      ? 'Chipotle double chicken bowl with brown rice, cheese, lettuce, and Tabasco Chipotle sauce.'
      : 'Chipotle chicken bowl with brown rice, cheese, lettuce, and Tabasco Chipotle sauce.',
    orderScript: doubleChicken ? CHIPOTLE_DOUBLE_SCRIPT : CHIPOTLE_SCRIPT,
    ingredients: [
      ing('Chipotle chicken', doubleChicken ? 'double' : 'standard', 'protein'),
      ing('brown rice', 'serving', 'pantry'),
      ing('cheese', 'serving', 'dairy'),
      ing('lettuce', 'serving', 'produce'),
      ing('Tabasco Chipotle sauce', 'some', 'pantry'),
    ],
    macros: doubleChicken ? macros(685, 75, 39, 28) : macros(505, 43, 39, 21),
    optionalAddOns: [
      { name: 'Guacamole', calories: 230, proteinG: 2 },
      { name: 'Sour cream', calories: 110, proteinG: 2 },
    ],
    placeId: place.id,
    week1Friendly: true,
    higherProtein: doubleChicken,
  })
}

function sweetgreenMeal(
  slot: MealSlot,
  id: string,
  extraChicken: boolean,
): MealOption {
  const place = sweetgreenPlace()
  return meal({
    id,
    slot,
    source: 'sweetgreen',
    name: extraChicken ? 'Sweetgreen Chicken Caesar salad, extra chicken' : 'Sweetgreen Chicken Caesar salad',
    description: extraChicken
      ? 'Chicken Caesar salad with extra roasted chicken. Greenpoint Kale Caesar is listed at 545 kcal and 41 g protein; extra chicken is an estimate.'
      : 'Chicken Caesar salad at Sweetgreen Greenpoint. Current menu lists Kale Caesar at 545 kcal and 41 g protein; treat as an estimate.',
    orderScript: extraChicken ? CHICKEN_CAESAR_EXTRA_SCRIPT : CHICKEN_CAESAR_SCRIPT,
    ingredients: [
      ing('romaine', 'base', 'produce'),
      ing('kale', 'base', 'produce'),
      ing('roasted chicken', extraChicken ? 'extra' : 'serving', 'protein'),
      ing('parmesan', 'serving', 'dairy'),
      ing('garlic breadcrumbs', 'serving', 'pantry'),
      ing('Caesar dressing', 'serving', 'pantry'),
      ing('lemon', 'serving', 'produce'),
    ],
    macros: extraChicken ? macros(700, 62, 18, 40) : macros(545, 41, 18, 35),
    placeId: place.id,
    week1Friendly: true,
    higherProtein: extraChicken,
  })
}

function digMeal(slot: MealSlot, id: string, extraChicken: boolean): MealOption {
  const place = digPlace()
  return meal({
    id,
    slot,
    source: 'dig',
    name: extraChicken ? 'Dig herb roasted chicken bowl, extra chicken' : 'Dig herb roasted chicken bowl',
    description: extraChicken
      ? 'Dig Williamsburg build-your-own bowl with extra herb roasted chicken, brown rice, charred broccoli, and sheet-tray carrots. Macros are estimates from published Dig portions.'
      : 'Dig Williamsburg build-your-own bowl: herb roasted chicken, brown rice, charred broccoli, and sheet-tray carrots. Macros are estimates from published Dig portions.',
    orderScript: extraChicken ? DIG_EXTRA_SCRIPT : DIG_SCRIPT,
    ingredients: [
      ing('herb roasted chicken', extraChicken ? 'double' : 'serving', 'protein'),
      ing('brown rice', 'serving', 'pantry'),
      ing('charred broccoli', 'serving', 'produce'),
      ing('sheet-tray carrots', 'serving', 'produce'),
    ],
    macros: extraChicken ? macros(750, 79, 46, 29) : macros(540, 43, 44, 23),
    placeId: place.id,
    week1Friendly: true,
    higherProtein: extraChicken,
  })
}

function smoothieMeal(slot: MealSlot, id: string, name: string, fruit: string, snackSize: boolean): MealOption {
  const place = smoothiePlace()
  return meal({
    id,
    slot,
    source: 'smoothie',
    name,
    description: 'Home protein smoothie, or the same build at Pure Green or Bagel Point. Skip beet juices.',
    recipeSteps: [
      `Blend protein powder, ${fruit}, oats, water, and ice.`,
      'Taste and thin with more water if needed.',
    ],
    cookMinutes: 5,
    ingredients: [
      ing('protein powder', snackSize ? '1 scoop' : '1 scoop', 'dairy'),
      ing(fruit, snackSize ? '1/2 cup' : '1 cup', 'produce'),
      ing('rolled oats', snackSize ? '2 tbsp' : '1/4 cup', 'pantry'),
    ],
    macros: snackSize ? macros(280, 28, 30, 4) : macros(420, 40, 46, 6),
    placeId: place.id,
    week1Friendly: true,
    higherProtein: true,
  })
}

function easyOutMeal(
  slot: MealSlot,
  id: string,
  name: string,
  description: string,
  ingredients: Ingredient[],
  mealMacros: Macros,
): MealOption {
  return meal({
    id,
    slot,
    source: 'easy-out',
    name,
    description,
    ingredients,
    macros: mealMacros,
    placeId: easyOutPlace().id,
    week1Friendly: true,
    higherProtein: mealMacros.proteinG >= 25,
  })
}

const CHIPOTLE: Record<MealSlot, MealOption[]> = {
  breakfast: [
    chipotleMeal('breakfast', 'chipotle-bf-bowl', 'Chipotle chicken bowl', false),
    chipotleMeal('breakfast', 'chipotle-bf-double', 'Chipotle double chicken bowl', true),
  ],
  lunch: [
    chipotleMeal('lunch', 'chipotle-ln-bowl', 'Chipotle chicken bowl', false),
    chipotleMeal('lunch', 'chipotle-ln-double', 'Chipotle double chicken bowl', true),
  ],
  dinner: [
    chipotleMeal('dinner', 'chipotle-dn-bowl', 'Chipotle chicken bowl', false),
    chipotleMeal('dinner', 'chipotle-dn-double', 'Chipotle double chicken bowl', true),
  ],
  snack: [
    chipotleMeal('snack', 'chipotle-sn-bowl', 'Chipotle chicken bowl', false),
  ],
}

const SWEETGREEN: Record<MealSlot, MealOption[]> = {
  breakfast: [
    sweetgreenMeal('breakfast', 'sg-bf-caesar', false),
    sweetgreenMeal('breakfast', 'sg-bf-caesar-extra', true),
  ],
  lunch: [
    sweetgreenMeal('lunch', 'sg-ln-caesar', false),
    sweetgreenMeal('lunch', 'sg-ln-caesar-extra', true),
  ],
  dinner: [
    sweetgreenMeal('dinner', 'sg-dn-caesar', false),
    sweetgreenMeal('dinner', 'sg-dn-caesar-extra', true),
  ],
  snack: [
    sweetgreenMeal('snack', 'sg-sn-caesar', false),
  ],
}

const DIG: Record<MealSlot, MealOption[]> = {
  breakfast: [
    digMeal('breakfast', 'dig-bf-bowl', false),
    digMeal('breakfast', 'dig-bf-double', true),
  ],
  lunch: [
    digMeal('lunch', 'dig-ln-bowl', false),
    digMeal('lunch', 'dig-ln-double', true),
  ],
  dinner: [
    digMeal('dinner', 'dig-dn-bowl', false),
    digMeal('dinner', 'dig-dn-double', true),
  ],
  snack: [
    digMeal('snack', 'dig-sn-bowl', false),
  ],
}

const SMOOTHIE: Record<MealSlot, MealOption[]> = {
  breakfast: [
    smoothieMeal('breakfast', 'sm-bf-berry', 'Berry protein smoothie', 'berries', false),
    smoothieMeal('breakfast', 'sm-bf-banana', 'Banana protein smoothie', 'banana', false),
    meal({
      ...smoothieMeal('breakfast', 'sm-bf-bagel-point', 'Bagel Point Protein smoothie', 'banana', false),
      name: 'Bagel Point Protein smoothie',
      description: 'Bagel Point, 699 Manhattan Ave. Banana, almond butter, oats, chocolate protein. Skip Red Juice.',
      orderScript: 'Bagel Point, 699 Manhattan Ave. Bagel Point Protein, or The Norman with protein. Skip Red Juice.',
      placeId: 'bagel-point',
    }),
  ],
  lunch: [
    smoothieMeal('lunch', 'sm-ln-berry', 'Berry protein smoothie', 'berries', false),
    smoothieMeal('lunch', 'sm-ln-mango', 'Mango spinach smoothie', 'mango', false),
  ],
  dinner: [
    smoothieMeal('dinner', 'sm-dn-berry', 'Berry protein smoothie', 'berries', false),
    smoothieMeal('dinner', 'sm-dn-banana', 'Banana protein smoothie', 'banana', false),
  ],
  snack: [
    smoothieMeal('snack', 'sm-sn-berry', 'Small berry protein smoothie', 'berries', true),
    smoothieMeal('snack', 'sm-sn-banana', 'Small banana smoothie', 'banana', true),
    meal({
      ...smoothieMeal('snack', 'sm-sn-pure-green', 'Pure Green Pure Berry', 'berries', true),
      name: 'Pure Green Pure Berry Smoothie',
      description: 'Pure Green, 5 Commercial St. Blueberries, strawberries, banana, whey. Skip beet juices. Pair with eggs if protein is short.',
      orderScript: 'Pure Green, 5 Commercial St. Pure Berry Smoothie with whey. Skip beet juices.',
      placeId: 'pure-green',
      macros: macros(240, 20, 32, 3),
    }),
    meal({
      ...smoothieMeal('snack', 'sm-sn-just-salad', 'Just Salad PB Protein', 'banana', true),
      name: 'Just Salad PB Protein smoothie',
      description: 'Just Salad Williamsburg PB Protein smoothie. Published 460 kcal and 32 g protein.',
      orderScript: 'Just Salad, 182 N 4th St. PB Protein smoothie.',
      placeId: 'just-salad-williamsburg',
      macros: macros(460, 32, 40, 16),
    }),
  ],
}

const EASY_OUT: Record<MealSlot, MealOption[]> = {
  breakfast: [
    easyOutMeal(
      'breakfast',
      'eo-bf-egg-bites',
      'Egg bites',
      'Egg bites from Key Food, C-Town, or Trader Joe’s. Check the label and skip any with tomato or peppers.',
      [ing('egg bites', '1 pack', 'protein')],
      macros(340, 24, 12, 20),
    ),
    easyOutMeal(
      'breakfast',
      'eo-bf-eggs',
      'Hard-boiled eggs',
      'Hard-boiled eggs from Key Food, C-Town, Trader Joe’s, or Whole Foods.',
      [ing('eggs', '4', 'protein')],
      macros(280, 24, 2, 20),
    ),
  ],
  lunch: [
    easyOutMeal(
      'lunch',
      'eo-ln-rotisserie',
      'Jubilee rotisserie chicken plate',
      'Jubilee Marketplace rotisserie chicken with greens. Skip prepared sauces with mayo, aioli, or tomato.',
      [
        ing('rotisserie chicken', '6 oz', 'protein'),
        ing('bagged salad greens', '2 cups', 'produce'),
        ing('olive oil', '1 tbsp', 'pantry'),
      ],
      macros(520, 48, 8, 28),
    ),
    easyOutMeal(
      'lunch',
      'eo-ln-chicken-greens',
      'Rotisserie chicken and greens',
      'Rotisserie chicken from Jubilee or Whole Foods, with bagged salad greens. Skip mayo sauces.',
      [
        ing('rotisserie chicken', '6 oz', 'protein'),
        ing('bagged salad greens', '2 cups', 'produce'),
      ],
      macros(380, 48, 6, 16),
    ),
    meal({
      ...easyOutMeal(
        'lunch',
        'eo-ln-general-green',
        'General Green warm bowl',
        'General Green, 650 Manhattan Ave. Create-your-own warm bowl: grilled chicken, rice, broccoli. Skip salsa, beans, tomato, and roasted pepper chicken.',
        [
          ing('grilled chicken', 'serving', 'protein'),
          ing('rice', 'serving', 'pantry'),
          ing('broccoli', 'serving', 'produce'),
        ],
        macros(560, 42, 48, 16),
      ),
      orderScript:
        'General Green, 650 Manhattan Ave. Create Your Own Warm Bowl: grilled chicken, rice, steamed broccoli. Ask for no tomato, no beans, no chickpeas, no roasted pepper chicken.',
      placeId: 'general-green',
    }),
    meal({
      ...easyOutMeal(
        'lunch',
        'eo-ln-just-salad',
        'Just Salad Hot Honey Harvest',
        'Just Salad, 182 N 4th St. Hot Honey Harvest. Skip ranch, Caesar, tomatoes, chickpeas, beets, and fajitas.',
        [
          ing('braised chicken', 'serving', 'protein'),
          ing('sweet potato', 'serving', 'produce'),
          ing('goat cheese', 'serving', 'dairy'),
          ing('arugula', 'base', 'produce'),
        ],
        macros(590, 39, 42, 24),
      ),
      orderScript:
        'Just Salad, 182 N 4th St. Hot Honey Harvest. Skip ranch, Caesar, grape tomatoes, chickpeas, beets, and fajitas.',
      placeId: 'just-salad-williamsburg',
    }),
  ],
  dinner: [
    easyOutMeal(
      'dinner',
      'eo-dn-rotisserie',
      'Rotisserie chicken dinner',
      'Jubilee rotisserie chicken, potatoes, and broccoli from the same shop.',
      [
        ing('rotisserie chicken', '7 oz', 'protein'),
        ing('microwave potato', '1', 'produce'),
        ing('frozen broccoli', '2 cups', 'frozen'),
      ],
      macros(610, 52, 40, 22),
    ),
    easyOutMeal(
      'dinner',
      'eo-dn-egg-bites-potato',
      'Egg bites and potato',
      'Egg bites plus a microwave potato. Easy grocery dinner.',
      [
        ing('egg bites', '1 pack', 'protein'),
        ing('microwave potato', '1', 'produce'),
      ],
      macros(480, 28, 38, 20),
    ),
    meal({
      ...easyOutMeal(
        'dinner',
        'eo-dn-cava',
        'CAVA custom bowl',
        'CAVA, 174 N 4th St. Custom bowl only. Skip the default Chicken + Rice because it includes hummus and tomato.',
        [
          ing('grilled chicken', 'serving', 'protein'),
          ing('SuperGreens', 'base', 'produce'),
          ing('tzatziki', 'serving', 'dairy'),
          ing('fiery broccoli', 'serving', 'produce'),
          ing('feta', 'serving', 'dairy'),
        ],
        macros(530, 37, 18, 22),
      ),
      orderScript:
        'CAVA, 174 N 4th St. SuperGreens, grilled chicken, tzatziki, feta, fiery broccoli, Greek vinaigrette. Skip hummus, chickpeas, tomato, falafel, and the default Chicken + Rice.',
      placeId: 'cava-williamsburg',
    }),
  ],
  snack: [
    easyOutMeal(
      'snack',
      'eo-sn-eggs',
      'Hard-boiled eggs',
      'Hard-boiled eggs from the grocery store.',
      [ing('eggs', '3', 'protein')],
      macros(210, 18, 2, 15),
    ),
    easyOutMeal(
      'snack',
      'eo-sn-egg-bites',
      'Egg bites',
      'One pack of egg bites.',
      [ing('egg bites', '1 pack', 'protein')],
      macros(300, 22, 10, 18),
    ),
  ],
}

export const MEAL_LIBRARY: Record<MealSource, Record<MealSlot, MealOption[]>> = {
  cook: COOK,
  chipotle: CHIPOTLE,
  sweetgreen: SWEETGREEN,
  dig: DIG,
  smoothie: SMOOTHIE,
  'easy-out': EASY_OUT,
}

export const FLEXIBLE_COOK_DINNER: MealOption = meal({
  id: 'cook-dn-flexible',
  slot: 'dinner',
  source: 'cook',
  name: 'Flexible dinner plate',
  description: 'Planned flexible meal: chicken or eggs, potatoes, and a simple salad with olive oil. Still honors the food filters.',
  cookMinutes: 25,
  recipeSteps: [
    'Cook 8 oz chicken breast, or eggs, the way you like, until done.',
    'Cook 1 medium potato until tender.',
    'Dress 2 cups salad greens with 1 tbsp olive oil and vinegar, not ranch or mayo.',
    'Plate the protein, potatoes, and greens together. About 25 minutes.',
  ],
  ingredients: [
    ing('chicken breast', '8 oz', 'protein'),
    ing('potatoes', '1 medium', 'produce'),
    ing('salad greens', '2 cups', 'produce'),
    ing('olive oil', '1 tbsp', 'pantry'),
  ],
  macros: macros(700, 64, 40, 26),
  placeId: cookPlaceId(),
  week1Friendly: false,
  higherProtein: true,
})

export const COOK_ASIAN_CUCUMBER_LUNCH: MealOption = meal({
  id: 'cook-ln-asian-cucumber',
  slot: 'lunch',
  source: 'cook',
  name: 'Asian-style chicken rice bowl with cucumber',
  description:
    'Rare Asian-style plate: chicken, rice, cucumber, and spinach with ginger, garlic, and soy sauce. Cucumber stays off normal meals.',
  cookMinutes: 20,
  recipeSteps: [
    'Cook or reheat rice until you have 3/4 cup cooked.',
    'Cook 8 oz chicken breast until done, then slice it. If the chicken is already cooked, reheat and slice it.',
    'Slice 1 cucumber.',
    'Toss the chicken with 1 tsp grated ginger, 1 clove garlic, and 1 tbsp soy sauce.',
    'Build the bowl with the chicken, rice, cucumber, and 1 cup spinach.',
  ],
  ingredients: [
    ing('chicken breast', '8 oz', 'protein'),
    ing('rice', '3/4 cup cooked', 'pantry'),
    ing('cucumber', '1', 'produce'),
    ing('spinach', '1 cup', 'produce'),
    ing('ginger', '1 tsp', 'produce'),
    ing('garlic', '1 clove', 'produce'),
    ing('soy sauce', '1 tbsp', 'pantry'),
  ],
  macros: macros(650, 66, 52, 16),
  placeId: cookPlaceId(),
  week1Friendly: false,
  higherProtein: true,
})

export const LAMB_USE_DATE = '2027-01-02'

export function isRareAsianCucumberDay(dayIndex: number): boolean {
  return dayIndex > 7 && dayIndex % 21 === 0
}

export const COOK_LAMB_DINNER: MealOption = meal({
  id: 'cook-dn-lamb-rack',
  slot: 'dinner',
  source: 'cook',
  name: 'Marinated rack of lamb',
  description:
    'Use the rack of lamb today. It is already marinated in olive oil, lemon, thyme, garlic, and rosemary. Roast it and serve with potatoes and broccoli. Macros are estimates.',
  cookMinutes: 35,
  recipeSteps: [
    'Heat the oven to 425°F.',
    'The rack of lamb is already marinated in olive oil, lemon, thyme, garlic, and rosemary. Leave the marinade on.',
    'Cut 1 medium potato into wedges. Put the potato wedges and 2 cups broccoli on a tray.',
    'Roast the lamb 20–25 minutes, until the center is about 130–135°F for medium. Roast the potatoes and broccoli until the potatoes are tender, about 25 minutes.',
    'Rest the lamb 10 minutes, then slice it into chops.',
    'Serve the lamb with the roasted potatoes and broccoli. Total time is about 35 minutes.',
  ],
  ingredients: [
    ing('rack of lamb', '6 oz cooked', 'protein'),
    ing('olive oil', '1 tsp', 'pantry'),
    ing('lemon', '1/2', 'produce'),
    ing('thyme', '1 tsp', 'produce'),
    ing('garlic', '2 cloves', 'produce'),
    ing('rosemary', '1 tsp', 'produce'),
    ing('potatoes', '1 medium', 'produce'),
    ing('broccoli', '2 cups', 'produce'),
  ],
  macros: macros(710, 42, 38, 44),
  placeId: cookPlaceId(),
  week1Friendly: true,
  higherProtein: true,
})

export const MEAL_SOURCES: MealSource[] = ['cook', 'chipotle', 'sweetgreen', 'dig', 'smoothie', 'easy-out']
export const MEAL_SLOTS: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']

export function mealsFor(source: MealSource, slot: MealSlot): MealOption[] {
  return MEAL_LIBRARY[source][slot]
}
