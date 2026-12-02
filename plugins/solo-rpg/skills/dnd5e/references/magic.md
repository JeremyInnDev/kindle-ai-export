# D&D 5e — Spellcasting

## Basics
- **Spell save DC** = 8 + proficiency bonus + spellcasting ability modifier.
- **Spell attack modifier** = proficiency bonus + spellcasting ability modifier.
- Spellcasting abilities: Int (Wizard; 2014 Eldritch Knight/Arcane Trickster), Wis (Cleric, Druid, Ranger, Monk features), Cha (Bard, Paladin, Sorcerer, Warlock).
- **Cantrips** cost no slot and scale with *character* level (not class level) at levels 5, 11, and 17.
- **Spell slots**: casting a leveled spell expends a slot of the spell's level or higher. Casting with a higher slot ("upcasting") applies the spell's higher-level effect. Track slots as resources `slot_1` … `slot_9` with `reset: "long"` (Warlock Pact slots: `pact_slots` with `reset: "short"`). Spend with `character_adjust {op:"resource", name:"slot_3", delta:-1}` — it refuses if none are left.

## Casting Rules
- **Casting time:** action (2024: Magic action), bonus action, reaction, or longer. Spells longer than one action require concentration-like attention for the full time.
- **2014 bonus action rule:** if you cast a spell with a casting time of a bonus action on your turn, you can't cast another spell during that turn except a cantrip with a casting time of 1 action.
- **2024 one-slot rule:** you can expend only one spell slot to cast a spell per turn. (Cantrips, rituals, and slotless casts don't count.)
- **Components:** Verbal (must be able to speak), Somatic (a free hand — the hand holding a focus or the material components counts), Material. A component pouch or spellcasting focus replaces materials that have no listed cost; materials with a cost must actually be possessed, and are consumed only if the spell says so.
- **Range, targets, areas:** a target must be in range and (usually) in clear line of sight. Area spells affect everything in the area unless they say otherwise.
- **Rituals:** a spell with the ritual tag can be cast without a slot by adding 10 minutes to the casting time, if a class feature allows ritual casting (2014: Wizard rituals from spellbook; Cleric/Druid/Bard prepared/known; 2024: most casters can ritual-cast prepared ritual spells).
- **Armor:** you can't cast spells while wearing armor you aren't proficient with.

## Concentration
- Only one concentration spell at a time; casting another ends the first.
- Damage forces a Con saving throw: DC = 10 or half the damage taken, whichever is higher (2024: max DC 30). Separate save for each source of damage.
- Ends if you're Incapacitated or die.
- Track with `condition_add {name:"concentrating", note:"<spell>"}`.

## Preparing Spells
- **2014:** Clerics, Druids, Paladins, Wizards prepare from a list each long rest (number = ability modifier + level, or half level for Paladins, min 1). Bards, Rangers, Sorcerers, Warlocks know a fixed number and swap one on level-up.
- **2024:** every class uses a "prepared spells" count from its class table. Clerics, Druids, Paladins, Wizards can change their prepared list after a Long Rest; Bards, Rangers, Sorcerers, Warlocks change one spell when they gain a level. Some features add always-prepared spells.

## Spell Slot Table — Full Casters
(Bard, Cleric, Druid, Sorcerer, Wizard; identical in 2014 and 2024. Columns: slot levels 1–9.)

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | | | | | | | | |
| 2 | 3 | | | | | | | | |
| 3 | 4 | 2 | | | | | | | |
| 4 | 4 | 3 | | | | | | | |
| 5 | 4 | 3 | 2 | | | | | | |
| 6 | 4 | 3 | 3 | | | | | | |
| 7 | 4 | 3 | 3 | 1 | | | | | |
| 8 | 4 | 3 | 3 | 2 | | | | | |
| 9 | 4 | 3 | 3 | 3 | 1 | | | | |
| 10 | 4 | 3 | 3 | 3 | 2 | | | | |
| 11 | 4 | 3 | 3 | 3 | 2 | 1 | | | |
| 12 | 4 | 3 | 3 | 3 | 2 | 1 | | | |
| 13 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | | |
| 14 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | | |
| 15 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | |
| 16 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | |
| 17 | 4 | 3 | 3 | 3 | 2 | 1 | 1 | 1 | 1 |
| 18 | 4 | 3 | 3 | 3 | 3 | 1 | 1 | 1 | 1 |
| 19 | 4 | 3 | 3 | 3 | 3 | 2 | 1 | 1 | 1 |
| 20 | 4 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |

## Half Casters (Paladin, Ranger)
2024: spellcasting starts at level 1 with 2 first-level slots (also 2 at level 2). 2014: spellcasting starts at level 2 (2 slots).
From level 3 on (both editions): 3: 3 · 4: 3 · 5: 4/2 · 6: 4/2 · 7: 4/3 · 8: 4/3 · 9: 4/3/2 · 10: 4/3/2 · 11: 4/3/3 · 12: 4/3/3 · 13: 4/3/3/1 · 14: 4/3/3/1 · 15: 4/3/3/2 · 16: 4/3/3/2 · 17: 4/3/3/3/1 · 18: 4/3/3/3/1 · 19: 4/3/3/3/2 · 20: 4/3/3/3/2.

## Warlock Pact Magic (both editions)
All pact slots are the same level and refresh on a Short or Long Rest.

| Warlock level | Slots | Slot level |
|---|---|---|
| 1 | 1 | 1st |
| 2 | 2 | 1st |
| 3–4 | 2 | 2nd |
| 5–6 | 2 | 3rd |
| 7–8 | 2 | 4th |
| 9–10 | 2 | 5th |
| 11–16 | 3 | 5th |
| 17–20 | 4 | 5th |

Mystic Arcanum (one cast each per Long Rest, no slot): 6th level at Warlock 11, 7th at 13, 8th at 15, 9th at 17.

## Multiclass Spellcasting
Add: full levels in Bard, Cleric, Druid, Sorcerer, Wizard + half your Paladin and Ranger levels (2014: round down; 2024: round up) + one-third of Fighter (Eldritch Knight) and Rogue (Arcane Trickster) levels (round down). Use that total on the full-caster table for slots. Spells known/prepared are determined per class. Pact Magic slots are separate but can be used to cast Spellcasting spells and vice versa.

## Common Spell Adjudication Notes
- Healing spells don't work on undead or constructs unless stated.
- A spell that requires an attack roll can crit; a spell with a saving throw cannot.
- Damage on a successful save is half only if the spell says so; cantrips with saves usually deal nothing on a success.
- Counterspell, Dispel Magic, Shield and similar reaction spells consume the reaction.
- When the exact text of a non-SRD spell isn't available, ask the player (who may own the book) or make a ruling and record it in house-rules.md.
