# Pathfinder 2e — Exploration, Resting, Downtime

## Modes of Play
**Encounter** (rounds, actions) · **Exploration** (minutes to hours, activities) · **Downtime** (days). Move between them deliberately; announce when initiative is rolled.

## Exploration Activities
While traveling, the PC picks one (while moving at half speed unless noted):
- **Avoid Notice** — Stealth for initiative; may start hidden/undetected.
- **Defend** — Raise a Shield is already up when combat starts.
- **Detect Magic** — repeatedly cast detect magic.
- **Hustle** — double speed for Con modifier × 10 minutes (minimum 10).
- **Investigate** — secret Recall Knowledge checks about surroundings.
- **Repeat a Spell** — keep casting a cantrip/spell.
- **Scout** — allies get +1 circumstance bonus to initiative.
- **Search** — Seek for hidden doors, hazards, objects (secret checks); must move at half speed or slower.
- **Track / Follow the Expert / Sense Direction / Cover Tracks.**
Initiative skill follows from the activity (Avoid Notice → Stealth; others → usually Perception).

## Travel Speed
| Speed | Feet per minute | Miles per hour | Miles per day (8 h) |
|---|---|---|---|
| 10 ft | 100 | 1 | 8 |
| 15 ft | 150 | 1½ | 12 |
| 20 ft | 200 | 2 | 16 |
| 25 ft | 250 | 2½ | 20 |
| 30 ft | 300 | 3 | 24 |
| 35 ft | 350 | 3½ | 28 |
| 40 ft | 400 | 4 | 32 |
Difficult terrain halves travel; greater difficult terrain cuts it to a third. Exploration activities generally halve speed.

## Light and Senses
- **Bright light:** normal. **Dim light:** creatures without low-light vision or darkvision are concealed to you. **Darkness:** without darkvision, creatures are hidden (you're effectively blinded for vision).
- **Low-light vision:** dim light as bright. **Darkvision:** darkness as bright (black and white).
- **Precise** (usually vision), **imprecise** (usually hearing — can make creatures hidden, not observed), **vague** senses.
- Torch: bright light 20 ft (dim to 40 ft), 1 hour.

## Hazards and Traps
Hazards have a level, Stealth DC (to notice; some require a minimum proficiency to find), and Disable DCs. Searching PCs roll secretly; non-searching PCs get a secret check only if they meet the proficiency requirement. Simple hazards trigger once; complex hazards roll initiative.

## Healing Outside Combat
- **Treat Wounds** (Medicine, trained, requires a healer's toolkit, 10 minutes): choose DC:
  | DC | Proficiency | Bonus healing |
  |---|---|---|
  | 15 | Trained | — |
  | 20 | Expert | +10 |
  | 30 | Master | +30 |
  | 40 | Legendary | +50 |
  Success: 2d8 + bonus HP. Crit success: 4d8 + bonus. Crit failure: the target takes 1d8 damage. The target becomes **immune to Treat Wounds for 1 hour**. A successful Treat Wounds also removes the **wounded** condition. Continual Recovery / Ward Medic feats modify this.
- **Treat Poison / Treat Disease** — Medicine to grant a bonus against the affliction.
- **Afflictions** (poison, disease, curses) progress in stages with saves at intervals — follow the affliction's text exactly.

## Resting and Daily Preparations
- **Full night's rest (8 hours):** regain HP = Con modifier (minimum 1) × level. Fatigued is removed; drained and doomed decrease by 1. Sleeping in armor makes you fatigued (unless the armor allows it).
- **Daily preparations (1 hour after resting):** prepare spells, regain spell slots and Focus Points, refresh daily-use abilities and items, invest up to 10 worn magic items.
- One rest benefit per 24 hours; going without sleep → fatigued.
- Tool: `rest {type:"night"}` (does the HP formula and conditions, refreshes `daily` resources).
- **Refocus** (10 min): regain 1 Focus Point — `rest {type:"refocus"}`.
- Ten minutes also lets you remove wounded **if** at full HP.

## Downtime
- **Earn Income** (trained skill or Lore vs task level DC; payout per day by task level and proficiency).
- **Craft** (needs formula, materials ½ price, 4 days minimum, then optional extra days to reduce cost).
- **Retrain** (a week for a feat or skill increase; a month for class choices).
- **Subsist** (Society/Survival to cover living costs).
- Keep downtime brisk in solo play: summarize, roll once, narrate results.

## Social Encounters
- Attitudes: Helpful, Friendly, Indifferent, Unfriendly, Hostile.
- **Make an Impression** (Diplomacy vs Will DC, 1 minute of conversation): success +1 step, crit +2, crit failure −1 step. **Request** (Diplomacy, DC set by GM, adjusted by attitude). **Coerce** (Intimidation, 1 minute): forces compliance for a while, then the target becomes unfriendly/hostile. **Lie** (Deception vs Perception DC, secret Sense Motive). **Gather Information** (Diplomacy, 2 hours).
- **Influence/Reputation subsystems** (GM Core) are excellent for solo political intrigue — track with clocks.
