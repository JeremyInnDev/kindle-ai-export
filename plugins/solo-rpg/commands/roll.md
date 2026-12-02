---
description: Roll dice with the fair dice roller (e.g. 1d20+5, 4d6dl1, 2d20kh1+3, 8d6, adv+4)
argument-hint: "<dice expression> [label]"
---

Roll dice for the player with the `roll` tool: `$ARGUMENTS`

- Split the arguments into a dice expression and an optional label (e.g. "1d20+5 stealth" → expression "1d20+5", label "stealth"). Words like "advantage"/"disadvantage" map to `mode`.
- If the roll obviously corresponds to a check in the active campaign (an attack, a save, a skill check with a known DC), prefer the `check` tool so the system's rules (criticals, degrees of success) apply.
- Show the result line. If a game is in progress, interpret the result in the fiction and continue.
