# Pathfinder 2e — Actions and Combat

## Encounter Flow
1. **Roll initiative** — usually Perception, but use the skill matching what the PC was doing (Stealth if sneaking, Deception if lying, Diplomacy if talking, etc.). Use `combat start` (it rolls d20 + modifier; pass `pc_initiative` if the PC rolled a different skill). **Ties: adversaries go first.**
2. **Rounds and turns** in initiative order. At the start of your turn: reduce the duration of effects, regain your **3 actions and 1 reaction**, make a recovery check if dying, lose actions to slowed/stunned. At the end: take persistent damage and attempt flat checks to end it, frightened decreases by 1, end-of-turn effects resolve.
3. **Ending:** when one side is defeated, flees, or surrenders.

## Action Types
- ◆ single action, ◆◆ two-action activity, ◆◆◆ three-action activity, ◇ free action, ⤾ reaction.
- Traits matter: **attack** (counts for MAP), **move** (can trigger Reactive Strike), **manipulate** (can trigger Reactive Strike), **concentrate**, **flourish** (once per turn), **press** (only usable when MAP applies), **open** (only if you haven't used an attack action yet this turn).

## Multiple Attack Penalty (MAP)
Each action with the attack trait after the first in a turn: 2nd at −5, 3rd and later at −10. **Agile** weapons: −4/−8. Applies to Strikes, Grapple, Trip, Shove, Disarm, Escape (it has attack trait), Reposition, spell attack rolls. Resets at the start of your turn. Use `check {kind:"attack", attack_number, agile}`.

## Basic Actions
- **Strike** ◆ — melee or ranged attack. Attack = Str (or Dex for finesse/ranged) + proficiency + item. Melee damage adds Str; thrown adds Str; ranged weapons add no Str (propulsive adds half Str if positive).
- **Stride** ◆ — move up to Speed. **Step** ◆ — move 5 ft; doesn't trigger reactions that respond to move actions. Can't Step into difficult terrain.
- **Interact** ◆ — draw/stow an item, open a door, pick something up.
- **Raise a Shield** ◆ — +2 circumstance bonus to AC (shield's bonus) until the start of your next turn; enables Shield Block (reaction: reduce damage by the shield's Hardness, shield takes the rest).
- **Take Cover** ◆ — upgrade cover (or gain standard cover behind/near an obstacle; prone gives cover vs ranged).
- **Seek** ◆ — Perception check to find hidden/undetected creatures or objects in an area (secret check).
- **Sense Motive** ◆ — Perception vs Deception DC to detect lies or enchantment (secret).
- **Recall Knowledge** ◆ — skill check vs level-based DC (secret).
- **Aid** ⤾ — prepare on your turn, then roll (typically DC 15): crit success +2 (+3 master, +4 legendary), success +1, crit fail −1, as a circumstance bonus to the ally.
- **Delay** ◇ / **Ready** ◆◆ — act later in the round / prepare a single action to trigger as a reaction.
- **Drop Prone** ◆ / **Stand** ◆ / **Crawl** ◆ (5 ft while prone).
- **Escape** ◆ (attack trait) — Unarmed attack, Acrobatics, or Athletics vs the grabber's/effect's DC to end grabbed, immobilized, or restrained.
- **Point Out** ◆ — make an undetected creature hidden to allies.

## Skill Actions in Combat
- **Grapple** ◆ (Athletics vs Fortitude DC; attack trait, need a free hand): crit success restrained, success grabbed (until end of your next turn or until you move), crit failure the target can grab you or knock you prone.
- **Trip** ◆ (Athletics vs Reflex DC; attack): crit success prone + 1d6 bludgeoning, success prone, crit failure you fall prone.
- **Shove** ◆ (Athletics vs Fortitude DC; attack): success push 5 ft (crit 10 ft), crit failure you fall prone.
- **Disarm** ◆ (Athletics vs Reflex DC; attack, trained): success — until the start of the target's turn it takes −2 circumstance to attacks/checks with that item and further Disarms get +2; crit success — the item falls to the ground; crit failure — you're off-guard until the start of your next turn.
- **Reposition** ◆ (Athletics vs Fortitude DC; attack): move target 5 ft (crit 10 ft) within reach.
- **Demoralize** ◆ (Intimidation vs Will DC; auditory, concentrate, emotion, mental): crit success frightened 2, success frightened 1. The target is then temporarily immune to your Demoralize for 10 minutes. −4 if you don't share a language.
- **Feint** ◆ (Deception vs Perception DC; trained): success target off-guard against your next melee attack this turn; crit success against all your melee attacks until end of your next turn; crit failure you are off-guard to it.
- **Create a Diversion** ◆, **Hide** ◆ and **Sneak** ◆ (Stealth vs Perception DCs), **Tumble Through** ◆ (Acrobatics vs Reflex DC to move through an enemy's space; that square is difficult terrain).
- **Battle Medicine** ◆ (skill feat): Treat Wounds-style healing in combat; target immune to your Battle Medicine for 1 day.

## Reactions
One per round, refreshed at the start of your turn. **Reactive Strike** (legacy: Attack of Opportunity) is a class feature (Fighter, some Champions etc.) and a monster ability — not universal. It triggers when a creature within reach uses a manipulate or move action, makes a ranged attack, or leaves a square during a move action. A critical hit with it disrupts a manipulate action.

## Cover, Concealment, Detection
- **Cover:** lesser +1 circumstance to AC; standard +2 to AC, Reflex saves vs area effects, and Stealth; greater +4. Creatures in between give lesser cover.
- **Concealed** (fog, dim light without low-light vision for some): attacker must succeed at a **DC 5 flat check** or the attack/targeted effect fails.
- **Hidden** (location known, can't see precisely): **DC 11 flat check** to target; you are off-guard to it.
- **Undetected:** attacker must guess the square, then DC 11 flat check. **Unnoticed:** not even aware of the creature.
- Use `check {kind:"flat", dc:5 or 11}`.

## Flanking and Off-Guard
Two allies on opposite sides (a line between their centers passes through opposite sides/corners of the target), both able to act and wielding melee weapons/unarmed attacks: the target is **off-guard** (−2 circumstance to AC) against their melee attacks. In solo play, flanking needs a companion.

## Damage
- Damage roll = weapon dice + Str (melee/thrown) + other modifiers. Minimum 1 damage on a hit after penalties.
- **Critical hit: double all damage.** Weapon traits: **deadly dX** adds that die (more at striking runes) only on crits; **fatal dX** changes the weapon die to dX on crits and adds one extra die.
- **Resistance** reduces damage of that type by the value; **weakness** adds the value; **immunity** negates. Apply after doubling.
- **Basic saving throw** damage: crit success 0, success half, failure full, crit failure double.
- **Persistent damage** (bleed, fire, etc.): taken at the end of each of your turns; then a **DC 15 flat check** to end it (DC 10 if helped/appropriate action taken). Multiple instances of the same type: keep the highest.
- **Nonlethal** attacks knock out instead of kill at 0 HP.
- **Temporary HP** absorb damage first and don't stack (keep the higher).

## Dying, Wounded, Doomed (PCs and important NPCs)
- At 0 HP: **dying 1**, or **dying 2** if reduced to 0 by a critical hit or your own critical failure on a save. **Add your wounded value.** You fall unconscious (and prone).
- **Recovery check** at the start of each of your turns: **flat check DC 10 + dying value**. Crit success dying −2, success −1, failure +1, crit failure +2. Use `check {kind:"recovery"}`; it updates the sheet.
- Taking damage while dying: +1 dying (+2 if the damage was from a critical hit or your crit failure).
- **Dying 4 = death** (doomed X lowers the threshold to 4 − X).
- When you **lose the dying condition** (healed, or recovery reaches 0): you gain **wounded 1**, or wounded increases by 1. If healed above 0 HP you're conscious; if you stabilized at 0 HP you remain unconscious until you regain HP (or time passes — typically 10 min to an hour, then you wake at 1 HP).
- **Wounded** is removed when you receive Treat Wounds healing or are at full HP and rest 10 minutes.
- **Doomed** drops by 1 after a full night's rest.
- Monsters and minor NPCs simply die at 0 HP unless the attacker chose nonlethal.

## Running Monsters
- Use stat blocks (Monster Core / Bestiary / Archives of Nethys). Monster Strikes roll with `check {kind:"attack", modifier, dc: PC AC, attack_number}` — MAP applies to monsters too.
- Monsters use their abilities intelligently: most have 3 actions and often a reaction listed in the stat block; spellcasters cast; animals flee when badly hurt.
