---
description: Show your character sheet (or a part of it: spells, inventory, resources)
argument-hint: "[section]"
---

Show the protagonist's character sheet with `character_get`.

If `$ARGUMENTS` names a section (spells, inventory, resources, features, skills, attacks), show just that part clearly. Otherwise show the full sheet in a tidy layout. Point out anything notable: low HP, unspent resources, active conditions, a level-up that's available. If the player wants to correct something, update it with `character_adjust` (`set`) or `character_set` and say what changed.
