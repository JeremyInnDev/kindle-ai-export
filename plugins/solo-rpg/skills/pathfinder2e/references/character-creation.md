# Pathfinder 2e — Character Creation

Start from a concept, then walk the steps, explaining each choice briefly. Full official options are free on Archives of Nethys (2e.aonprd.com); the player may also use any book they own.

## Steps (Remaster)
1. **Concept** — who are they, what do they want, what are they good at.
2. **Ancestry** — grants: Hit Points, size, Speed, attribute boosts (and sometimes a flaw), languages, traits, special abilities (e.g. darkvision/low-light vision), a **heritage**, and an **ancestry feat** (level 1).
   - Typical boosts: two fixed boosts + one free boost, and one flaw — or the alternative of **two free boosts and no flaw**.
3. **Background** — two attribute boosts (one chosen from two listed attributes, one free), training in one specific skill and one Lore skill, and a skill feat.
4. **Class** — boost to the class's **key attribute**, class HP per level, initial proficiencies (Perception, saves, skills, attacks, defenses, class DC), class features, and (for most classes) a level-1 class feat.
5. **Four free attribute boosts** — each to a different attribute.
6. **Attribute modifiers:** start every attribute at +0; each boost +1, each flaw −1. **No modifier can exceed +4 at level 1.** (Within a single step, boosts must go to different attributes.)
7. **Skills:** the class's trained skills plus additional skills = class number + Int modifier.
8. **Equipment:** 15 gp (150 sp) to buy gear, or the class kit. Armor, weapons, adventurer's pack, healer's toolkit (if Medicine) etc.
9. **Derived statistics** and details (age, appearance, deity if any, personality, edicts/anathema for those who have them).

### Legacy (CRB) differences
Ability scores start at 10. Each boost +2 (or +1 if the score is already 18 or higher); flaws −2. Max 18 at level 1. Modifier = floor((score − 10)/2). Half-elf/half-orc are human heritages; alignment chosen (and restricted for some classes).

## Derived Statistics
- **Max HP (level 1)** = ancestry HP + class HP + Con modifier. Each level after: + class HP + Con modifier.
- **AC** = 10 + Dex modifier (capped by armor's Dex cap) + armor proficiency bonus + armor item bonus (+ shield circumstance when raised).
- **Perception** = Wis modifier + proficiency.
- **Saves**: Fortitude (Con), Reflex (Dex), Will (Wis) + proficiency.
- **Class DC** = 10 + key attribute modifier + proficiency.
- **Strike (melee)**: Str + proficiency (+ item); damage = weapon die + Str. **Finesse** melee may use Dex to hit (damage still Str). **Ranged**: Dex + proficiency; no Str to damage (thrown adds Str; propulsive adds half Str if positive).
- **Skills**: attribute + proficiency (untrained +0, no level).
- **Spell attack / DC**: spellcasting attribute + proficiency / 10 + that.
- **Bulk limit**: encumbered above 5 + Str modifier; max 10 + Str modifier.

## Skills (attribute)
Acrobatics (Dex) · Arcana (Int) · Athletics (Str) · Crafting (Int) · Deception (Cha) · Diplomacy (Cha) · Intimidation (Cha) · Lore (Int) · Medicine (Wis) · Nature (Wis) · Occultism (Int) · Performance (Cha) · Religion (Wis) · Society (Int) · Stealth (Dex) · Survival (Wis) · Thievery (Dex).

## Ancestry HP (core)
Dwarf 10 · Elf 6 · Gnome 8 · Goblin 6 · Halfling 6 · Human 8 · Leshy 8 · Orc 10. (Others: e.g. Kobold 6, Catfolk 8, Ratfolk/Ysoki 6, Tengu 6, Kholo 8, Lizardfolk/Iruxi 8, Fetchling 8, Automaton 8.) Versatile heritages (Changeling, Nephilim, Aiuvarin, Dromaar, Dhampir, etc.) attach to any ancestry.

## Class HP per Level and Key Attribute
| Class | HP | Key attribute |
|---|---|---|
| Alchemist | 8 | Int |
| Barbarian | 12 | Str |
| Bard | 8 | Cha |
| Champion | 10 | Str or Dex |
| Cleric | 8 | Wis |
| Druid | 8 | Wis |
| Fighter | 10 | Str or Dex |
| Investigator | 8 | Int |
| Monk | 10 | Str or Dex |
| Oracle | 8 | Cha |
| Ranger | 10 | Str or Dex |
| Rogue | 8 | Dex (or per racket) |
| Sorcerer | 6 | Cha |
| Swashbuckler | 10 | Dex |
| Witch | 6 | Int |
| Wizard | 6 | Int |
| Magus | 8 | Str or Dex |
| Summoner | 10 | Cha |
| Kineticist | 8 | Con |
| Thaumaturge | 8 | Cha |
| Psychic | 6 | Int or Cha |
| Inventor | 8 | Int |
| Gunslinger | 8 | Dex |
Player Core classes: Bard, Cleric, Druid, Fighter, Ranger, Rogue, Witch, Wizard. Player Core 2: Alchemist, Barbarian, Champion, Investigator, Monk, Oracle, Sorcerer, Swashbuckler.

## Solo-friendly class picks
Self-healing and versatility matter when alone: Champion (sturdy, Lay on Hands), Cleric (healing font), Druid (companion order), Ranger (animal companion), Summoner (eidolon), Fighter (accurate, durable), Bard (support + utility), Investigator/Rogue (skills). Recommend the Medicine skill and a healer's toolkit for almost any solo PC.

## Saving the Character
`character_set` with: name, level 1, xp 0, identity {ancestry, heritage, background, class, subclass (e.g. doctrine/instinct/bloodline)}, stats {str…cha as **modifiers** (Remaster) or **scores** (legacy)}, derived {ac, perception, class_dc, speed, initiative?, spell_dc?, spell_attack?}, saves {fortitude, reflex, will}, skills (final modifiers, including untrained at +attribute), attacks (bonus, damage, traits in notes — e.g. "agile, finesse"), resources (hp, hero_points {current:1, max:3, reset:"session"}, focus_points {current, max, reset:"daily", partial_reset:{"refocus":1}}, slot_N {reset:"daily"}, daily abilities with `reset:"daily"`), features (with summaries, including feats), spells, inventory (with Bulk notes), currency {gp, sp, cp}, proficiencies (with ranks, e.g. "Simple weapons: trained").

## Validation Checklist
- No attribute above +4 (Remaster) / 18 (legacy) at level 1; boosts in a single step go to different attributes; the key attribute received the class boost.
- HP = ancestry + class + Con.
- Proficiency ranks match the class; trained = level + 2 (level 1 → +3).
- Skill count = class trained skills + background skill + Int-based extras (+ Lore).
- AC uses the armor's Dex cap; item bonus included; shield only when raised.
- Feats: ancestry feat, background skill feat, class feat (if the class grants one at 1), any heritage abilities.
