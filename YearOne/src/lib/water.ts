export const RED_SOLO_CUP_OZ = 16

export function redSoloCupCount(oz: number): number {
  return oz / RED_SOLO_CUP_OZ
}

export function formatRedSoloCups(oz: number): string {
  const cups = redSoloCupCount(oz)
  const nearestHalf = Math.round(cups * 2) / 2
  const whole = Math.floor(nearestHalf)
  const label = nearestHalf - whole === 0.5 ? `${whole}½` : `${whole}`
  return `about ${label} red Solo cups`
}

export function formatWaterGoal(oz: number): string {
  return `${oz} oz · ${formatRedSoloCups(oz)}`
}
