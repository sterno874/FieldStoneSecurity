import type { NutritionTargets, Profile } from './types.ts'

const LB_TO_KG = 0.45359237
const IN_TO_CM = 2.54
const SEDENTARY_MULTIPLIER = 1.2
const DEFICIT_KCAL = 500
const STARTING_CALORIE_FLOOR = 2000
const STARTING_CALORIE_CEILING = 2200
const LATER_CALORIE_FLOOR = 1600

export function lbToKg(lb: number): number {
  return lb * LB_TO_KG
}

export function inchesToCm(inches: number): number {
  return inches * IN_TO_CM
}

export function mifflinStJeorBmr(profile: Pick<Profile, 'sex' | 'age' | 'heightIn' | 'weightLb'>): number {
  const kg = lbToKg(profile.weightLb)
  const cm = inchesToCm(profile.heightIn)
  const base = 10 * kg + 6.25 * cm - 5 * profile.age
  return profile.sex === 'male' ? base + 5 : base - 161
}

export function computeTargets(profile: Profile, weightLb = profile.weightLb): NutritionTargets {
  const current = { ...profile, weightLb }
  const bmr = mifflinStJeorBmr(current)
  const tdee = bmr * SEDENTARY_MULTIPLIER
  const raw = Math.round(tdee - DEFICIT_KCAL)

  // Plan: sedentary TDEE, then ~500 kcal deficit. Age 30 starting stats land near
  // 1,939, while the typical starting band is 2,000–2,200, so hold that band
  // until logged weight drops through 220 lb. After that, follow the formula
  // with a 1,600 kcal floor.
  let calories = raw
  if (weightLb >= 220) {
    calories = Math.min(STARTING_CALORIE_CEILING, Math.max(STARTING_CALORIE_FLOOR, raw))
  } else {
    calories = Math.max(LATER_CALORIE_FLOOR, raw)
  }

  const proteinG = Math.min(200, Math.max(160, Math.round(weightLb * 0.8)))
  const waterOz = Math.min(120, Math.max(100, Math.round(weightLb * 0.5)))

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories,
    proteinG,
    waterOz,
    deficitKcal: DEFICIT_KCAL,
    targetWeightLb: profile.targetWeightLb,
    weightLb,
  }
}
