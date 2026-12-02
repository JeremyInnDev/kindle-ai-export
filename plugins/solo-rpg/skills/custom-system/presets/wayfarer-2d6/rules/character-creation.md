# Wayfarer 2d6 — Character Creation

1. **Concept & calling.** One line: "a disgraced knight hunting the witch who cursed her family." Choose a **calling** (archetype) that fits the setting — e.g. Warrior, Scout, Scholar, Mystic, Rogue, Leader, Tinker, Wanderer — or invent one.
2. **Stats.** Assign +2, +1, +0, −1 to Might, Grace, Wits, Heart.
3. **Edges (pick 2).** Specific talents that give advantage when they clearly apply, e.g. *Blade-trained*, *Silver tongue*, *Beast friend*, *Field medic*, *Old soldier*, *Hedge magic*, *Street smart*, *Climber*, *Tinkerer*, *Scholar of the old empire*. Write them as features.
4. **Signature.** One thing only they can do: a spell, a gadget, a legendary weapon, an uncanny sense. Define what it does with the **Unleash** move and what it costs.
5. **Drive and bonds.** A **drive** (what they want, in a sentence) and **two bonds** (people or places they care about — ideally tied to the world's factions and NPCs).

**Starting state:** harm 6/6, grit 1 (max 3), supplies 2 (max 3), XP 0, level 1, gear appropriate to the calling (one weapon, armor if fitting, a few tools).

Save with `character_set`:
```json
{
  "name": "…", "level": 1, "xp": 0,
  "identity": { "calling": "Warrior" },
  "stats": { "might": 2, "grace": 1, "wits": 0, "heart": -1 },
  "derived": { "armor": 1, "harm_dealt": 2 },
  "resources": {
    "hp": { "current": 6, "max": 6, "temp": 0 },
    "grit": { "current": 1, "max": 3, "reset": "session" },
    "supplies": { "current": 2, "max": 3, "reset": "rest" }
  },
  "features": [ { "name": "Edge: Blade-trained", "summary": "Advantage on Clash with swords" }, { "name": "Signature: …", "summary": "…" } ],
  "drive": "…", "bonds": ["…", "…"],
  "inventory": [ { "name": "Longsword", "qty": 1 } ]
}
```
