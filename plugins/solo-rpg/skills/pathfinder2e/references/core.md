# Pathfinder 2e — Core Rules

## Checks
Roll d20 + modifier vs DC. Modifier = attribute modifier + proficiency bonus + bonuses − penalties. Use the `check` tool; it applies degrees of success and natural 20/1 correctly.

### Degrees of success
| Result | Degree |
|---|---|
| Total ≥ DC + 10 | Critical success |
| Total ≥ DC | Success |
| Total < DC | Failure |
| Total ≤ DC − 10 | Critical failure |

Then: **natural 20 → one degree better; natural 1 → one degree worse.** (A natural 20 that still falls short by 10+ becomes merely a failure.)

### Proficiency
| Rank | Bonus |
|---|---|
| Untrained | +0 (level is NOT added) |
| Trained | level + 2 |
| Expert | level + 4 |
| Master | level + 6 |
| Legendary | level + 8 |

### Bonuses and penalties
Three types: **circumstance**, **item**, **status**. Only the single highest bonus of each type applies, and only the single worst penalty of each type. **Untyped penalties** (e.g. multiple attack penalty, range increments) all stack. Untyped bonuses are rare.

### Attribute modifiers
- **Remaster:** characters have attribute modifiers directly (Str, Dex, Con, Int, Wis, Cha), typically −1 to +4 at level 1 (max +4 at creation).
- **Legacy:** ability scores; modifier = floor((score − 10) ÷ 2).

## DCs
**Simple DCs** (by proficiency needed): untrained 10 · trained 15 · expert 20 · master 30 · legendary 40.

**Level-based DCs** (for a task or creature of a given level, e.g. Recall Knowledge about a creature):
| Lvl | DC | Lvl | DC | Lvl | DC |
|---|---|---|---|---|---|
| 0 | 14 | 9 | 26 | 18 | 38 |
| 1 | 15 | 10 | 27 | 19 | 39 |
| 2 | 16 | 11 | 28 | 20 | 40 |
| 3 | 18 | 12 | 30 | 21 | 42 |
| 4 | 19 | 13 | 31 | 22 | 44 |
| 5 | 20 | 14 | 32 | 23 | 46 |
| 6 | 22 | 15 | 34 | 24 | 48 |
| 7 | 23 | 16 | 35 | 25 | 50 |
| 8 | 24 | 17 | 36 | | |

**Difficulty adjustments:** incredibly easy −10 · very easy −5 · easy −2 · hard +2 · very hard +5 · incredibly hard +10. (Uncommon creature/topic: hard; rare: very hard; unique: incredibly hard.)

Common derived DCs: **AC** (10 + Dex (capped by armor) + proficiency + item). **Saving throw DC / Perception DC / skill DC** = 10 + that modifier (e.g. Will DC = 10 + Will modifier). **Class DC** = 10 + key attribute + proficiency. **Spell DC** = 10 + spellcasting attribute + proficiency.

## Fortune and misfortune
Fortune: roll twice, take the higher (`mode: advantage`). Misfortune: roll twice, take the lower (`mode: disadvantage`). You can't apply more than one of each to a roll; if both apply, they cancel and you roll normally. A Hero Point reroll is a fortune effect.

## Hero Points
- Each PC starts each session with **1 Hero Point** (`session start` sets it); maximum **3**. Award extras for heroism or great play (typically about 1 per hour of play).
- **Spend 1:** reroll a check you just made and use the second result (fortune effect).
- **Spend all (minimum 1), when dying** (at the start of your turn or when your dying value would increase): lose the dying condition and stabilize at 0 HP; you don't gain or increase wounded from this.
- Track as resource `hero_points {current, max: 3, reset: "session"}`.

## Secret Checks
The GM rolls some checks secretly so the player doesn't know whether a bad result is truthful: Recall Knowledge, Sense Motive, Seek (for hidden things), Sense Direction, Identify Magic, Decipher Writing, and Stealth checks when the PC doesn't know who's watching. Use `check` with `secret: true` and narrate only what the character believes. On a critical failure of Recall Knowledge, give false information.

## Rounding
Round down unless told otherwise (including when halving damage). A successful Strike always deals at least 1 damage even after penalties.

## Remaster vs Legacy at a Glance (apply only the active variant)
| Topic | Legacy | Remaster |
|---|---|---|
| Attributes | Ability scores (10, +2 per boost) | Attribute modifiers (+1 per boost) |
| AC debuff | Flat-footed | Off-guard |
| Reaction | Attack of Opportunity | Reactive Strike |
| Spells | Spell levels, schools, components | Spell ranks, traits (concentrate, manipulate) |
| Morality | Alignment, alignment damage | Sanctification, holy/unholy traits |
| Some classes | Alchemist, Champion etc. in CRB/APG | Revised in Player Core 2 |
| Ancestries | Half-elf, half-orc heritages | Aiuvarin, dromaar versatile heritages |
