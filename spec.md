# Carbon Footprint Tracker for Students

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- Dashboard showing total CO2 emissions (daily/weekly/monthly)
- Activity logger with categories: Transport (bus, car, bike, walk, flight), Food (meat, vegetarian, vegan meals), Energy (electricity, heating), Shopping (clothes, electronics, other)
- Each activity entry stores: category, subcategory, amount/quantity, date, calculated CO2 kg
- CO2 calculation logic per activity type using standard emission factors
- Progress chart showing emissions over time
- Eco tips section with student-specific advice
- Leaderboard / personal goals (set a monthly CO2 target)
- Sample seed data for demo purposes

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: Store activities with category, subcategory, quantity, date, co2kg. CRUD for activities. Get summary stats (total by category, by date range). Store user goal.
2. Frontend: Dashboard with summary cards and line chart. Add activity form with dynamic fields per category. Activity history list. Eco tips section. Goal setting.
