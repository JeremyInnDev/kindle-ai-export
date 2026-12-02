---
description: Resume your solo RPG campaign where you left off
argument-hint: "[campaign name]"
---

Resume a solo RPG session.

1. Call `campaign_load` (pass `$ARGUMENTS` as the campaign if given; otherwise the active campaign). If there are no campaigns, offer `/solo-rpg:start` instead. If there are several and none is active, list them and ask which to play.
2. Load the `solo-rpg:game-master` skill and the campaign's system skill (`solo-rpg:dnd5e`, `solo-rpg:pathfinder2e`, or `solo-rpg:custom-system`).
3. If the briefing's scene says session zero/setup is still in progress, continue setup with the `solo-rpg:campaign-bootstrap` skill instead of starting play.
4. Otherwise skim `story.md`, `npcs.md`, and `gm-secrets.md`, call `session {action:"start"}`, give a 2–4 sentence "Previously…" recap, re-establish the current scene vividly, and ask what the protagonist does.
