# Pathfinder 2e — Magic

## Traditions and Casters
- **Traditions:** arcane (Wizard, Magus, Witch patrons…), divine (Cleric, Champion focus, Oracle), occult (Bard, Psychic, Witch patrons…), primal (Druid, Ranger focus, Witch patrons…). Sorcerers use their bloodline's tradition.
- **Prepared casters** (Cleric, Druid, Wizard, Witch, Magus…) prepare specific spells in specific slots during daily preparations; each prepared slot is cast once.
- **Spontaneous casters** (Bard, Sorcerer, Oracle, Psychic…) know a repertoire and spend any slot of a rank to cast a known spell of that rank. Heightening a spontaneous spell requires knowing it at that rank or having it as a **signature spell**.

## Ranks (legacy: spell levels)
- Spells have ranks 1–10. A spell's rank can be **heightened** by preparing/casting it in a higher slot; the spell's heightened entries say what changes ("Heightened (+1)" applies per rank above; "Heightened (3rd)" at that rank).
- **Cantrips** don't use slots and are automatically heightened to **half your level rounded up** (level 1–2: rank 1; 3–4: rank 2; 5–6: rank 3; … 17–18: rank 9; 19–20: rank 10).
- **Focus spells** cost 1 Focus Point; also automatically heightened to half level rounded up. **Focus pool** max 3 points. **Refocus** (10 minutes of activity tied to your class) restores 1 Focus Point (`rest {type:"refocus"}`); daily preparations restore all. Track as `focus_points {current, max, reset:"daily", partial_reset:{"refocus":1}}`.

## Spell Statistics
- **Spell attack modifier** = spellcasting attribute modifier + proficiency (+ item bonus, rare).
- **Spell DC** = 10 + spellcasting attribute modifier + proficiency.
- Casters start trained in spell attacks/DCs; full casters become expert at 7, master at 15, legendary at 19 (check the class).
- Spell attack rolls have the attack trait → they take and count toward MAP.

## Casting
- **Cast a Spell** takes the number of actions listed (◆, ◆◆, ◆◆◆, or longer). Remaster: spells carry traits like **concentrate** and **manipulate** (manipulate can trigger Reactive Strike; a crit from Reactive Strike disrupts the spell). Legacy: components (verbal, somatic, material, focus) map to those traits.
- **Sustain** ◆ — extends a sustained spell until the end of your next turn; usually maximum 10 minutes. If you don't Sustain it, it ends at the end of that turn.
- **Range / area / targets:** you need line of effect; most targeted spells need you to perceive the target.
- **Saving throws:** Many damaging spells use **basic saves** (crit success 0, success half, failure full, crit failure double). Other spells list each degree's effect explicitly.
- **Incapacitation trait:** if the target's level is more than twice the spell's rank (or more than the caster's level for non-spell effects), its save result is one degree better (or your check against it one degree worse). Watch this vs. bosses and vs. the PC.
- **Counteracting:** counteract check (spell attack/DC-style modifier) vs the effect's DC; counteract rank vs target rank determines what degree is needed: crit success counters up to 3 ranks higher, success up to 1 higher, failure only lower ranks.
- **Spell attack crits** double damage like Strikes.

## Slot Progression (typical patterns — confirm with the class table)
- **Standard prepared casters (Cleric, Druid, Wizard, Witch):** 5 cantrips. Level 1: 2 rank-1 slots. Level 2: 3 rank-1. Each odd level after that adds a new rank with 2 slots, which becomes 3 at the next even level (level 3: 3/2, level 4: 3/3, level 5: 3/3/2 …). Rank 9 arrives at 17; rank 10 (1 slot) via a class feature at 19. Wizards also gain extra curriculum/school slots per rank (Remaster) or school slots (legacy).
- **Sorcerer:** 3 slots per rank on gaining it (level 1: 3 rank-1), growing to 4 at the next level; more spells in repertoire than other spontaneous casters.
- **Bard, Oracle:** 2 slots on gaining a rank, 3 at the next level (similar to prepared casters but spontaneous).
- **Magus, Summoner (wave casters):** few slots (2 of their highest two ranks) plus cantrips and focus spells.
- **Champion, Monk, Ranger:** focus spells only unless an archetype grants slots.
Store each rank as a resource `slot_1` … `slot_10` with `reset: "daily"`. Prepared casters should also list exactly which spell is in each slot in `spells.prepared`.

## Innate Spells and Items
- Innate spells (from ancestry etc.) use Charisma unless stated and refresh daily (or are cantrips).
- **Scrolls** (cast a spell of your tradition from the scroll; item is consumed), **wands** (one cast per day, can overcharge with a flat check DC 10 risk of breaking), **staves** (charges from preparations). Track items with `character_adjust`.

## Common Adjudication Notes
- Healing (Heal/vitality) damages undead; Harm/void heals undead (Remaster: vitality/void; legacy: positive/negative).
- Spells you can't see the full text for: check Archives of Nethys (free, official), ask the player, or make a ruling and record it in house-rules.md.
