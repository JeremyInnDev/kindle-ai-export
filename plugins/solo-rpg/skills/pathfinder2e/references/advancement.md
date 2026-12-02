# Pathfinder 2e — Advancement

## Experience
- **1,000 XP per level**; on leveling up, subtract 1,000 and keep the remainder. `character_adjust {op:"xp"}` reports when a level-up is available.
- **Creature XP by level relative to the party:** −4: 10 · −3: 15 · −2: 20 · −1: 30 · same: 40 · +1: 60 · +2: 80 · +3: 120 · +4: 160.
- **Hazards:** simple hazards are worth 1/5 of a creature of the same relative level; complex hazards as a creature.
- **Accomplishments:** minor 10 XP · moderate 30 XP · major 80 XP (e.g. solving a mystery, winning over a faction, completing a quest stage).
- Paizo's XP awards assume a 4-PC party; **for a solo PC, award the XP of the encounter as built with the solo budget (see encounters) scaled so a level takes roughly 3–4 moderate encounters plus accomplishments.** Simplest: use **milestone leveling** (level up at story beats) — decide at setup and record in house-rules.md.

## What You Gain Each Level (most classes; check the class table)
| Level | Gains |
|---|---|
| 1 | Ancestry feat, background skill feat, class features, class feat (most classes) |
| 2 | Class feat, skill feat |
| 3 | General feat, skill increase |
| 4 | Class feat, skill feat |
| 5 | Attribute boosts (4), ancestry feat, skill increase |
| 6 | Class feat, skill feat |
| 7 | General feat, skill increase |
| 8 | Class feat, skill feat |
| 9 | Ancestry feat, skill increase |
| 10 | Attribute boosts (4), class feat, skill feat |
| 11 | General feat, skill increase |
| 12 | Class feat, skill feat |
| 13 | Ancestry feat, skill increase |
| 14 | Class feat, skill feat |
| 15 | Attribute boosts (4), general feat, skill increase |
| 16 | Class feat, skill feat |
| 17 | Ancestry feat, skill increase |
| 18 | Class feat, skill feat |
| 19 | General feat, skill increase |
| 20 | Attribute boosts (4), class feat, skill feat |
Rogues get a skill feat and skill increase every level (from 2); Investigators get extra skill increases; some classes get class feats at 1. Class features (weapon/armor/save proficiency increases, spell ranks) come from the class table.

## Level-Up Procedure
1. **HP:** + class HP + Con modifier.
2. **Proficiency bonuses** rise automatically by 1 (level is part of every trained+ proficiency): update AC, Perception, saves, attacks, class DC, spell DC/attack, and trained skills.
3. **Class features** for the new level (including proficiency rank increases).
4. **Feats and increases** per the table above.
5. **Skill increases:** trained → expert (any level), expert → master (level 7+), master → legendary (level 15+).
6. **Attribute boosts (5/10/15/20):** four boosts to four different attributes. Remaster: +1 each, but if the modifier is already **+4 or higher**, the boost is **partial** — it takes two boosts to that attribute (across boost levels) to gain +1. Legacy: +2 each, or +1 if the score is already 18+.
7. **Spellcasters:** new slots/ranks, new spells for repertoire/spellbook, cantrip and focus spell heightening (half level rounded up).
8. If Con increased, HP increases by level (retroactively).
9. Save with `character_set`, log a milestone, and (XP mode) subtract 1,000 XP via `character_adjust {op:"set", path:"xp", value:N}`.

## Variant Rules Worth Considering for Solo Play
- **Free Archetype** — a free archetype feat at every even level. More versatility for a lone hero.
- **Dual-Class** — the PC has two full classes (recommended by Paizo for very small groups). Powerful; pair with standard encounter budgets for a solo PC only cautiously.
- **Automatic Bonus Progression** — removes the dependence on magic item runes; simplifies loot.
Record any adopted variant in house-rules.md.
