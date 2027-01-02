import type { Phase, PhaseId } from './types.ts'

export const PHASES: Record<PhaseId, Phase> = {
  kickstart: {
    id: 'kickstart',
    name: 'Kickstart',
    summary: 'Days 1–7: 10–20 min walks, 5–10 min mobility, protein breakfast. No gym required.',
  },
  foundation: {
    id: 'foundation',
    name: 'Foundation',
    summary: 'Weeks 2–4: walks 25–35 min and 3 short full-body sessions.',
  },
  build: {
    id: 'build',
    name: 'Build',
    summary: 'Months 2–3: zone-2 cardio, beginner strength 3x/week, steps climbing.',
  },
  strength: {
    id: 'strength',
    name: 'Strength',
    summary: 'Months 4–6: 4 lifting days, longer walks or easy jogs.',
  },
  conditioning: {
    id: 'conditioning',
    name: 'Conditioning',
    summary: 'Months 7–9: intervals 1–2x/week, more volume, still recoverable.',
  },
  peak: {
    id: 'peak',
    name: 'Peak',
    summary: 'Months 10–12: longer runs or incline work, heavier lifts.',
  },
  graduation: {
    id: 'graduation',
    name: 'Graduation',
    summary: 'Jan 1, 2028: strong 5K/10K plus strength benchmarks. Stretch goals stay optional.',
  },
}

export function phaseForDay(dayIndex: number, date: string): Phase {
  if (date === '2028-01-01' || dayIndex === 365) return PHASES.graduation
  if (dayIndex <= 7) return PHASES.kickstart
  if (dayIndex <= 28) return PHASES.foundation
  if (dayIndex <= 90) return PHASES.build
  if (dayIndex <= 181) return PHASES.strength
  if (dayIndex <= 272) return PHASES.conditioning
  return PHASES.peak
}
