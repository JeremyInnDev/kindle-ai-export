# D&D 5e — Combat

## Combat Sequence
1. **Determine surprise** — 2014: a creature that doesn't notice a threat is surprised: it can't move or take actions on its first turn and can't take reactions until that turn ends. 2024: surprised creatures roll Initiative with Disadvantage (and act normally).
2. **Establish positions.**
3. **Roll initiative** — Dexterity check (2024: an Initiative roll, a Dex check that can have advantage/disadvantage). Use the `combat` tool `start`; it rolls d20 + initiative modifier for everyone without a set value. Monsters of the same kind may share one initiative.
4. **Take turns** in initiative order (`combat` → `next`).
5. **Next round** when everyone has gone (a round ≈ 6 seconds).

## On Your Turn
- **Movement** up to your Speed, which can be split before/after actions. Difficult terrain costs 1 extra foot per foot. Standing up from prone costs half your Speed.
- **One action**, e.g.:
  - **Attack** — make one weapon or unarmed attack (more with Extra Attack). 2014 grapple/shove replace an attack.
  - **Cast a Spell (2014) / Magic (2024)** — cast a spell with a casting time of 1 action, or use a magic item/feature requiring an action.
  - **Dash** — extra movement equal to your Speed.
  - **Disengage** — your movement doesn't provoke opportunity attacks this turn.
  - **Dodge** — until your next turn, attacks against you have disadvantage (if you can see the attacker) and you have advantage on Dex saves; lost if Incapacitated or Speed 0.
  - **Help** — see core rules.
  - **Hide** — 2014: Dex (Stealth) check; 2024: DC 15 Dex (Stealth) check while heavily obscured or behind three-quarters/total cover and out of line of sight; success grants the Invisible condition. See exploration.
  - **Ready** — choose a trigger and a reaction response (readying a spell needs concentration and uses the slot even if never released).
  - **Search (2014/2024) / Study (2024)** — Wisdom check to perceive / Intelligence check to recall or analyze.
  - **Use an Object (2014) / Utilize (2024)** — use a nonmagical object that requires an action.
  - **Influence (2024)** — Charisma (or Wis for Animal Handling) check to alter a creature's attitude.
- **One bonus action** — only if a feature, spell, or rule gives you something to do with it.
- **One reaction** per round (e.g. opportunity attack, Shield, readied action). It refreshes at the start of your turn.
- **One free object interaction** (draw a weapon, open a door). 2024: equipping/unequipping one weapon per attack as part of the Attack action.

## Attack Rolls
d20 + ability modifier + proficiency bonus (if proficient) vs AC. Melee uses Str (Dex for finesse if better); ranged uses Dex; thrown weapons use the melee ability. Spell attacks use the spellcasting ability.

**Modifiers to attacks:**
- **Unseen attackers and targets:** attacking a target you can't see → disadvantage; attacking a creature that can't see you → advantage.
- **Ranged attacks in close combat:** disadvantage when a hostile creature that can see you and isn't Incapacitated is within 5 ft.
- **Long range:** disadvantage beyond normal range; impossible beyond long range.
- **Prone target:** melee attacks from within 5 ft have advantage; otherwise disadvantage.

**Cover:** half cover +2 AC and Dex saves (low wall, another creature); three-quarters cover +5 AC and Dex saves (arrow slit); total cover — can't be targeted directly.

## Opportunity Attacks
When a hostile creature you can see leaves your reach using its movement, action, or reaction, you can use your reaction to make one melee attack against it. Not provoked by teleportation or being moved without using movement/action/reaction (e.g. shoved). Disengage prevents it.

## Two-Weapon Fighting
- **2014:** when you take the Attack action with a light melee weapon in one hand, you can use a bonus action to attack with a different light melee weapon in the other hand; don't add your ability modifier to that attack's damage unless it is negative.
- **2024:** Light property — when you take the Attack action and attack with a Light weapon, you can make one extra attack as a bonus action with a different Light weapon; no ability modifier to its damage unless negative. (Nick mastery lets that extra attack be part of the Attack action, once per turn.)

## Grappling and Shoving
- **2014:** replace one attack with a grapple: Str (Athletics) vs target's Str (Athletics) or Dex (Acrobatics). Target must be no more than one size larger and within reach. Grappled: Speed 0. Escape uses an action and the same contest. Shove: same contest, push 5 ft or knock prone.
- **2024:** Unarmed Strike options: **Grapple** or **Shove** — target (no more than one size larger, within reach) makes a Str or Dex save (its choice) vs DC 8 + your Str modifier + proficiency bonus. Fail → Grappled, or pushed 5 ft / Prone. A grappled creature can use its action to escape: Str (Athletics) or Dex (Acrobatics) check vs the same DC. Moving a grappled creature costs 1 extra foot per foot (unless it's Tiny or two+ sizes smaller).

## Damage
- Roll the weapon/spell damage dice + modifier (ability modifier for weapon attacks).
- **Critical Hit:** roll all of the attack's damage dice twice (including extra dice such as Sneak Attack or Divine Smite), then add modifiers once.
- **Resistance** halves damage of that type, **vulnerability** doubles it, **immunity** negates it. Apply other modifiers first, then resistance, then vulnerability. Multiple resistances to the same type count once.
- **Saves for half:** on a successful save, the target takes half (round down) if the spell says so.

## Weapon Mastery (2024 only)
Characters with the Weapon Mastery feature can use the mastery property of weapons they've chosen:
- **Cleave** — on a melee hit, make an attack roll against a second creature within 5 ft of the first and within reach; on a hit it takes the weapon's damage without your ability modifier (unless negative). Once per turn.
- **Graze** — on a miss, deal damage equal to the ability modifier used for the attack (same damage type).
- **Nick** — the Light property's extra attack can be made as part of the Attack action instead of a bonus action. Once per turn.
- **Push** — on a hit, push a Large or smaller creature up to 10 ft straight away.
- **Sap** — on a hit, the target has disadvantage on its next attack roll before the start of your next turn.
- **Slow** — on a hit that deals damage, reduce the target's Speed by 10 ft until the start of your next turn (doesn't stack).
- **Topple** — on a hit, the target makes a Con save (DC 8 + the attack's ability modifier + PB) or falls Prone.
- **Vex** — on a hit that deals damage, you have advantage on your next attack roll against that creature before the end of your next turn.

## Dropping to 0 HP
See the `resting` topic for death saves. Summary: PCs fall unconscious and make death saves; monsters typically die (or are knocked out if the attacker chooses — a melee attack can knock a creature out instead of killing it when it drops to 0). `character_adjust damage` and `combat damage` handle the bookkeeping.

## Mounted, Underwater (brief)
- Underwater: melee weapon attacks have disadvantage unless the weapon is a dagger, javelin, shortsword, spear, or trident (or you have a swim speed); ranged attacks beyond normal range miss, and within normal range have disadvantage unless crossbow, net, or thrown javelin/spear/trident/dart. Creatures fully submerged have resistance to fire damage.
- Mounted: mounting/dismounting costs half Speed. A controlled mount moves on your turn and can only Dash, Disengage, or Dodge.

## Running Monsters
- Monsters use the stat blocks from the SRD/Monster Manual. A stat block's **Multiattack** is for monsters; PCs use Extra Attack.
- Roll monster attacks with `check` (kind=attack, modifier = monster's to-hit, dc = PC's AC) and damage with `roll`.
- Track monster HP with `combat damage`. Use morale: most creatures flee or surrender when clearly losing.
