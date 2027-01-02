import type { PhaseId, PlannedWorkout, WorkoutKind, WorkoutMove, WorkoutVersion } from './types.ts'

function version(
  setting: 'home' | 'gym',
  title: string,
  durationMin: number,
  intent: string,
  moves: WorkoutMove[],
  notes: string[] = [],
): WorkoutVersion {
  return {
    setting,
    title,
    durationMin,
    intent,
    warmup: ['Easy march for 2–3 minutes', 'Shoulder rolls, hip circles, and ankle rocks'],
    moves,
    cooldown: ['Slow walk or march for 2 minutes', 'Easy breathing'],
    notes,
  }
}

function pair(
  kind: WorkoutKind,
  intensity: PlannedWorkout['intensity'],
  home: WorkoutVersion,
  gym: WorkoutVersion,
): PlannedWorkout {
  return { kind, intensity, home, gym }
}

const SAFETY = [
  'No current injuries. Keep knees tracking over the toes and stop if the knee or back complains.',
  'Glutes and hamstrings are the focus for knee stability and the lower back.',
  'Keep both feet on the ground. No high-impact defaults.',
  'Missed days do not reset the year.',
]

const HOME_AFTER_WORK =
  'Home version: doable after you are home by 6, on a work-from-home day, or on a weekend.'
const GYM_BY_WORK =
  'Gym version: the gym is by work, so this is the practical weekday default on office days.'

function scheduleNotes(extra: string[] = []): string[] {
  return [...SAFETY, HOME_AFTER_WORK, GYM_BY_WORK, ...extra]
}

function walkMobility(dayIndex: number): PlannedWorkout {
  const walkMin = 10 + (dayIndex % 3) * 5
  const mobilityMin = 5 + (dayIndex % 2) * 5
  const intent = 'Easy win: short walk, mobility, and a few glute bridges. No gym required.'
  return pair(
    'walk',
    'easy',
    version(
      'home',
      `${walkMin}-minute neighborhood walk + glute bridges`,
      Math.min(30, walkMin + mobilityMin + 5),
      intent,
      [
        { name: 'Walk', detail: `${walkMin} minutes at a conversational pace` },
        { name: 'Mobility', detail: `${mobilityMin} minutes: cat-cow, hip openers, ankle rocks` },
        { name: 'Glute bridge', detail: '2 x 8, pause at the top, no bouncing' },
      ],
      scheduleNotes(),
    ),
    version(
      'gym',
      `${walkMin}-minute treadmill walk + glute bridges`,
      Math.min(30, walkMin + mobilityMin + 5),
      intent,
      [
        { name: 'Treadmill walk', detail: `${walkMin} minutes, flat or 1% incline, conversational pace` },
        { name: 'Mobility', detail: `${mobilityMin} minutes on a mat: cat-cow, hip openers, ankle rocks` },
        { name: 'Glute bridge', detail: '2 x 8, pause at the top, no bouncing' },
      ],
      scheduleNotes(['Gym is optional this week.']),
    ),
  )
}

function foundationWalk(minutes: number): PlannedWorkout {
  const intent = 'Build the walking habit. Keep it conversational and knee-friendly.'
  return pair(
    'walk',
    'easy',
    version('home', `${minutes}-minute walk + bridges`, minutes + 5, intent, [
      { name: 'Walk', detail: `${minutes} minutes outside or marching indoors` },
      { name: 'Glute bridge', detail: '2 x 10' },
    ], scheduleNotes()),
    version('gym', `${minutes}-minute incline walk + bridges`, minutes + 5, intent, [
      { name: 'Treadmill walk', detail: `${minutes} minutes, 2–3% incline, conversational pace` },
      { name: 'Glute bridge', detail: '2 x 10' },
    ], scheduleNotes()),
  )
}

function foundationStrength(): PlannedWorkout {
  const intent = 'Short knee-friendly strength. Sit-to-stands, hinges, and bridges. Leave a couple of reps in the tank.'
  return pair(
    'strength',
    'moderate',
    version('home', '20-minute knee-friendly home circuit', 20, intent, [
      { name: 'Sit-to-stand', detail: '3 x 8, controlled, sit all the way down' },
      { name: 'Step-back', detail: '2 x 6 per side, short step, knee tracks over the toes' },
      { name: 'Glute bridge', detail: '3 x 10' },
      { name: 'Hip hinge with backpack', detail: '3 x 8, soft knees, push the hips back' },
      { name: 'Dead bug', detail: '2 x 6 per side' },
    ], scheduleNotes()),
    version('gym', '20-minute knee-friendly gym circuit', 20, intent, [
      { name: 'Sit-to-stand or box squat', detail: '3 x 8 to a comfortable depth' },
      { name: 'Step-back or reverse lunge', detail: '2 x 6 per side, controlled' },
      { name: 'Glute bridge or hip thrust', detail: '3 x 10' },
      { name: 'Dumbbell Romanian deadlift', detail: '3 x 8, light to moderate' },
      { name: 'Plank', detail: '2 x 20 seconds' },
    ], scheduleNotes()),
  )
}

function restOrEasyWalk(): PlannedWorkout {
  const intent = 'Real rest, or an easy walk if you want to move.'
  return pair(
    'rest',
    'easy',
    version('home', 'Rest or easy walk', 15, intent, [
      { name: 'Rest', detail: 'Take the day off, or walk 10–15 minutes if you feel good' },
    ], scheduleNotes()),
    version('gym', 'Rest or easy gym walk', 15, intent, [
      { name: 'Rest', detail: 'Skip the gym, or walk 10–15 minutes on a treadmill' },
    ], scheduleNotes()),
  )
}

function zone2(minutes: number): PlannedWorkout {
  const intent = 'Zone-2 cardio: you can talk in short sentences. Walking or bike, no pounding.'
  return pair(
    'zone2',
    'moderate',
    version('home', `${minutes}-minute zone-2 walk`, minutes, intent, [
      { name: 'Brisk walk', detail: `${minutes} minutes, nasal or conversational breathing` },
      { name: 'Glute bridge', detail: '2 x 10 after the walk' },
    ], scheduleNotes()),
    version('gym', `${minutes}-minute zone-2 bike or incline walk`, minutes, intent, [
      { name: 'Bike or incline treadmill', detail: `${minutes} minutes at a steady zone-2 effort` },
      { name: 'Glute bridge', detail: '2 x 10 after the cardio' },
    ], scheduleNotes()),
  )
}

function beginnerStrength(label: string): PlannedWorkout {
  const intent = 'Beginner knee-friendly strength. Same intent at home or in the gym.'
  return pair(
    'strength',
    'moderate',
    version('home', `${label} home strength`, 30, intent, [
      { name: 'Sit-to-stand or controlled squat', detail: '3 x 8' },
      { name: 'Step-back', detail: '3 x 6 per side' },
      { name: 'Romanian deadlift with backpack', detail: '3 x 8' },
      { name: 'Glute bridge', detail: '3 x 12' },
      { name: 'Farmer carry', detail: '3 x 30 seconds' },
    ], scheduleNotes()),
    version('gym', `${label} gym strength`, 35, intent, [
      { name: 'Goblet squat or sit-to-stand', detail: '3 x 8, controlled depth' },
      { name: 'Step-back or reverse lunge', detail: '3 x 6 per side' },
      { name: 'Romanian deadlift', detail: '3 x 8' },
      { name: 'Hip thrust or glute bridge', detail: '3 x 10' },
      { name: 'Farmer carry', detail: '3 x 30 seconds' },
    ], scheduleNotes()),
  )
}

function liftingDay(focus: string, heavy: boolean): PlannedWorkout {
  const intent = heavy
    ? 'Heavier knee-friendly strength. Keep 1–2 reps in reserve. Keep both feet on the ground.'
    : 'Lifting day. Controlled reps, full range you can own, glutes and hamstrings first.'
  const reps = heavy ? '4 x 5' : '3 x 8'
  return pair(
    'strength',
    heavy ? 'hard' : 'moderate',
    version('home', `${focus} home lift`, heavy ? 40 : 35, intent, [
      { name: 'Controlled squat or sit-to-stand', detail: reps },
      { name: 'Hip hinge / backpack Romanian deadlift', detail: reps },
      { name: 'Step-back', detail: '3 x 6 per side' },
      { name: 'Glute bridge or single-leg bridge', detail: '3 x 10' },
      { name: 'Carry or dead bug', detail: '3 rounds' },
    ], scheduleNotes()),
    version('gym', `${focus} gym lift`, heavy ? 45 : 40, intent, [
      { name: 'Goblet squat or leg press', detail: `${reps}, controlled, knees track forward` },
      { name: 'Romanian deadlift', detail: reps },
      { name: 'Step-back or reverse lunge', detail: '3 x 6 per side' },
      { name: 'Hip thrust', detail: '3 x 8' },
      { name: 'Loaded carry', detail: '3 x 40 seconds' },
    ], scheduleNotes()),
  )
}

function easyWalk(minutes: number): PlannedWorkout {
  const intent = 'Longer walk. Keep it recoverable and knee-friendly.'
  return pair(
    'walk',
    'easy',
    version('home', `${minutes}-minute walk`, minutes, intent, [
      { name: 'Walk', detail: `${minutes} minutes. Stay at a walk.` },
      { name: 'Glute bridge', detail: '2 x 12 after the walk' },
    ], scheduleNotes()),
    version('gym', `${minutes}-minute incline walk or bike`, minutes, intent, [
      { name: 'Incline walk or bike', detail: `${minutes} minutes, conversational effort` },
      { name: 'Glute bridge', detail: '2 x 12 after the cardio' },
    ], scheduleNotes()),
  )
}

function intervals(): PlannedWorkout {
  const intent = 'Short brisk intervals with full easy recoveries. Walk or bike, both feet on the ground.'
  return pair(
    'intervals',
    'hard',
    version('home', 'Brisk walk intervals', 28, intent, [
      { name: 'Warm-up walk', detail: '8 minutes' },
      { name: 'Intervals', detail: '6 x 1 minute brisk walk, 2 minutes easy walk' },
      { name: 'Cool-down walk', detail: '5 minutes' },
    ], scheduleNotes()),
    version('gym', 'Bike or incline walk intervals', 28, intent, [
      { name: 'Warm-up', detail: '8 minutes easy' },
      { name: 'Intervals', detail: '6 x 1 minute harder bike or incline walk, 2 minutes easy' },
      { name: 'Cool-down', detail: '5 minutes easy' },
    ], scheduleNotes()),
  )
}

function peakWalk(minutes: number): PlannedWorkout {
  const intent = 'Longer incline walk or bike. Stay aerobic and knee-friendly.'
  return pair(
    'zone2',
    'moderate',
    version('home', `${minutes}-minute brisk or hill walk`, minutes, intent, [
      { name: 'Brisk or hill walk', detail: `${minutes} minutes. Walk hills as the default.` },
    ], scheduleNotes()),
    version('gym', `${minutes}-minute incline treadmill`, minutes, intent, [
      { name: 'Incline treadmill', detail: `${minutes} minutes at 4–8% incline, steady walking effort` },
    ], scheduleNotes()),
  )
}

function graduation(): PlannedWorkout {
  const intent = 'Graduation challenge: strong walk plus strength benchmarks. A faster pace stays optional.'
  return pair(
    'graduation',
    'hard',
    version('home', 'Graduation walk + strength checks', 50, intent, [
      { name: 'Brisk 5K walk', detail: 'Walk a strong 5K. Stay at a walk unless the knees and back feel solid and you choose otherwise.' },
      { name: 'Sit-to-stand', detail: 'Max in 60 seconds, controlled' },
      { name: 'Glute bridge', detail: 'Max clean reps, stop before form breaks' },
      { name: 'Hip hinge', detail: 'Benchmark set of 8 with a backpack' },
    ], scheduleNotes(['A longer effort or heavier lifts are optional stretch goals.'])),
    version('gym', 'Graduation incline walk + lifts', 55, intent, [
      { name: 'Incline treadmill 5K', detail: 'Strong walking effort; a faster pace only if recovered and joints feel good' },
      { name: 'Goblet squat or sit-to-stand', detail: 'Benchmark set of 8 with a solid load' },
      { name: 'Romanian deadlift', detail: 'Benchmark set of 8' },
      { name: 'Farmer carry', detail: '40–60 seconds' },
    ], scheduleNotes(['A longer effort or heavier lifts are optional stretch goals.'])),
  )
}

export function workoutForDay(phaseId: PhaseId, dayIndex: number, weekday: string): PlannedWorkout {
  if (phaseId === 'graduation') return graduation()
  if (phaseId === 'kickstart') return walkMobility(dayIndex)

  const dayInWeek = ((dayIndex - 1) % 7) + 1

  if (phaseId === 'foundation') {
    if (dayInWeek === 2 || dayInWeek === 4 || dayInWeek === 6) return foundationStrength()
    if (dayInWeek === 7) return restOrEasyWalk()
    const minutes = 25 + ((dayIndex + dayInWeek) % 3) * 5
    return foundationWalk(minutes)
  }

  if (phaseId === 'build') {
    if (dayInWeek === 2 || dayInWeek === 4 || dayInWeek === 6) return beginnerStrength(weekday)
    if (dayInWeek === 7) return restOrEasyWalk()
    return zone2(30 + (dayIndex % 3) * 5)
  }

  if (phaseId === 'strength') {
    if (dayInWeek === 1 || dayInWeek === 3 || dayInWeek === 5 || dayInWeek === 6) {
      return liftingDay(weekday, false)
    }
    if (dayInWeek === 7) return restOrEasyWalk()
    return easyWalk(35 + (dayIndex % 3) * 5)
  }

  if (phaseId === 'conditioning') {
    if (dayInWeek === 2 || dayInWeek === 5) return intervals()
    if (dayInWeek === 7) return restOrEasyWalk()
    if (dayInWeek === 1 || dayInWeek === 3 || dayInWeek === 6) return liftingDay(weekday, false)
    return zone2(40)
  }

  if (dayInWeek === 1 || dayInWeek === 3 || dayInWeek === 5 || dayInWeek === 6) {
    return liftingDay(weekday, true)
  }
  if (dayInWeek === 7) return restOrEasyWalk()
  return peakWalk(40 + (dayIndex % 3) * 5)
}
