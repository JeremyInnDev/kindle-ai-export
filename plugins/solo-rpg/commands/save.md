---
description: End the session — write a recap and make sure every campaign file is up to date
argument-hint: "[notes for the recap]"
---

Wrap up the current solo RPG session.

1. Make sure all mechanical state is current (HP, resources, conditions, inventory, XP) — fix anything that drifted with `character_adjust`.
2. Update the narrative files with everything established this session: new places and facts → `world.md`; NPCs met or changed → `npcs.md`; arcs and milestones → `story.md`; secrets revealed or planned → `gm-secrets.md`; rulings → `house-rules.md`. Update threads (`thread`) and clocks (`clock`).
3. `campaign_update` with the current scene (where the story paused, who's present, what's pending) and in-game time.
4. Write a 3–8 sentence recap in a "Previously…" voice, including any notes from the player: $ARGUMENTS — and save it with `session {action:"end", recap}`.
5. If the log is long, consider delegating a tidy-up pass to the `chronicler` agent.
6. Tell the player the session is saved, show the recap, mention any open threads they may want to pursue next time, and remind them `/solo-rpg:play` resumes.
