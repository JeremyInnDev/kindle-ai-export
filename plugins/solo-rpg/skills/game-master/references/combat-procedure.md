# Combat Procedure (all systems)

## Before the fight
1. **Telegraph.** Let the player see trouble coming when the fiction allows: tracks, sounds, a hostile stance. Offer a beat to prepare, parley, sneak, or flee.
2. **Choose opposition with the solo budget** from the system's `encounters` topic. A lone protagonist dies fast to action economy.
3. **Know your monsters:** AC/defenses, HP, attacks (bonus + damage), special abilities, morale. Write a one-line stat summary for each in your head or in `gm-secrets.md` if it will recur.
4. **Surprise / initiative mode:** decide per system rules (5e 2014 surprise loses a turn; 5e 2024 surprised → disadvantage on initiative; PF2e initiative skill depends on activity — Stealth if sneaking).

## Starting
```
combat {action:"start", combatants:[
  {name:"Goblin", init_mod:2, hp:7, ac:15, side:"enemy"},
  {name:"Goblin", init_mod:2, hp:7, ac:15, side:"enemy"},
  {name:"Mira (ally)", init_mod:1, hp:14, ac:13, side:"ally"}
]}
```
The PC is added automatically from their sheet. Pass `pc_initiative` if the player rolled their own, or `pc_mode:"advantage"` etc. Duplicates are numbered ("Goblin 1", "Goblin 2").

Describe the battlefield briefly: distances, cover, light, hazards, exits. Keep positions consistent (use simple zones or rough feet; a small text sketch is fine if the player wants one).

## Each enemy turn
1. Decide the enemy's action from its goals and intelligence (not always "attack the PC").
2. Attack: `check {kind:"attack", modifier:<to-hit>, dc:<PC AC>, label:"Goblin 1 scimitar"}` (PF2e: add `attack_number` for MAP).
3. On a hit: `roll` damage (double dice on a 5e crit; double total on a PF2e crit), then `combat {action:"damage", target:"<PC name>", amount:N, critical:true|false}`. The tool applies temp HP, 0-HP rules, and concentration reminders.
4. Effects requiring PC saves: `check {kind:"save", modifier:<PC save>, dc:<effect DC>}`.
5. Narrate in one or two vivid sentences. Then `combat next`.

## The PC's turn
1. Remind them briefly of their turn economy and anything relevant (e.g. "You have your action, bonus action, and 30 ft. Second Wind is available." / "3 actions; MAP resets.").
2. Resolve each action with tools. Attacks: `check {kind:"attack", modifier, dc:<enemy AC>}` then `roll` damage, then `combat damage` on the target. Spend resources with `character_adjust`.
3. Enforce action economy and limits (one reaction per round, spell-slot rules, MAP) — kindly but firmly.
4. When they're done, `combat next`.

## Tracking
- Conditions on monsters: `combat {action:"condition", target, add, value, rounds}`. On the PC: same tool or `character_adjust`.
- The tracker prints the initiative table after every change; glance at it before narrating.
- Bloodied/morale notes come back from the tool; use them — most foes flee, surrender, or change tactics when losing.
- Death saves (5e) / recovery checks (PF2e) are prompted at the start of the PC's turn: `check {kind:"death_save"}` or `check {kind:"recovery"}` (results apply automatically).

## Ending
`combat {action:"end", outcome:"…"}`. Then: award XP (system topic `advancement`/`encounters`) with `character_adjust {op:"xp"}`, describe loot (`item_add`/`currency`), update threads/clocks, and give the player a moment to breathe, loot, or tend wounds.

## Keeping it exciting
- Every round, something changes: a foe falls back, the floor cracks, reinforcements shout in the distance, an ally is pinned.
- Describe hits and misses by what they mean in the fiction, not just numbers.
- Offer the player creative options the rules support (shove into the brazier, cut the chandelier rope) and adjudicate them with the closest rule.
