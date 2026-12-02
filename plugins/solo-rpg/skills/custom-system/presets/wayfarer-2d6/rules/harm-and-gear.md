# Wayfarer 2d6 — Harm and Gear

## Harm
- The protagonist has **6 harm boxes** (`resources.hp` = 6/6; damage marks harm with `character_adjust damage`).
- At 3 or fewer remaining they are **Battered**: describe it; the GM can impose disadvantage on physical moves.
- At 0 they are **Taken Out**. Decide with the player, honoring the stakes established before the risk: captured, left for dead, lose something precious, or — only if death was clearly on the table — die.

## Threat Harm (fixed)
| Threat | Examples | Harm dealt | Harm to defeat |
|---|---|---|---|
| Minor | thug, wolf, drone | 1 | 1–2 |
| Serious | soldier, cultist adept, bear | 2 | 3–4 |
| Deadly | knight, assassin, troll | 3 | 5–6 |
| Monstrous | dragon, war machine, demon | 4+ | 8+ and a clever plan |

Track enemies with the `combat` tool (hp = harm to defeat) if you like, or narratively.

## Protagonist Harm Dealt
- Unarmed or improvised: 1. Weapons: 2. Heavy or deadly weapons (great axe, rifle): 3 but with a drawback (slow, loud, two hands).
- Unleash typically deals 2, or 3 on a critical.

## Armor
Light armor 1, heavy armor 2 (−1 to Sneak). Subtract armor from harm taken, minimum 0. A shield can be broken to ignore one hit entirely.

## Gear
Characters carry what makes sense for their calling. Track important or limited items with `character_adjust item_add`. **Supplies** (resource `supplies`, 0–3) cover food, ammo, bandages, and small consumables abstractly; moves may spend them.

## Recovery
- **Mend** clears harm during play.
- **Breather** (rest type `breather`): a quiet scene; clear 1 harm only if you can tend wounds.
- **Camp** (rest type `camp`): a safe, supplied night clears all harm.
- **Shaken** (a condition for fear or trauma): disadvantage on Heart moves until removed by a camp rest or a meaningful Bond scene.
