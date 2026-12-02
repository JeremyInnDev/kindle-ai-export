# Solo RPG — a Claude Code plugin

Play tabletop RPGs solo with Claude as your game master. Claude runs the world, the NPCs, and the rules. Dice are fair, rules come from per-system references, and the campaign is saved in plain files.

- **Systems:** D&D 5e (2024 or 2014 rules), Pathfinder 2e (Remaster or legacy), **Wayfarer 2d6** (an original rules-light narrative system included here), or any **custom / third-party** system you define or adapt.
- **Setup at your depth:** Quick Start (playing in minutes), Guided Setup, full Collaborative World Building (session zero), or Bring Your Own material.
- **Rules accuracy:** a resolution engine per system family (5e natural-20 rules, PF2e degrees of success and multiple attack penalty, 2d6 moves, dice pools, roll-under…), a combat tracker, death saves / dying handled automatically, resources that can't be overspent, and rest rules per system.
- **Solo tools:** a yes/no oracle with random events, inspiration tables (NPCs, names, locations, complications, twists, loot, weather), threads, and progress clocks.
- **Memory that survives:** campaign state lives in files in your project. A SessionStart hook re-briefs Claude on the system's critical rules and the current scene at startup and after context compaction.

## Install

From this repository's marketplace:
```
/plugin marketplace add JeremyInnDev/kindle-ai-export
/plugin install solo-rpg@solo-rpg-plugins
```
Or load it directly while developing:
```
claude --plugin-dir ./plugins/solo-rpg
```
Requires Node.js 18+ on your PATH (the MCP server and hook are dependency-free Node scripts).

## Play

| Command | What it does |
|---|---|
| `/solo-rpg:start [mode] [system] [ideas]` | Bootstrap a new campaign (e.g. `/solo-rpg:start quick 5e pirates and sea monsters`) |
| `/solo-rpg:play [campaign]` | Resume where you left off |
| `/solo-rpg:roll <dice>` | Roll dice: `1d20+5`, `4d6dl1`, `adv+3`, `8d6`, `6d10>=8` |
| `/solo-rpg:oracle <question> [likelihood]` | Ask a yes/no question, or `inspire npc` / `location` / `twist`… |
| `/solo-rpg:sheet [section]` | Show your character sheet |
| `/solo-rpg:level-up` | Level up step by step |
| `/solo-rpg:rules <question>` | Ask a rules question (house rules applied) |
| `/solo-rpg:worldbuild <topic>` | Expand the world together |
| `/solo-rpg:save [notes]` | End the session: recap and update every file |

During play, say what your character does. Use parentheses or `OOC:` for table talk. If you roll physical dice, just tell Claude the numbers.

### Setup modes
- **Quick Start:** two questions (system and vibe). You then choose one of three pregenerated characters built for the opening hook, and the game starts mid-action.
- **Guided Setup:** you pick from curated setting pitches, campaign hooks and character options. Claude fills in the rest and handles the rules math.
- **Collaborative World Building:** a session zero in modules (pillars, the world's shape, the land, cultures, factions, history and mysteries, the story arc, NPCs). You can skip any module or hand it to Claude. Everything is saved as you go, so setup can span several sittings.
- **Bring Your Own:** import your own setting notes, an existing character sheet, a system you own, or a campaign already in progress.

## Where your campaign lives
```
solo-rpg/                      # in your project (override with SOLO_RPG_HOME)
  active.json
  campaigns/<slug>/
    campaign.json              # scene, threads, clocks, combat, preferences, safety
    character.json             # your character's mechanical state
    world.md story.md npcs.md  # the canon, written as you play
    gm-secrets.md              # spoilers: the GM's notebook (read at your own risk)
    house-rules.md             # optional rules and rulings
    log.md                     # session log
    rolls.jsonl                # every roll made, for transparency
    system/                    # custom systems only: system.json + rules/*.md
```
These are plain files: you can read them, edit them, or keep them in git.

## What's inside
```
.claude-plugin/plugin.json   manifest
.mcp.json                    MCP server "rpg" (node mcp/server.mjs)
hooks/hooks.json             SessionStart briefing (startup, resume, clear, compact)
commands/                    the slash commands above
agents/                      rules-arbiter (deep rules lookups), chronicler (consolidates the record)
skills/
  campaign-bootstrap/        the setup flow and its four modes
  game-master/               the play loop, combat procedure, solo techniques, narration style
  world-building/            collaborative world building, question bank, file templates
  character-creation/        quick / assisted / full character builds
  dnd5e/                     system.json + rules references (core, combat, conditions, magic, resting, …)
  pathfinder2e/              system.json + rules references
  custom-system/             engine guide, system template, Wayfarer 2d6 preset
lib/                         dice, engines, oracle, storage, character/combat state, briefing, tools
tests/                       node:test suite (npm test)
```

### MCP tools
`list_systems`, `get_rules`, `campaign_list`, `campaign_create`, `campaign_load`, `campaign_update`, `session`, `log_event`, `thread`, `clock`, `character_get`, `character_set`, `character_adjust`, `rest`, `roll`, `check`, `oracle`, `inspire`, `combat`.

### Adding a built-in system
Create `skills/<id>/system.json` (see `skills/custom-system/references/engines.md` for the fields), add rules topics to `skills/<id>/references/<topic>.md`, and write a `SKILL.md` describing when to use it. The registry discovers it automatically.

## Development
```
cd plugins/solo-rpg
npm test                       # or: node --test
claude plugin validate .
```

## Licensing and attribution
Plugin code and original content (including Wayfarer 2d6 and the oracle tables) are MIT licensed.
D&D 5e rules summaries paraphrase the System Reference Document 5.1 and 5.2 by Wizards of the Coast LLC, licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/legalcode). Pathfinder 2e summaries are original paraphrases of game mechanics for personal play. This plugin is unofficial and not affiliated with or endorsed by Wizards of the Coast or Paizo Inc. Dungeons & Dragons is a trademark of Wizards of the Coast; Pathfinder is a trademark of Paizo Inc.
