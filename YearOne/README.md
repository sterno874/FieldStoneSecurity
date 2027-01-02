# Year One

365-day health plan app. Vite + React + TypeScript. Progress is saved to the app database when published. The UI labels a local fallback only when that published database is not available.

## Install and run

```bash
cd /agent/YearOne
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://127.0.0.1:5173`). The app uses hash routes:

- `#/onboarding` — age, starting weight, target weight, clothes baseline, locked food filters
- `#/today` — today’s plan, meal swaps, home/gym swap, per-date WFH mark, shopping and exercise checklists, and a chat that can log the day or answer plan questions
- `#/year` — 52-week calendar
- `#/day/2027-01-02` — any plan date
- `#/week` — weekend and Wednesday shopping days, Greenpoint stores, grocery checklists covering the next 2-4 days, eat-out spend
- `#/progress` — dashboards for weight, waist, weekly completion, streak, and clothes fit
- `#/kit` — starter spend list

## Other scripts

```bash
npm run build
npm run preview
npm run lint
npm test
```

## Persistence

The browser still keeps `year-one:app` as a cache. The server stores the same progress in Postgres when published, or in local PGlite during development. If the published database is not available, the UI labels the local fallback. When the published database is available, no storage banner is shown.

Today chat writes meals, check-offs, water, workout, notes, and the raw chat log through that same saved state. Shopping-list items and each warm-up, exercise, and cool-down are checklists: check or uncheck them, and the marks stay with that shopping trip or date after reload. A checked grocery item stays on the list as purchased. Speech uses the browser Speech Recognition API when it exists. On iPhone, type or use keyboard dictation if in-page speech is unavailable.

## Plan engine

The generator lives in `src/engine/`. Grocery shops fall on Saturday and Wednesday so each trip covers the next 2-4 days of meals. Chipotle at 885 Manhattan Ave: chicken, brown rice, cheese, lettuce, and Tabasco Chipotle sauce. Skip beans, corn salsa, jalapeños, fajita vegetables, and every salsa that lists tomato, including green and red tomatillo salsas. Sweetgreen at 723 Manhattan Ave defaults to the Chicken Caesar salad. Planned cook meals skip Greek yogurt, canned tuna, zucchini, and squash.
