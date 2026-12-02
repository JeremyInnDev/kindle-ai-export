---
description: Level up your character, step by step and rules-correct
argument-hint: "[class to advance, or choices you've already made]"
---

Level up the protagonist.

1. `character_get {format:"json"}` and confirm the level-up is earned (XP threshold or milestone per `house-rules.md`). If not, say how far off they are and ask whether to level anyway.
2. `get_rules {topic:"advancement"}` (and `magic` for casters) for the campaign's system and variant.
3. Walk through every gain for the new level in order (HP — roll with `roll` or take the fixed value per the player's preference; proficiency changes; class features; feats/ASIs/boosts; skill increases; spells/slots; subclass if due). Offer 2–4 recommended options for each choice with a one-line explanation. Player's notes: $ARGUMENTS
4. Recompute every affected derived number (saves, skills, attacks, AC, spell DC/attack, resources) and save with `character_set`; resolve any warnings. For per-level XP systems, subtract the XP cost.
5. Show a short "what's new" summary and `log_event {kind:"milestone"}`.
