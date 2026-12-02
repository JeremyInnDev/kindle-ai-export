# D&D 5e — Encounters and Solo Play

## XP by Challenge Rating
| CR | XP | CR | XP | CR | XP |
|---|---|---|---|---|---|
| 0 | 0 or 10 | 7 | 2,900 | 15 | 13,000 |
| 1/8 | 25 | 8 | 3,900 | 16 | 15,000 |
| 1/4 | 50 | 9 | 5,000 | 17 | 18,000 |
| 1/2 | 100 | 10 | 5,900 | 18 | 20,000 |
| 1 | 200 | 11 | 7,200 | 19 | 22,000 |
| 2 | 450 | 12 | 8,400 | 20 | 25,000 |
| 3 | 700 | 13 | 10,000 | 21 | 33,000 |
| 4 | 1,100 | 14 | 11,500 | 22 | 41,000 |
| 5 | 1,800 | | | 23 | 50,000 |
| 6 | 2,300 | | | 24 | 62,000 |

## 2014 Encounter Budget (per character)
| Level | Easy | Medium | Hard | Deadly |
|---|---|---|---|---|
| 1 | 25 | 50 | 75 | 100 |
| 2 | 50 | 100 | 150 | 200 |
| 3 | 75 | 150 | 225 | 400 |
| 4 | 125 | 250 | 375 | 500 |
| 5 | 250 | 500 | 750 | 1,100 |
| 6 | 300 | 600 | 900 | 1,400 |
| 7 | 350 | 750 | 1,100 | 1,700 |
| 8 | 450 | 900 | 1,400 | 2,100 |
| 9 | 550 | 1,100 | 1,600 | 2,400 |
| 10 | 600 | 1,200 | 1,900 | 2,800 |
| 11 | 800 | 1,600 | 2,400 | 3,600 |
| 12 | 1,000 | 2,000 | 3,000 | 4,500 |
| 13 | 1,100 | 2,200 | 3,400 | 5,100 |
| 14 | 1,250 | 2,500 | 3,800 | 5,700 |
| 15 | 1,400 | 2,800 | 4,300 | 6,400 |
| 16 | 1,600 | 3,200 | 4,800 | 7,200 |
| 17 | 2,000 | 3,900 | 5,900 | 8,800 |
| 18 | 2,100 | 4,200 | 6,300 | 9,500 |
| 19 | 2,400 | 4,900 | 7,300 | 10,900 |
| 20 | 2,800 | 5,700 | 8,500 | 12,700 |

**2014 multipliers** (apply to total monster XP for difficulty only, not for awarding XP): 1 monster ×1, 2 ×1.5, 3–6 ×2, 7–10 ×2.5, 11–14 ×3, 15+ ×4. **For a party of fewer than three, use the next higher multiplier** (a single monster ×1.5, two ×2, …). This matters a lot for a solo PC.

## 2024 Encounter Budget (per character)
| Level | Low | Moderate | High |
|---|---|---|---|
| 1 | 50 | 75 | 100 |
| 2 | 100 | 150 | 200 |
| 3 | 150 | 225 | 400 |
| 4 | 250 | 375 | 500 |
| 5 | 500 | 750 | 1,100 |
| 6 | 600 | 1,000 | 1,400 |
| 7 | 750 | 1,300 | 1,700 |
| 8 | 1,000 | 1,700 | 2,100 |
| 9 | 1,300 | 2,000 | 2,600 |
| 10 | 1,600 | 2,300 | 3,100 |

2024 uses no group multiplier; spend the budget on monsters' XP directly. Avoid monsters with CR above the party level for low-level parties.

## Solo Encounter Guidance (important)
Budgets assume a party; a lone PC has one turn per round, one pool of HP, and no one to revive them. Action economy makes multiple enemies far deadlier than their XP suggests.
- **Default target:** 2014 Easy-to-Medium (with the solo multiplier) / 2024 Low. Use "Hard"/"High" only for climactic fights with an escape route or ally.
- **Prefer one stronger foe or two weaker foes** over hordes. Minions that die in one hit are fine.
- **Avoid save-or-lose effects** (paralysis, sleep, charm-into-attacking) unless telegraphed; one failed save can end a solo game.
- **Telegraph danger** and let the player retreat, negotiate, sneak, or trick. Not every encounter is a fight.
- **Morale:** enemies flee or surrender at half HP or when their leader falls (roll a Wis save DC 10 or use the oracle).
- **Start at level 2 or 3** if the player wants combat-heavy play; level 1 characters are very fragile alone.

## Optional Solo Rules (offer at setup; record chosen ones in house-rules.md and campaign preferences.solo_options)
1. **Companion** — an NPC ally (built as a simple stat block or a second, simplified character) controlled by the GM, or by the player in combat. The single most effective fix.
2. **Heroic resilience** — the PC adds their proficiency bonus to their HP maximum at each level (or doubles their level-1 HP).
3. **Second chance** — once per long rest, when the PC fails a save or is hit by an attack, they can reroll (or force a reroll) — like a free Heroic Inspiration.
4. **Fast recovery** — a Short Rest takes 10 minutes, and the PC regains one extra Hit Die on each Short Rest.
5. **Defy death** — the first time each Long Rest the PC would drop to 0 HP, they drop to 1 HP instead.
6. **Bonus action boost** — the PC can take a Dash, Disengage, or Help as a bonus action once per round (sidekick-style mobility).
These are house rules, not RAW; never apply them silently.

## Running the Opposition
- Use real stat blocks when available (SRD monsters or the player's books). If improvising, build from a similar SRD monster and tweak.
- Have enemies fight intelligently but in character: animals flee when hurt, guards call for help, fanatics fight to the death.
- Roll hidden information (enemy Stealth, Insight vs. deception) with `secret: true` when the player shouldn't see the number.

## Treasure and Rewards
Hand out treasure that matters to the story: coin for downtime, consumables (potions, scrolls) for solo survivability, and the occasional permanent item around levels 3–5 and every few levels after. Record with `character_adjust item_add` / `currency`.
