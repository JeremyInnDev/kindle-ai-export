# D&D 5e — Resting, Healing, Dying

## Short Rest
- At least 1 hour of downtime: eating, reading, tending wounds — nothing more strenuous.
- 2024: interrupted by rolling Initiative, casting a non-cantrip spell, or taking damage.
- **Spend Hit Dice** (2024: Hit Point Dice): any number, one at a time. For each, roll the die + Con modifier; regain that many HP (2014 commonly minimum 0; never lose HP). Decide after each roll whether to spend another.
  - Tooling: `roll` "1d10+2" → `character_adjust` [{op:"heal", amount:N}, {op:"resource", name:"hit_dice", delta:-1}].
- Features with `reset: "short"` refresh fully (Warlock Pact slots, Action Surge, Monk Focus/Ki, Bardic Inspiration from level 5, etc. — check the class).
- Features that regain only part of their uses on a Short Rest (2024 Second Wind and Channel Divinity regain one use) should be stored as `reset: "long"` with `partial_reset: {"short": 1}`.
- Call `rest {type:"short"}` to refresh resources, then handle Hit Dice manually.

## Long Rest
- At least 8 hours: sleep at least 6 (2014) / sleep or light activity (2024) — up to 2 hours of light activity such as reading, talking, eating, standing watch.
- **Interruptions:** 2014 — at least 1 hour of strenuous activity (walking, fighting, casting spells) means starting over. 2024 — rolling Initiative, casting a non-cantrip spell, taking damage, or 1 hour of walking/exertion stops it; if at least 1 hour passed, you gain Short Rest benefits.
- Only one Long Rest per 24 hours; must have at least 1 HP at the start to benefit.
- **Benefits:**
  - Regain all lost HP; reduced HP maximum is restored (2024 explicitly).
  - **2014:** regain spent Hit Dice up to half your total number (minimum 1).
  - **2024:** regain all spent Hit Point Dice.
  - Spell slots and `reset: "long"` features refresh.
  - Exhaustion: −1 level (2014 requires food and drink).
  - Temporary HP without a stated duration end.
- Call `rest {type:"long"}`. Set the `hit_dice` resource's `reset_amount` correctly at creation: `"half"` for 2014, `"all"` for 2024.

## Healing
- Healing can't exceed HP max. Healing a creature at 0 HP restores consciousness and resets death saves.
- **Stabilizing** a creature at 0 HP: 2014 — an action and a DC 10 Wisdom (Medicine) check, or spend one use of a Healer's Kit (no check). 2024 — the Help action with a DC 10 Wisdom (Medicine) check, or Utilize a Healer's Kit (no check).
- Potion of Healing: 2d4 + 2 HP. 2014: drinking or administering it is an action. 2024: drinking or administering it is a Bonus Action.

## Dropping to 0 Hit Points
1. **Instant death:** if damage reduces you to 0 HP and damage remains, and the remaining damage ≥ your HP maximum, you die. (Also: taking damage while at 0 HP that is ≥ your HP max.)
2. Otherwise you fall **Unconscious** (and Prone). Make **death saving throws**.
3. Monsters and most NPCs simply die (or are knocked out — see combat).

## Death Saving Throws
- At the start of each of your turns while at 0 HP: roll a d20 (no modifiers unless a feature says so). Use `check {kind:"death_save"}` — it records the result on the character automatically.
- 10 or higher = success; 9 or lower = failure.
- **3 successes** → Stable (unconscious, no more saves). **3 failures** → dead. Successes/failures needn't be consecutive and reset when you regain HP or become stable.
- **Natural 1** = two failures. **Natural 20** = regain 1 HP (conscious).
- **Damage at 0 HP** = one failure; a critical hit = two failures. Damage ≥ HP max = instant death.
- A **stable** creature that isn't healed regains 1 HP after 1d4 hours.

## Solo-Play Note
Death saves are where solo campaigns end abruptly. Discuss at setup whether death is on the table (difficulty "hard" = rules as written; "standard" = rules as written but enemies don't attack unconscious PCs unless that's their nature; "story" = a defeated PC is captured, left for dead, or rescued instead of dying). Record the choice in house-rules.md.
