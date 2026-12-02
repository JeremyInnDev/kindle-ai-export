# D&D 5e — Conditions

Conditions don't stack with themselves (except Exhaustion levels). Track the PC's conditions with `character_adjust` (`condition_add` / `condition_remove`) and monsters' with `combat condition`. Where the editions differ, the 2024 text is marked.

**Blinded** — Can't see; automatically fails any check that requires sight. Attack rolls against the creature have advantage; its attack rolls have disadvantage.

**Charmed** — Can't attack the charmer or target it with damaging abilities or magical effects. The charmer has advantage on ability checks to interact socially with the creature.

**Deafened** — Can't hear; automatically fails any check that requires hearing.

**Exhaustion**
- *2014:* cumulative levels — 1: disadvantage on ability checks · 2: Speed halved · 3: disadvantage on attack rolls and saving throws · 4: HP maximum halved · 5: Speed 0 · 6: death. A long rest (with food and drink) reduces it by 1.
- *2024:* each level: −2 × level to every D20 Test (ability checks, attack rolls, saving throws) and −5 ft × level to Speed. Level 6: death. A Long Rest removes 1 level.
- Track as `condition_add {name:"exhaustion", value:N, stack:true}`.

**Frightened** — Disadvantage on ability checks and attack rolls while the source of fear is within line of sight. Can't willingly move closer to the source.

**Grappled** — Speed 0 and can't benefit from bonuses to Speed. Ends if the grappler is Incapacitated or if an effect moves the creature out of the grappler's reach. *2024 adds:* disadvantage on attack rolls against any target other than the grappler; the grappler can drag/carry it (costing extra movement).

**Incapacitated** — Can't take actions or reactions. *2024 adds:* can't take bonus actions, can't speak, concentration is broken, and if Incapacitated when rolling initiative it has disadvantage.

**Invisible** — Can't be seen without magic or a special sense; for hiding, it is heavily obscured. Attack rolls against it have disadvantage; its attack rolls have advantage (unless the other creature can perceive it). *2024 adds:* advantage on Initiative (Surprise), and it isn't affected by effects that require the target to be seen unless the effect's creator can see it.

**Paralyzed** — Incapacitated; can't move or speak. Automatically fails Str and Dex saves. Attack rolls against it have advantage. Any attack that hits it is a critical hit if the attacker is within 5 ft.

**Petrified** — Transformed into a solid inanimate substance (weight ×10, stops aging). Incapacitated, can't move or speak, unaware of surroundings. Attacks against it have advantage. Automatically fails Str and Dex saves. Resistance to all damage. Immune to poison (and the Poisoned condition; 2014 also disease) — existing poison is suspended.

**Poisoned** — Disadvantage on attack rolls and ability checks.

**Prone** — Can only crawl (each foot costs 1 extra) unless it stands up, which costs half its Speed. Disadvantage on attack rolls. Attack rolls against it have advantage if the attacker is within 5 ft; otherwise disadvantage.

**Restrained** — Speed 0. Attack rolls against it have advantage; its attack rolls have disadvantage. Disadvantage on Dex saves.

**Stunned** — Incapacitated. Automatically fails Str and Dex saves. Attack rolls against it have advantage. *2014:* also can't move and can speak only falteringly. (2024 text does not itself prevent movement, but Incapacitated still denies actions.)

**Unconscious** — Incapacitated, can't move or speak, unaware of surroundings. Drops what it's holding and falls Prone. Automatically fails Str and Dex saves. Attack rolls against it have advantage; any attack that hits it is a critical hit if the attacker is within 5 ft. *2024 adds:* Speed 0.

## Not conditions, but tracked like them
- **Concentrating** — add as a condition with a note naming the spell; `character_adjust damage` reminds you to roll the Con save (DC = max(10, half damage); 2024 caps at DC 30). Ends if Incapacitated, if you cast another concentration spell, or if you choose.
- **Dodging, Hidden, Raging, Hasted, Blessed…** — record buff/debuff spells and features as conditions with a duration note so they aren't forgotten.
- **Bloodied (2024 term)** — at or below half HP max; some features key off it.

## Durations
"Until the end of your next turn" effects last through the creature's next turn. When a duration is in rounds, pass `rounds` to `combat condition` for monsters; it ticks down at the end of that creature's turns. Many effects allow a repeated save at the end of each turn — check the source.
