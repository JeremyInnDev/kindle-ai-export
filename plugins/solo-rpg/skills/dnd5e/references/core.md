# D&D 5e — Core Rules

## The d20 Test
Three kinds of d20 roll (2024 calls them all "D20 Tests"):
- **Ability check** — d20 + ability modifier (+ proficiency bonus if proficient in a relevant skill/tool) vs a DC.
- **Saving throw** — d20 + ability modifier (+ proficiency if proficient in that save) vs the effect's DC.
- **Attack roll** — d20 + ability modifier + proficiency (if proficient with the weapon/for spells) vs the target's AC.

Meet or beat the target number to succeed. Use the `check` tool (`kind`: check | save | attack).

**Ability modifier** = floor((score − 10) ÷ 2): 1 → −5, 2–3 → −4, 4–5 → −3, 6–7 → −2, 8–9 → −1, 10–11 → +0, 12–13 → +1, 14–15 → +2, 16–17 → +3, 18–19 → +4, 20–21 → +5, … 30 → +10.

**Proficiency bonus by total character level**: 1–4 +2 · 5–8 +3 · 9–12 +4 · 13–16 +5 · 17–20 +6. It is never added more than once to a roll; Expertise doubles it.

## Typical DCs
| Task | DC |
|---|---|
| Very easy | 5 |
| Easy | 10 |
| Medium | 15 |
| Hard | 20 |
| Very hard | 25 |
| Nearly impossible | 30 |

Only call for a roll when the outcome is uncertain AND failure has a meaningful consequence. Otherwise the character simply succeeds (or simply can't). Set the DC before rolling.

## Advantage and Disadvantage
Roll two d20s; take the higher (advantage) or lower (disadvantage). Multiple sources never stack; if a roll has at least one source of each, they cancel and you roll one die — regardless of how many of each. Use `mode` on `roll`/`check`.

**Heroic Inspiration (2024) / Inspiration (2014):** 2024 — spend to reroll any die immediately after rolling it and use the new roll. 2014 — spend to gain advantage on one attack roll, saving throw, or ability check. A character either has it or not (it does not stack). Track as a resource `inspiration` {current 0/1, max 1}.

## Natural 20 and Natural 1
- **Attack rolls:** natural 20 hits regardless of AC and is a Critical Hit; natural 1 misses regardless of modifiers.
- **Death saving throws:** natural 20 → regain 1 HP; natural 1 → two failures.
- **Ability checks and saving throws:** NO automatic success or failure in either edition (unless the table adopts it as a house rule).

## Skills (ability)
Acrobatics (Dex) · Animal Handling (Wis) · Arcana (Int) · Athletics (Str) · Deception (Cha) · History (Int) · Insight (Wis) · Intimidation (Cha) · Investigation (Int) · Medicine (Wis) · Nature (Int) · Perception (Wis) · Performance (Cha) · Persuasion (Cha) · Religion (Int) · Sleight of Hand (Dex) · Stealth (Dex) · Survival (Wis).

A skill can be paired with a different ability when the situation calls for it (e.g. Strength (Intimidation)).

## Passive Checks
Passive score = 10 + all modifiers that normally apply to the check. Advantage +5, disadvantage −5. Passive Perception is used to notice hidden threats without actively searching.

## Contests (opposed checks)
Both sides roll; higher total wins. A tie means the situation stays as it was (the defender/status quo wins).

## Group checks, Help
- **Help action:** give an ally advantage on their next ability check for a task you could help with (2024: you must have proficiency in the relevant skill/tool), or distract an enemy within 5 ft so an ally's next attack against it has advantage.
- In solo play an NPC companion can Help; you can also let the PC "work together" with an NPC this way.

## Hit Points, AC, Speed
- **AC** depends on armor (see character-creation). **Speed** is in feet per turn.
- **Temporary HP** are lost first, don't stack (keep the higher), aren't restored by healing, and (unless a duration says otherwise) last until depleted or a long rest.

## Edition Differences at a Glance (apply only the active variant!)
| Topic | 2014 | 2024 |
|---|---|---|
| Ability score increases at creation | From race (or custom origin rule) | From background (+2/+1 or +1/+1/+1 among its 3 listed abilities) |
| Origin | Race + subrace, background with a feature | Species + background granting an Origin feat |
| Spell slots per turn | Bonus-action-spell rule | Only one spell slot expended per turn |
| Exhaustion | 6-level table of effects | −2 per level to D20 Tests, −5 ft Speed per level |
| Surprise | Surprised creatures lose their first turn | Surprised creatures roll Initiative with Disadvantage |
| Long rest Hit Dice | Regain half your total (min 1) | Regain all spent |
| Actions | Cast a Spell, Use an Object, Search | Magic, Utilize, Search, Study, Influence |
| Weapon mastery | No | Yes (class feature) |
| Grapple/Shove | Contested Athletics vs Athletics/Acrobatics | Part of Unarmed Strike; target saves (Str or Dex) vs DC 8 + Str mod + PB |
| Subclass level | Varies by class (1–3) | Level 3 for all classes |
| Inspiration | Advantage on one roll | Heroic Inspiration: reroll one die |

## Rounding
Always round down unless told otherwise.
