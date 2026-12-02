# D&D 5e — Advancement

## Experience Points
| Level | XP | PB | | Level | XP | PB |
|---|---|---|---|---|---|---|
| 1 | 0 | +2 | | 11 | 85,000 | +4 |
| 2 | 300 | +2 | | 12 | 100,000 | +4 |
| 3 | 900 | +2 | | 13 | 120,000 | +5 |
| 4 | 2,700 | +2 | | 14 | 140,000 | +5 |
| 5 | 6,500 | +3 | | 15 | 165,000 | +5 |
| 6 | 14,000 | +3 | | 16 | 195,000 | +5 |
| 7 | 23,000 | +3 | | 17 | 225,000 | +6 |
| 8 | 34,000 | +3 | | 18 | 265,000 | +6 |
| 9 | 48,000 | +4 | | 19 | 305,000 | +6 |
| 10 | 64,000 | +4 | | 20 | 355,000 | +6 |

XP comes from defeating (or otherwise overcoming) monsters — sum their XP (see encounters). In solo play the PC gets all of it. **Milestone leveling** (level up at story beats) is a fine alternative; decide at setup and record in house-rules.md. A sensible solo milestone pace: level 2 after the first session or two, level 3 soon after, then roughly every 2–3 sessions.

`character_adjust {op:"xp"}` reports when a level-up is available.

## Level-Up Procedure
1. **Choose the class** to advance (multiclassing is optional; see below).
2. **Hit points:** roll the class Hit Die (`roll`) or take the fixed value (d6 4, d8 5, d10 6, d12 7), add Con modifier (minimum +1 total). Increase max HP and current HP by that amount (`character_adjust set_hp`).
3. **Hit Dice:** +1 max (and current).
4. **Proficiency bonus** increases at 5, 9, 13, 17 — update every save, skill, attack, and spell DC that uses it.
5. **Class features** for the new level (class table).
6. **Subclass:** 2024 — every class chooses at level 3. 2014 — Cleric, Sorcerer, Warlock at 1; Druid, Wizard at 2; others at 3.
7. **Ability Score Improvement / feat:** at class levels 4, 8, 12, 16 (+ Fighter 6 and 14, Rogue 10); 2014 also 19 for all; 2024 level 19 grants an **Epic Boon** feat. ASI = +2 to one score or +1 to two (max 20). A Con increase raises max HP by 1 per character level retroactively.
8. **Spells:** new slots (table), new cantrips/spells known or prepared, possibly new spell levels.
9. **Cantrip damage** steps up at character levels 5, 11, 17.
10. Recompute derived numbers and save with `character_set`. Log a milestone.

## Multiclassing
Prerequisite: 13 in the primary ability of both your current class(es) and the new class.
| Class | Requirement |
|---|---|
| Barbarian | Str 13 |
| Bard | Cha 13 |
| Cleric | Wis 13 |
| Druid | Wis 13 |
| Fighter | Str 13 or Dex 13 |
| Monk | Dex 13 and Wis 13 |
| Paladin | Str 13 and Cha 13 |
| Ranger | Dex 13 and Wis 13 |
| Rogue | Dex 13 |
| Sorcerer | Cha 13 |
| Warlock | Cha 13 |
| Wizard | Int 13 |

You gain only some proficiencies from the new class (per its multiclass rules), not its saving throws. Proficiency bonus uses total character level. Extra Attack from multiple classes doesn't stack. Unarmored Defense from two classes doesn't stack. Spell slots: see magic topic.
