---
name: character-creation
description: Build a mechanically valid player character for a solo RPG campaign with the player — from a quick pregenerated pick to a fully guided step-by-step build — in D&D 5e, Pathfinder 2e, Wayfarer 2d6, or a custom system, then save it with character_set. Use during campaign setup, when the player wants a new or replacement character, or to import an existing character sheet. For leveling up an existing character use /solo-rpg:level-up.
---

# Character Creation

## Always
1. **Load the rules first:** `get_rules {topic:"character-creation"}` for the campaign's system (and the system skill). Apply only the active variant.
2. **Concept before crunch.** Start from who the character is and what they want, then pick mechanics that express it.
3. **You do the arithmetic.** Compute every derived number (modifiers, proficiency, AC, HP, attack bonuses, save DCs, skill totals) and double-check against the system's validation checklist.
4. **Use legal options.** SRD/core options are always available; anything else is fine if the player owns or names it. If you're unsure of an option's exact text, ask the player or use the closest SRD equivalent and say so.
5. **Save with `character_set`** using the recommended shape (see the tool description), then resolve every warning it returns. Every limited-use feature, spell slot, and consumable that matters must exist as a resource with the right `reset` (or `partial_reset`).
6. **Tie them to the world:** at least one NPC and one thread should come from their backstory.
7. Show the finished character with `character_get` (markdown) and a one-paragraph portrait.

## Depth by setup mode
- **Quick (pregenerated):** propose three ready-made characters suited to the hook with different playstyles (frontline, skillful/stealthy, magical/support). Each: name, ancestry/class (or calling), one-line concept, signature ability, why they're involved, key numbers. After the pick, build fully with recommended defaults (standard array or recommended point buy, class starting equipment, iconic choices). Ask nothing else unless needed.
- **Assisted (Guided):** concept question first. Then for each major step (ancestry/species, background, class/subclass, ability scores, skills, key feats/spells, equipment) offer 2–4 recommended options that fit the concept with a one-line "plays like…" note, plus "something else". Handle minor choices yourself and summarize them.
- **Full (World Building or on request):** walk every step in order, explaining options and trade-offs; the player decides everything; you track the math and legality. Finish with backstory questions (see the world-building question bank).

## Solo considerations (mention them; let the player decide)
- Self-sufficiency helps: some healing or recovery, a ranged option, a social or utility skill, and a way to deal with locks/traps or find information.
- Crunchy systems are swingy at level 1 when alone. Offer starting at a higher level, an NPC companion, or the system's solo options (see `get_rules {topic:"encounters"}`).
- New players: suggest simpler builds (5e: Fighter, Barbarian, Rogue, Cleric; PF2e: Fighter, Champion, Ranger, Cleric; Wayfarer: anything).

## Ability scores and random generation
Use the tools for any rolled stats (`roll` "4d6dl1" six times for 5e), and let the player assign. Point buy and standard arrays are in the system topic.

## Importing a sheet
Transcribe the player's sheet into `character_set`, recompute derived values, and point out discrepancies (they may be house rules or mistakes — ask).

## After saving
- `log_event {kind:"milestone", text:"<Name> joins the story: <concept>."}`
- Add backstory threads (`thread add`) and NPCs (`npcs.md`), and any secret from the backstory to `gm-secrets.md`.
