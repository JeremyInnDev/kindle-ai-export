---
name: campaign-bootstrap
description: Set up a new solo RPG campaign with the player — choose the game system (D&D 5e, Pathfinder 2e, Wayfarer 2d6, or a custom system), pick a setup depth from Quick Start (playing in minutes) through Guided Setup to full Collaborative World Building or importing their own material, then build the setting, story, and character and launch the opening scene. Use for /solo-rpg:start, or whenever the user wants to start, create, or set up a new solo RPG, campaign, adventure, or game.
---

# Campaign Bootstrap

Goal: get from "I want to play" to an opening scene with a world, a story, a valid character, and saved campaign files — at the depth the player chooses. Ask questions with the `AskUserQuestion` tool when it's available (2–4 options, recommended option first, "Other" is automatic); otherwise use short numbered lists. Never ask more than needed for the chosen mode.

Load these skills as you go: `world-building` (setting and story), `character-creation` (the character), and the system skill (`dnd5e`, `pathfinder2e`, or `custom-system`).

## Step 0 — Existing campaigns
Call `campaign_list`. If campaigns exist and the player didn't clearly ask for a new one, ask: continue the most recent (→ follow `/solo-rpg:play`) or start a new campaign.

## Step 1 — Setup mode
Skip if the arguments already name it. Otherwise ask:

| Mode | Time | What the player does | Reference |
|---|---|---|---|
| **Quick Start** | ~2–5 min | Picks a system and a vibe; picks 1 of 3 ready-made characters | `references/quick-start.md` |
| **Guided Setup** | ~10–20 min | Chooses between curated options for setting, story, and character | `references/guided.md` |
| **Collaborative World Building** | 45+ min, can span sittings | Co-creates the world, factions, history, and story arc; full character build | `references/worldbuilding.md` |
| **Bring Your Own** | varies | Imports their own setting, character, system, or campaign notes | `references/import.md` |

Then read the matching reference and follow it. The common steps below apply to every mode.

## Step 2 — System
Ask which system (skip if given): **D&D 5e**, **Pathfinder 2e**, **Wayfarer 2d6** (an original rules-light narrative system included with the plugin — great for any genre and for players who don't want crunch), or **Custom / another system** (→ `custom-system` skill: design one together, adapt a system the player owns, or pick a resolution engine).
- Variant: D&D 5e → 2024 (default) or 2014; Pathfinder 2e → Remaster (default) or legacy. In Quick Start use the default unless the player says otherwise.
- `list_systems` shows everything available.
- In Guided and World Building modes also ask how familiar the player is with the system → `rules_help`: `teach` (new), `explain_when_relevant` (some), `minimal` (expert).

## Step 3 — Table setup
- **Tone/genre** (all modes; Quick Start asks this as a single "vibe" question).
- **Safety:** ask once, briefly: "Anything you want kept out of the game entirely (lines), or kept off-screen (veils)?" Accept "nothing". Remind them they can say "skip" or go OOC at any time to steer away from content.
- **Preferences** (Guided/World Building; Quick Start uses defaults): difficulty (`story` / `standard` / `hard`), dice visibility (`show` / `key` / `hidden`), narration length (`short` / `medium` / `long`), and solo options from the system's `encounters` topic (e.g. an NPC companion, heroic resilience, extra hero points).

## Step 4 — Create the campaign early
As soon as you have a system and a working title, call `campaign_create` (name, system, variant/preset, bootstrap_mode, genre, tone, premise, safety, preferences). Write the world, story, NPC, and secrets files **as decisions are made** rather than at the end — long setups can outlast the context window, and the files are what survives. Rename later with `campaign_update {name}` if needed.

## Step 5 — World and story
Follow the mode reference and the `world-building` skill. **Pre-play checklist** — the minimum before play, in every mode:
- `world.md`: overview, tone, the starting location, anything the player established.
- `story.md`: frame, central conflict, inciting incident.
- `npcs.md`: at least 3 NPCs.
- `gm-secrets.md`: the truth behind the inciting incident, with clues.
- `thread add` ×2–4 and at least one `clock add` (a threat in motion).
- `house-rules.md`: chosen difficulty, solo options, leveling method (XP or milestone).

## Step 6 — Character
Follow the `character-creation` skill at the depth the mode calls for. Save with `character_set`, fix every validation warning (or explain why it's fine), and show the finished sheet (`character_get`). Turn backstory elements into threads and NPCs.

## Step 7 — Launch
1. `campaign_update {scene: {title, location, summary}}` for the opening scene, plus `in_game_time`.
2. `session {action:"start"}`.
3. A 4–6 line primer: just say what your character does or says; ask questions in-world or OOC in parentheses; the GM rolls with fair dice (or tell me your physical dice results); commands: `/solo-rpg:sheet`, `/solo-rpg:roll`, `/solo-rpg:oracle`, `/solo-rpg:rules`, `/solo-rpg:save`, `/solo-rpg:play` to resume later.
4. Switch to the `game-master` skill and open the first scene: start in motion, ground it in the senses, end with "What do you do?"
