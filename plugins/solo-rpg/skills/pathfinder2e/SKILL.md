---
name: pathfinder2e
description: Rules knowledge for running Pathfinder Second Edition (Remaster or legacy) correctly in a solo campaign — four degrees of success, the three-action economy and multiple attack penalty, conditions, spellcasting, dying and wounded, Treat Wounds, character creation, leveling, and solo encounter budgets. Use whenever the active solo-rpg campaign uses the pathfinder2e system, or the user asks a Pathfinder 2e rules question.
---

# Pathfinder 2e for Solo Play

The active variant (Remaster or legacy) is in the campaign briefing. Use that variant's terms and rules only (off-guard vs flat-footed, Reactive Strike vs Attack of Opportunity, attribute modifiers vs ability scores, spell ranks vs levels).

## How to use the rules references
`get_rules` serves the files in `references/` (plus campaign house rules). Look up a topic the first time it comes up in a session and whenever you're unsure:

| Topic | Read before… |
|---|---|
| `core` | setting DCs (simple and level-based), bonus types, hero points, secret checks |
| `actions-and-combat` | the first combat of a session; skill actions (Grapple, Trip, Demoralize…); MAP; dying |
| `conditions` | applying any condition |
| `magic` | spellcasting, heightening, focus spells, incapacitation, slot progression |
| `exploration-and-resting` | exploration activities, Treat Wounds, resting, daily preparations, downtime, social |
| `character-creation` | building a character |
| `advancement` | XP awards, leveling schedule, attribute boosts |
| `encounters` | building fights for one PC (the budget is very different from a party), elite/weak |
| `pitfalls` | before running combat — common mistakes |

## Engine and tools
- `check` uses the `d20_pf2e` engine: four degrees of success with natural 20/1 shifting the degree. `kind`: `check` | `save` (`basic:true` reports the damage multiplier) | `attack` (`attack_number` 1/2/3 and `agile` apply MAP automatically) | `flat` (concealed DC 5, hidden DC 11, persistent damage DC 15) | `recovery` (dying; reads the dying value and updates the sheet). `mode`: `advantage` = fortune, `disadvantage` = misfortune.
- Use `secret:true` for Recall Knowledge, Seek, Sense Motive, and other secret checks.
- Damage: `roll` the dice; on a critical hit double the total (deadly/fatal traits add dice). Apply with `character_adjust` or `combat damage` (`critical:true` matters for dying 2).
- The combat tracker breaks initiative ties with enemies first and ticks frightened down at the end of each turn.
- Rests: `rest {type:"refocus"}` (+1 Focus Point) and `rest {type:"night"}` (Con mod × level HP, conditions, daily resources). Treat Wounds is a Medicine check, not a rest.
- Resource conventions: `hp`, `hero_points` (max 3; set to 1 at each `session start`), `focus_points` (`reset:"daily"`, `partial_reset:{"refocus":1}`), `slot_1`…`slot_10` (`reset:"daily"`), daily abilities (`reset:"daily"`). Valued conditions (frightened 2, wounded 1, drained 1) use `condition_add` with `value`.

## Running monsters
Use official stat blocks (Monster Core / Bestiaries; free on Archives of Nethys). Creature level vs the PC's level determines danger: for a solo PC, one same-level creature is already an **extreme** encounter. Use the Weak template freely. Monster Strikes use MAP too.

## Solo defaults to suggest at setup
Start at level 1–3, add an NPC companion or the Free Archetype/Dual-Class variant, and consider 2 hero points per session. Record adopted variants in `house-rules.md`.

## Attribution
Rules summaries are original paraphrases of Pathfinder Second Edition mechanics for personal play. Unofficial; not endorsed by Paizo. Full rules are free at Archives of Nethys (2e.aonprd.com).
