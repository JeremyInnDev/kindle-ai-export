---
name: custom-system
description: Define and run a custom or third-party RPG system in a solo-rpg campaign — use the included Wayfarer 2d6 preset, design a homebrew system with the player, or adapt a published system the player owns into a system.json plus rules files the tools can enforce. Use when the player chooses "custom"/another system during setup, when the active campaign's system is custom, or when they want to change or house-rule how their system works.
---

# Custom and Third-Party Systems

A custom system lives inside the campaign folder:
```
<campaign>/system/system.json     # machine-readable definition (engine, stats, rests, critical rules…)
<campaign>/system/rules/*.md      # rules text, one file per topic, served by get_rules
```
The tools read `system.json` for the resolution engine (`check`), rest rules (`rest`), XP (`character_adjust xp`), combat turn rules, and the critical rules shown in every briefing. Field reference: `references/engines.md`. Blank template: `references/system-template.json`.

## Three paths
### A. Use a preset (fastest)
`campaign_create {system:"custom", preset:"wayfarer-2d6"}` installs **Wayfarer 2d6** — an original, rules-light, genre-neutral narrative system (four stats, 2d6 moves, harm track, grit). Then `get_rules` (index), `get_rules {topic:"character-creation"}`, and play. You can still tweak its files for the campaign (e.g. rename stats for a sci-fi setting).

### B. Design a homebrew system with the player
Walk through, offering 2–3 options at each step:
1. **Feel:** crunchy and tactical, or light and narrative? How deadly?
2. **Core mechanic → engine** (see `references/engines.md`): d20 vs DC, 2d6 moves, d6 pool (position/effect), success-counting pool, percentile roll-under, d20 roll-under.
3. **Stats** (3–6) and what each covers; starting values.
4. **Skills / talents / moves** — how characters differ beyond stats.
5. **Harm:** HP, a harm track, stress, or conditions; what happens at zero (`hp_rules.zero_hp`).
6. **Resources:** spell points, luck, stress, ammo, supplies — and how they recover (`rests`).
7. **Advancement:** XP thresholds, per-level XP, or milestones.
8. **Critical rules:** the 5–10 rules that must never be gotten wrong.
Then `campaign_create {system:"custom", engine:"<engine>"}` (writes a skeleton), fill in `system/system.json` and `system/rules/core.md` (+ `character-creation.md`, `combat.md`, `advancement.md` as needed), and check `get_rules` (the index reports definition problems).

### C. Adapt a published system the player owns
1. Ask the player for the rules (files, pasted text, or their description). Read everything provided.
2. Pick the closest engine, or `"engine": "none"` if no engine fits (then every roll uses `roll` + the rules text).
3. Write `system.json` and concise rules summaries **in your own words** organized by topic — enough to adjudicate correctly, not a copy of the book. Include exact numbers that matter (DCs, damage, thresholds).
4. Put the system's most-missed rules in `critical_rules`.
5. Confirm the summaries with the player; they're the authority on their own rules.
Note familiar engines: `d20_5e` and `d20_pf2e` work for games derived from those systems.

## Running a custom game
- Treat the campaign's rules files exactly like built-in references: `get_rules {topic}` before adjudicating anything uncertain.
- When play reveals a gap, make a ruling, then add it to the rules file or `house-rules.md` so it stays consistent.
- If the engine doesn't cover a roll, use `roll` with explicit dice and interpret per the rules text.
