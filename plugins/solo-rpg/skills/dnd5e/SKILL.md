---
name: dnd5e
description: Rules knowledge for running Dungeons & Dragons 5th Edition (2014 or 2024 rules) correctly in a solo campaign — checks, combat, conditions, spellcasting, resting, death saves, character creation, leveling, and solo encounter balance. Use whenever the active solo-rpg campaign uses the dnd5e system, or the user asks a D&D 5e rules question.
---

# D&D 5e for Solo Play

The active variant (2024 or 2014) is in the campaign briefing. **Apply only that edition's rules** — the two differ in many small ways, and mixing them is the most common error.

## How to use the rules references
The reference files in `references/` are served by the `get_rules` tool (it also appends campaign house rules). Look up a topic the first time it comes up in a session, and any time you're not certain:

| Topic | Read before… |
|---|---|
| `core` | setting DCs, advantage, skills, passive checks, edition differences |
| `combat` | the first combat of a session; grapples, shoves, two-weapon fighting, cover, weapon mastery |
| `conditions` | applying or adjudicating any condition, exhaustion |
| `magic` | spellcasting questions, slot tables, concentration, multiclass casting |
| `resting` | short/long rests, Hit Dice, dying, death saves, stabilizing |
| `character-creation` | building a character |
| `advancement` | leveling up, XP, ASIs/feats, multiclassing |
| `encounters` | building fights for a solo PC, XP awards, optional solo rules |
| `exploration` | travel, light, hiding, jumping, falling, social interaction |
| `pitfalls` | before running combat — common mistakes |

## Engine and tools
- `check` uses the `d20_5e` engine: `kind` = `check` | `save` | `attack` (dc = target AC; `crit_range` 19 for Improved Critical) | `death_save` | `initiative`; `mode` = `advantage` | `disadvantage`. Natural 20/1 are handled correctly (attacks and death saves only).
- Damage: `roll` the dice (on a critical hit, roll the damage dice twice: e.g. `2d8+3` for a longsword crit with +3 Str).
- PC damage/healing/resources: `character_adjust` (handles temp HP, 0 HP, instant death, death saves, concentration DC reminders). Rests: `rest {type:"short"|"long"}`.
- Resource conventions: `hp`, `hit_dice` (`reset:"long"`, `reset_amount:"all"` for 2024 / `"half"` for 2014), `slot_1`…`slot_9` (`reset:"long"`), `pact_slots` (`reset:"short"`), class features (`reset:"short"` or `"long"`; partial short-rest recovery via `partial_reset:{"short":1}`), `inspiration` (max 1), `exhaustion` as a valued condition.

## Running monsters
Use SRD stat blocks (the player may also own the Monster Manual). For encounter size use the **solo** guidance in `encounters` — a lone PC can't handle a party-sized fight. Roll monster attacks with `check` against the PC's AC, damage with `roll`, and apply with `combat damage`.

## Solo defaults to suggest at setup
Start at level 1–3 (3 is noticeably sturdier), consider an NPC companion, milestone leveling, and enemies who flee or surrender. Optional solo house rules are listed in `encounters`; record any adopted ones in `house-rules.md`.

## Attribution
Rules summaries paraphrase the System Reference Document 5.1/5.2 (CC-BY-4.0, Wizards of the Coast). This plugin is unofficial and not endorsed by Wizards of the Coast. For non-SRD content (other subclasses, spells, monsters), rely on what the player owns or tells you; don't reproduce book text at length.
