---
description: Ask the solo oracle a yes/no question, or roll for inspiration (npc, name, location, complication, twist, loot, weather, event, meaning)
argument-hint: "<yes/no question> [likelihood] | inspire <table>"
---

The player asks the oracle: `$ARGUMENTS`

- If it starts with "inspire" (or names a table such as npc, name, location, complication, twist, loot, weather, event, meaning, descriptor), call `inspire` with that table and interpret the result for the current situation.
- Otherwise call `oracle` with the question. If the player gave a likelihood (certain, very likely, likely, even, unlikely, very unlikely, impossible), use it; if not, choose the likelihood honestly from what's established in the fiction and say which you chose and why in a few words.
- Interpret the answer (and any random event) in the context of the current scene, consistent with campaign canon. If it reveals something new and lasting, record it (world.md, npcs.md, threads).
