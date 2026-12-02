# Resolution Engines

A custom system picks one engine in `system.json` (`"engine"`). The `check` tool then resolves rolls consistently. Options go in `"engine_options"`. If no engine fits, set `"engine": "none"` and resolve everything with the `roll` tool plus the written rules.

| Engine | Roll | Outcomes | Good for |
|---|---|---|---|
| `d20_generic` | d20 + modifier vs DC | success/failure; natural 20 critical success, natural 1 critical failure (configurable) | Most d20 games, OSR-ish, homebrew |
| `d20_5e` | 5e rules | see D&D 5e | 5e-derived games (Level Up, Tales of the Valiant, etc.) |
| `d20_pf2e` | four degrees of success | see Pathfinder 2e | PF2e-derived games (Starfinder 2e) |
| `pbta_2d6` | 2d6 + stat | 10+ strong hit, 7–9 weak hit, 6− miss | Narrative "moves"-based games |
| `fitd_pool` | pool of d6, highest die | 6 success, 4–5 partial, 1–3 bad, two 6s critical; 0 dice = roll 2 keep lowest | Heist/risky-action games with position & effect |
| `dice_pool` | N dice, count ≥ target | successes vs required; optional exploding and ones-subtract | World of Darkness-, Shadowrun-, Year Zero-style pools |
| `roll_under_d100` | d100 ≤ skill | critical (01), extreme (≤ 1/5), hard (≤ 1/2), success, failure, fumble | Percentile skill games |
| `roll_under_d20` | d20 ≤ stat | success/failure; 1 crit, 20 fumble | Old-school attribute checks, many light games |

## Engine options
- `d20_generic`: `crit_on` (default 20), `fumble_on` (default 1), `natural_extremes` (default true).
- `pbta_2d6`: `strong_hit` (10), `weak_hit` (7), `critical` (e.g. 12 for advanced moves; omit to disable).
- `dice_pool`: `sides` (10), `success_on` (8), `explode_on` (e.g. 10; omit to disable), `ones_subtract` (false).
- `roll_under_d100`: `tiers` (true), `fumble_at` (default 96 when skill < 50, else 100).
- `roll_under_d20`: `natural_extremes` (true).

## Check parameters by engine
- `d20_generic`: `modifier`, `dc`, `mode` (advantage/disadvantage).
- `pbta_2d6`: `modifier` (the stat), `mode` (advantage = roll 3 keep 2 highest).
- `fitd_pool`: `pool` (number of dice), `position`, `effect`.
- `dice_pool`: `pool`, `dc` (successes required, default 1).
- `roll_under_d100`: `target` (skill %), `modifier` (adjusts the target), `mode` (bonus/penalty die approximated as keep low/high of 2d100).
- `roll_under_d20`: `target` (stat), `modifier`, `mode` (advantage keeps the lower die).

## Other system.json fields
- `stats.type`: `"scores"` (show d20-style modifiers), `"modifiers"` (show signed), or `"raw"`.
- `hp_rules.zero_hp`: `"death_saves"` (5e-style), `"dying"` (PF2e-style), or `"custom"` (the tools just report 0 HP; your rules text says what happens).
- `rests`: each key is a rest type usable with the `rest` tool. `resets` lists which resource `reset` tags refill; `hp` is `"full"`, `"none"`, or `"con_x_level"`; optional `decrement_conditions`, `remove_conditions`, `clear_temp_hp`, `requires_hp_above_zero`, `notes`.
- `xp.mode`: `"thresholds"` with `thresholds` (cumulative XP for levels 1..N, starting with 0), `"per_level"` with `per_level`, or `"none"` (milestones).
- `session_start.set_resources`: resources set to an exact value at each session start (e.g. `{"hero_points": 1}`); `session_start.min_resources`: resources raised to at least a value (e.g. `{"grit": 1}`).
- `turn_rules`: conditions that tick down at end of turn and reminders shown at turn start/end in the combat tracker.
- `critical_rules`: shown in every briefing — the rules that must never be gotten wrong.
- `topics`: rules files in `system/rules/<topic>.md` with one-line descriptions (any extra `.md` files are discovered automatically).
