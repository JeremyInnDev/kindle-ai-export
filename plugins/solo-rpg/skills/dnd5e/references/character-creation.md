# D&D 5e — Character Creation

Build concept first, mechanics second. Offer choices with a one-line explanation of what each means in play. Use only options the player has access to: the SRD content below is always available; anything else (other subclasses, species, feats) is fine if the player owns or names it.

## 2024 Steps
1. **Choose a class** (class table: Hit Die, primary ability, saving throws, skills, armor/weapon training, starting equipment, level-1 features).
2. **Determine origin:**
   - **Background** — grants: ability score increases (choose among its three listed abilities: +2 to one and +1 to another, or +1 to all three; no score above 20), an **Origin feat**, two skill proficiencies, one tool proficiency, and an equipment package (or 50 GP).
   - **Species** — size, Speed, and special traits.
   - **Languages** — Common plus two more from the standard languages.
3. **Determine ability scores** (before background increases): standard array, point buy, or roll (see below).
4. **Choose an alignment** (optional).
5. **Fill in details:** saves, skills, passive Perception, HP, Hit Dice, initiative, AC, attacks, spellcasting, equipment.

**SRD 5.2 content:** Classes — Barbarian, Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Warlock, Wizard (one subclass each in the SRD). Species — Dragonborn, Dwarf, Elf, Gnome, Goliath, Halfling, Human, Orc, Tiefling. Backgrounds — Acolyte, Criminal, Sage, Soldier.

## 2014 Steps
1. **Choose a race** (and subrace): ability score increases, size, speed, traits, languages. (Optional rule: move racial increases to any abilities.)
2. **Choose a class.**
3. **Determine ability scores.**
4. **Describe your character** (personality, alignment, background — 2 skill proficiencies, tools/languages, a background feature, equipment).
5. **Choose equipment** (class + background packages, or starting gold by class).

**SRD 5.1 content:** Races — Dwarf (Hill), Elf (High), Halfling (Lightfoot), Human, Dragonborn, Gnome (Rock), Half-Elf, Half-Orc, Tiefling. Classes — the same 12, one subclass each. Background — Acolyte.

## Ability Scores
- **Standard array:** 15, 14, 13, 12, 10, 8.
- **Point buy (27 points; scores 8–15 before increases):** 8=0, 9=1, 10=2, 11=3, 12=4, 13=5, 14=7, 15=9.
- **Roll:** 4d6 drop lowest, six times (`roll` "4d6dl1" six times), assign as desired.
- Then apply increases (2024 from background; 2014 from race). Max 20 at creation.

## Class Quick Reference (both editions)
| Class | Hit Die | Saves | Primary |
|---|---|---|---|
| Barbarian | d12 | Str, Con | Str |
| Bard | d8 | Dex, Cha | Cha |
| Cleric | d8 | Wis, Cha | Wis |
| Druid | d8 | Int, Wis | Wis |
| Fighter | d10 | Str, Con | Str or Dex |
| Monk | d8 | Str, Dex | Dex, Wis |
| Paladin | d10 | Wis, Cha | Str, Cha |
| Ranger | d10 | Str, Dex | Dex, Wis |
| Rogue | d8 | Dex, Int | Dex |
| Sorcerer | d6 | Con, Cha | Cha |
| Warlock | d8 | Wis, Cha | Cha |
| Wizard | d6 | Int, Wis | Int |

## Derived Numbers
- **HP at level 1:** maximum of the Hit Die + Con modifier. Each later level: roll the Hit Die or take the fixed value (d6 → 4, d8 → 5, d10 → 6, d12 → 7) + Con modifier (minimum 1 per level).
- **Hit Dice:** one per level, of the class's die type. Resource: `hit_dice {current, max, die:"d10", reset:"long", reset_amount:"all"(2024) | "half"(2014)}`.
- **Proficiency bonus:** +2 at level 1.
- **Saving throws:** ability modifier + PB if proficient (the class's two saves).
- **Skills:** ability modifier + PB if proficient (Expertise: 2× PB).
- **Initiative:** Dex modifier (+ bonuses such as the Alert feat: 2024 adds PB).
- **Passive Perception:** 10 + Perception modifier.
- **Spellcasting:** save DC = 8 + PB + ability mod; attack = PB + ability mod; slots per magic topic.

## Armor Class
| Armor | AC | Notes |
|---|---|---|
| Unarmored | 10 + Dex | Barbarian: 10 + Dex + Con; Monk: 10 + Dex + Wis (no shield) |
| Padded | 11 + Dex | Stealth disadvantage |
| Leather | 11 + Dex | |
| Studded leather | 12 + Dex | |
| Hide | 12 + Dex (max 2) | |
| Chain shirt | 13 + Dex (max 2) | |
| Scale mail | 14 + Dex (max 2) | Stealth disadvantage |
| Breastplate | 14 + Dex (max 2) | |
| Half plate | 15 + Dex (max 2) | Stealth disadvantage |
| Ring mail | 14 | Stealth disadvantage |
| Chain mail | 16 | Str 13, Stealth disadvantage |
| Splint | 17 | Str 15, Stealth disadvantage |
| Plate | 18 | Str 15, Stealth disadvantage |
| Shield | +2 | |

Heavy armor without the Str requirement reduces Speed by 10 ft. Wearing armor without proficiency: disadvantage on Str/Dex rolls and no spellcasting.

## Common Weapons (damage, properties)
Dagger 1d4 piercing (finesse, light, thrown 20/60) · Handaxe 1d6 slashing (light, thrown 20/60) · Javelin 1d6 piercing (thrown 30/120) · Mace 1d6 bludgeoning · Quarterstaff 1d6 bludgeoning (versatile 1d8) · Spear 1d6 piercing (thrown 20/60, versatile 1d8) · Light crossbow 1d8 piercing (80/320, loading, two-handed) · Shortbow 1d6 piercing (80/320, two-handed) · Battleaxe 1d8 slashing (versatile 1d10) · Longsword 1d8 slashing (versatile 1d10) · Rapier 1d8 piercing (finesse) · Scimitar 1d6 slashing (finesse, light) · Shortsword 1d6 piercing (finesse, light) · Warhammer 1d8 bludgeoning (versatile 1d10) · Greataxe 1d12 slashing (heavy, two-handed) · Greatsword 2d6 slashing (heavy, two-handed) · Maul 2d6 bludgeoning (heavy, two-handed) · Longbow 1d8 piercing (150/600, heavy, two-handed) · Heavy crossbow 1d10 piercing (100/400, heavy, loading, two-handed).
2024 masteries: Dagger Nick, Handaxe Vex, Javelin Slow, Mace Sap, Quarterstaff Topple, Spear Sap, Light crossbow Slow, Shortbow Vex, Battleaxe Topple, Longsword Sap, Rapier Vex, Scimitar Nick, Shortsword Vex, Warhammer Push, Greataxe Cleave, Greatsword Graze, Maul Topple, Longbow Slow, Heavy crossbow Push.

## Saving the Character
Use `character_set` with: name, level 1, xp 0, identity {class, subclass, species|race, background}, stats {str…cha as scores}, derived {ac, speed, initiative, proficiency_bonus, passive_perception, spell_save_dc?, spell_attack?}, saves, skills (all 18 with final modifiers is best), attacks (bonus + damage pre-computed), resources (hp, hit_dice, spell slots, limited features with `reset`), features (with one-line summaries), spells, inventory, currency, proficiencies, backstory.

Resource examples (encode recovery rules in the fields so `rest` applies them):
```json
"resources": {
  "hp": { "current": 12, "max": 12, "temp": 0 },
  "hit_dice": { "current": 1, "max": 1, "die": "d10", "reset": "long", "reset_amount": "all" },
  "second_wind": { "current": 2, "max": 2, "reset": "long", "partial_reset": { "short": 1 } },
  "action_surge": { "current": 1, "max": 1, "reset": "short" },
  "slot_1": { "current": 2, "max": 2, "reset": "long" },
  "heroic_inspiration": { "current": 1, "max": 1, "reset": "long" }
}
```
(2014: `hit_dice.reset_amount` is `"half"`, and 2014 Second Wind is simply `reset: "short"` with max 1.)

## Validation Checklist
- Scores legal for the method; increases applied once; none above 20.
- HP = Hit Die max + Con mod at level 1.
- Correct two saving throw proficiencies; skill count matches class + background (+ species/feat).
- AC formula matches armor and Dex cap; shield included once.
- Attack bonus = ability mod + PB (proficient); damage = die + ability mod.
- Spell slots match the table; cantrips/spells known/prepared counts match the class table.
- Every limited-use feature exists as a resource with the right `reset`.
