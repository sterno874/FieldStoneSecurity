import { weekdayIndex } from './dates.ts'
import type { GroceryStop, Place } from './types.ts'

export const PLAN_DEFAULT_PLACES: Place[] = [
  {
    id: 'grocery-default',
    name: 'Grocery store',
    kind: 'grocery',
    neighborhood: 'unspecified',
    notes: 'Fallback shopping place if Greenpoint options are empty.',
    source: 'plan-default',
  },
  {
    id: 'chipotle-default',
    name: 'Chipotle',
    kind: 'eat-out',
    neighborhood: 'unspecified',
    notes: 'Chicken, brown rice, cheese, lettuce, and Tabasco Chipotle sauce. Skip beans, corn salsa, jalapeños, fajita vegetables, and every salsa that lists tomato.',
    source: 'plan-default',
  },
  {
    id: 'sweetgreen-default',
    name: 'Sweetgreen',
    kind: 'eat-out',
    neighborhood: 'unspecified',
    notes: 'Chicken Caesar salad by default. Caesar dressing is the named exception for this order.',
    source: 'plan-default',
  },
  {
    id: 'smoothie-default',
    name: 'Smoothie (home or shop)',
    kind: 'smoothie',
    neighborhood: 'unspecified',
    notes: 'Protein + fruit + milk. No beet smoothies.',
    source: 'plan-default',
  },
  {
    id: 'easy-out-default',
    name: 'Grocery easy-out',
    kind: 'eat-out',
    neighborhood: 'unspecified',
    notes: 'Rotisserie chicken, egg bites, and hard-boiled eggs.',
    source: 'plan-default',
  },
]

/** Greenpoint, Brooklyn options from the local lookup dated 2027-01-01. */
export const GREENPOINT_LOCAL_OPTIONS: Place[] = [
  {
    id: 'key-food',
    name: 'Key Food',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '224 McGuinness Blvd, Brooklyn, NY 11222',
    hours: 'Daily 7:00 AM–10:00 PM',
    notes: 'Everyday full shop: eggs, milk, chicken, rice, potatoes, oats, frozen vegetables.',
    source: 'greenpoint',
  },
  {
    id: 'c-town',
    name: 'C-Town',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '953 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Daily 8:00 AM–9:00 PM',
    notes: 'Manhattan Avenue supermarket. Skip mayo deli salads and ranch.',
    source: 'greenpoint',
  },
  {
    id: 'jubilee',
    name: 'Jubilee Marketplace',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '145 West St, Brooklyn, NY 11222',
    hours: 'Daily 7:00 AM–10:00 PM',
    notes: 'Produce, butcher, seafood, and rotisserie chicken. Read prepared-food labels for mayo, aioli, or tomato.',
    source: 'greenpoint',
  },
  {
    id: 'lincoln-market',
    name: 'Lincoln Market',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '1133 Manhattan Ave, Brooklyn, NY 11222',
    hours: '7:00 AM–11:00 PM',
    notes: 'Late-hours full supermarket for a north Greenpoint top-up.',
    source: 'greenpoint',
  },
  {
    id: 'greenpoint-natural-market',
    name: 'Greenpoint Natural Market',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '1021 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Daily 7:00 AM–11:00 PM',
    notes: 'Organic staples and a juice bar. Recovery smoothie can cover a snack if protein is added.',
    source: 'greenpoint',
  },
  {
    id: 'market-on-kent',
    name: 'Market On Kent',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '921 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Daily 8:00 AM–10:00 PM',
    notes: 'Organic produce and a smaller neighborhood shop.',
    source: 'greenpoint',
  },
  {
    id: 'mr-plum',
    name: 'Mr. Plum',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: '658 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Open 24/7',
    notes: 'Produce and late milk-and-eggs top-up, not the only weekly shop.',
    source: 'greenpoint',
  },
  {
    id: 'mcgolrick-market',
    name: 'Down to Earth market at McGolrick Park',
    kind: 'grocery',
    neighborhood: 'Greenpoint',
    address: 'McGolrick Park, Brooklyn, NY 11222',
    hours: 'Sundays 9:00 AM–2:00 PM',
    notes: 'Sunday produce, eggs, and bread. 2027 season listed from January 3.',
    source: 'greenpoint',
  },
  {
    id: 'trader-joes-williamsburg',
    name: "Trader Joe's Williamsburg",
    kind: 'grocery',
    neighborhood: 'Williamsburg',
    address: '200 Kent Ave, Brooklyn, NY 11249',
    hours: 'Typically 8:00 AM–9:00 PM',
    notes: 'Short trip for eggs, milk, frozen chicken, rice, and oats.',
    source: 'greenpoint',
  },
  {
    id: 'whole-foods-williamsburg',
    name: 'Whole Foods Williamsburg',
    kind: 'grocery',
    neighborhood: 'Williamsburg',
    address: '238 Bedford Ave, Brooklyn, NY 11249',
    hours: 'Mon–Thu and Sat–Sun 8:00 AM–10:00 PM; Friday 9:00 AM–8:00 PM',
    notes: 'Wider organic shop, rotisserie chicken, and hot bar. Skip tomato, beet, chickpea, and mayo trays.',
    source: 'greenpoint',
  },
  {
    id: 'chipotle-greenpoint',
    name: 'Chipotle',
    kind: 'eat-out',
    neighborhood: 'Greenpoint',
    address: '885 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Mon–Wed and Fri–Sun 10:45 AM–11:00 PM; Thursday 10:45 AM–8:00 PM',
    notes: 'Chicken, brown rice, cheese, lettuce, and Tabasco Chipotle sauce. Skip beans, corn salsa, jalapeños, fajita vegetables, and every salsa that lists tomato, including green and red tomatillo salsas.',
    source: 'greenpoint',
  },
  {
    id: 'sweetgreen-greenpoint',
    name: 'Sweetgreen',
    kind: 'eat-out',
    neighborhood: 'Greenpoint',
    address: '723 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Daily 10:30 AM–9:00 PM',
    notes: 'Chicken Caesar salad. Current Greenpoint menu lists Kale Caesar at 545 kcal and 41 g protein. Caesar dressing is the named exception. Current Kale Caesar does not list tomatoes, chickpeas, or beets.',
    source: 'greenpoint',
  },
  {
    id: 'general-green',
    name: 'General Green',
    kind: 'eat-out',
    neighborhood: 'Greenpoint',
    address: '650 Manhattan Ave, Brooklyn, NY 11222',
    hours: 'Daily 11:00 AM–10:00 PM',
    notes: 'Create-your-own warm bowl: grilled chicken, rice, broccoli. Skip signature bowls with salsa, beans, tomato, or roasted pepper chicken.',
    source: 'greenpoint',
  },
  {
    id: 'pure-green',
    name: 'Pure Green',
    kind: 'smoothie',
    neighborhood: 'Greenpoint',
    address: '5 Commercial St, Brooklyn, NY 11222',
    hours: 'Tue–Fri 7:30 AM–8:00 PM; Sat–Mon 8:00 AM–8:00 PM',
    notes: 'Pure Berry Smoothie with whey. Skip beet juices. Pair with eggs if the day needs more protein.',
    source: 'greenpoint',
  },
  {
    id: 'bagel-point',
    name: 'Bagel Point',
    kind: 'smoothie',
    neighborhood: 'Greenpoint',
    address: '699 Manhattan Ave, Brooklyn, NY 11222',
    hours: '6:00 AM–6:00 PM',
    notes: 'The Norman or Bagel Point Protein. Skip Red Juice, which lists beets.',
    source: 'greenpoint',
  },
  {
    id: 'dig-williamsburg',
    name: 'Dig',
    kind: 'eat-out',
    neighborhood: 'Williamsburg',
    address: '166 N 4th St, Brooklyn, NY 11211',
    hours: 'Confirm hours before going',
    notes: 'Build-your-own bowl: herb roasted chicken, brown rice, charred broccoli, sheet-tray carrots. Skip garlic aioli, chickpea salad, beets, Caesar, tomato, and beans.',
    source: 'greenpoint',
  },
  {
    id: 'cava-williamsburg',
    name: 'CAVA',
    kind: 'eat-out',
    neighborhood: 'Williamsburg',
    address: '174 N 4th St, Brooklyn, NY 11211',
    hours: 'Daily 10:30 AM–10:00 PM',
    notes: 'Custom bowl only. Skip the default Chicken + Rice because it includes hummus and tomato.',
    source: 'greenpoint',
  },
  {
    id: 'just-salad-williamsburg',
    name: 'Just Salad',
    kind: 'eat-out',
    neighborhood: 'Williamsburg',
    address: '182 N 4th St, Brooklyn, NY 11211',
    hours: 'Daily 10:30 AM–9:30 PM',
    notes: 'Hot Honey Harvest, or Tokyo Supergreens with chicken. PB Protein smoothie is a published high-protein option.',
    source: 'greenpoint',
  },
]

export function allPlaces(): Place[] {
  return GREENPOINT_LOCAL_OPTIONS.length > 0
    ? [...GREENPOINT_LOCAL_OPTIONS, ...PLAN_DEFAULT_PLACES]
    : PLAN_DEFAULT_PLACES
}

export function placeById(id: string): Place {
  return allPlaces().find((place) => place.id === id) ?? PLAN_DEFAULT_PLACES[0]
}

export function preferredPlace(kind: Place['kind'], fallbackId: string): Place {
  const local = GREENPOINT_LOCAL_OPTIONS.find((place) => place.kind === kind)
  if (local) return local
  return placeById(fallbackId)
}

export function groceryPlace(): Place {
  return placeById(GREENPOINT_LOCAL_OPTIONS.length > 0 ? 'key-food' : 'grocery-default')
}

export function chipotlePlace(): Place {
  return placeById(
    GREENPOINT_LOCAL_OPTIONS.some((place) => place.id === 'chipotle-greenpoint')
      ? 'chipotle-greenpoint'
      : 'chipotle-default',
  )
}

export function sweetgreenPlace(): Place {
  return placeById(
    GREENPOINT_LOCAL_OPTIONS.some((place) => place.id === 'sweetgreen-greenpoint')
      ? 'sweetgreen-greenpoint'
      : 'sweetgreen-default',
  )
}

export function smoothiePlace(): Place {
  return placeById(
    GREENPOINT_LOCAL_OPTIONS.some((place) => place.id === 'pure-green')
      ? 'pure-green'
      : 'smoothie-default',
  )
}

export function digPlace(): Place {
  return placeById(
    GREENPOINT_LOCAL_OPTIONS.some((place) => place.id === 'dig-williamsburg')
      ? 'dig-williamsburg'
      : 'easy-out-default',
  )
}

export function easyOutPlace(): Place {
  return placeById(
    GREENPOINT_LOCAL_OPTIONS.some((place) => place.id === 'jubilee')
      ? 'jubilee'
      : 'easy-out-default',
  )
}

export function shoppingStopsFor(date: string, dayIndex: number): GroceryStop[] {
  if (GREENPOINT_LOCAL_OPTIONS.length === 0) {
    return [{ placeId: 'grocery-default', role: 'Planned shop' }]
  }

  const weekday = weekdayIndex(date)
  if (dayIndex === 1) {
    return [
      { placeId: 'key-food', role: 'Kickoff full shop' },
      { placeId: 'jubilee', role: 'Produce and rotisserie chicken' },
    ]
  }
  if (weekday === 6) {
    return [
      { placeId: 'key-food', role: 'Weekend full shop' },
      { placeId: 'jubilee', role: 'Produce and rotisserie chicken' },
    ]
  }
  if (weekday === 0) {
    return [
      { placeId: 'mcgolrick-market', role: 'Sunday produce, eggs, and bread' },
      { placeId: 'key-food', role: 'Anything the market does not cover' },
    ]
  }
  if (weekday === 3) {
    return [
      { placeId: 'c-town', role: 'Wednesday top-up' },
      { placeId: 'jubilee', role: 'Produce and chicken if needed' },
    ]
  }
  return [{ placeId: 'key-food', role: 'Planned shop' }]
}
